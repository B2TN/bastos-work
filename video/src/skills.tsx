import type { ReactNode } from 'react';
import {
  at,
  Backdrop,
  clamp,
  cycle,
  E,
  G,
  Grain,
  L,
  Light,
  mix,
  P,
  poly,
  pulse,
  R,
  Tag,
  tube,
  wave,
} from './kit';
import { CREAM, Helmet, WOOD } from './props';
import type { Show } from './show';
import { Adventurer, Snakes } from './skins';

const GOLD = ['#fff0b0', '#f2b53c', '#a8620f'] as const;
const TEAL = ['#3fb8a6', '#1f8578', '#0f4f4c'] as const;

/** Salle de sélection : dalles en losange, rayons derrière le personnage. */
const Hall = ({ t }: { t: number }) => (
  <Backdrop f={['#1a1650', '#33257a', '#4a2f86']}>
    {Array.from({ length: 14 }, (_, i) => (
      <path
        key={i}
        d="M240 140L214 -190H266Z"
        fill="#8f7be0"
        opacity={0.13}
        transform={`rotate(${(i * 360) / 14 + (t / 5) * (360 / 14)} 240 140)`}
      />
    ))}
    <Light x={240} y={130} r={170} c="#9fe8ff" o={0.45} />
    <Grain soft>
      <R x={-40} y={206} w={560} h={110} f={['#2a1d60', '#150e38']} />
    </Grain>
    {Array.from({ length: 11 }, (_, i) => (
      <path
        key={i}
        d={`M${240 + (i - 5) * 46} 206L${240 + (i - 5) * 460} 768`}
        stroke="#6d57c4"
        strokeWidth={1.2}
        opacity={0.5}
      />
    ))}
    {[218, 238, 268].map((y) => (
      <path key={y} d={`M-40 ${y}H520`} stroke="#6d57c4" strokeWidth={1.2} opacity={0.5} />
    ))}
  </Backdrop>
);

/** Aventurier à capuche : aucun visage, deux yeux de lumière. Origine aux pieds. */
export const Hero2 = ({ t }: { t: number }) => {
  const breath = wave(t, 2.5) * 1.6;
  const wind = wave(t, 5) * 3;
  return (
    <>
      {/* Cape, derrière. */}
      <Grain>
        <P
          d={`M-28 ${-104 + breath}C-52 -70 -54 -34 ${-50 + wind} -6 -30 2 30 2 ${50 + wind} -6 54 -34 52 -70 28 ${-104 + breath}Z`}
          f={['#c93a4a', '#8c1f3c', '#54122e']}
        />
      </Grain>
      <Grain>
        <R x={-20} y={-34} w={16} h={30} r={5} f={['#4a3f78', '#2b2350']} />
        <R x={4} y={-34} w={16} h={30} r={5} f={['#4a3f78', '#2b2350']} />
        <P d="M-24-8H-3V2H-30C-30-4-28-8-24-8Z" f={WOOD} />
        <P d="M24-8H3V2H30C30-4 28-8 24-8Z" f={WOOD} />
      </Grain>
      <G y={breath}>
        {/* Bâton, tenu par la main droite. */}
        <Grain>
          <R x={43} y={-140} w={6} h={138} r={3} f={WOOD} dir="c" />
          <P d="M46-166L58-150 46-134 34-150Z" f={['#c8fbff', '#5fd4ff', '#1f7fc0']} />
          <R x={39} y={-137} w={14} h={7} r={2} f={GOLD} />
        </Grain>
        <Grain>
          <P d="M-27-88C-20-98 20-98 27-88L32-26C14-18-14-18-32-26Z" f={TEAL} />
          <P d="M-27-88L-32-26C-24-22-14-20-6-20L-4-92Z" f={['#57cdb9', '#2a9686']} />
          <R x={-31} y={-46} w={62} h={9} r={2} f={WOOD} />
          <R x={-8} y={-48} w={16} h={13} r={2.5} f={GOLD} />
        </Grain>
        <Grain>
          <P
            d={tube(
              [
                [26, -80],
                [40, -66],
                [46, -56],
              ],
              [17, 15, 11],
            )}
            f={TEAL}
          />
          <E x={46} y={-55} rx={7.5} f={WOOD} />
          <P
            d={tube(
              [
                [-26, -80],
                [-42, -64],
                [-38, -46],
              ],
              [17, 15, 11],
            )}
            f={TEAL}
          />
        </Grain>
        {/* Écu : l'écran d'un terminal. */}
        <G x={-42} y={-42} r={-4}>
          <Grain>
            <P d="M-21-25H21V6C21 20 8 28 0 32-8 28-21 20-21 6Z" f={GOLD} />
            <P d="M-16-20H16V5C16 16 6 23 0 26-6 23-16 16-16 5Z" f={['#123f3a', '#0a2624']} />
          </Grain>
          <L d="M-9-10L-2-3-9 4" c="#7dffb0" w={3} />
          <L d="M1 6H9" c="#7dffb0" w={3} o={cycle(t, 1.25) < 0.55 ? 1 : 0.15} />
        </G>
        {/* Capuche. */}
        <Grain>
          <P
            d="M-33-94C-42-136-20-158 4-160-2-156 0-152 6-150 32-142 40-120 33-94 18-84-18-84-33-94Z"
            f={['#e25562', '#a82a45', '#6a1734']}
          />
          <P d="M-23-98C-28-126-14-140 0-140S28-126 23-98C12-92-12-92-23-98Z" f={['#241536', '#130a20']} />
        </Grain>
        {[-9, 9].map((x) => (
          <R
            key={x}
            x={x - 3.4}
            y={-119 + pulse(cycle(t, 5) * 5, 3.4, 0.2) * 5}
            w={6.8}
            h={12 - pulse(cycle(t, 5) * 5, 3.4, 0.2) * 10.5}
            r={3}
            f="#c8fbff"
          />
        ))}
        <Grain>
          <P d="M-24-92C-12-84 12-84 24-92L20-82C10-76-10-76-20-82Z" f={GOLD} />
        </Grain>
      </G>
    </>
  );
};
export const Pedestal = ({ glow = 0.5 }: { glow?: number }) => (
  <>
    <ellipse cx={0} cy={14} rx={92} ry={13} fill="#070414" opacity="0.6" filter="url(#soft)" />
    <Grain>
      <P d="M-74 0V10C-74 24 74 24 74 10V0Z" f={['#7a68c8', '#4a3a96', '#2a1f63']} dir="c" />
      <E rx={74} ry={12} f={['#b9a9f5', '#8a77dc']} />
    </Grain>
    <ellipse rx={58} ry={8.5} fill="none" stroke="#9ff2ff" strokeWidth={2.4} opacity={0.4 + glow * 0.6} />
  </>
);

