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
  Pool,
  pulse,
  R,
  rnd,
  Tag,
  wave,
} from './kit';
import { BLACK, CREAM, DeskLamp, LyingPencil, SILVER, WOOD } from './props';
import type { Show } from './show';

/** Mur de planches, lampe chaude. */
const Wall = ({ x = 330, y = 120 }: { x?: number; y?: number }) => (
  <Backdrop f={['#6a3c22', '#7a4728', '#55301b']}>
    {Array.from({ length: 11 }, (_, i) => (
      <g key={i}>
        <rect x={-30 + i * 52} y={-40} width={1.8} height={360} fill="#321707" opacity={0.7} />
        <rect x={-27.8 + i * 52} y={-40} width={0.8} height={360} fill="#c58a57" opacity={0.35} />
        <L
          d={`M${-8 + i * 52} -20C${-14 + i * 52} 60 ${-1 + i * 52} 110 ${-9 + i * 52} 220`}
          c="#3c1c0b"
          w={1}
          o={0.3}
        />
      </g>
    ))}
    <Light x={x} y={y} r={260} c="#ffcf7a" o={0.85} />
  </Backdrop>
);
const Bench = ({ y = 212 }: { y?: number }) => (
  <Grain soft>
    <R x={-40} y={y} w={560} h={11} f={['#e0a562', '#c07f40']} />
    <R x={-40} y={y + 11} w={560} h={90} f={['#8a4e27', '#532a12']} />
  </Grain>
);
const Board = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <>
    <rect x={x + 4} y={y + 14} width={w - 4} height={7} fill="#1c0a04" opacity="0.5" filter="url(#soft)" />
    <Grain>
      <R x={x} y={y} w={w} h={9} r={1} f={['#d99a58', '#a8662f']} />
      <P d={`M${x + 12} ${y + 9}h9v15z M${x + w - 12} ${y + 9}h-9v15z`} f={BLACK} />
    </Grain>
  </>
);

/** Boîte de rangement, son étiquette de papier. */
export const Box = ({
  f,
  label,
  w = 58,
  h = 40,
}: {
  f: readonly string[];
  label: string;
  w?: number;
  h?: number;
}) => (
  <>
    <Grain>
      <R x={-w / 2} y={-h} w={w} h={h} r={2} f={f} />
      <R x={-w / 2 - 3} y={-h - 5} w={w + 6} h={12} r={2} f={f} />
      <R x={-w * 0.32} y={-h * 0.68} w={w * 0.64} h={h * 0.46} r={1.5} f={CREAM} />
    </Grain>
    <Tag y={-h * 0.45} size={h * 0.34} c="#3a2418">
      {label}
    </Tag>
  </>
);

/** Ordinateur maison : boîtier de bois, écran vert, clavier. Origine au milieu du bas. */
export const Terminal = ({ t, lines = 4 }: { t: number; lines?: number }) => {
  const typed = cycle(t, 5) * 6;
  return (
    <>
      <Grain>
        <R x={-66} y={-106} w={132} h={98} r={8} f={WOOD} />
        <R x={-58} y={-98} w={94} h={76} r={9} f={BLACK} />
        <E x={51} y={-84} rx={7} f={SILVER} />
        <E x={51} y={-64} rx={7} f={SILVER} />
        <R x={-60} y={-9} w={20} h={9} r={2} f={BLACK} />
        <R x={40} y={-9} w={20} h={9} r={2} f={BLACK} />
      </Grain>
      {[-46, -40, -34].map((y) => (
        <R key={y} x={43} y={y} w={16} h={2.4} r={1.2} f="#3a1c0c" />
      ))}
      <R x={-52} y={-92} w={82} h={64} r={6} f={['#0f3b2c', '#0a2a20']} />
      {Array.from({ length: lines }, (_, i) => (
        <g key={i}>
          <L d={`M-45 ${-82 + i * 13}l4 3-4 3`} c="#7dffb0" w={1.8} o={typed > i ? 1 : 0.15} />
          <L
            d={`M-35 ${-79 + i * 13}h${[40, 26, 50, 32][i]}`}
            c={i === 2 ? '#ffd76a' : '#7dffb0'}
            w={3}
            k={clamp(typed - i)}
          />
        </g>
      ))}
      <R x={-35 + 6} y={-40} w={5} h={8} f="#7dffb0" o={cycle(t, 1.25) < 0.5 ? 0.9 : 0} />
      <path d="M-50-90C-30-94 0-94 10-90-8-84-20-70-26-46-40-56-48-72-50-90Z" fill="#fff" opacity="0.08" />
    </>
  );
};

