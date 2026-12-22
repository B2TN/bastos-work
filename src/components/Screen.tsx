'use client';

import { animate } from 'motion/mini';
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
import type { StartAction } from '@/data/channels';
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
import { ExternalIcon } from './Icons';

const EASE = [0.32, 0.72, 0, 1] as const;

/** Écran réduit à la taille de la case d'où il sort. */
function collapsed(rect: DOMRect) {
  const { innerWidth: width, innerHeight: height } = window;
  const x = rect.x + rect.width / 2 - width / 2;
  const y = rect.y + rect.height / 2 - height / 2;
  const scale = Math.max(rect.width / width, rect.height / height);
  const radius = Math.min(28, rect.width / 2);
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

interface Props {
  lang: Lang;
  origin: OriginId;
  /** `null` : l'écran n'a pas de second bouton. */
  start?: StartAction | null;
  /** Lien secondaire de la barre, par exemple « Paramètres » depuis une page légale. */
  secondary?: { href: string; label: string };
  accent?: string;
  children: ReactNode;
}

export function Screen({ lang, origin, start = null, secondary, accent, children }: Props) {
  const t = getDictionary(lang);
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const html = document.documentElement;
    const cover = () => html.setAttribute('data-covered', '');
    rememberOrigin(origin);
    if (origin === 'contact') setPrefs({ mailSeen: true });
    // Le focus va au titre ; à l'arrivée directe, à la zone qui défile, pour que les flèches la fassent défiler.
    root.current?.querySelector<HTMLElement>(isFirstLoad() ? 'main' : 'h1')?.focus({ preventScroll: true });

    const rect = recentOrigin(origin);
    const animations: ReturnType<typeof animate>[] = [];
    if (rect && root.current && inner.current && !motionReduced()) {
      const from = collapsed(rect);
      const options = { duration: 0.52, ease: EASE };
      const reveal = animate(root.current, { clipPath: [from.clip, OPEN.clip] }, options);
      animations.push(
        reveal,
        animate(inner.current, { transform: [from.transform, OPEN.transform] }, options),
      );
      void reveal.finished.then(() => {
        if (!closing.current && root.current) {
          root.current.style.clipPath = '';
          cover();
        }
      });
    } else {
      cover();
    }
    return () => {
      animations.forEach((animation) => animation.cancel());
      html.removeAttribute('data-covered');
    };
  }, [origin]);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    playSound('close');
    const target = originElement(origin);
    if (target && root.current && inner.current && !motionReduced()) {
      document.documentElement.removeAttribute('data-covered');
      target.scrollIntoView({ block: 'nearest' });
      const to = collapsed(target.getBoundingClientRect());
      const options = { duration: 0.4, ease: EASE };
      await Promise.all([
        animate(root.current, { clipPath: [OPEN.clip, to.clip] }, options).finished,
        animate(inner.current, { transform: [OPEN.transform, to.transform] }, options).finished,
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
    <div ref={root} className="screen" style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}>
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
          {start ? <StartButton lang={lang} start={start} /> : null}
        </nav>
      </div>
    </div>
  );
}

function StartButton({ lang, start }: { lang: Lang; start: StartAction }) {
  const t = getDictionary(lang);
  const router = useRouter();
  if (start.kind === 'soon') {
    return (
      <button type="button" className="pill pill-start" disabled>
        {t.soon}
      </button>
    );
  }
  if (start.kind === 'contact') {
    const href = screenPath('contact', lang);
    return (
      <a
        className="pill pill-start"
        href={href}
        onPointerEnter={() => playSound('hover')}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          leaveScreen();
          playSound('open');
          router.push(href, { scroll: false });
        }}
      >
        {start.label[lang]}
      </a>
    );
  }
  return (
    <a
      className="pill pill-start"
      href={start.href}
      target="_blank"
      rel="noopener"
      onPointerEnter={() => playSound('hover')}
      onClick={(event) => {
        playSound('click');
        releaseMouseFocus(event);
      }}
    >
      {t.start}
      <ExternalIcon />
      <span className="sr-only">({t.newTab})</span>
    </a>
  );
}
