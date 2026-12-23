import { useId } from 'react';

/** La même barre, réduite à sa languette de gauche : elle porte le bouton Home sur les pages lancées. */
export function Tongue() {
  const id = useId();
  const curve = 'M0 5H128C214 5 206 160 300 160';
  return (
    <svg
      className="wave"
      viewBox="0 0 300 150"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--bar-top)" />
          <stop offset="0.42" stopColor="var(--bar-mid)" />
          <stop offset="1" stopColor="var(--bar-low)" />
        </linearGradient>
      </defs>
      <path d={`${curve}H0Z`} fill={`url(#${id})`} />
      <path d={curve} className="wave-low" transform="translate(-4 9)" />
      <path d={curve} className="wave-glow" transform="translate(-2 5)" />
      <path d={curve} className="wave-line" />
    </svg>
  );
}

/** Barre argentée : haute sur les côtés, creusée au centre. La même au menu et sur chaque écran. */
export function Wave() {
  const id = useId();
  const curve = 'M0 5H165C262 5 250 52 352 52H648C750 52 738 5 835 5H1000';
  return (
    <svg
      className="wave"
      viewBox="0 0 1000 150"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--bar-top)" />
          <stop offset="0.42" stopColor="var(--bar-mid)" />
          <stop offset="1" stopColor="var(--bar-low)" />
        </linearGradient>
      </defs>
      <path d={`${curve}V150H0Z`} fill={`url(#${id})`} />
      <path d={curve} className="wave-low" transform="translate(0 9)" />
      <path d={curve} className="wave-glow" transform="translate(0 5)" />
      <path d={curve} className="wave-line" />
    </svg>
  );
}
