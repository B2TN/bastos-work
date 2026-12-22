import gsap from 'gsap';
import { useId, type ReactNode } from 'react';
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
  return (
    <>
      {def}
      <path d={d} fill={fill} opacity={o} transform={t} />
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

/** Grain de gouache : à poser autour de chaque objet. `soft` pour les grands plans clairs. */
export const Grain = ({ soft = false, children }: { soft?: boolean; children: ReactNode }) => (
  <g filter={`url(#${soft ? 'grainL' : 'grain'})`}>{children}</g>
);

const grain = (id: string, dens: number, k1: number, k3: number) => (
  <filter id={id} x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="5" result="n" />
    <feColorMatrix
      in="n"
      type="matrix"
      values={`0 0 0 0 0.12  0 0 0 0 0.07  0 0 0 0 0.13  0 -2.6 0 0 ${dens}`}
      result="dk"
    />
    <feGaussianBlur in="SourceAlpha" stdDeviation="3.4" result="b" />
    <feComposite in="SourceAlpha" in2="b" operator="arithmetic" k1="0" k2="2" k3="-1.75" k4="0" result="w" />
    <feColorMatrix
      in="SourceGraphic"
      type="matrix"
      values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.66 -1.3 -0.24 0 1.82"
      result="dw"
    />
    <feComposite in="w" in2="dw" operator="arithmetic" k1={k1} k2="0" k3={k3} k4="0" result="wt" />
    <feComposite in="wt" in2="SourceAlpha" operator="in" result="wm" />
    <feComposite in="dk" in2="wm" operator="in" result="g" />
    <feBlend in="g" in2="SourceGraphic" mode="multiply" />
  </filter>
);

const Defs = () => (
  <defs>
    {grain('grain', 1.36, 1.35, 0.2)}
    {grain('grainL', 1.26, 0.7, 0.09)}
    {/* Ombre à la craie : bord déchiqueté, matière irrégulière. */}
    <filter id="chalk" x="-12%" y="-90%" width="124%" height="280%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="fine" />
      <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b" />
      <feDisplacementMap in="b" in2="fine" scale="7" xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.16 0.5" numOctaves="3" seed="12" result="m" />
      <feColorMatrix
        in="m"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 0 0 0.25"
        result="ma"
      />
      <feComposite in="d" in2="ma" operator="in" />
    </filter>
    {/* Coups de brosse des fonds. */}
    <filter id="brush" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.011 0.16" numOctaves="4" seed="8" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 0.94  0 0 0 0 0.82  2.6 0 0 0 -1.2" />
    </filter>
    <filter id="brushDark" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.013 0.2" numOctaves="4" seed="21" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.1  2.8 0 0 0 -1.25" />
    </filter>
    {/* Lumière pulvérisée : un cône de lampe fait de points, jamais un halo numérique. */}
    <filter id="speck" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="4" result="n" />
      <feColorMatrix
        in="n"
        type="matrix"
        values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3.2 0 0 0 -1.05"
        result="s"
      />
      <feComposite in="SourceGraphic" in2="s" operator="in" />
    </filter>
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
    <g transform="rotate(-6 240 135)">
      <rect x="-40" y="-60" width="560" height="390" filter="url(#brush)" opacity="0.16" />
      <rect x="-40" y="-60" width="560" height="390" filter="url(#brushDark)" opacity="0.2" />
    </g>
    <rect x="-40" y="-40" width="560" height="350" fill="url(#vignette)" />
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
  <g filter="url(#chalk)" opacity={o}>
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
    <g filter="url(#speck)" opacity={o}>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
        <stop offset="0" stopColor={c} />
        <stop offset="0.45" stopColor={c} stopOpacity="0.5" />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
      {d ? <path d={d} fill={`url(#${id})`} /> : <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />}
    </g>
  );
}

