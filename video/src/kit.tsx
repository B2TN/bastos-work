import gsap from 'gsap';
import { createContext, useContext, useId, type ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Boîte à outils des illustrations : gouache grainée, d'après .claude/skills/illustration-grainy-gouache.
 * Aucune forme n'a de contour : chacune a un dégradé, puis un grain sombre qui se ramasse sur ses bords.
 * Toutes les scènes sont dessinées en 480 × 270 et rendues en 1280 × 720.
 */
export const W = 480;
export const H = 270;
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
export function at(t: number, start: number, length = 0.6, ease = 'back.out(1.4)') {
  let curve = eases.get(ease);
  if (!curve) {
    curve = gsap.parseEase(ease) as (n: number) => number;
    eases.set(ease, curve);
  }
  return curve(clamp((t - start) / length));
}
/** Monte à 1 puis redescend à 0 : un aller-retour entre `a` et `d`, tenu de `b` à `c`. */
export const hold = (t: number, a: number, b: number, c: number, d: number, ease = 'power2.inOut') =>
  at(t, a, b - a, ease) - at(t, c, d - c, ease);
/** 0 → 1 → 0 : une pression, un éclat. */
export const pulse = (t: number, start: number, length = 0.4) =>
  Math.sin(clamp((t - start) / length) * Math.PI);
/** Position dans une boucle décalée, de 0 à 1. */
export const cycle = (t: number, period: number, phase = 0) => (((t / period + phase) % 1) + 1) % 1;
/** Hasard reproductible, entre 0 et 1. */
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const useKey = () => `k${useId().replace(/[^a-z0-9]/gi, '')}`;

/* ---------- Format vertical ---------- */

/**
 * Films de téléphone (9/16) : la même scène, recadrée sur son sujet, et un décor qui continue au-dessus et
 * au-dessous. Tout ce qui touche le bord du dessin (y = -40 en haut, 310 en bas) est prolongé jusqu'ici.
 */
const Tall = createContext(false);
export const useTall = () => useContext(Tall);
const [SKY, GROUND] = [-420, 760];
const stretch = (d: string) =>
  d.replace(/V-40(?![.\d])/g, `V${SKY}`).replace(/(^|[ VL])310(?![.\d])/g, `$1${GROUND}`);

/* ---------- Peinture ---------- */

/** Couleur unie, ou dégradé du clair vers le sombre. */
export type Paint = string | readonly string[];
/** v : haut → bas ; h : gauche → droite ; r : boule éclairée d'en haut à gauche ; c : cylindre. */
export type Dir = 'v' | 'h' | 'r' | 'c' | 'd';

function usePaint(f: Paint, dir: Dir) {
  const id = useKey();
  if (typeof f === 'string') return [null, f] as const;
  const colors = dir === 'c' ? [f[2] ?? f[1], f[1], f[0], f[1], f[3] ?? f[2] ?? f[1]] : f;
  const places = dir === 'c' ? [0, 0.22, 0.42, 0.72, 1] : colors.map((_, i) => i / (colors.length - 1));
  const stops = colors.map((c, i) => <stop key={i} offset={places[i]} stopColor={c} />);
  const node =
    dir === 'r' ? (
      <radialGradient id={id} cx="0.4" cy="0.3" r="0.78">
        {stops}
      </radialGradient>
    ) : (
      <linearGradient
        id={id}
        x1="0"
        y1="0"
        x2={dir === 'h' || dir === 'c' || dir === 'd' ? 1 : 0}
        y2={dir === 'v' || dir === 'd' ? 1 : 0}
      >
        {stops}
      </linearGradient>
    );
  return [node, `url(#${id})`] as const;
}

interface Look {
  f: Paint;
  dir?: Dir;
  o?: number;
}
export function P({ d, f, dir = 'v', o, t }: Look & { d: string; t?: string }) {
  const [def, fill] = usePaint(f, dir);
  const tall = useTall();
  return (
    <>
      {def}
      <path d={tall ? stretch(d) : d} fill={fill} opacity={o} transform={t} />
    </>
  );
}
export function R({
  x,
  y,
  w,
  h,
  r = 0,
  f,
  dir = 'v',
  o,
}: Look & { x: number; y: number; w: number; h: number; r?: number }) {
  const [def, fill] = usePaint(f, dir);
  if (useTall() && w >= 400) {
    const bottom = y + h >= 300 ? GROUND : y + h;
    if (y <= -30) y = SKY;
    h = bottom - y;
  }
  return (
    <>
      {def}
      <rect x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} rx={r} fill={fill} opacity={o} />
    </>
  );
}
export function E({
  x = 0,
  y = 0,
  rx,
  ry = rx,
  f,
  dir = 'r',
  o,
}: Look & { x?: number; y?: number; rx: number; ry?: number }) {
  const [def, fill] = usePaint(f, dir);
  return (
    <>
      {def}
      <ellipse cx={x} cy={y} rx={Math.max(0, rx)} ry={Math.max(0, ry)} fill={fill} opacity={o} />
    </>
  );
}
/** Trait fin et rond : nervure, reflet, fil. Reste net, hors du grain. */
export const L = ({ d, c, w = 1, o, k }: { d: string; c: string; w?: number; o?: number; k?: number }) => (
  <path
    d={d}
    fill="none"
    stroke={c}
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    opacity={k !== undefined && k <= 0.001 ? 0 : o}
    {...(k === undefined ? {} : { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - k })}
  />
);