/** Trait d'un insigne allumé. */
const INK = '#1b1230';
/** Dessins des insignes : C, Python, web, bases de données, puis TypeScript, Dart et Luau. */
const signs: ((c: string) => ReactNode)[] = [
  (c) => (
    <Tag size={27} c={c} font="M PLUS Rounded 1c">
      C
    </Tag>
  ),
  (c) =>
    c === INK ? (
      <G s={1.12}>
        <Snakes a="#2f6da3" b="#f2b100" eye="#fff" />
      </G>
    ) : (
      <Snakes a={c} b={c} eye="#241c50" />
    ),
  (c) => (
    <path
      d="M-5-8L-13 0-5 8M5-8L13 0 5 8"
      fill="none"
      stroke={c}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  (c) => (
    <path
      d="M-10-8C-10-13 10-13 10-8V8C10 13-10 13-10 8ZM-10-8C-10-3 10-3 10-8M-10 0C-10 5 10 5 10 0"
      fill="none"
      stroke={c}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  ),
];
for (const name of ['TS', 'D', 'Lu'])
  signs.push((c) => (
    <Tag size={name.length > 1 ? 18 : 25} c={c} font="M PLUS Rounded 1c">
      {name}
    </Tag>
  ));
const TINTS = [
  ['#7fbfe4', '#2f72ab'],
  ['#ffffff', '#cddbe8'],
  ['#ffa27a', '#dc4f22'],
  ['#8fe3b0', '#2a9a62'],
  ['#9dbcff', '#3f66d8'],
  ['#8fe8f5', '#1f97b8'],
  ['#e3b0ff', '#8f45c8'],
] as const;
export const Badge = ({ i, on = 1, s = 1 }: { i: number; on?: number; s?: number }) => (
  <G s={s}>
    <Grain>
      <P d="M0-26L22-13V13L0 26-22 13V-13Z" f={on > 0.5 ? GOLD : ['#6d5fae', '#43367f']} />
      <P d="M0-20L17-10V10L0 20-17 10V-10Z" f={on > 0.5 ? TINTS[i]! : ['#332a68', '#241c50']} />
    </Grain>
    {signs[i]!(on > 0.5 ? INK : '#7a6cc0')}
  </G>
);

/** Écran de sélection : le cadre saute d'un insigne à l'autre, le personnage l'attend sur son socle. */
const Hero = ({ t }: { t: number }) => {
  const n = Math.floor(cycle(t, 5) * 4);
  const u = cycle(t, 1.25) * 1.25;
  const hop = pulse(u, 0, 0.35);
  const spots = [
    [82, 122],
    [82, 184],
    [398, 122],
    [398, 184],
  ] as const;
  return (
    <>
      <Hall t={t} />
      <G x={240} y={222} s={0.94}>
        <Pedestal glow={hop} />
        <Hero2 t={t} />
      </G>
      {spots.map(([x, y], i) => (
        <g key={x + y}>
          <Grain>
            <R
              x={x - 62}
              y={y - 25}
              w={124}
              h={50}
              r={8}
              f={i === n ? ['#5a49b8', '#3a2c86'] : ['#2b2163', '#1c1546']}
            />
          </Grain>
          <G x={x - 34} y={y} s={1 + (i === n ? hop * 0.14 : 0)}>
            <Badge i={i} on={i === n ? 1 : 0.8} s={0.82} />
          </G>
          {[0, 1, 2, 3].map((k) => (
            <R
              key={k}
              x={x - 10 + k * 17}
              y={y - 6}
              w={13}
              h={12}
              r={2}
              f={k < PROJECTS[i]! ? '#ffd24a' : '#120c33'}
            />
          ))}
          {i === n ? (
            <rect
              x={x - 65 - hop * 3}
              y={y - 28 - hop * 3}
              width={130 + hop * 6}
              height={56 + hop * 6}
              rx={11}
              fill="none"
              stroke="#9ff2ff"
              strokeWidth={3}
            />
          ) : null}
        </g>
      ))}
    </>
  );
};

/** Ouverture du film : à chaque insigne choisi, l'aventurier tourne sur lui-même et change de tenue. */
const Opening = ({ t }: { t: number }) => {
  const n = Math.min(3, Math.floor(t / 1.125));
  const u = t - n * 1.125;
  const spin = at(u, 0, 0.55, 'power2.out');
  const flash = pulse(u, 0, 0.45);
  const spots = [
    [82, 122],
    [82, 184],
    [398, 122],
    [398, 184],
  ] as const;
  return (
    <>
      <Hall t={t * 1.11} />
      <Light x={240} y={150} r={60 + flash * 110} c="#9ff2ff" o={flash} />
      <G x={240} y={220} s={0.72}>
        <Pedestal glow={flash} />
        <G
          y={-Math.sin(spin * Math.PI) * 22}
          sx={Math.cos((1 - spin) * Math.PI * 2) || 0.02}
          sy={1 + flash * 0.05}
        >
          <Adventurer skin={n} t={t} />
        </G>
      </G>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + n;
        const r = 30 + spin * 95;
        return spin < 1 ? (
          <G key={i} x={240 + Math.cos(a) * r} y={150 + Math.sin(a) * r * 0.7} s={1 - spin} r={t * 300}>
            <R x={-5} y={-5} w={10} h={10} r={1} f={TINTS[n]![0]!} />
          </G>
        ) : null;
      })}
      {spots.map(([x, y], i) => (
        <G key={x + y} x={x} y={y} s={1 + (i === n ? 0.25 + flash * 0.35 : 0)}>
          <Badge i={i} on={i === n ? 1 : 0} s={1.1} />
        </G>
      ))}
    </>
  );
};

