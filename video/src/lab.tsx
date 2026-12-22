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
  Pool,
  pulse,
  R,
  rnd,
  Steam,
  tube,
  wave,
  type Dir,
} from './kit';
import { BLACK, Programme, SILVER, Static, TvSet, WOOD } from './props';
import type { Show } from './show';

const GREEN = ['#d8ff8a', '#79c93a', '#2c7a2f', '#0f3d24'] as const;
const PINK = ['#ffb0c8', '#e2447d', '#84164f'] as const;
const AMBER = ['#ffe08a', '#f2982a', '#a14c0c'] as const;

const Room = () => (
  <Backdrop f={['#2a1f52', '#43316f', '#2a2148']}>
    <Light x={240} y={150} r={230} c="#d7ff9a" o={0.42} />
  </Backdrop>
);
const Shelf = () => (
  <>
    <Grain soft>
      <R x={20} y={94} w={116} h={8} f={WOOD} />
      <R x={346} y={94} w={116} h={8} f={WOOD} />
    </Grain>
    {(
      [
        [40, PINK],
        [66, AMBER],
        [92, GREEN],
        [118, ['#9fd6ff', '#3a7fc4', '#173a75']],
        [368, AMBER],
        [396, ['#9fd6ff', '#3a7fc4', '#173a75']],
        [424, PINK],
        [448, GREEN],
      ] as const
    ).map(([x, f], i) => (
      <G key={x} x={x} y={94} s={0.9 + (i % 3) * 0.1}>
        <Grain>
          <R x={-4} y={-36} w={8} h={8} f={WOOD} />
          <R x={-9} y={-29} w={18} h={29} r={3} f={['#e7efe8', '#9fb0b8']} o={0.5} />
          <R x={-9} y={-18} w={18} h={18} r={3} f={f} />
          <R x={-7} y={-16} w={14} h={9} f="#fff3d8" o={0.85} />
        </Grain>
      </G>
    ))}
  </>
);
const Bench = () => (
  <Grain soft>
    <R x={-40} y={206} w={560} h={11} f={['#b98a63', '#7d5234']} />
    <R x={-40} y={217} w={560} h={90} f={['#4a2c3c', '#231531']} />
  </Grain>
);

/** Verre soufflé : `d` est la silhouette, `level` la hauteur du liquide. */
const Glass = ({
  d,
  f,
  level,
  t,
  id,
  bubbles = 7,
  span = 40,
  bottom = 0,
  dir = 'v',
  slosh = 6,
}: {
  d: string;
  slosh?: number;
  f: readonly string[];
  level: number;
  t: number;
  id: string;
  bubbles?: number;
  span?: number;
  bottom?: number;
  dir?: Dir;
}) => (
  <>
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
    <P d={d} f={['#f4fff6', '#a8c4cf', '#6d86a8']} dir="h" o={0.32} />
    <Grain>
      <g clipPath={`url(#${id})`}>
        <P
          d={`M-90 ${level}Q-45 ${level + wave(t, 1.25) * slosh} 0 ${level}T90 ${level}V120H-90Z`}
          f={f}
          dir={dir}
        />
        <P
          d={`M-90 ${level}Q-45 ${level + wave(t, 1.25) * slosh} 0 ${level}T90 ${level}V${level + 4}H-90Z`}
          f={f[0]!}
          o={0.7}
        />
      </g>
    </Grain>
    <g clipPath={`url(#${id})`}>
      {Array.from({ length: bubbles }, (_, i) => {
        const k = cycle(t, 1.25, rnd(i + 2));
        return (
          <circle
            key={i}
            cx={(rnd(i * 3) - 0.5) * span + wave(k, 0.6, rnd(i)) * 2}
            cy={mix(bottom, level + 2, k)}
            r={1.4 + rnd(i + 8) * 2.6}
            fill="#fff"
            opacity={0.55}
          />
        );
      })}
    </g>
    <path d={d} fill="none" stroke="#eafff4" strokeWidth={1.3} opacity={0.55} />
  </>
);
const ERLEN = 'M-13-78H13V-42L48 28C52 38 46 44 38 44H-38C-46 44-52 38-48 28L-13-42Z';
const BALL = 'M-8-60H8V-34A34 34 0 1 1-8-34Z';