/** Meuble à fiches : trois tiroirs, comme trois tables. */
export const Drawers = ({ open = 0 }: { open?: number }) => (
  <>
    <Grain>
      <R x={-44} y={-96} w={88} h={96} r={4} f={['#4f8fbf', '#2a5f92', '#183d66']} />
      {[0, 1, 2].map((i) => (
        <R key={i} x={-38} y={-90 + i * 30} w={76} h={26} r={2} f={['#6fb0d8', '#3a78ab']} />
      ))}
    </Grain>
    {[0, 2].map((i) => (
      <g key={i}>
        <R x={-17} y={-84 + i * 30} w={34} h={9} r={1} f="#fff3d8" />
        <R x={-8} y={-71 + i * 30} w={16} h={3} r={1.5} f="#12304f" />
      </g>
    ))}
    <G y={open * 7} s={1 + open * 0.08} cy={-47}>
      {open > 0.05 ? (
        <Grain>
          {[-22, -8, 6, 20].map((x, i) => (
            <R
              key={x}
              x={x - 9}
              y={-62 - open * (15 + (i % 2) * 5)}
              w={18}
              h={24}
              r={1}
              f={i === 1 ? ['#ffb0a0', '#e9633c'] : CREAM}
            />
          ))}
        </Grain>
      ) : null}
      <Grain>
        <R x={-40} y={-60} w={80} h={27} r={2} f={['#7fbfe4', '#3f82b8']} />
      </Grain>
      <R x={-17} y={-54} w={34} h={9} r={1} f="#fff3d8" />
      <R x={-8} y={-41} w={16} h={3} r={1.5} f="#12304f" />
    </G>
  </>
);

/** Une page web encadrée : bandeau, tableau, barres. */
export const Frame = ({ k = 1 }: { k?: number }) => (
  <>
    <Grain>
      <R x={-52} y={-90} w={104} h={90} r={3} f={['#e8b36c', '#b06c30']} />
      <R x={-45} y={-83} w={90} h={76} r={1} f={['#fdfbf4', '#efe5cf']} />
      <R x={-45} y={-83} w={90} h={13} f={['#e9633c', '#c2411f']} />
    </Grain>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-39 + i * 7} cy={-76.5} r={2} fill="#fff3d8" />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <R
        key={i}
        x={-38 + i * 11}
        y={-16 - [14, 26, 20, 38][i]! * k}
        w={8}
        h={[14, 26, 20, 38][i]! * k}
        f={['#3f82b8', '#2c9a86', '#f0a92a', '#e9633c'][i]!}
      />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <L key={i} d={`M14 ${-58 + i * 12}h${[24, 18, 24, 14][i]}`} c="#b9a27c" w={3} />
    ))}
  </>
);

/** Feuille punaisée au liège. */
const Pinned = ({
  x,
  y,
  r,
  f = CREAM,
  pin = '#d2431f',
  children,
}: {
  x: number;
  y: number;
  r: number;
  f?: readonly string[];
  pin?: string;
  children?: ReactNode;
}) => (
  <G x={x} y={y} r={r}>
    <rect x={-17} y={2} width={38} height={46} fill="#1c0a04" opacity="0.4" filter="url(#soft)" />
    <Grain>
      <R x={-19} y={-3} w={38} h={46} r={1} f={f} />
    </Grain>
    {children}
    <E y={0} rx={3.4} f={['#ffd0b8', pin]} />
  </G>
);
const Cork = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <Grain>
    <R x={x} y={y} w={w} h={h} r={3} f={['#8a4e27', '#5b2f14']} />
    <R x={x + 6} y={y + 6} w={w - 12} h={h - 12} r={1} f={['#dba868', '#c08a4c']} />
  </Grain>
);
const Scribble = ({ n = 3, c = '#6a5238' }: { n?: number; c?: string }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <L key={i} d={`M-12 ${13 + i * 8}h${[24, 17, 21, 12][i % 4]}`} c={c} w={2.2} />
    ))}
  </>
);

