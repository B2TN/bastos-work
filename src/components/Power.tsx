'use client';

import { useEffect, useRef } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { setPower, usePower } from '@/lib/power';
import { motionReduced } from '@/lib/prefs';
import { playSound } from '@/lib/sound';

/** Durée de l'ouverture du tube, voir `.power` dans globals.css. */
const OPENING = 2100;
const FADE = 260;

/** Images des cases décodées avant l'ouverture, pour qu'elles naissent avec le décor. On n'attend pas plus de 0,6 s. */
const picturesReady = () =>
  Promise.race([
    Promise.allSettled(
      [...document.querySelectorAll<HTMLImageElement>('.menu .tile img')].map((image) => image.decode()),
    ),
    new Promise((resolve) => setTimeout(resolve, 600)),
  ]);

/**
 * Télévision éteinte à l'arrivée sur le menu. Le bouton l'allume et, du même geste, autorise le son.
 * Toujours présent dans le HTML mais masqué : `data-power="off"`, posé avant l'affichage, le montre.
 */
export function Power({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  const power = usePower();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (power === 'off') button.current?.focus({ preventScroll: true });
    if (power !== 'starting') return;
    const timer = setTimeout(() => setPower('on'), motionReduced() ? FADE : OPENING);
    return () => clearTimeout(timer);
  }, [power]);

  return (
    <div className="power">
      <div className="power-flash" />
      <div className="power-line" />
      <button
        ref={button}
        type="button"
        className="power-button"
        disabled={power === 'on'}
        onClick={() => {
          playSound('power');
          void picturesReady().then(() => setPower('starting'));
        }}
      >
        {/* Bouton de façade : pastille de plastique blanc, anneau de lumière rouge en veille, vert à l'appui. */}
        <span className="power-ring">
          <span className="power-cap">
            <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <path d="M24 8v15M15 13.500a14 14 0 1 0 18 0" />
            </svg>
          </span>
        </span>
        <span>{t.powerOn}</span>
      </button>
    </div>
  );
}