const Hero = ({ t }: { t: number }) => {
  const drop = cycle(t, 1.25);
  const u = cycle(t, 2.5) * 2.5;
  const swell = pulse(u, 0.2, 2);
  const foam = pulse(u, 0.95, 1.15);
  const fall = clamp((u - 1.5) / 0.6) ** 2;
  const shake = wave(t, 0.3125) * swell * 0.55 + wave(t, 2.5) * 0.5;
  return (
    <>
      <Room />
      <Shelf />
      <Bench />
      {/* Ballon rose sur sa flamme. */}
      <Pool x={112} y={208} w={90} />
      <Grain>
        <R x={98} y={190} w={28} h={18} r={2} f={SILVER} dir="c" />
        <R x={106} y={176} w={12} h={18} f={SILVER} dir="c" />
        <P
          d={tube(
            [
              [70, 206],
              [80, 170],
            ],
            [4, 3],
          )}
          f={BLACK}
        />
        <P
          d={tube(
            [
              [154, 206],
              [144, 170],
            ],
            [4, 3],
          )}
          f={BLACK}
        />
        <R x={74} y={166} w={76} h={4} r={2} f={BLACK} />
      </Grain>
      <G x={112} y={176} cy={0} sy={1.3 + wave(t, 0.625) * 0.4} sx={1.2 - wave(t, 0.625) * 0.2}>
        <P d="M-7 0C-9-8-2-9 0-18 2-9 9-8 7 0Z" f={['#fff6c0', '#ffb13c', '#f0592a']} />
        <P d="M-3.500 0C-4-4-1-5 0-9 1-5 4-4 3.500 0Z" f="#aee6ff" />
      </G>
      <G x={112} y={130}>
        <Glass d={BALL} f={PINK} level={-2} t={t} id="ball" span={44} bottom={32} />
        <L d="M-26-12C-22-22-16-27-10-29" c="#fff" w={3} o={0.75} />
      </G>
      {/* Grande fiole au centre. */}
      <Pool x={240} y={210} w={150} />
      {/* La réaction s'emballe : la fiole danse, puis la mousse jaillit. */}
      <G x={240} y={162} s={1.02} r={shake * 9} cy={44}>
        {foam > 0.02 ? (
          <Grain>
            {Array.from({ length: 13 }, (_, i) => {
              const a = (i / 12 - 0.5) * 2.5;
              const far = foam * (24 + rnd(i) * 36);
              return (
                <E
                  key={i}
                  x={Math.sin(a) * far}
                  y={-76 - Math.cos(a) * far * 0.8 + fall * 40}
                  rx={foam * (7 + rnd(i + 4) * 8)}
                  f={['#f1ffd0', '#a5e65a', '#3f9a38']}
                />
              );
            })}
            <P
              d={`M-11-78H11L${8 + foam * 7}-${84 + foam * 22}H-${8 + foam * 7}Z`}
              f={['#e6ffb0', '#8fd84a']}
            />
          </Grain>
        ) : null}
        <Glass
          d={ERLEN}
          f={GREEN}
          level={-10 - swell * 34}
          slosh={6 + swell * 12}
          t={t}
          id="erlen"
          bubbles={15}
          span={70}
          bottom={42}
        />
        <L d="M-34 26C-28 8-18-14-12-28" c="#fff" w={4} o={0.7} />
        <Grain>
          <R x={-17} y={-83} w={34} h={7} r={3} f={['#eefcf4', '#9ab4bd']} />
        </Grain>
        {[8, 18, 28].map((y) => (
          <L key={y} d={`M${20 + (y - 8) * 0.4} ${y}h9`} c="#eafff4" w={1.4} o={0.8} />
        ))}
      </G>
      {[0, 1, 2, 3].map((i) => {
        const k = cycle(t, 2.5, i / 4);
        return (
          <circle
            key={i}
            cx={240 + wave(k, 0.8, i * 0.3) * 13}
            cy={82 - k * 44}
            r={3 + i * 0.9 + k * 3}
            fill="#c9ff8a"
            fillOpacity={0.35 * (1 - k)}
            stroke="#eaffc9"
            strokeWidth={1.1}
            strokeOpacity={1 - k}
          />
        );
      })}
      {/* Pipette au-dessus du bécher. */}
      <Pool x={366} y={208} w={90} />
      <G x={366} y={178}>
        <Glass
          d="M-28-34H28V20C28 26 24 29 18 29H-18C-24 29-28 26-28 20Z"
          f={AMBER}
          level={-6}
          t={t}
          id="beaker"
          bubbles={5}
          span={40}
          bottom={26}
        />
        <L d="M-21-24V14" c="#fff" w={3} o={0.6} />
        <circle cy={mix(-56, -8, drop ** 2)} r={3} fill="#ffb13c" opacity={drop < 0.96 ? 1 : 0} />
      </G>
      <G x={366} y={80 + pulse(t % 1.25, 0, 0.6) * 9} r={wave(t, 2.5) * 7}>
        <Grain>
          <P d="M-7-22C-12-40 12-40 7-22Z" f={PINK} />
          <R x={-8} y={-23} w={16} h={5} r={2} f={BLACK} />
          <P d="M-4-18H4V22L1.500 38H-1.500L-4 22Z" f={['#fbe3b8', '#e9a040']} o={0.85} />
        </Grain>
      </G>
    </>
  );
};

