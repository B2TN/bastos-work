import type { ReactNode } from 'react';
import { cycle, E, G, Grain, L, mix, P, poly, R, rnd, tube, useKey, wave } from './kit';

/** Objets peints qui reviennent dans plusieurs chaînes. */

export const WOOD = ['#c98a4c', '#94582a', '#5b2f14'] as const;
export const BLACK = ['#454a55', '#22252e', '#0f1016'] as const;
export const SILVER = ['#f4f5f2', '#c3c9cc', '#868f97', '#555e68'] as const;
export const CREAM = ['#fff3d8', '#f3dcb0', '#d9b37c'] as const;

const GLASS = 'M-55-38C-30-43 30-43 55-38 59-20 59 20 55 38 30 43-30 43-55 38-59 20-59-20-55-38Z';

/** Téléviseur à tube dans son meuble de bois. L'écran va de -56 à 56 et de -41 à 41. */
export function TvSet({
  t,
  on = 1,
  children,
  antenna = true,
}: {
  t: number;
  /** 0 éteint, 1 allumé ; entre les deux, l'image s'ouvre comme sur un vieux tube. */
  on?: number;
  children?: ReactNode;
  antenna?: boolean;
}) {
  const id = useKey();
  return (
    <>
      {antenna ? (
        <Grain>
          <P
            d={tube(
              [
                [-4, -58],
                [-22, -84],
                [-34, -104],
              ],
              [2.6, 1.6],
            )}
            f={SILVER}
          />
          <P
            d={tube(
              [
                [4, -58],
                [24, -82],
                [40, -98],
              ],
              [2.6, 1.6],
            )}
            f={SILVER}
          />
          <E x={-34} y={-104} rx={2.6} f={SILVER} />
          <E x={40} y={-98} rx={2.6} f={SILVER} />
          <P d="M-17-54C-15-64 15-64 17-54Z" f={BLACK} />
        </Grain>
      ) : null}
      <Grain>
        <P d={poly(-58, 58, -50, 58, -56, 74, -61, 74)} f={WOOD} />
        <P d={poly(58, 58, 50, 58, 56, 74, 61, 74)} f={WOOD} />
        <R x={-92} y={-56} w={184} h={118} r={9} f={['#d79a58', '#a3632f', '#64351a']} />
        <R x={-88} y={-54} w={176} h={3} r={1.5} f="#f2c78b" o={0.7} />
        <R x={-85} y={-49} w={136} h={104} r={12} f={BLACK} />
        <R x={57} y={-49} w={29} h={104} r={5} f={['#5b3a22', '#321c10']} />
        <E x={71.5} y={-32} rx={9.5} f={SILVER} />
        <E x={71.5} y={-8} rx={9.5} f={SILVER} />
        {[12, 18, 24, 30, 36, 42].map((y) => (
          <R key={y} x={62} y={y} w={19} h={2.6} r={1.3} f="#120a07" />
        ))}
      </Grain>
      <L
        d={`M71.5-32L${71.5 + 7 * Math.sin(Math.floor(t / 1.25) * 0.9)} ${-32 - 7 * Math.cos(Math.floor(t / 1.25) * 0.9)}`}
        c="#3a3f47"
        w={2}
      />
      <L d="M71.5-8L76-13" c="#3a3f47" w={2} />
      <G x={-17} y={3} s={1.04}>
        <clipPath id={id}>
          <path d={GLASS} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <R x={-60} y={-44} w={120} h={88} f={['#26343a', '#131b20']} />
          {on > 0.01 ? (
            <g transform={`scale(${Math.min(1, on * 1.6)} ${Math.max(0.02, on ** 2)})`}>
              {children}
              {on < 1 ? <rect x={-60} y={-44} width={120} height={88} fill="#fff" opacity={1 - on} /> : null}
            </g>
          ) : null}
          {/* Lignes de balayage, puis bande qui descend. */}
          {Array.from({ length: 22 }, (_, i) => (
            <rect key={i} x={-60} y={-44 + i * 4} width={120} height={1.2} fill="#05070c" opacity={0.17} />
          ))}
          <rect
            x={-60}
            y={mix(-60, 50, cycle(t, 2.5))}
            width={120}
            height={14}
            fill="#fff"
            opacity={0.07 * on}
          />
        </g>
        <path d="M-52-34C-30-39-4-39 16-37 4-20-26-4-55 2-57-14-56-26-52-34Z" fill="#fff" opacity="0.15" />
        <L d="M-49-31C-36-34-22-35-10-35" c="#fff" w={2} o={0.55} />
      </G>
    </>
  );
}

