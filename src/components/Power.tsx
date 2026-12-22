'use client';

import { useEffect, useRef } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { setPower, usePower } from '@/lib/power';
import { motionReduced } from '@/lib/prefs';
import { playSound } from '@/lib/sound';

/** Durée de l'ouverture du tube, voir `.power` dans globals.css. */
const OPENING = 1150;
const FADE = 260;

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
      <div className="power-half" />
      <div className="power-half" />
      <div className="power-line" />
      <button
        ref={button}
        type="button"
        className="power-button"
        disabled={power === 'on'}
        onClick={() => {
          setPower('starting');
          playSound('power');
        }}
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path d="M24 7v16M14.500 12.500a15 15 0 1 0 19 0" />
        </svg>
        <span>{t.powerOn}</span>
      </button>
    </div>
  );
}