/** Trois essais sous cloche : une main, un haut-parleur, une petite télé. */
const Trials = ({ t }: { t: number }) => (
  <>
    <Room />
    <Bench />
    {[0, 1, 2].map((i) => {
      const x = 96 + i * 144;
      const lift = at(t, 0.3 + i * 0.35, 0.7);
      return (
        <g key={i}>
          <Pool x={x} y={208} w={124} />
          <Grain>
            <R x={x - 54} y={192} w={108} h={14} r={5} f={WOOD} />
          </Grain>
          <G x={x} y={mix(190, 140, lift)} o={clamp(lift * 2)} s={mix(0.5, 1, lift)}>
            {i === 0 ? (
              <G r={wave(t, 1.5) * 9} y={wave(t, 1.5) * 4} s={1.35} x={-8}>
                <Grain>
                  <P
                    d="M-4 26C-13 20-20 8-17 3-14-1-8 3-6 7V-26C-6-34 5-34 5-26V-4C7-9 14-8 14-2 17-6 23-4 23 1 26-2 31 0 31 6V16C31 28 24 34 14 34H7C2 34-1 30-4 26Z"
                    f={['#fffaf0', '#e6d8cc', '#a89cab']}
                  />
                  <R x={-4} y={33} w={30} h={12} r={3} f={['#4fa3cf', '#1b4f7d']} />
                </Grain>
                <L d="M5 0V10M14 1V11M23 3V12" c="#8a7a90" w={1.6} />
              </G>
            ) : i === 1 ? (
              <>
                <Grain>
                  <R x={-27} y={-44} w={54} h={92} r={5} f={['#7a4a2c', '#3c1f14']} />
                  <E y={-22} rx={12} f={BLACK} />
                  <E y={-22} rx={5} f={SILVER} />
                  <E y={18} rx={21 + Math.max(0, wave(t, 0.5)) * 1.8} f={BLACK} />
                  <E y={18} rx={9 + Math.max(0, wave(t, 0.5)) * 1.8} f={SILVER} />
                </Grain>
                {[0, 1].map((n) => {
                  const k = cycle(t, 1, n / 2);
                  return (
                    <g key={n} opacity={1 - k}>
                      <L
                        d={`M${32 + k * 12} ${2 - k * 8}Q${40 + k * 16} 18 ${32 + k * 12} ${34 + k * 8}`}
                        c="#ffe08a"
                        w={2.4}
                      />
                      <L
                        d={`M${-32 - k * 12} ${2 - k * 8}Q${-40 - k * 16} 18 ${-32 - k * 12} ${34 + k * 8}`}
                        c="#ffe08a"
                        w={2.4}
                      />
                    </g>
                  );
                })}
              </>
            ) : (
              <G s={0.52} y={10}>
                <TvSet t={t}>
                  {t % 1.5 < 0.14 ? <Static t={t} /> : <Programme i={Math.floor(t / 1.5) % 4} t={t} />}
                </TvSet>
              </G>
            )}
          </G>
          <path d={`M${x - 50} 192V112A50 50 0 0 1 ${x + 50} 112V192Z`} fill="#dff5f0" opacity="0.13" />
          <path
            d={`M${x - 50} 192V112A50 50 0 0 1 ${x + 50} 112V192`}
            fill="none"
            stroke="#eafff8"
            strokeWidth={1.6}
            opacity={0.6}
          />
          <L d={`M${x - 41} 150V112C${x - 40} 92 ${x - 28} 78 ${x - 14} 73`} c="#fff" w={3.2} o={0.6} />
          <E x={x} y={57} rx={6} f={['#f4fff8', '#8fb0b8']} o={0.9} />
        </g>
      );
    })}
  </>
);