/** Neige de l'écran entre deux chaînes. */
export const Static = ({ t }: { t: number }) => (
  <>
    <rect x={-60} y={-44} width={120} height={88} fill="#8d9499" />
    {Array.from({ length: 90 }, (_, i) => (
      <rect
        key={i}
        x={-60 + rnd(i + Math.floor(t * 30)) * 116}
        y={-44 + rnd(i * 3 + Math.floor(t * 30)) * 86}
        width={3 + rnd(i) * 9}
        height={1.8}
        fill={i % 2 ? '#f4f4ee' : '#23272b'}
      />
    ))}
  </>
);

/** Quatre programmes inventés. */
export const Programme = (props: { i: number; t: number }) => {
  const id = useKey();
  return (
    <>
      <clipPath id={id}>
        <rect x={-60} y={-44} width={120} height={88} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Picture {...props} />
      </g>
    </>
  );
};
const Picture = ({ i, t }: { i: number; t: number }) => {
  const box = { x: -60, y: -44, w: 120, h: 88 };
  if (i === 0)
    return (
      <>
        <R {...box} f={['#f7a35a', '#e8623f', '#7e2b52']} />
        <E x={22} y={4} rx={17} f={['#fff3c0', '#ffd15c', '#f58b35']} />
        <R x={-60} y={8} w={120} h={40} f={['#2f6d8f', '#143a5c']} />
        <G x={-12 + wave(t, 5) * 6} y={10} r={wave(t, 2.5) * 5}>
          <P d="M-22 0H22L14 10H-15Z" f={['#7b2f1d', '#3d140e']} />
          <P d="M-1-4V-40L22-6Z" f={['#fff6e0', '#e3bd84']} />
          <P d="M-4-4V-32L-18-6Z" f={['#f3d9ae', '#c48d54']} />
        </G>
        {[0, 1, 2].map((n) => (
          <L
            key={n}
            d={`M${-50 + n * 36 + wave(t, 2.5, n / 3) * 5} ${24 + n * 5}h22`}
            c="#9fd3dd"
            w={1.6}
            o={0.7}
          />
        ))}
      </>
    );
  if (i === 1)
    return (
      <>
        <R {...box} f={['#1a1140', '#3b1d63', '#7c2f72']} />
        {Array.from({ length: 22 }, (_, n) => (
          <circle
            key={n}
            cx={-56 + rnd(n) * 112}
            cy={-40 + rnd(n + 50) * 80}
            r={0.6 + rnd(n + 9)}
            fill="#ffeec9"
          />
        ))}
        <G r={-16} y={wave(t, 5) * 2}>
          <P d="M-42 0C-42-9 42-9 42 0Z" f={['#f9cf83', '#b76a2c']} />
          <E rx={21} f={['#ffd9a0', '#ee8a4c', '#8e2f3e']} />
          <P d="M-42 0C-42 9 42 9 42 0 30 5-30 5-42 0Z" f={['#ffe3ac', '#c77b36']} />
        </G>
      </>
    );
  if (i === 2)
    return (
      <>
        <R {...box} f={['#4fa3cf', '#a6d8dc', '#f8e3b4']} />
        <P d="M-60 44V18L-34-6-10 20 8 6 34 28 60 10V44Z" f={['#5b7f7a', '#28464c']} />
        <G x={6 + wave(t, 5) * 8} y={-10 + wave(t, 2.5) * 3}>
          <P
            d="M-19-6C-19-32 19-32 19-6 19 6 7 14 5 20H-5C-7 14-19 6-19-6Z"
            f={['#f26a3a', '#c6381d', '#7d1b10']}
            dir="c"
          />
          <P
            d="M-7-6C-7-34 7-34 7-6 7 6 3 14 2 20H-2C-3 14-7 6-7-6Z"
            f={['#fff0c4', '#f0bd62', '#b9782a']}
            dir="c"
          />
          <R x={-5} y={23} w={10} h={7} r={1} f={WOOD} />
        </G>
      </>
    );
  return (
    <>
      <R {...box} f={['#16807f', '#0b4a5c', '#07283d']} />
      <P d="M-60 44V34C-30 26 20 40 60 30V44Z" f={['#d9a45c', '#8b5a2c']} />
      {[-44, -36, 44, 50].map((x, n) => (
        <P
          key={x}
          d={tube(
            [
              [x, 40],
              [x + wave(t, 2.5, n / 4) * 4, 22],
              [x + wave(t, 2.5, n / 4 + 0.2) * 7, 4],
            ],
            [5, 1.5],
          )}
          f={['#8ac05a', '#2f6d3b']}
        />
      ))}
      <G x={wave(t, 5) * 22} y={-4 + wave(t, 2.5) * 3} sx={Math.cos((t / 5) * Math.PI * 2) >= 0 ? 1 : -1}>
        <P
          d={`M-16 0L-34-${11 + wave(t, 0.625) * 3}C-29 0-29 0-34 ${11 + wave(t, 0.625) * 3}Z`}
          f={['#ffb14a', '#d2561d']}
        />
        <P d="M-20 0C-12-15 10-17 23 0 10 17-12 15-20 0Z" f={['#ffcf6b', '#f2832e', '#ad3a14']} />
        <E x={13} y={-3} rx={3} f={['#fff', '#f6ead0']} />
        <circle cx={14} cy={-3} r={1.6} fill="#16110f" />
      </G>
    </>
  );
};

