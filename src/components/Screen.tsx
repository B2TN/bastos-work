'use client';

import { animate } from 'motion/mini';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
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
  type OriginId,
} from '@/lib/navigation';
import { motionReduced, setPrefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { setCovered } from '@/lib/stage';
import { Clock } from './Clock';
import { ExternalIcon } from './Icons';
import { Wave } from './Wave';

const EASE = [0.32, 0.72, 0, 1] as const;

/** Écran réduit à la taille de la case d'où il sort. */
function collapsed(rect: DOMRect) {
  const { innerWidth: width, innerHeight: height } = window;
  const x = rect.x + rect.width / 2 - width / 2;
  const y = rect.y + rect.height / 2 - height / 2;
  const scale = Math.max(rect.width / width, rect.height / height);
  const radius = Math.min(42, rect.width / 2);
  return {
    clip: `inset(${rect.top}px ${width - rect.right}px ${height - rect.bottom}px ${rect.left}px round ${radius}px)`,
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
  };
}
/** Après un clic à la souris, le contour de focus ne reste pas sur le bouton. Au clavier, rien ne change. */
const releaseMouseFocus = (event: MouseEvent<HTMLElement>) => {
  if (event.detail > 0) event.currentTarget.blur();
};
/** Champs où Échap doit d'abord quitter la saisie. */
const TEXT_FIELD = 'textarea, input:not([type=checkbox], [type=radio], [type=range])';

const OPEN = { clip: 'inset(0px 0px 0px 0px round 0px)', transform: 'translate(0px, 0px) scale(1)' };

/** Bouton de droite : « Démarrer » mène à la page détaillée, les autres au projet lui-même. */
type Action = MainAction | { kind: 'start'; href: string };

interface Props {
  lang: Lang;
  origin: OriginId;
  /** `null` : l'écran n'a pas de second bouton. */
  action?: Action | null;
  /** Écran de lancement : le film occupe tout, sans défilement. */
  immersive?: boolean;
  /** Lien secondaire de la barre, par exemple « Paramètres » depuis une page légale. */
  secondary?: { href: string; label: string };
  accent?: string;
  children: ReactNode;
}

export function Screen({
  lang,
  origin,
  action = null,
  immersive = false,
  secondary,
  accent,
  children,
}: Props) {
  const t = getDictionary(lang);
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    rememberOrigin(origin);
    if (origin === 'contact') setPrefs({ mailSeen: true });
    // Le focus va au titre ; à l'arrivée directe, à la zone qui défile, pour que les flèches la fassent défiler.
    root.current?.querySelector<HTMLElement>(isFirstLoad() ? 'main' : 'h1')?.focus({ preventScroll: true });

    const rect = recentOrigin(origin);
    const animations: ReturnType<typeof animate>[] = [];
    const animated = root.current && inner.current && veil.current && !motionReduced();
    if (animated && rect && root.current && inner.current && veil.current) {
      const from = collapsed(rect);
      const options = { duration: 0.6, ease: EASE };
      const reveal = animate(root.current, { clipPath: [from.clip, OPEN.clip] }, options);
      animations.push(
        reveal,
        animate(inner.current, { transform: [from.transform, OPEN.transform] }, options),
        // La case blanchit en grandissant, puis l'écran sort du blanc.
        animate(
          veil.current,
          { opacity: [0, 1, 1, 0] },
          { duration: 0.95, times: [0, 0.3, 0.5, 1], ease: 'linear' },
        ),
      );
      void reveal.finished.then(() => {
        if (!closing.current && root.current) {
          root.current.style.clipPath = '';
          setCovered(true);
        }
      });
    } else {
      setCovered(true);
      if (animated && veil.current && !isFirstLoad()) {
        animations.push(animate(veil.current, { opacity: [1, 0] }, { duration: 0.45, ease: 'linear' }));
      }
    }
    return () => {
      animations.forEach((animation) => animation.cancel());
      setCovered(false);
    };
  }, [origin]);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    playSound('close');
    const target = originElement(origin);
    if (target && root.current && inner.current && veil.current && !motionReduced()) {
      setCovered(false);
      target.scrollIntoView({ block: 'nearest' });
      const to = collapsed(target.getBoundingClientRect());
      const options = { duration: 0.4, ease: EASE };
      await Promise.all([
        animate(root.current, { clipPath: [OPEN.clip, to.clip] }, options).finished,
        animate(inner.current, { transform: [OPEN.transform, to.transform] }, options).finished,
        animate(veil.current, { opacity: [0, 1] }, { duration: 0.22, ease: 'linear' }).finished,
      ]);
    }
    if (openedFromMenu()) router.back();
    else router.push(home(lang), { scroll: false });
  }, [lang, origin, router]);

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

  return (
    <div
      ref={root}
      className={immersive ? 'screen screen-immersive' : 'screen'}
      style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}
    >
      <div ref={inner} className="screen-inner">
        <main
          id="contenu"
          tabIndex={-1}
          className="screen-scroll"
          onClick={(event) => {
            // Tout lien interne suivi depuis cet écran change la nature du retour.
            if (event.target instanceof Element && event.target.closest('a[href^="/"]')) leaveScreen();
          }}
        >
          {children}
        </main>
        <nav className="actions" aria-label={t.actions}>
          <Wave />
          <a
            className="pill"
            href={home(lang)}
            onPointerEnter={() => playSound('hover')}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              void close();
            }}
          >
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
      </div>
      <div ref={veil} className="veil" aria-hidden="true" />
    </div>
  );
}

function ActionButton({ lang, action }: { lang: Lang; action: Action }) {
  const t = getDictionary(lang);
  if (action.kind !== 'start') return <ActionLink lang={lang} action={action} />;
  return (
    <Link
      className="pill pill-start"
      href={action.href}
      scroll={false}
      onPointerEnter={() => playSound('hover')}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        leaveScreen();
        playSound('start');
      }}
    >
      {t.start}
    </Link>
  );
}

/** Lien vers le projet ou le formulaire, dans la barre et dans la page. */
export function ActionLink({ lang, action }: { lang: Lang; action: MainAction }) {
  const t = getDictionary(lang);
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
