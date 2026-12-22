import gsap from 'gsap';
import { useId, type ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/** Boîte à outils commune : temps, courbes et formes « bonbon ». Toutes les scènes sont en 1280 × 720. */
export const W = 1280;
export const H = 720;
/** Durée d'une scène de film, en secondes. À garder égale à FILM_SCENE dans src/data/channels.ts. */
export const SCENE = 4.5;
/** Durée d'une miniature. Tout ce qui y bouge a une période qui divise 5 s : la boucle est invisible. */
export const LOOP = 5;

export const useTime = () => useCurrentFrame() / useVideoConfig().fps;

export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const TAU = Math.PI * 2;
/** Oscillation douce entre -1 et 1. */
export const wave = (t: number, period: number, phase = 0) => Math.sin((t / period + phase) * TAU);

const eases = new Map<string, (n: number) => number>();
/** Progression de 0 à 1 entre `start` et `start + length`, avec une courbe GSAP. */
export function at(t: number, start: number, length = 0.6, ease = 'back.out(1.7)') {
  let curve = eases.get(ease);
  if (!curve) {
    curve = gsap.parseEase(ease) as (n: number) => number;
    eases.set(ease, curve);
  }
  return curve(clamp((t - start) / length));
}
/** 0 → 1 → 0 : une pression, un éclat. */
export const pulse = (t: number, start: number, length = 0.4) =>
  Math.sin(clamp((t - start) / length) * Math.PI);
/** Position dans une boucle décalée, de 0 à 1. */
export const cycle = (t: number, period: number, phase = 0) => (((t / period + phase) % 1) + 1) % 1;
/** Hauteur d'un rebond : 0 au sol, 1 au sommet. */
export const hop = (k: number) => 4 * k * (1 - k);
/** Paupière : 1 ouverte, 0 fermée. */
export const blink = (t: number, period = 2.5, phase = 0) => {
  const k = cycle(t, period, phase) * period;
  return k > 0.16 ? 1 : 1 - Math.sin((k / 0.16) * Math.PI) * 0.92;
};

const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const blend = (a: string, b: string, k: number) => {
  const [from, to] = [parse(a), parse(b)];
  return `#${from
    .map((n, i) =>
      Math.round(mix(n, to[i] ?? 0, k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};
export const tint = (c: string, k: number) => blend(c, '#ffffff', k);
export const shade = (c: string, k: number) => blend(c, '#23405e', k);

/** Les blancs restent blancs : à peine ombrés, sinon ils virent au gris. */
const isPale = (c: string) => parse(c).every((n) => n > 226);

const useKey = () => `k${useId().replace(/[^a-z0-9]/gi, '')}`;

export function G({
  x = 0,
  y = 0,
  s = 1,
  sx = s,
  sy = s,
  r = 0,
  o = 1,
  children,
}: {
  x?: number;
  y?: number;
  s?: number;
  sx?: number;
  sy?: number;
  r?: number;
  o?: number;
  children?: ReactNode;
}) {
  if (o <= 0.002 || sx === 0 || sy === 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`} opacity={o < 1 ? o : undefined}>
      {children}
    </g>
  );
}

export function Vertical({ id, stops }: { id: string; stops: [number, string, number?][] }) {
  return (
    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </linearGradient>
  );
}

/** Ombre de contact, sans filtre de flou. */
export function Shadow({
  x = 0,
  y = 0,
  w,
  h = w * 0.16,
  o = 0.26,
  c = '#2c5a7c',
}: {
  x?: number;
  y?: number;
  w: number;
  h?: number;
  o?: number;
  c?: string;
}) {
  const id = useKey();
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c} stopOpacity={o} />
        <stop offset="0.55" stopColor={c} stopOpacity={o * 0.55} />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
      <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={`url(#${id})`} />
    </>
  );
}

