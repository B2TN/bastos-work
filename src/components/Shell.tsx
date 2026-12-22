'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { site } from '@/config/site';
import { getDictionary } from '@/i18n/dictionary';
import { home, type Lang } from '@/i18n/routes';
import { arrowDirection, markHydrated, nearest, originElement } from '@/lib/navigation';
import { useFinePointer, usePrefs, useReduced, watchEnvironment } from '@/lib/prefs';
import { initSound, playSound } from '@/lib/sound';
import { BottomBar } from './BottomBar';
import { ConsentBanner } from './Consent';

const HandCursor = dynamic(() => import('./HandCursor'), { ssr: false });

const center = (element: Element) => {
  const box = element.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Le menu reste monté en permanence ; chaque page s'ouvre par-dessus, comme une chaîne. */
export function Shell({ lang, grid, children }: { lang: Lang; grid: ReactNode; children: ReactNode }) {
  const t = getDictionary(lang);
  const isHome = usePathname() === home(lang);
  const wasHome = useRef(isHome);
  const menu = useRef<HTMLDivElement>(null);
  const { cursor } = usePrefs();
  const finePointer = useFinePointer();
  const reduced = useReduced();
  // Un seul h1 par page : celui de l'écran ouvert, sinon le nom sur le cartouche.
  const Title = isHome ? 'h1' : 'p';

  useEffect(() => {
    markHydrated();
    const stopSound = initSound();
    const stopWatching = watchEnvironment();
    const live = setTimeout(() => document.documentElement.setAttribute('data-live', ''), 1000);
    return () => {
      clearTimeout(live);
      stopSound();
      stopWatching();
    };
  }, []);

  // Retour au menu : le focus revient sur la chaîne qu'on vient de quitter.
  useEffect(() => {
    if (isHome && !wasHome.current) originElement()?.focus({ preventScroll: true });
    wasHome.current = isHome;
  }, [isHome]);

  useEffect(() => {
    if (!isHome) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const direction = arrowDirection[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const items = [...(menu.current?.querySelectorAll<HTMLElement>('[data-nav]') ?? [])].filter(
        (item) => !item.closest('[inert]'),
      );
      const current = items.find((item) => item === document.activeElement);
      const others = items.filter((item) => item !== current);
      const target = current ? others[nearest(center(current), others.map(center), direction)] : items[0];
      event.preventDefault();
      if (!target) return;
      target.focus();
      playSound('hover');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isHome]);

  return (
    <>
      <a className="skip" href="#contenu">
        {t.skip}
      </a>
      <div ref={menu} className="menu" inert={!isHome}>
        <div
          role={isHome ? 'main' : undefined}
          id={isHome ? 'contenu' : undefined}
          className="menu-main"
          tabIndex={-1}
        >
          <div className="plate">
            <Title className="plate-name">{site.owner}</Title>
            <p className="plate-role">{t.tagline}</p>
          </div>
          <p className="sr-only">{t.menuHelp}</p>
          <noscript>
            <p className="noscript">{t.noscript}</p>
          </noscript>
          {grid}
        </div>
        <BottomBar lang={lang} />
      </div>
      {children}
      <ConsentBanner lang={lang} />
      {cursor && finePointer && !reduced ? <HandCursor /> : null}
    </>
  );
}
