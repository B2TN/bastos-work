'use client';

import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/i18n/routes';
import { useReduced } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { usePlaying } from '@/lib/stage';
import { Art, Small } from './parts';

/** Durée d'une chaîne avant de zapper tout seul. */
const STAY = 4600;

/** La télé du salon : ses chaînes sont les vraies captures de l'application. Elle zappe seule, ou aux boutons. */
export function AeroTv({ shots, lang }: { shots: { src: string; name: string }[]; lang: Lang }) {
  const fr = lang === 'fr';
  const box = useRef<HTMLDivElement>(null);
  const seen = usePlaying(box, 'screen');
  const reduced = useReduced();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const zap = (step: number) => setIndex((current) => (current + step + shots.length) % shots.length);

  useEffect(() => {
    if (!seen || paused) return;
    // La chaîne suivante est chargée pendant que l'on regarde celle-ci.
    new Image().src = shots[(index + 1) % shots.length]!.src;
    const timer = setTimeout(() => setIndex((index + 1) % shots.length), STAY);
    return () => clearTimeout(timer);
  }, [seen, paused, index, shots]);

  const shot = shots[index]!;
  const press = (step: number) => () => {
    zap(step);
    setPaused(true);
    playSound('click');
  };
  return (
    <div
      ref={box}
      className="aero-tv"
      role="group"
      aria-label={fr ? 'La télé du salon' : 'The living room TV'}
    >
      <div className="aero-box">
        <div className="aero-screen scan">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={shot.src} src={shot.src} width={1280} height={720} alt="" />
          {reduced ? null : <i key={`neige-${index}`} className="aero-snow" />}
          <span key={`numero-${index}`} className="aero-number" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <Small name="tele">
          <Art name="tele" width={1200} height={1020} className="aero-set" eager />
        </Small>
      </div>
      <div className="aero-remote">
        <button type="button" onClick={press(-1)} aria-label={fr ? 'Chaîne précédente' : 'Previous channel'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16 4L6 12 16 20Z" />
          </svg>
        </button>
        <p>{shot.name}</p>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={
            paused
              ? fr
                ? 'Zapper tout seul'
                : 'Zap by itself'
              : fr
                ? 'Rester sur cette chaîne'
                : 'Stay on this channel'
          }
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={paused ? 'M7 4L19 12 7 20Z' : 'M6 4H10V20H6ZM14 4H18V20H14Z'} />
          </svg>
        </button>
        <button type="button" onClick={press(1)} aria-label={fr ? 'Chaîne suivante' : 'Next channel'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 4L18 12 8 20Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