/** Bloc de plastique brillant, centré sur l'origine. */
export function Box({
  w,
  h,
  r = 28,
  c,
  gloss = 0.75,
  drop = true,
  children,
}: {
  w: number;
  h: number;
  r?: number;
  c: string;
  gloss?: number;
  drop?: boolean;
  children?: ReactNode;
}) {
  const id = useKey();
  const inset = Math.min(7, h * 0.07);
  const shine = Math.max(6, r - inset);
  return (
    <g>
      <defs>
        <Vertical
          id={id}
          stops={[
            [0, tint(c, 0.38)],
            [0.55, c],
            [1, shade(c, isPale(c) ? 0.05 : 0.13)],
          ]}
        />
        <Vertical
          id={`${id}g`}
          stops={[
            [0, '#ffffff', gloss],
            [1, '#ffffff', gloss * 0.12],
          ]}
        />
      </defs>
      {drop ? (
        <rect x={-w / 2} y={-h / 2 + 9} width={w} height={h} rx={r} fill={shade(c, 0.45)} opacity="0.22" />
      ) : null}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={`url(#${id})`} />
      <rect
        x={-w / 2 + 2.5}
        y={-h / 2 + 2.5}
        width={w - 5}
        height={h - 5}
        rx={r - 2.5}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="4"
      />
      {gloss > 0 ? (
        <path
          d={`M${-w / 2 + inset} ${-h / 2 + inset + shine}a${shine} ${shine} 0 0 1 ${shine} ${-shine}H${w / 2 - inset - shine}a${shine} ${shine} 0 0 1 ${shine} ${shine}V${-h * 0.1}Q0 ${h * 0.06} ${-w / 2 + inset} ${-h * 0.1}Z`}
          fill={`url(#${id}g)`}
        />
      ) : null}
      {children}
    </g>
  );
}

/** Bille brillante. */
export function Ball({
  r,
  c,
  children,
  glass = false,
}: {
  r: number;
  c: string;
  children?: ReactNode;
  glass?: boolean;
}) {
  const id = useKey();
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.5" cy="0.92" r="0.95">
          <stop offset="0" stopColor={tint(c, 0.5)} stopOpacity={glass ? 0.75 : 1} />
          <stop offset="0.5" stopColor={c} stopOpacity={glass ? 0.32 : 1} />
          <stop offset="1" stopColor={shade(c, glass ? 0 : 0.14)} stopOpacity={glass ? 0.6 : 1} />
        </radialGradient>
        <Vertical
          id={`${id}g`}
          stops={[
            [0, '#ffffff', 0.92],
            [1, '#ffffff', 0.08],
          ]}
        />
      </defs>
      <circle r={r} fill={`url(#${id})`} />
      <circle
        r={r - 2.5}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.65"
        strokeWidth={Math.max(2, r * 0.05)}
      />
      {children}
      <ellipse cy={-r * 0.46} rx={r * 0.7} ry={r * 0.4} fill={`url(#${id}g)`} />
    </g>
  );
}