export const Cloud = ({ f = ['#fff3dc', '#efcfa8', '#b98f8c'] }: { f?: readonly string[] }) => (
  <Grain soft>
    <P
      d="M-46 12C-60 12-60-6-44-6-42-22-20-26-12-14-4-30 24-28 26-10 40-16 54-4 48 8 47 12 44 12 40 12Z"
      f={f}
    />
  </Grain>
);

/** Télécommande de salon. `press` : direction enfoncée. */
export const Remote = ({
  press,
  k,
}: {
  press: 'left' | 'right' | 'up' | 'down' | 'ok' | null;
  k: number;
}) => {
  const lit = (name: string) => press === name && k > 0.05;
  return (
    <>
      <Grain>
        <R x={-30} y={-84} w={60} h={176} r={19} f={BLACK} dir="c" />
        <E y={-70} rx={6} f={['#ff8a68', '#cf2f1a', '#74130b']} />
        <E y={-30} rx={24} f={SILVER} />
        <E y={-30} rx={10} f={lit('ok') ? ['#ffe9a8', '#ffb52e', '#b8620c'] : ['#8d959c', '#4b535c']} />
      </Grain>
      {(
        [
          ['up', 0],
          ['right', 90],
          ['down', 180],
          ['left', 270],
        ] as const
      ).map(([name, r]) => (
        <G key={name} y={-30} r={r}>
          <path d="M-5-14L0-20 5-14Z" fill={lit(name) ? '#d2561d' : '#3b424b'} />
        </G>
      ))}
      <Grain>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <E
            key={n}
            x={-16 + (n % 3) * 16}
            y={18 + Math.floor(n / 3) * 16}
            rx={5.2}
            f={['#aab2b8', '#5e676f']}
          />
        ))}
        <R x={-19} y={64} w={38} h={9} r={4} f={['#4fa3cf', '#1b4f7d']} />
      </Grain>
      <L d="M-23-66V60" c="#fff" w={1.6} o={0.22} />
    </>
  );
};

