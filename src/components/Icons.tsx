function Icon({ d, size = 24 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Enveloppe gris-bleu, cachetée de cire. */
export const EnvelopeIcon = () => (
  <svg viewBox="0 0 72 56" aria-hidden="true" focusable="false" className="envelope">
    <defs>
      <linearGradient id="mail-body" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#dfe7eb" />
        <stop offset="1" stopColor="#8fa3ae" />
      </linearGradient>
      <linearGradient id="mail-flap" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#b9c8d0" />
      </linearGradient>
    </defs>
    <rect x="3" y="6" width="66" height="48" rx="11" fill="#1c2b36" opacity="0.22" />
    <rect x="3" y="3" width="66" height="48" rx="11" fill="url(#mail-body)" />
    <path d="M7 47L27 28M65 47L45 28" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
    <path
      d="M8 5h56c4 0 5 4 2 7L43 32c-4 4-10 4-14 0L6 12C3 9 4 5 8 5Z"
      fill="url(#mail-flap)"
      stroke="#fff"
      strokeWidth="2"
    />
    <circle cx="36" cy="31" r="7.5" fill="#c8402a" stroke="#fff" strokeWidth="2" />
  </svg>
);
export const ExternalIcon = () => (
  <Icon size={18} d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
);
/** Flèche de page : triangle bleu serti d'argent, cerné de gris pour rester visible sur le fond clair. */
export const PageArrow = ({ side }: { side: 'left' | 'right' }) => (
  <svg viewBox="0 0 48 68" aria-hidden="true" focusable="false">
    <g transform={side === 'left' ? 'translate(48 0) scale(-1 1)' : undefined}>
      <path className="arrow-rim" d="M12 12L37 34 12 56Z" />
      <path className="arrow-metal" d="M12 12L37 34 12 56Z" />
      <path className="arrow-body" d="M12 12L37 34 12 56Z" />
      <path className="arrow-shine" d="M12.500 15L29 29.500 12.500 33Z" />
    </g>
  </svg>
);

/** Maison du bouton Home : un toit, une porte, dessinés d'un seul bloc. */
export const HouseIcon = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path d="M16 4L29 16H25V28H19V20H13V28H7V16H3Z" fill="currentColor" />
  </svg>
);

const HELLO =
  'M62 12A24 24 0 0 1 86 36V104C100 96 116 92 134 92A76 76 0 0 1 134 244C80 244 38 212 38 160V36A24 24 0 0 1 62 12ZM112 138A12 15 0 1 0 112 168A12 15 0 1 0 112 138ZM164 138A12 15 0 1 0 164 168A12 15 0 1 0 164 138ZM104 186A6 6 0 0 1 115 183C124 199 152 199 161 183A6 6 0 0 1 172 186C162 216 114 216 104 186Z';
/**
 * Marque de bastos.work : un petit personnage qui lève le bras pour saluer, et dont le corps est un b.
 * Même tracé que public/favicon.svg, la piste E de logos/planche.mjs et MARK dans video/src/about.tsx.
 */
export function Mark({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="4 8 240 240"
      aria-hidden="true"
      focusable="false"
      className="mark"
    >
      <path d={HELLO} fillRule="evenodd" fill="currentColor" />
    </svg>
  );
}