/** Projets reliés à C, Python, web et bases de données dans src/data/skills.ts du site. */
const PROJECTS = [1, 3, 3, 4];

/** L'arbre : un insigne au centre, les projets où il a servi au bout des branches. */
const Tree = ({ t }: { t: number }) => {
  const nodes = [
    [96, 96],
    [240, 196],
    [384, 96],
  ] as const;
  return (
    <>
      <Hall t={t * 0.8} />
      {nodes.map(([x, y], i) => {
        const k = at(t, 0.7 + i * 0.7, 0.55, 'power2.inOut');
        const d = `M240 96L${x} ${y}`;
        return (
          <g key={x}>
            <L d={d} c="#120c33" w={11} />
            <L d={d} c="#ffd24a" w={5} k={k} />
          </g>
        );
      })}
      {nodes.map(([x, y], i) => {
        const on = at(t, 1.15 + i * 0.7, 0.5, 'back.out(1.8)');
        return (
          <G key={x} x={x} y={y}>
            <Grain>
              <E rx={46} f={on > 0.1 ? GOLD : ['#6d5fae', '#43367f']} />
              <E rx={39} f={['#3f3192', '#241a5c']} />
            </Grain>
            <G s={0.35 + 0.65 * on} o={0.25 + 0.75 * clamp(on)}>
              {i === 0 ? (
                <Grain>
                  <R x={-2} y={-32} w={4} h={10} f="#8a97a2" />
                  <E y={-33} rx={4} f="#ffd24a" />
                  <R x={-27} y={-22} w={54} h={42} r={11} f={['#f4ecd8', '#cbb894']} />
                  <R x={-20} y={-13} w={40} h={23} r={7} f="#14343a" />
                  <R x={-12} y={-7} w={7} h={11} r={3} f="#7df0d0" />
                  <R x={5} y={-7} w={7} h={11} r={3} f="#7df0d0" />
                </Grain>
              ) : i === 1 ? (
                <Books />
              ) : (
                <G s={0.42} y={6}>
                  <Helmet t={t} />
                </G>
              )}
            </G>
          </G>
        );
      })}
      <G x={240} y={96} s={1.75 + pulse(t, 0.45, 0.4) * 0.12}>
        <Badge i={1} />
      </G>
    </>
  );
};
export const Books = () => (
  <Grain>
    <R x={-27} y={12} w={54} h={11} r={2} f={['#5a86d8', '#2a4a9a']} />
    <R x={-23} y={2} w={48} h={10} r={2} f={['#ffcf6b', '#d8901f']} />
    <P d="M0-22C-10-28-22-27-27-24V-1C-20-4-8-4 0 1 8-4 20-4 27-1V-24C22-27 10-28 0-22Z" f={CREAM} />
    <R x={-1} y={-22} w={2} h={23} f="#c99a5e" />
  </Grain>
);