export function G({
  x = 0,
  y = 0,
  s = 1,
  sx = s,
  sy = s,
  r = 0,
  o = 1,
  cx = 0,
  cy = 0,
  children,
}: {
  x?: number;
  y?: number;
  s?: number;
  sx?: number;
  sy?: number;
  r?: number;
  o?: number;
  /** Centre de la rotation et de l'échelle. */
  cx?: number;
  cy?: number;
  children?: ReactNode;
}) {
  if (o <= 0.002 || Math.abs(sx) < 0.001 || Math.abs(sy) < 0.001) return null;
  return (
    <g
      transform={`translate(${x + cx} ${y + cy}) rotate(${r}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}
      opacity={o < 1 ? o : undefined}
    >
      {children}
    </g>
  );
}

/**
 * Matière d'un objet : grain sombre ramassé sur ses bords à l'ombre, quelques éclats de papier au clair.
 * Le bruit est attaché à l'objet : il se déplace avec lui, rien ne grouille et rien ne se déforme.
 * `soft` : grands fonds, presque lisses.
 */
export const Grain = ({ children, soft }: { soft?: boolean; children: ReactNode }) => (
  <g filter={`url(#${soft ? 'grain-soft' : 'grain'})`}>{children}</g>
);
const GrainFilter = ({ id, edge, shade }: { id: string; edge: number; shade: number }) => (
  <filter id={id} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={edge} result="blur" />
    <feOffset in="blur" dx={-edge} dy={-edge * 1.3} result="lit" />
    <feComposite in="SourceAlpha" in2="lit" operator="out" result="rim" />
    <feTurbulence type="fractalNoise" baseFrequency="1.05" numOctaves={2} seed={4} result="noise" />
    <feColorMatrix in="noise" values="0 0 0 0 0.09 0 0 0 0 0.03 0 0 0 0 0.12 6.5 0 0 0 -2.9" result="dots" />
    <feComposite in="dots" in2="rim" operator="in" result="dark" />
    <feComponentTransfer in="dark" result="dark2">
      <feFuncA type="linear" slope={shade} />
    </feComponentTransfer>
    <feColorMatrix in="noise" values="0 0 0 0 1 0 0 0 0 0.95 0 0 0 0 0.82 0 5 0 0 -3.05" result="chips" />
    <feComposite in="chips" in2="SourceAlpha" operator="in" result="light" />
    <feComponentTransfer in="light" result="light2">
      <feFuncA type="linear" slope={0.2} />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode in="SourceGraphic" />
      <feMergeNode in="light2" />
      <feMergeNode in="dark2" />
    </feMerge>
  </filter>
);

export const Defs = () => (
  <defs>
    <GrainFilter id="grain" edge={4} shade={0.42} />
    <GrainFilter id="grain-soft" edge={12} shade={0.42} />
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.45" stopColor="#0a0612" stopOpacity="0" />
      <stop offset="1" stopColor="#0a0612" stopOpacity="0.5" />
    </radialGradient>
  </defs>
);

/** Fond peint : dégradé, traces de brosse, coins assombris. */
export const Backdrop = ({ f, children }: { f: readonly string[]; children?: ReactNode }) => (
  <>
    <R x={-40} y={-40} w={560} h={350} f={f} />
    {children}
    {useTall() ? null : <rect x="-40" y="-40" width="560" height="350" fill="url(#vignette)" />}
  </>
);

/** Ombre portée au sol. */
export const Pool = ({
  x,
  y,
  w,
  h = w * 0.09,
  c = '#120a18',
  o = 0.6,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  c?: string;
  o?: number;
}) => (
  <g filter="url(#soft)" opacity={o}>
    <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={c} />
    <ellipse cx={x} cy={y} rx={w * 0.36} ry={h * 0.32} fill={c} />
  </g>
);

/** Lumière pulvérisée, forte à sa source `x, y` et éteinte à la distance `r`. */
export function Light({
  d,
  x,
  y,
  r,
  c = '#ffe2a0',
  o = 0.6,
}: {
  d?: string;
  x: number;
  y: number;
  r: number;
  c?: string;
  o?: number;
}) {
  const id = useKey();
  return (
    <g opacity={o * 0.8}>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
        <stop offset="0" stopColor={c} />
        <stop offset="0.45" stopColor={c} stopOpacity="0.5" />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
      {d ? <path d={d} fill={`url(#${id})`} /> : <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />}
    </g>
  );
}

/** Fumée : des bouffées rondes qui naissent petites, grossissent, dérivent avec le vent et s'effacent. */
export const Smoke = ({
  x,
  y,
  t,
  h = 44,
  n = 5,
  s = 1,
  drift = 16,
  period = 5,
  c = ['#f4f0ff', '#a9a2d8'],
  o = 0.8,
}: {
  x: number;
  y: number;
  t: number;
  h?: number;
  n?: number;
  s?: number;
  drift?: number;
  period?: number;
  c?: readonly string[];
  o?: number;
}) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const k = cycle(t, period, i / n);
      return (
        <E
          key={i}
          x={x + drift * k ** 1.4 + wave(k, 0.8, rnd(i + 3)) * 3 * k}
          y={y - h * k}
          rx={s * (3 + 8 * k)}
          ry={s * (2.7 + 6.6 * k)}
          f={c}
          o={o * Math.min(1, k * 8) * (1 - k) ** 0.8}
        />
      );
    })}
  </>
);