/** Une goutte dans la boîte, et une télé pousse. */
const Grow = ({ t }: { t: number }) => {
  const fall = clamp((t - 0.7) / 0.4);
  const grow = at(t, 1.3, 1.3, 'elastic.out(1,0.55)');
  return (
    <>
      <Room />
      <Bench />
      <Pool x={240} y={210} w={260} />
      <Light x={240} y={150} r={150 * clamp(grow)} c="#e6ffb0" o={0.6} />
      <Grain>
        <E x={240} y={202} rx={92} ry={13} f={['#e6f5ee', '#9fb8c2']} dir="v" o={0.8} />
        <E x={240} y={199} rx={84} ry={9.5} f={GREEN} dir="v" />
      </Grain>
      <G x={240} y={196} s={clamp(grow, 0, 1.3) * 1.18} o={grow > 0 ? 1 : 0}>
        <G y={-70}>
          <TvSet t={t} on={at(t, 2.3, 0.4, 'power2.out')}>
            <Programme i={3} t={t} />
          </TvSet>
        </G>
      </G>
      <Steam x={150} y={196} t={t} n={2} c="#d8ff9a" />
      <Steam x={330} y={196} t={t} n={2} c="#d8ff9a" />
      <G x={240} y={mix(48, -60, at(t, 1.2, 0.5, 'power2.in'))}>
        <Grain>
          <P d="M-9-26C-15-50 15-50 9-26Z" f={PINK} />
          <R x={-10} y={-28} w={20} h={6} r={2} f={BLACK} />
          <P d="M-5-22H5V26L2 44H-2L-5 26Z" f={['#eaffc0', '#79c93a']} o={0.9} />
        </Grain>
      </G>
      {fall > 0 && fall < 1 ? (
        <P
          d="M0-8C4-2 5 1 5 3A5 5 0 0 1-5 3C-5 1-4-2 0-8Z"
          f={GREEN}
          t={`translate(240 ${mix(96, 194, fall ** 2)})`}
        />
      ) : null}
      {pulse(t, 1.08, 0.5) > 0 ? (
        <ellipse
          cx={240}
          cy={199}
          rx={20 + 60 * clamp((t - 1.08) / 0.5)}
          ry={3 + 6 * clamp((t - 1.08) / 0.5)}
          fill="none"
          stroke="#f4ffd0"
          strokeWidth={1.6}
          opacity={pulse(t, 1.08, 0.5)}
        />
      ) : null}
    </>
  );
};

export const lab: Show = {
  title: 'LAB',
  look: {
    font: 'Bowlby One',
    size: 54,
    f: ['#f4ffd0', '#b6ec4a', '#4fa02c'],
    edge: '#1c1240',
    spacing: 4,
    y: 58,
  },
  Hero,
  shots: [Trials, Grow],
};
