'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import { home, type Lang } from '@/i18n/routes';
import { arrowDirection, markHydrated, nearest, originElement } from '@/lib/navigation';
import { watchEnvironment } from '@/lib/prefs';
import { initSound, playSound } from '@/lib/sound';
import { setLive } from '@/lib/stage';
import { usePower } from '@/lib/power';
import { Boot } from './Boot';
import { BottomBar } from './BottomBar';
import { ConsentBanner } from './Consent';
import { HandCursor } from './HandCursor';
import { Power } from './Power';
import { Tube } from './Tube';

const center = (element: Element) => {
  const box = element.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Le menu reste monté en permanence ; chaque page s'ouvre par-dessus, comme une chaîne. */
export function Shell({ lang, grid, children }: { lang: Lang; grid: ReactNode; children: ReactNode }) {
  const t = getDictionary(lang);
  const isHome = usePathname() === home(lang);
  const power = usePower();
  const dark = isHome && power === 'off';
  const wasHome = useRef(isHome);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    markHydrated();
    // Repère pour les tests : la page répond au clavier et à la souris.
    document.documentElement.dataset.ready = '';
    const stopSound = initSound();
    const stopWatching = watchEnvironment();
    return () => {
      stopSound();
      stopWatching();
    };
  }, []);

  // Écran éteint : aucune vidéo ne se charge avant l'allumage.
  useEffect(() => {
    if (dark) return;
    const live = setTimeout(setLive, 1000);
    return () => clearTimeout(live);
  }, [dark]);

  // Le tube vient de s'ouvrir : le clavier part du menu.
  useEffect(() => {
    if (power === 'starting')
      menu.current?.querySelector<HTMLElement>('#contenu')?.focus({ preventScroll: true });
  }, [power]);

  // Retour au menu : le focus revient sur la chaîne qu'on vient de quitter.
  useEffect(() => {
    if (isHome && !wasHome.current) originElement()?.focus({ preventScroll: true });
    wasHome.current = isHome;
  }, [isHome]);

  useEffect(() => {
    if (!isHome || dark) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const direction = arrowDirection[event.key];
      if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const items = [...(menu.current?.querySelectorAll<HTMLElement>('[data-nav]') ?? [])].filter(
        (item) => !item.closest('[inert]') && !item.matches(':disabled'),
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
  }, [isHome, dark]);

  return (
    <>
      <a className="skip" href="#contenu">
        {t.skip}
      </a>
      <div ref={menu} className="menu" inert={!isHome || dark}>
        <div
          role={isHome ? 'main' : undefined}
          id={isHome ? 'contenu' : undefined}
          className="menu-main"
          tabIndex={-1}
        >
          {/* Rien n'est affiché en haut du menu ; le titre reste pour les lecteurs d'écran et les moteurs. */}
          {isHome ? <h1 className="sr-only">{t.menuTitle}</h1> : null}
          <p className="sr-only">{t.menuHelp}</p>
          <noscript>
            <p className="noscript">{t.noscript}</p>
          </noscript>
          {grid}
        </div>
        <BottomBar lang={lang} />
      </div>
      {children}
      {isHome ? <Power lang={lang} /> : null}
      <Boot lang={lang} />
      <ConsentBanner lang={lang} />
      <Tube />
      <HandCursor />
    </>
  );
}