/* ---------- Formes ---------- */

type Point = readonly [number, number];
function curve(points: readonly Point[], n = 12): Point[] {
  const p = [points[0]!, ...points, points[points.length - 1]!];
  const out: Point[] = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = [p[i - 1]!, p[i]!, p[i + 1]!, p[i + 2]!];
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * u +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(points[points.length - 1]!);
  return out;
}
export const smooth = (points: readonly Point[]) =>
  `M${curve(points)
    .map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
    .join('L')}`;
/** Tube effilé le long d'une courbe : bras, câble, plume, fumée. */
export function tube(points: readonly Point[], widths: readonly number[]) {
  const c = curve(points);
  const left: string[] = [];
  const right: string[] = [];
  c.forEach(([x, y], i) => {
    const a = c[Math.max(i - 1, 0)]!;
    const b = c[Math.min(i + 1, c.length - 1)]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = (i / (c.length - 1)) * (widths.length - 1);
    const k = Math.min(Math.floor(u), widths.length - 2);
    const w = mix(widths[k]!, widths[k + 1]!, u - k) / 2;
    const [nx, ny] = [(-(b[1] - a[1]) / len) * w, ((b[0] - a[0]) / len) * w];
    left.push(`${(x + nx).toFixed(2)} ${(y + ny).toFixed(2)}`);
    right.unshift(`${(x - nx).toFixed(2)} ${(y - ny).toFixed(2)}`);
  });
  const [r0, r1] = [widths[0]! / 2, widths[widths.length - 1]! / 2];
  return `M${left.join('L')}A${r1} ${r1} 0 0 0 ${right[0]}L${right.slice(1).join('L')}A${r0} ${r0} 0 0 0 ${left[0]}Z`;
}
export const poly = (...points: number[]) => {
  let d = '';
  for (let i = 0; i < points.length; i += 2) d += `${i ? 'L' : 'M'}${points[i]} ${points[i + 1]}`;
  return `${d}Z`;
};

/** Boîte peinte : face éclairée, arête claire en haut, bouts plus sombres. */
export const Slab = ({
  x,
  y,
  w,
  h,
  r = 3,
  f,
  edge,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  f: readonly string[];
  edge?: string;
}) => (
  <>
    <R x={x} y={y} w={w} h={h} r={r} f={f} />
    <R x={x} y={y} w={w} h={h} r={r} f="url(#ends)" />
    {edge ? <R x={x + r} y={y + 0.8} w={w - r * 2} h={1.4} r={0.7} f={edge} o={0.8} /> : null}
  </>
);