/** Fumée ou vapeur : rubans qui montent et s'effacent. */
export const Steam = ({
  x,
  y,
  t,
  h = 34,
  n = 3,
  gap = 7,
  period = 2.5,
  c = '#fff3dd',
  o = 0.5,
}: {
  x: number;
  y: number;
  t: number;
  h?: number;
  n?: number;
  gap?: number;
  period?: number;
  c?: string;
  o?: number;
}) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const px = x + (i - (n - 1) / 2) * gap;
      const tall = h * (0.75 + rnd(i + x) * 0.4);
      const pts = Array.from({ length: 9 }, (_, k) => {
        const u = k / 8;
        return `${(px + wave(u * 1.3 - t / period, 1, i * 0.3) * 3.4 * u).toFixed(2)} ${(y - u * tall).toFixed(2)}`;
      });
      return (
        <L key={i} d={`M${pts.join('L')}`} c={c} w={1.7} o={o * (0.7 + 0.3 * wave(t, period, i * 0.33))} />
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

/* ---------- Titres peints ---------- */

export interface Lettering {
  font: string;
  weight?: number;
  size: number;
  f: readonly string[];
  /** Tranche et ombre des lettres. */
  edge: string;
  spacing?: number;
  y?: number;
  tilt?: number;
}
/**
 * Nom de la chaîne en lettres épaisses, façon écran-titre. `t` depuis l'entrée ; sans `t`, le titre est posé.
 * Un reflet le traverse toutes les cinq secondes.
 */
export function Title({
  text,
  look,
  t,
  clock,
  x = W / 2,
  y = look.y ?? 52,
  s = 1,
}: {
  text: string;
  look: Lettering;
  t?: number;
  clock: number;
  x?: number;
  y?: number;
  s?: number;
}) {
  const id = useKey();
  const enter = t === undefined ? 1 : at(t, 0.15, 0.75, 'back.out(1.9)');
  const style = {
    fontFamily: look.font,
    fontWeight: look.weight ?? 400,
    fontSize: look.size,
    letterSpacing: look.spacing ?? 0,
  };
  const label = (props: object) => (
    <text textAnchor="middle" style={style} {...props}>
      {text}
    </text>
  );
  const sweep = mix(-300, 300, clamp((cycle(clock, 5) * 5 - 1.6) / 0.9));
  return (
    <G
      x={x}
      y={y - (1 - enter) * 90}
      s={s * mix(1.5, 1, enter)}
      r={look.tilt ?? 0}
      o={clamp((t ?? 1) / 0.25)}
    >
      <g filter="url(#soft)" opacity="0.55">
        {label({ y: 7, fill: '#0b0614' })}
      </g>
      {[5, 4, 3, 2, 1].map((n) => (
        <g key={n}>
          {label({ y: n, fill: look.edge, stroke: look.edge, strokeWidth: 2.4, strokeLinejoin: 'round' })}
        </g>
      ))}
      {label({ fill: '#fff8ea', stroke: '#fff8ea', strokeWidth: 2.4, strokeLinejoin: 'round' })}
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          {look.f.map((c, i) => (
            <stop key={i} offset={i / (look.f.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <clipPath id={`${id}c`}>{label({})}</clipPath>
      </defs>
      <Grain>{label({ fill: `url(#${id})` })}</Grain>
      <g clipPath={`url(#${id}c)`}>
        <path d={`M${sweep - 12} 30L${sweep + 14}-70h16L${sweep + 6} 30Z`} fill="#fff" opacity="0.6" />
      </g>
    </G>
  );
}

export const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
    <Defs />
    <Shade />
    {children}
  </svg>
);

/** Plan de film : coupe franche, puis la caméra se pose. */
export function Shot({ t, children }: { t: number; children: ReactNode }) {
  if (t < 0 || t >= SCENE) return null;
  const settle = at(t, 0, 0.7, 'power3.out');
  return (
    <G cx={W / 2} cy={H / 2} s={mix(1.1, 1, settle) + (t / SCENE) * 0.025}>
      {children}
    </G>
  );
}