/** Un cran de jauge par projet réel : la cartouche entre, le cran s'allume. */
const Gauge = ({ t }: { t: number }) => {
  const filled = [0.9, 1.9, 2.9].filter((s) => t > s).length;
  const u = clamp((t - 0.35) / 3);
  const n = Math.min(2, Math.floor(u * 3));
  const fall = at(t, 0.35 + n, 0.55, 'power2.in');
  return (
    <>
      <Hall t={t * 0.8} />
      {u < 1 ? (
        <G x={240} y={mix(-40, 128, fall)}>
          <Grain>
            <R x={-34} y={-42} w={68} h={74} r={5} f={['#dfe6ec', '#a9b4be']} />
            <R x={-26} y={-34} w={52} h={40} r={3} f={TINTS[[2, 0, 3][n]!]!} />
            <R x={-20} y={14} w={40} h={5} r={2} f="#6d7883" />
          </Grain>
          <G y={-14}>{signs[[2, 0, 3][n]!]!('#1b1230')}</G>
        </G>
      ) : null}
      <G x={240} y={176 + pulse(t, 0.85 + n, 0.25) * 4}>
        <ellipse cy={56} rx={170} ry={11} fill="#070414" opacity="0.6" filter="url(#soft)" />
        <Grain>
          <P d={poly(-140, -26, 140, -26, 154, -10, -154, -10)} f={['#a392ec', '#8371d4']} />
          <R x={-154} y={-10} w={308} h={64} r={6} f={['#6552bd', '#3d2f8a']} />
          <R x={-44} y={-23} w={88} h={9} r={3} f="#150e38" />
        </Grain>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i}>
            <R x={-126 + i * 52} y={8} w={44} h={28} r={4} f="#150e38" />
            {i < filled ? (
              <Grain>
                <R x={-122 + i * 52} y={12} w={36} h={20} r={3} f={['#fff0a0', '#ffc83c', '#e8921c']} />
              </Grain>
            ) : null}
          </g>
        ))}
      </G>
    </>
  );
};

export const skills: Show = {
  title: { fr: 'COMPÉTENCES', en: 'SKILLS' },
  look: { font: 'jersey-15', size: 74, f: ['#ffffff', '#9ff2ff', '#4fb4f0'], edge: '#120c33', spacing: 1 },
  Hero,
  Opening,
  shots: [Tree, Gauge],
  frames: [{ w: 250 }, { w: 390 }, { w: 300 }],
};