export const Shade = () => (
  <defs>
    <linearGradient id="ends" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#14060f" stopOpacity="0.1" />
      <stop offset="0.1" stopColor="#14060f" stopOpacity="0" />
      <stop offset="0.72" stopColor="#14060f" stopOpacity="0" />
      <stop offset="1" stopColor="#14060f" stopOpacity="0.5" />
    </linearGradient>
  </defs>
);

/** Lettres de la chaîne. Elles ne sont pas dans la vidéo : `titres.mjs` en fait un SVG fixe, posé par le site. */
export interface Lettering {
  /** Paquet @fontsource et graisse. */
  font: string;
  weight?: number;
  size: number;
  f: readonly string[];
  /** Tranche des lettres. */
  edge: string;
  spacing?: number;
}

/** Texte fixe d'un objet : étiquette, touche, puce. */
export const Tag = ({
  x = 0,
  y = 0,
  size,
  c,
  font = 'Permanent Marker',
  r = 0,
  children,
}: {
  x?: number;
  y?: number;
  size: number;
  c: string;
  font?: string;
  r?: number;
  children: string;
}) => (
  <text
    x={x}
    y={y + size * 0.36}
    fontSize={size}
    fill={c}
    textAnchor="middle"
    fontFamily={`"${font}"`}
    transform={r ? `rotate(${r} ${x} ${y})` : undefined}
  >
    {children}
  </text>
);

/** Bras articulé : `from` l'épaule, `to` la main. Le coude se place seul, la main reste toujours attachée. */
export function elbow(
  from: readonly [number, number],
  to: readonly [number, number],
  a: number,
  b: number,
  bend: 1 | -1,
): [readonly [number, number], readonly [number, number]] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const full = Math.hypot(dx, dy) || 1;
  const d = clamp(full, Math.abs(a - b) + 0.5, a + b - 0.5);
  const base = Math.atan2(dy, dx);
  const inner = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const angle = base + bend * inner;
  return [
    [from[0] + Math.cos(angle) * a, from[1] + Math.sin(angle) * a],
    [from[0] + (dx / full) * d, from[1] + (dy / full) * d],
  ];
}

export const Svg = ({ tall = false, children }: { tall?: boolean; children: ReactNode }) => (
  <Tall value={tall}>
    <svg
      viewBox={tall ? '0 0 270 480' : `0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0 }}
    >
      <Defs />
      <Shade />
      {children}
    </svg>
  </Tall>
);

/** Cadre vertical d'une scène : abscisse du sujet, et largeur de décor visible. */
export interface Frame {
  x?: number;
  w?: number;
}
/** Plan vertical : le sujet au milieu, le ciel pour le nom de la chaîne, le sol pour la phrase et les boutons. */
export function TallShot({ t, x = W / 2, w = 300, children }: Frame & { t: number; children: ReactNode }) {
  if (t < 0 || t >= SCENE) return null;
  const settle = at(t, 0, 0.9, 'power3.out');
  const go = t / SCENE;
  const s = (270 / w) * (mix(1.18, 1, settle) + go * 0.05);
  return (
    <g
      transform={`translate(135 ${232 + mix(14, 0, settle)}) rotate(${mix(-1.6, 0, settle)}) scale(${s}) translate(${-x + mix(4, -4, go)} ${-H / 2 - 12})`}
    >
      {children}
    </g>
  );
}

/** Plan de film : coupe franche, la caméra se pose, puis elle continue d'avancer en dérivant. */
export function Shot({ t, titled = false, children }: { t: number; titled?: boolean; children: ReactNode }) {
  if (t < 0 || t >= SCENE) return null;
  const settle = at(t, 0, 0.9, 'power3.out');
  const go = t / SCENE;
  // Première scène : le nom de la chaîne occupe le tiers haut, le sujet descend dessous.
  const [drop, near] = titled ? [21, 0.14] : [0, 0];
  return (
    <G
      cx={W / 2}
      cy={H / 2}
      x={mix(-6, 6, go)}
      y={drop + mix(10, 0, settle)}
      r={mix(-1.6, 0, settle)}
      s={near + mix(1.24, 1.03, settle) + go * 0.06}
    >
      {children}
    </G>
  );
}
