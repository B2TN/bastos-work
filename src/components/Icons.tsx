import type { SkillIcon } from '@/data/skills';

/** Icônes originales, trait de 2 sur une grille de 24. */
const glyphs: Record<SkillIcon, string> = {
  web: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
  agent: 'M12 6V3M7 7h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3M9 12v2M15 12v2',
  tv: 'M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M8 21h8',
  game: 'M7 7h10a5 5 0 0 1 4 8c-1 2-3 2-4 0l-1-1H8l-1 1c-1 2-3 2-4 0a5 5 0 0 1 4-8M8 9.5v3M6.5 11h3M16 10v.01M18 12v.01',
  windows:
    'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 9h18M6 6.5v.01M9 6.5v.01',
};

export function SkillGlyph({ icon, color = 'currentColor' }: { icon: SkillIcon; color?: string }) {
  return (
    <path
      d={glyphs[icon]}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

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

/**
 * Marque Bastos Dev : un B plein. Le ventre du haut est un écran, celui du bas un chevron de terminal.
 * Même tracé que public/favicon.svg et que MARK dans video/src/about.tsx.
 */
export function Mark({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" className="mark">
      <path
        d="M14 8H35C47 8 53 14 53 22.500 53 27.500 50.500 31 46.500 33 52 35 55.500 39.500 55.500 45.500 55.500 55 48 60 37 60H14Z"
        fill="currentColor"
      />
      <rect x="25" y="17" width="16" height="9" rx="3" className="mark-hole" />
      <path d="M26 39L34 45.500 26 52" className="mark-chevron" />
    </svg>
  );
}