/** Bloc de métal peint vu de trois quarts : face, dessus, côté. Origine au centre de la face. */
export const Block = ({
  x = 0,
  y = 0,
  w,
  h,
  d = 8,
  f,
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  d?: number;
  /** Clair, moyen, sombre, très sombre. */
  f: readonly [string, string, string, string];
}) => {
  const [l, r, u, b] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
  return (
    <>
      <P d={poly(l, u, l + d, u - d * 0.7, r + d, u - d * 0.7, r, u)} f={[f[0], f[0]]} />
      <P d={poly(r, u, r + d, u - d * 0.7, r + d, b - d * 0.7, r, b)} f={[f[2], f[3]]} />
      <P d={poly(l, u, r, u, r, b, l, b)} f={[f[1], f[1], f[2]]} />
    </>
  );
};

const HULL = {
  orange: ['#ffb067', '#e8702c', '#a63d14', '#5f1d0b'],
  teal: ['#8fded0', '#2f9c94', '#17615f', '#0a3437'],
} as const;
const METAL = ['#c9ced2', '#7f8a94', '#474f5a', '#23272f'] as const;

/** Mobile Block : robot de combat en blocs. `fire` : recul du canon, de 0 à 1. */
export const Mech = ({
  t,
  team = 'orange',
  fire = 0,
  step = 0,
  lift = 0,
}: {
  t: number;
  team?: keyof typeof HULL;
  fire?: number;
  /** Marche : écart des jambes et jambe levée, de -1 à 1. */
  step?: number;
  lift?: number;
}) => {
  const f = HULL[team];
  const sink = Math.abs(wave(t, 2.5)) * 1.6 + fire * 2;
  return (
    <>
      {[-1, 1].map((side) => (
        <G
          key={side}
          x={side * 19 + side * step * 15}
          y={-Math.max(0, side * lift) * 15}
          r={side * step * -9}
        >
          <Grain>
            <Block y={34} w={15} h={34} f={METAL} />
            <Block y={30} w={20} h={18} f={f} />
            <Block x={-2} y={57} w={27} h={12} d={11} f={f} />
          </Grain>
        </G>
      ))}
      <G y={sink}>
        <G x={-44 + fire * -2} y={-12} r={-4 + wave(t, 2.5) * 2 + step * 22}>
          <Grain>
            <Block y={20} w={15} h={32} f={METAL} />
            <Block y={36} w={20} h={17} f={f} />
            <Block w={25} h={24} d={9} f={f} />
          </Grain>
        </G>
        <Grain>
          <Block y={14} w={40} h={12} f={METAL} />
          <Block y={-12} w={62} h={42} d={12} f={f} />
          <R x={-22} y={-22} w={27} h={18} r={2} f={['#23272f', '#101319']} />
          <R x={12} y={-22} w={13} h={6} r={1} f={['#fff0b8', '#e6a836']} />
          <R x={12} y={-11} w={13} h={3} f="#5f1d0b" />
          <R x={12} y={-5} w={13} h={3} f="#5f1d0b" />
          <Block y={-45} w={30} h={20} d={9} f={f} />
          <R x={-13} y={-50} w={24} h={8} r={1.5} f={['#10151b', '#263039']} />
          <Block x={-9} y={-60} w={4} h={11} d={2} f={METAL} />
        </Grain>
        <R x={-11 + wave(t, 5) * 3} y={-48.5} w={15} h={4.6} r={2} f={['#fffbe0', '#8ff0e0']} />
        <R x={-18} y={-18} w={6} h={10} f="#8ff0e0" o={0.5 + 0.4 * wave(t, 1.25)} />
        <R x={-9} y={-18} w={10} h={3} f="#ffb52e" o={0.8} />
        <G x={44 - fire * 9} y={-10}>
          <Grain>
            <Block w={25} h={25} d={9} f={f} />
            <Block x={16} y={12} w={46} h={14} d={7} f={METAL} />
            <Block x={44} y={12} w={15} h={9} d={5} f={METAL} />
            <Block x={8} y={24} w={16} h={11} d={6} f={f} />
          </Grain>
        </G>
      </G>
    </>
  );
};

