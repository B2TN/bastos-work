'use client';

import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { setPrefs, usePrefs } from '@/lib/prefs';
import { playSound, useMusicPlaying, wasMusicPlaying } from '@/lib/sound';

/** Témoin de la musique : ses barres bougent quand on l'entend. Il sert aussi de bouton marche / arrêt. */
export function MusicSign({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).settings;
  const { music, volume } = usePrefs();
  const playing = useMusicPlaying() && volume > 0;
  const state = !music ? 'off' : playing ? 'on' : 'waiting';
  return (
    <button
      type="button"
      className="music"
      data-state={state}
      aria-label={t.music}
      aria-pressed={music}
      title={{ on: t.musicOn, off: t.musicOff, waiting: t.musicWaiting }[state]}
      onClick={() => {
        // Le premier geste lance la musique : il ne doit pas la couper aussitôt.
        if (music && !wasMusicPlaying()) return;
        setPrefs({ music: !music });
        playSound('click');
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M9 17.500V5l10-2v12.500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <ellipse cx="6.300" cy="17.800" rx="3.300" ry="2.700" fill="currentColor" />
        <ellipse cx="16.300" cy="15.800" rx="3.300" ry="2.700" fill="currentColor" />
        {music ? null : <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />}
      </svg>
      <span className="music-bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}
