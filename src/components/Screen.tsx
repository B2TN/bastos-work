'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { MainAction } from '@/data/channels';
import { getDictionary } from '@/i18n/dictionary';
import { home, screenPath, type Lang } from '@/i18n/routes';
import {
  isFirstLoad,
  leaveScreen,
  openedFromMenu,
  originElement,
  recentOrigin,
  rememberOrigin,
  startZap,
  takeZap,
  type OriginId,
} from '@/lib/navigation';
import { launchGame, type Game } from '@/lib/boot';
import { motionReduced, setPrefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { restOffscreen, setCovered } from '@/lib/stage';
import { Clock } from './Clock';
import { ExternalIcon, HouseIcon, PageArrow } from './Icons';
import { Tongue, Wave } from './Wave';

const EASE = 'cubic-bezier(0.45, 0, 0.15, 1)';
const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** Ce qui doit revenir à la case : l'image du film à l'écran, ou l'écran entier sur une page détaillée. */
function stageRect(root: HTMLElement) {
  const film = root.querySelector('.launch-film')?.getBoundingClientRect();
  // Film de téléphone, plus haut que large : l'image de la case grandit jusqu'à en couvrir la hauteur.
  if (film && film.width >= film.height)
    return { x: film.x, y: film.y, width: film.width, height: film.height };
  const width = Math.max(innerWidth, (innerHeight * 16) / 9);
  const height = (width * 9) / 16;
  return { x: (innerWidth - width) / 2, y: (innerHeight - height) / 2, width, height };
}

/** Pose sur `canvas`, à sa taille finale, l'image que la case montre en ce moment. Rend ses deux positions. */
function prepareZoom(canvas: HTMLCanvasElement, tile: HTMLElement, root: HTMLElement) {
  const video = tile.querySelector('video');
  const image = tile.querySelector('img');
  const source =
    video && video.readyState >= 2 ? video : image?.complete && image.naturalWidth ? image : null;
  if (!source) return null;
  const context = canvas.getContext('2d');
  context?.drawImage(source, 0, 0, canvas.width, canvas.height);
  // Le nom est posé sur la vidéo : il part avec elle, à la même place.
  const name = tile.querySelector<HTMLImageElement>('.film-title');
  if (name?.complete && name.naturalWidth) {
    const [box, face] = [
      name.getBoundingClientRect(),
      (tile.querySelector('.loop') ?? tile).getBoundingClientRect(),
    ];
    const k = canvas.width / face.width;
    context?.drawImage(name, (box.x - face.x) * k, (box.y - face.y) * k, box.width * k, box.height * k);
  }
  const from = (tile.querySelector('.tile-face') ?? tile).getBoundingClientRect();
  const to = stageRect(root);
  Object.assign(canvas.style, {
    display: 'block',
    left: `${to.x}px`,
    top: `${to.y}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
  });
  // La case rogne un peu les côtés de l'image 16:9 : le détourage part de là et s'ouvre en route.
  const scale = Math.max(from.width / to.width, from.height / to.height);
  const x = from.x + from.width / 2 - (to.x + to.width / 2);
  const y = from.y + from.height / 2 - (to.y + to.height / 2);
  const [cutX, cutY] = [(to.width - from.width / scale) / 2, (to.height - from.height / scale) / 2];
  return {
    tile: {
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      clipPath: `inset(${cutY}px ${cutX}px round ${16 / scale}px)`,
    },
    full: { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px round 0px)' },
  };
}

/** Ouverture ronde autour des boutons « Bastos » et « Contact ». */
function iris(rect: DOMRect) {
  const at = `${rect.x + rect.width / 2}px ${rect.y + rect.height / 2}px`;
  return {
    closed: { clipPath: `circle(${rect.width / 2}px at ${at})` },
    open: { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${at})` },
  };
}
/** Après un clic à la souris, le contour de focus ne reste pas sur le bouton. Au clavier, rien ne change. */
const releaseMouseFocus = (event: MouseEvent<HTMLElement>) => {
  if (event.detail > 0) event.currentTarget.blur();
};
/** Un glissement du doigt plus court que ça, en pixels, ne change pas de chaîne. */
const SWIPE = 56;
/** Champs où Échap doit d'abord quitter la saisie. */
const TEXT_FIELD = 'textarea, input:not([type=checkbox], [type=radio], [type=range])';

/**
 * Bouton de droite.
 * `game` : « Démarrer » lance la page de la chaîne comme un jeu. `site` : « Démarrer » ouvre directement le projet.
 * `soon` : la chaîne n'est pas encore ouverte.
 */
type Action = MainAction | { kind: 'game'; game: Game } | { kind: 'site'; href: string } | { kind: 'soon' };

/** Chaîne voisine, au bout d'une flèche de l'écran de lancement. */
interface Neighbour {
  href: string;
  title: string;
}

interface Props {
  lang: Lang;
  origin: OriginId;
  /** `null` : l'écran n'a pas de second bouton. */
  action?: Action | null;
  /** Écran de lancement : le film occupe tout, sans défilement. */
  immersive?: boolean;
  /** Écran de lancement : chaînes d'avant et d'après, pour zapper sans repasser par le menu. */
  neighbours?: [Neighbour, Neighbour];
  /** Page lancée comme un jeu : plein écran, sans barre, la languette du bouton Home en bas à gauche. */
  launched?: boolean;
  /** Lien secondaire de la barre, par exemple « Paramètres » depuis une page légale. */
  secondary?: { href: string; label: string };
  children: ReactNode;
}

export function Screen({
  lang,
  origin,
  action = null,
  immersive = false,
  launched = false,
  neighbours,
  secondary,
  children,
}: Props) {
  const t = getDictionary(lang);
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const closing = useRef(false);
  const running = useRef<Animation[]>([]);

  /** Joue une animation et garde son dernier état tant que l'écran est là. */
  const play = useCallback((element: Element, frames: Keyframe[], duration: number, easing = EASE) => {
    const animation = element.animate(frames, { duration, easing, fill: 'both' });
    running.current.push(animation);
    // Une animation annulée (écran quitté en route) n'est pas une erreur.
    return animation.finished.then(
      () => true,
      () => false,
    );
  }, []);
  const stop = useCallback(() => {
    running.current.forEach((animation) => animation.cancel());
    running.current = [];
  }, []);

  useLayoutEffect(() => {
    rememberOrigin(origin);
    if (origin === 'contact') setPrefs({ mailSeen: true });
    // Le focus va au titre ; à l'arrivée directe, à la zone qui défile, pour que les flèches la fassent défiler.
    root.current?.querySelector<HTMLElement>(isFirstLoad() ? 'main' : 'h1')?.focus({ preventScroll: true });

    const open = async () => {
      const [screen, content, black, picture] = [root.current, inner.current, shade.current, canvas.current];
      if (!screen || !content || !black || !picture || motionReduced()) return setCovered(true);
      const side = takeZap();
      if (side) {
        // La chaîne suivante entre par le côté de la flèche ; l'image d'avant vient de partir de l'autre.
        setCovered(true);
        const from = `translate3d(${side * 100}%, 0, 0)`;
        if (await play(content, [{ transform: from }, { transform: 'none' }], 380, OUT)) stop();
        return;
      }
      const rect = recentOrigin(origin);
      const tile = originElement(origin);
      if (rect && !origin.startsWith('channel:')) {
        const { closed, open: opened } = iris(rect);
        if (!(await play(screen, [closed, opened], 520))) return;
      } else {
        const zoom = rect && tile ? prepareZoom(picture, tile, screen) : null;
        if (zoom) {
          // L'image de la case grandit jusqu'à la place exacte du film, puis le film apparaît dessus.
          const hidden = content.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'both' });
          running.current.push(hidden);
          void play(black, [{ opacity: 0 }, { opacity: 1 }], 520, 'ease-in');
          if (!(await play(picture, [zoom.tile, zoom.full], 680))) return;
        }
        if (zoom || !isFirstLoad()) {
          setCovered(true);
          if (!(await play(content, [{ opacity: 0 }, { opacity: 1 }], 280, 'ease-out'))) return;
        }
        picture.style.display = '';
      }
      if (closing.current) return;
      stop();
      setCovered(true);
    };
    void open();
    return () => {
      stop();
      setCovered(false);
    };
  }, [origin, play, stop]);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    playSound('close');
    const tile = originElement(origin);
    const [screen, content, back, picture] = [root.current, inner.current, shade.current, canvas.current];
    if (tile && screen && content && back && picture && !motionReduced()) {
      stop();
      setCovered(false);
      tile.scrollIntoView({ block: 'nearest' });
      if (origin.startsWith('channel:')) {
        const zoom = prepareZoom(picture, tile, screen);
        if (zoom) {
          await play(content, [{ opacity: 1 }, { opacity: 0 }], 160, 'ease-in');
          await Promise.all([
            play(back, [{ opacity: 1 }, { opacity: 0 }], 420, 'ease-out'),
            play(picture, [zoom.full, zoom.tile], 480),
          ]);
        }
      } else {
        const { closed, open } = iris(tile.getBoundingClientRect());
        await play(screen, [open, closed], 380);
      }
    }
    if (openedFromMenu()) router.back();
    else router.push(home(lang), { scroll: false });
  }, [lang, origin, router, play, stop]);

  /** Change de chaîne : -1 vers celle d'avant, 1 vers celle d'après. `from` : décalage laissé par le doigt. */
  const zap = useCallback(
    async (side: -1 | 1, from = 0) => {
      const next = neighbours?.[side === 1 ? 1 : 0];
      if (!next || closing.current) return;
      closing.current = true;
      playSound('open');
      const content = inner.current;
      if (content && !motionReduced()) {
        stop();
        content.style.transform = '';
        await play(
          content,
          [
            { transform: `translate3d(${from}px, 0, 0)` },
            { transform: `translate3d(${side * -100}%, 0, 0)` },
          ],
          200,
          'cubic-bezier(0.5, 0, 0.9, 0.6)',
        );
        startZap(side);
      }
      // On remplace l'adresse au lieu d'en empiler une : « Menu » et la touche Retour ramènent au menu du premier coup.
      router.replace(next.href, { scroll: false });
    },
    [neighbours, play, router, stop],
  );

  // Les images des deux voisines sont prêtes avant qu'on les demande.
  useEffect(() => {
    if (!neighbours) return;
    const timer = setTimeout(() => neighbours.forEach(({ href }) => router.prefetch(href)), 1200);
    const onKeyDown = (event: KeyboardEvent) => {
      const side = { ArrowLeft: -1, ArrowRight: 1 }[event.key] as -1 | 1 | undefined;
      if (!side || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      void zap(side);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [neighbours, router, zap]);

  /** Au doigt : l'écran suit, puis part ou revient selon la distance et l'élan. */
  const swipe = useRef<{ id: number; x: number; y: number; time: number; on: boolean } | null>(null);
  const slide = neighbours && {
    onPointerDown: (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      swipe.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        time: event.timeStamp,
        on: false,
      };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const s = swipe.current;
      if (!s || s.id !== event.pointerId || closing.current || !inner.current) return;
      const dx = event.clientX - s.x;
      if (!s.on && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(event.clientY - s.y)) {
        s.on = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (s.on && !motionReduced()) inner.current.style.transform = `translate3d(${dx}px, 0, 0)`;
    },
    onPointerUp: (event: PointerEvent) => {
      const s = swipe.current;
      swipe.current = null;
      if (!s?.on || !inner.current) return;
      const dx = event.clientX - s.x;
      const speed = dx / Math.max(1, event.timeStamp - s.time);
      if (Math.abs(dx) > SWIPE || Math.abs(speed) > 0.5) return void zap(dx < 0 ? 1 : -1, dx);
      inner.current.style.transform = '';
      if (!motionReduced())
        void inner.current.animate([{ transform: `translate3d(${dx}px, 0, 0)` }, { transform: 'none' }], {
          duration: 240,
          easing: OUT,
        });
    },
    onPointerCancel: () => {
      swipe.current = null;
      if (inner.current) inner.current.style.transform = '';
    },
  };

  // Page lancée : ce qui sort de l'écran s'arrête.
  useEffect(() => {
    if (!launched || !inner.current || motionReduced()) return;
    let release = () => {};
    const timer = setTimeout(() => {
      if (inner.current) release = restOffscreen(inner.current);
    }, 600);
    return () => {
      clearTimeout(timer);
      release();
    };
  }, [launched]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // Dans un champ, Échap sort du champ : on ne perd pas un message en cours.
      const field = document.activeElement;
      if (field instanceof HTMLElement && field.matches(TEXT_FIELD)) {
        field.blur();
        return;
      }
      void close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close]);

  const back = {
    href: home(lang),
    onPointerEnter: () => playSound('hover'),
    onClick: (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      void close();
    },
  };

  return (
    <div
      ref={root}
      className={immersive ? 'screen screen-immersive' : launched ? 'screen screen-launched' : 'screen'}
    >
      <div ref={shade} className="screen-shade" />
      <canvas ref={canvas} className="screen-zoom" width={640} height={360} aria-hidden="true" />
      <div ref={inner} className="screen-inner">
        <main
          id="contenu"
          tabIndex={-1}
          className="screen-scroll"
          {...slide}
          onClick={(event) => {
            // Tout lien interne suivi depuis cet écran change la nature du retour.
            if (event.target instanceof Element && event.target.closest('a[href^="/"]:not([download])'))
              leaveScreen();
          }}
        >
          {children}
        </main>
        {neighbours ? (
          <nav className="contents" aria-label={t.zapping}>
            {neighbours.map(({ href, title }, i) => {
              const side = i ? 'right' : 'left';
              return (
                <Link
                  key={side}
                  href={href}
                  replace
                  scroll={false}
                  className={`arrow arrow-${side} zap`}
                  aria-label={`${i ? t.nextChannel : t.previousChannel} : ${title}`}
                  onPointerEnter={() => playSound('hover')}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                    event.preventDefault();
                    void zap(i ? 1 : -1);
                  }}
                >
                  <PageArrow side={side} />
                </Link>
              );
            })}
          </nav>
        ) : null}
        {launched ? (
          <nav className="home-corner" aria-label={t.actions}>
            <Tongue />
            <a className="round home-button" {...back}>
              <HouseIcon />
              <span className="sr-only">
                {t.home}, {t.homeHint}
              </span>
            </a>
          </nav>
        ) : (
          <nav className="actions" aria-label={t.actions}>
            <Wave />
            <a className="pill" {...back}>
              {t.menu}
            </a>
            <Clock lang={lang} />
            {secondary ? (
              <a
                className="pill"
                href={secondary.href}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  leaveScreen();
                  playSound('click');
                  router.push(secondary.href, { scroll: false });
                }}
              >
                {secondary.label}
              </a>
            ) : null}
            {action ? <ActionButton lang={lang} action={action} /> : null}
          </nav>
        )}
      </div>
    </div>
  );
}