/** Casque corinthien de bronze, panache rouge. */
export const Helmet = ({ t, glow = 1, turn = 0 }: { t: number; glow?: number; turn?: number }) => {
  // Le panache traîne derrière la tête quand elle tourne.
  const turnLag = turn === 0 ? 0 : 20;
  /** La face glisse sur le casque : il paraît tourner, pas seulement pencher. */
  const face = turn * 11;
  const bronze = ['#ffe3a1', '#dc9a3d', '#955419', '#4a230b'] as const;
  return (
    <>
      <Grain>
        {Array.from({ length: 19 }, (_, i) => {
          const a = ((i - 9) / 9) * 1.18;
          const sway = wave(t, 2.5, i * 0.05) * 5 - wave(t, 5, -0.09) * turnLag;
          const long = 74 - Math.abs(i - 9) * 1.4;
          return (
            <P
              key={i}
              d={tube(
                [
                  [Math.sin(a) * 40, -30 - Math.cos(a) * 22],
                  [Math.sin(a) * 58 + sway * 0.4, -30 - Math.cos(a) * 44],
                  [Math.sin(a) * long + sway, -30 - Math.cos(a) * long],
                ],
                [11, 12, 5],
              )}
              f={i % 2 ? ['#ff6a45', '#c62a1c', '#7a1014'] : ['#e8452e', '#a01a17', '#5b0a10']}
            />
          );
        })}
      </Grain>
      <Grain>
        <P
          d="M-47 0C-52-40-30-62 0-62S52-40 47 0C46 26 40 48 26 62 18 58 10 48 7 34V6H-7V34C-10 48-18 58-26 62-40 48-46 26-47 0Z"
          f={bronze}
          dir="c"
        />
        <P d="M-49-52C-30-70 30-70 49-52L45-44C28-60-28-60-45-44Z" f={['#fff0bd', '#b97325']} />
        <G x={face}>
          <P d="M-38-4C-30-16-14-14-6-4L-8 8C-18 12-32 10-38-4Z" f="#120808" />
          <P d="M38-4C30-16 14-14 6-4L8 8C18 12 32 10 38-4Z" f="#120808" />
          <P d="M-7 2L-4 34C-2 38 2 38 4 34L7 2 4-14H-4Z" f={bronze} dir="c" />
        </G>
      </Grain>
      <G x={face}>
        <L d="M-38-8C-30-20-14-18-5-8M38-8C30-20 14-18 5-8" c="#ffe9b0" w={2.2} />
      </G>
      <L d="M-43 14C-41 32-36 46-27 57M43 14C41 32 36 46 27 57" c="#ffe0a0" w={1.4} o={0.7} />
      <L d="M-36-34C-28-48-14-54-2-55" c="#fff6d8" w={3} o={0.75} />
      {[-20, 20].map((x) => (
        <G key={x} x={x + face * 1.25} y={0} o={glow}>
          <E rx={10} ry={5} f="#ff9d2e" o={0.35} />
          <E rx={5.4} ry={2.8} f={['#fffbe0', '#ffc648']} />
        </G>
      ))}
      <Grain>
        {[-30, -15, 0, 15, 30].map((x) => (
          <E key={x} x={x} y={-52 + Math.abs(x) * 0.18} rx={2} f={['#fff3c4', '#7b4212']} />
        ))}
      </Grain>
    </>
  );
};