/** Roue dentée. */
export const Gear = ({ r, teeth, f }: { r: number; teeth: number; f: readonly string[] }) => (
  <>
    <Grain>
      {Array.from({ length: teeth }, (_, i) => (
        <G key={i} r={(i * 360) / teeth}>
          <P
            d={poly(-r * 0.16, -r + 2, -r * 0.1, -r - r * 0.2, r * 0.1, -r - r * 0.2, r * 0.16, -r + 2)}
            f={f}
          />
        </G>
      ))}
      <E rx={r} f={f} />
    </Grain>
    {[0, 90, 180, 270].map((a) => (
      <G key={a} r={a + 45}>
        <circle cx={r * 0.52} r={r * 0.2} fill="#3a1c0c" opacity={0.75} />
      </G>
    ))}
    <E rx={r * 0.22} f={SILVER} />
  </>
);
/** Ballon de chimiste : le liquide monte, mousse, puis déborde en une bulle. */
export const Flask = ({ t, f, late = 0 }: { t: number; f: readonly string[]; late?: number }) => {
  const k = cycle(t, 2.5, late);
  const rise = Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5) * (k > 0.86 ? (1 - k) / 0.14 : 1);
  const top = 22 - rise * 26;
  const w = Math.min(24, 25 - Math.max(0, -top) * 0.5);
  return (
    <G r={wave(t, 0.625, late) * 3.5 * rise} cy={30}>
      <Grain>
        <P d="M-7-34H7V-14C32-4 32 32 12 34H-12C-32 32-32-4-7-14Z" f={['#eafcff', '#a9d6de']} o={0.55} />
        <P
          d={`M${-w} ${top}Q0 ${top + wave(t, 0.625) * 4} ${w} ${top}C28 28 20 31 11 31H-11C-20 31-28 28 ${-w} ${top}Z`}
          f={f}
        />
        <R x={-10} y={-39} w={20} h={7} r={3} f={['#f6cf82', '#a8662a']} />
      </Grain>
      {[0, 1, 2, 3].map((i) => {
        const b = cycle(t, 1.25, i / 4 + late);
        return (
          <circle
            key={i}
            cx={(rnd(i + late * 9) - 0.5) * 26}
            cy={mix(26, top + 3, b)}
            r={2 + rnd(i) * 2}
            fill="#fff"
            opacity={0.7}
          />
        );
      })}
      {k > 0.6 ? (
        <circle
          cx={wave(k, 0.3) * 5}
          cy={mix(-36, -92, (k - 0.6) / 0.4)}
          r={4 + k * 6}
          fill={f[0]}
          opacity={(1 - k) * 2.2}
        />
      ) : null}
      <L d="M-19 2C-23 10-21 20-15 26" c="#fff" w={3} o={0.75} />
    </G>
  );
};

/** L'atelier en marche : engrenages, ballons qui moussent, écran qui tape, lampe qui se penche. */
const Hero = ({ t }: { t: number }) => {
  const beat = Math.abs(wave(t, 1.25));
  const nod = wave(t, 2.5);
  return (
    <>
      <Wall x={356} y={130} />
      <G x={64} y={112} r={(t / 5) * 360}>
        <Gear r={32} teeth={12} f={['#ffcf6b', '#c67d17']} />
      </G>
      <G x={112} y={146} r={-(t / 5) * 720 + 14}>
        <Gear r={18} teeth={6} f={['#8fd0e0', '#2f72ab']} />
      </G>
      <Cork x={338} y={70} w={122} h={76} />
      <Pinned x={368} y={86} r={-5 + nod * 4}>
        <Scribble n={4} />
      </Pinned>
      <Pinned x={424} y={84} r={4 - nod * 5} f={['#ffe07a', '#f0b63a']} pin="#2a5f92">
        <Scribble />
      </Pinned>
      <Light
        d={`M${330 + nod * 8} 122L${190 + nod * 34} 222H${440 + nod * 34}L${366 + nod * 8} 128Z`}
        x={350}
        y={124}
        r={150}
        c="#ffe08a"
        o={0.6}
      />
      <Pool x={226} y={216} w={190} c="#2a1005" />
      <Bench />
      <G x={232} y={217 - beat * 3} s={1.1} sy={1.1 * (1 + beat * 0.025)}>
        <Terminal t={t} />
      </G>
      <G x={60} y={196} s={0.98}>
        <Flask t={t} f={['#8ff0a0', '#1f9a5a']} />
      </G>
      <G x={124} y={201} s={0.84}>
        <Flask t={t} f={['#ff9db8', '#c21d4c']} late={0.5} />
      </G>
      <Pool x={402} y={220} w={80} c="#2a1005" />
      <G x={404} y={219} s={1.02} r={nod * 3.5}>
        <DeskLamp />
      </G>
      {/* Le crayon roule sur l'établi. */}
      <G x={262 + nod * 16} y={246} r={-3 + nod * 5}>
        <LyingPencil />
      </G>
    </>
  );
};

