'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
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
  type OriginId,
} from '@/lib/navigation';
import { launchGame, type Game } from '@/lib/boot';
import { motionReduced, setPrefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { setCovered } from '@/lib/stage';
import { Clock } from './Clock';
import { ExternalIcon, HouseIcon } from './Icons';
import { Wave } from './Wave';

const EASE = 'cubic-bezier(0.45, 0, 0.15, 1)';

/** Ce qui doit revenir à la case : l'image du film à l'écran, ou l'écran entier sur une page détaillée. */
function stageRect(root: HTMLElement) {
  const film = root.querySelector('.launch-film')?.getBoundingClientRect();
  if (film) return { x: film.x, y: film.y, width: film.width, height: film.height };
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
/** Champs où Échap doit d'abord quitter la saisie. */
const TEXT_FIELD = 'textarea, input:not([type=checkbox], [type=radio], [type=range])';

/**
 * Bouton de droite.
 * `game` : « Démarrer » lance la page de la chaîne comme un jeu. `site` : « Démarrer » ouvre directement le projet.
 * `soon` : la chaîne n'est pas encore ouverte.
 */
type Action = MainAction | { kind: 'game'; game: Game } | { kind: 'site'; href: string } | { kind: 'soon' };

interface Props {
  lang: Lang;
  origin: OriginId;
  /** `null` : l'écran n'a pas de second bouton. */
  action?: Action | null;
  /** Écran de lancement : le film occupe tout, sans défilement. */
  immersive?: boolean;
  /** Page lancée comme un jeu : plein écran, sans barre, une petite maison en bas à gauche. */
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
          onClick={(event) => {
            // Tout lien interne suivi depuis cet écran change la nature du retour.
            if (event.target instanceof Element && event.target.closest('a[href^="/"]:not([download])'))
              leaveScreen();
          }}
        >
          {children}
        </main>
        {launched ? (
          <nav className="home-corner" aria-label={t.actions}>
            <a className="home-button" {...back}>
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
