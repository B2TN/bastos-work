'use client';

import { useState, type ReactNode } from 'react';
import { playSound } from '@/lib/sound';

/** Pistes de cuivre : les mêmes que TRACES dans video/src/site.tsx. La lumière y court, l'une après l'autre. */
const PULSES = [
  'M170 124H206L218 136V150',
  'M170 136H196L214 154H222',
  'M282 146H312L322 134H344',
  'M282 160H318L330 172H350',
  'M240 178V196L228 208H178',
  'M258 178V204H330L344 194',
  'M160 160V186H176',
];

/** La console ouverte, en marche. Chaque repère fait approcher la caméra de sa pièce ; un second clic recule. */
export function KitBoard({
  parts,
  children,
}: {
  parts: { ref: string; x: number; y: number; name: string }[];
  children: ReactNode;
}) {
  const [near, setNear] = useState<string | null>(null);
  const part = parts.find(({ ref }) => ref === near);
  return (
    <figure className="kit-board scan">
      <div
        className="kit-camera"
        data-near={near ?? undefined}
        style={part && { transform: `scale(2.1) translate(${50 - part.x}%, ${50 - part.y}%)` }}
      >
        {children}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/pages/helice.webp" width={260} height={260} alt="" className="kit-fan" />
        <svg viewBox="0 12 480 270" className="kit-pulses" aria-hidden="true">
          {PULSES.map((d, i) => (
            <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * -0.36}s` }} />
          ))}
          <circle cx="352" cy="222" r="7" className="kit-led" />
          <circle cx="176" cy="176" r="9" className="kit-beat" />
          <circle cx="196" cy="196" r="9" className="kit-beat" />
        </svg>
        {parts.map(({ ref, x, y, name }) => (
          <button
            key={ref}
            type="button"
            aria-pressed={near === ref}
            aria-label={`${ref}. ${name}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            onClick={() => {
              playSound('click');
              setNear(near === ref ? null : ref);
            }}
          >
            {ref}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">{part?.name}</figcaption>
    </figure>
  );
}