/** Trois projets de cours, rangés sur la même étagère. */
const Trials = ({ t }: { t: number }) => {
  const lit = (i: number) => at(t, 0.35 + i * 0.95, 0.5, 'power2.out');
  return (
    <>
      <Wall x={240} y={30} />
      {[0, 1, 2].map((i) => (
        <Light key={i} x={92 + i * 148} y={120} r={92} c="#ffe08a" o={0.6 * lit(i)} />
      ))}
      <Board x={14} y={186} w={452} />
      {['C', 'SQL', 'WEB'].map((name, i) => (
        <G key={name} x={92 + i * 148} y={196}>
          <Grain>
            <R x={-26} y={5} w={52} h={20} r={2} f={CREAM} />
          </Grain>
          <Tag y={15} size={13} c="#3a2418">
            {name}
          </Tag>
        </G>
      ))}
      <G x={92} y={186 - pulse(t, 0.35, 0.45) * 12} s={0.96}>
        <Terminal t={t * 1.2} />
      </G>
      <G x={240} y={186 - pulse(t, 1.3, 0.45) * 12} s={1.06}>
        <Drawers open={at(t, 1.5, 0.8, 'back.out(1.6)')} />
      </G>
      <G x={388} y={186 - pulse(t, 2.25, 0.45) * 12} s={1.1}>
        <Frame k={at(t, 2.4, 0.9, 'power3.out')} />
      </G>
    </>
  );
};

/** Les essais : une idée de plus au tableau. */
const Grow = ({ t }: { t: number }) => {
  const pinned = at(t, 0.9, 0.55, 'power3.in');
  const thread = at(t, 1.5, 1.2, 'power1.inOut');
  return (
    <>
      <Wall x={240} y={90} />
      <Cork x={60} y={22} w={360} h={212} />
      <L d="M116 62L226 52 342 74" c="#c8321f" w={1.8} k={1} />
      <L d="M342 74L262 146" c="#c8321f" w={1.8} k={thread} />
      <G s={1.35} x={116} y={62}>
        <Pinned x={0} y={0} r={-6}>
          <Scribble n={4} />
        </Pinned>
      </G>
      <G s={1.35} x={226} y={52}>
        <Pinned x={0} y={0} r={3} f={['#bfe6f5', '#7cc0dd']} pin="#d2431f">
          <G y={23} s={0.3}>
            <circle r={24} fill="none" stroke="#1b4f7d" strokeWidth={6} />
            <L d="M-10-14L16 0-10 14Z" c="#1b4f7d" w={6} />
          </G>
        </Pinned>
      </G>
      <G s={1.35} x={342} y={74}>
        <Pinned x={0} y={0} r={7} f={['#ffe07a', '#f0b63a']} pin="#2a5f92">
          <Scribble />
        </Pinned>
      </G>
      <G s={1.35} x={118} y={152}>
        <Pinned x={0} y={0} r={4} f={['#ffb0a0', '#e98068']} pin="#2a5f92">
          <Scribble c="#7a2014" />
        </Pinned>
      </G>
      <G
        s={1.5 + (1 - pinned) * 1.1}
        x={262}
        y={146 + (1 - pinned) * 40}
        o={at(t, 0.35, 0.3, 'none')}
        r={(1 - pinned) * -9}
      >
        <Pinned x={0} y={0} r={-3} f={['#c9f0b0', '#86c969']} pin="#d2431f">
          <L d="M-9 26L-3 33 10 17" c="#1f5a2a" w={4} k={at(t, 2.7, 0.5, 'power2.out')} />
        </Pinned>
      </G>
    </>
  );
};

export const lab: Show = {
  title: 'LAB',
  look: {
    font: 'permanent-marker',
    size: 58,
    f: ['#fff6d8', '#ffd76a', '#f0a02a'],
    edge: '#3a1a08',
    spacing: 2,
  },
  Hero,
  shots: [Trials, Grow],
  frames: [{ w: 300 }, { w: 390 }, { w: 350 }],
};