function ActionButton({ lang, action }: { lang: Lang; action: Action }) {
  const t = getDictionary(lang);
  if (action.kind === 'soon') {
    // TODO : quand la chaîne ouvrira, passer son `start` de 'soon' à 'page' dans src/data/channels.ts.
    return (
      <button type="button" className="pill pill-soon" disabled>
        {t.soon}
      </button>
    );
  }
  if (action.kind === 'site') {
    return (
      <a
        className="pill pill-start"
        href={action.href}
        target="_blank"
        rel="noopener"
        onPointerEnter={() => playSound('hover')}
        onClick={(event) => {
          playSound('start');
          releaseMouseFocus(event);
        }}
      >
        {t.start}
        <ExternalIcon />
        <span className="sr-only">({t.newTab})</span>
      </a>
    );
  }
  if (action.kind !== 'game') return <ActionLink lang={lang} action={action} />;
  return (
    <Link
      className="pill pill-start"
      href={action.game.href}
      scroll={false}
      onPointerEnter={() => playSound('hover')}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        leaveScreen();
        playSound('start');
        if (motionReduced()) return;
        event.preventDefault();
        launchGame(action.game);
      }}
    >
      {t.start}
    </Link>
  );
}

/** Lien vers le projet ou le formulaire, dans la barre et dans la page. */
function ActionLink({ lang, action }: { lang: Lang; action: MainAction }) {
  const t = getDictionary(lang);
  if (action.kind === 'install') {
    return (
      <a className="pill pill-start" href="#installer" onClick={() => playSound('click')}>
        {t.install}
      </a>
    );
  }
  if (action.kind === 'contact') {
    return (
      <Link
        className="pill pill-start"
        href={screenPath('contact', lang)}
        scroll={false}
        onPointerEnter={() => playSound('hover')}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          leaveScreen();
          playSound('open');
        }}
      >
        {action.label[lang]}
      </Link>
    );
  }
  return (
    <a
      className="pill pill-start"
      href={action.href}
      target="_blank"
      rel="noopener"
      onPointerEnter={() => playSound('hover')}
      onClick={(event) => {
        playSound('click');
        releaseMouseFocus(event);
      }}
    >
      {action.label[lang]}
      <ExternalIcon />
      <span className="sr-only">({t.newTab})</span>
    </a>
  );
}