export function Eyes({
  gap = 60,
  h = 40,
  w = h * 0.62,
  open = 1,
  dx = 0,
  dy = 0,
  c = '#2b4860',
  smile = true,
  cheeks,
}: {
  gap?: number;
  h?: number;
  w?: number;
  open?: number;
  dx?: number;
  dy?: number;
  c?: string;
  smile?: boolean;
  cheeks?: string;
}) {
  return (
    <g transform={`translate(${dx} ${dy})`}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${(side * gap) / 2} 0) scale(1 ${Math.max(0.1, open)})`}>
          <ellipse rx={w / 2} ry={h / 2} fill={c} />
          <ellipse cx={-w * 0.1} cy={-h * 0.2} rx={w * 0.17} ry={h * 0.14} fill="#fff" />
        </g>
      ))}
      {cheeks
        ? [-1, 1].map((side) => (
            <ellipse
              key={side}
              cx={side * gap * 0.86}
              cy={h * 0.72}
              rx={h * 0.3}
              ry={h * 0.18}
              fill={cheeks}
              opacity="0.7"
            />
          ))
        : null}
      {smile ? (
        <path
          d={`M${-gap * 0.22} ${h * 0.62}Q0 ${h * 1.02} ${gap * 0.22} ${h * 0.62}`}
          fill="none"
          stroke={c}
          strokeWidth={h * 0.13}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
}

const glyphs = {
  mail: 'M-26-17H26V19H-26ZM-26-15L0 5 26-15',
  doc: 'M-18-25H8L20-13V25H-18ZM-8-4H10M-8 9H10',
  check: 'M-22 2L-7 17 23-15',
  calendar: 'M-24-18H24V23H-24ZM-24-5H24M-11-26V-13M11-26V-13',
  clock: 'M0-25A25 25 0 1 1 0 25A25 25 0 1 1 0-25M0-13V2L11 9',
  search: 'M-5-23A18 18 0 1 1-5 13A18 18 0 1 1-5-23M9 9L24 24',
  mic: 'M0-26A10 10 0 0 1 10-16V-3A10 10 0 0 1-10-3V-16A10 10 0 0 1 0-26M-19-6A19 19 0 0 0 19-6M0 13V26',
  headphones: 'M-24 18V0A24 24 0 0 1 24 0V18M-24 4H-15V22H-24ZM24 4H15V22H24Z',
  film: 'M-26-18H26V18H-26ZM-7-9L10 0-7 9Z',
  pencil: 'M-22 22L-18 6 12-24 24-12-6 18Z',
  globe: 'M0-25A25 25 0 1 0 0 25A25 25 0 1 0 0-25M-24 0H24M0-25C15-10 15 10 0 25M0-25C-15-10-15 10 0 25',
  robot: 'M-22-10H22V20H-22ZM0-10V-22M-9 2V8M9 2V8',
  tv: 'M-27-20H27V14H-27ZM-12 25H12',
  pad: 'M-17-14H17A15 15 0 0 1 28 14C22 20 14 14 11 8H-11C-14 14-22 20-28 14A15 15 0 0 1-17-14M-14-7V3M-19-2H-9M13-2V-1',
  window: 'M-26-21H26V21H-26ZM-26-8H26M-17-14.500V-14.400M-8-14.500V-14.400',
  sword: 'M22-24L-8 8M22-24L20-10-4 12-12 4ZM-20 6L-4 20M-13 12L-24 24',
  shield: 'M0-25L21-17V0C21 14 12 21 0 26C-12 21-21 14-21 0V-17Z',
  boot: 'M-14-24H4V2C10 6 22 6 23 16V22H-14Z',
  potion: 'M-7-25H7M-5-25V-9L-18 12A9 9 0 0 0-11 25H11A9 9 0 0 0 18 12L5-9V-25M-14 7H14',
  code: 'M-12-16L-27 0-12 16M12-16L27 0 12 16M5-22L-5 22',
  note: 'M-9 18V-18L20-24V12M-9 18A8 7 0 1 1-10 13M20 12A8 7 0 1 1 19 7',
} as const;
export type GlyphName = keyof typeof glyphs;

export function Glyph({
  name,
  c = '#fff',
  s = 1,
  w = 6,
  fill = 'none',
  draw,
}: {
  name: GlyphName;
  c?: string;
  s?: number;
  w?: number;
  fill?: string;
  draw?: number;
}) {
  return (
    <path
      d={glyphs[name]}
      transform={s === 1 ? undefined : `scale(${s})`}
      fill={fill}
      stroke={c}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(draw === undefined ? {} : { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - draw })}
    />
  );
}

export function Star({ r = 20, c = '#ffd45e' }: { r?: number; c?: string }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 ? r * 0.52 : r;
    const angle = (i / 10) * TAU - Math.PI / 2;
    return `${Math.cos(angle) * radius},${Math.sin(angle) * radius}`;
  });
  return (
    <polygon points={points.join(' ')} fill={c} stroke={c} strokeWidth={r * 0.35} strokeLinejoin="round" />
  );
}

export function Sparkle({ r = 22, c = '#fff' }: { r?: number; c?: string }) {
  const k = r * 0.16;
  return (
    <path
      d={`M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z`}
      fill={c}
    />
  );
}

/** Gerbe de confettis au moment `start`. */
export function Burst({
  t,
  start,
  n = 14,
  reach = 210,
  colors,
}: {
  t: number;
  start: number;
  n?: number;
  reach?: number;
  colors: string[];
}) {
  const k = clamp((t - start) / 1.1);
  if (k <= 0 || k >= 1) return null;
  const out = at(t, start, 1.1, 'power3.out');
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const angle = (i / n) * TAU + (i % 3) * 0.2;
        const far = reach * (0.65 + ((i * 7) % 5) / 11);
        return (
          <G
            key={i}
            x={Math.cos(angle) * far * out}
            y={Math.sin(angle) * far * out + k * k * 90}
            r={i * 40 + k * 260}
            o={1 - clamp((k - 0.6) / 0.4)}
          >
            {i % 3 ? (
              <rect x="-9" y="-6" width="18" height="12" rx="4" fill={colors[i % colors.length]} />
            ) : (
              <circle r="8" fill={colors[i % colors.length]} />
            )}
          </G>
        );
      })}
    </>
  );
}

export const Cloud = ({ s = 1, o = 1 }: { s?: number; o?: number }) => (
  <g transform={`scale(${s})`} opacity={o}>
    <path d="M-96 34A34 34 0 0 1-84-32A48 48 0 0 1 4-52A40 40 0 0 1 72-26A31 31 0 0 1 92 34Z" fill="#fff" />
    <path d="M-96 34A34 34 0 0 1-120 6Q-60 26 114 8A31 31 0 0 1 92 34Z" fill="#cfe6f5" opacity="0.55" />
  </g>
);

/** Main du site, l'index sur l'origine. */
export function Hand({ s = 1, press = 0, c = '#5cc8f2' }: { s?: number; press?: number; c?: string }) {
  return (
    <g transform={`scale(${s}) rotate(-14) scale(${1 - press * 0.1}) translate(-36 -4)`}>
      <g transform="scale(2)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M17 63h29l2 9a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3Z" fill="#174a68" opacity="0.18" />
        <path
          d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z"
          fill={c}
          stroke="#3b8fb8"
          strokeWidth="2.2"
        />
        <path
          d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z"
          fill="#fff"
          stroke="#3b8fb8"
          strokeWidth="2.2"
        />
        <path
          d="M13 42V8.500C13 0 24 0 24 8.500V36"
          fill="#fff"
          stroke="#3b8fb8"
          strokeWidth="2.2"
          transform={`translate(0 ${press * 5})`}
        />
        <path d="M33 32v7M42 33v6" fill="none" stroke="#3b8fb8" strokeWidth="1.8" />
      </g>
    </g>
  );
}

/** Fond d'une chaîne : dégradé vertical clair et pastilles de lumière qui dérivent. */
export function Sky({
  t,
  period,
  colors,
  dots = '#ffffff',
  children,
}: {
  t: number;
  period: number;
  colors: [string, string, string];
  dots?: string;
  children?: ReactNode;
}) {
  const id = useKey();
  const spots = [
    [120, 150, 92, 0.34],
    [330, 560, 130, 0.24],
    [560, 110, 58, 0.36],
    [900, 590, 110, 0.26],
    [1010, 170, 120, 0.28],
    [1190, 430, 80, 0.34],
    [70, 440, 60, 0.32],
  ] as const;
  return (
    <>
      <defs>
        <Vertical
          id={id}
          stops={[
            [0, colors[0]],
            [0.55, colors[1]],
            [1, colors[2]],
          ]}
        />
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {spots.map(([x, y, r, o], i) => (
        <circle
          key={x}
          cx={x + wave(t, period, i * 0.23) * 26}
          cy={y + wave(t, period, i * 0.37 + 0.2) * 20}
          r={r}
          fill={dots}
          opacity={o}
        />
      ))}
      {children}
    </>
  );
}

/** Sol clair arrondi, qui garde la couleur du bas du fond. */
export const Ground = ({ c, y = 560, o = 1 }: { c: string; y?: number; o?: number }) => (
  <path d={`M-20 ${y + 40}Q640 ${y - 50} 1300 ${y + 40}V740H-20Z`} fill={c} opacity={o} />
);

export const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
    {children}
  </svg>
);

/** Entrée par la droite, sortie par la gauche : les scènes se suivent sur un fond continu. */
export function Shot({ t, children }: { t: number; children: ReactNode }) {
  if (t < 0 || t >= SCENE) return null;
  const enter = at(t, 0, 0.7, 'back.out(1.15)');
  const leave = at(t, SCENE - 0.42, 0.42, 'power2.in');
  return (
    <G
      x={mix(1080, 0, enter) - leave * 1180 + W / 2}
      y={H / 2}
      s={mix(0.86, 1, enter) - leave * 0.08}
      o={clamp(t / 0.2) * (1 - clamp((leave - 0.55) / 0.45))}
    >
      <g transform={`translate(${-W / 2} ${-H / 2})`}>{children}</g>
    </G>
  );
}
