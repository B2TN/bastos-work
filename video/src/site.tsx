import {
  at,
  Backdrop,
  clamp,
  cycle,
  E,
  G,
  Grain,
  hold,
  L,
  Light,
  mix,
  P,
  Pool,
  poly,
  pulse,
  R,
  wave,
} from './kit';
import { BLACK, CREAM, Programme, SILVER, TvSet, WOOD } from './props';
import type { Show } from './show';

const Hand = ({ s = 1, press = 0 }: { s?: number; press?: number }) => (
  <g transform={`scale(${s * (1 - press * 0.12)}) rotate(-12)`}>
    <path
      d="M-4 40C-16 30-22 16-18 11-14 7-8 12-5 17V0C-5-7 5-7 5 0V20C8 14 14 15 14 21 17 17 23 19 23 25V38C23 48 17 53 9 53H6C0 53-2 46-4 40Z"
      fill="#fff"
      stroke="#24476b"
      strokeWidth={2.4}
    />
  </g>
);

/** Le menu du site, dans le téléviseur. */
const Menu = ({ t, spot, open = 0 }: { t: number; spot: number; open?: number }) => {
  const at2 = (i: number) => ({ x: -40.5 + (i % 4) * 27, y: -25 + Math.floor(i / 4) * 21 });
  const place = at2(spot);
  return (
    <>
      <R x={-60} y={-44} w={120} h={88} f={['#fdfdfb', '#e3e8ea']} />
      {Array.from({ length: 12 }, (_, i) => {
        const { x, y } = at2(i);
        const on = i === spot;
        return (
          <G key={i} x={x} y={y} s={on ? 1.1 : 1}>
            <R
              x={-12.5}
              y={-9}
              w={25}
              h={18}
              r={4}
              f={on ? ['#8fe0fb', '#34beed'] : ['#f4f5f4', '#9aa5ac']}
            />
            {i < 9 ? (
              <>
                <clipPath id={`m${i}`}>
                  <rect x={-11} y={-7.5} width={22} height={15} rx={3} />
                </clipPath>
                <g clipPath={`url(#m${i})`}>
                  <g transform="scale(0.19)">
                    <Programme i={i % 4} t={t} />
                  </g>
                </g>
              </>
            ) : (
              <R x={-11} y={-7.5} w={22} h={15} r={3} f={['#c9d0d4', '#dbe1e4']} />
            )}
          </G>
        );
      })}
      <P d="M-60 30H-38C-30 30-30 36-20 36H20C30 36 30 30 38 30H60V46H-60Z" f={['#f7f8f8', '#bfc8cd']} />
      <L d="M-60 30H-38C-30 30-30 36-20 36H20C30 36 30 30 38 30H60" c="#58c8ee" w={1.6} />
      <E x={-49} y={37} rx={6} f={['#fff', '#cfd7db']} />
      <E x={49} y={37} rx={6} f={['#fff', '#cfd7db']} />
      {open > 0 ? (
        <G x={place.x * (1 - open)} y={place.y * (1 - open)} s={mix(0.19, 1, open)}>
          <Programme i={spot % 4} t={t} />
        </G>
      ) : null}
    </>
  );
};

const Room = ({ children }: { children?: React.ReactNode }) => (
  <>
    <Backdrop f={['#0d3a55', '#12607a', '#1b7f86']}>
      {Array.from({ length: 17 }, (_, i) => (
        <g key={i} opacity="0.28">
          <rect x={-30 + i * 32} y={-20} width={13} height={220} fill="#0a3049" />
          <rect x={-24.5 + i * 32} y={-20} width={1.6} height={220} fill="#f0b45a" />
        </g>
      ))}
      <Light x={408} y={92} r={170} c="#ffd98a" o={0.75} />
      <Light x={226} y={130} r={190} c="#a8dcff" o={0.3} />
    </Backdrop>
    {children}
    <Grain soft>
      <R x={-40} y={222} w={560} h={90} f={['#7b3f2a', '#3c1c1a']} />
    </Grain>
  </>
);
const Lamp = () => (
  <G x={410} y={0}>
    <Grain>
      <R x={-2.5} y={106} w={5} h={86} f={['#d8a552', '#7b4a14']} dir="c" />
      <P d="M-20 196C-16 184 16 184 20 196Z" f={['#f2c46a', '#8a5418']} />
      <P d="M-20 62H20L34 108H-34Z" f={['#ffe9b0', '#ffc65a', '#e08a2a']} dir="c" />
    </Grain>
    <L d="M-34 108H34M-20 62H20" c="#b8651a" w={2} />
  </G>
);
const Cabinet = () => (
  <>
    <Pool x={226} y={246} w={420} />
    <Grain>
      <R x={36} y={194} w={400} h={11} r={2} f={['#d79a58', '#a3632f']} />
      <R x={46} y={205} w={380} h={42} f={['#8a4c26', '#4d240f']} />
      <R x={60} y={212} w={112} h={29} r={2} f={['#6b3518', '#3a1a0a']} />
      <R x={300} y={212} w={112} h={29} r={2} f={['#6b3518', '#3a1a0a']} />
      <E x={116} y={226} rx={3.6} f={['#ffe08a', '#a8620f']} />
      <E x={356} y={226} rx={3.6} f={['#ffe08a', '#a8620f']} />
      {/* Boîtier du site : une console plate, dessinée pour ce menu. */}
      <R x={186} y={218} w={100} h={19} r={3} f={['#fbfbf8', '#cfd4d6', '#8d959b']} />
      <R x={194} y={225} w={54} h={3} r={1.5} f="#2b3138" />
    </Grain>
    <circle cx={272} cy={228} r={2.6} fill="#5fd4ff" />
  </>
);

const Hero = ({ t }: { t: number }) => {
  // La main vise trois chaînes, puis en ouvre une en plein écran.
  const path = [0, 6, 1, 1, 0];
  const u = cycle(t, 5) * 5;
  const n = Math.min(3, Math.floor(u / 0.8));
  const open = hold(u, 2.35, 2.85, 4.1, 4.6);
  const bump = pulse(u, 2.3, 0.5) + pulse(u, 4.1, 0.4) * 0.6;
  const spot = path[n]!;
  const to = (i: number) => ({ x: -40.5 + (i % 4) * 27, y: -25 + Math.floor(i / 4) * 21 });
  const k =
    u > 4.55 ? at(u, 4.55, 0.4, 'power2.inOut') : u < 2.4 ? at(u % 0.8, 0.3, 0.45, 'power2.inOut') : 0;
  const [a, b] = [to(spot), to(path[n + 1]!)];
  return (
    <>
      <Room />
      <Lamp />
      <Cabinet />
      <G x={214} y={126 - bump * 5} s={1.08 + bump * 0.02} r={bump * 1.6}>
        <TvSet t={0} antenna={false}>
          <Menu t={t} spot={spot} open={open} />
          <G x={mix(a.x, b.x, k) + 2} y={mix(a.y, b.y, k) + 2} o={1 - clamp(open * 2)}>
            <Hand s={0.5} press={pulse(u, 2.15, 0.3)} />
          </G>
        </TvSet>
      </G>
      <circle cx={272} cy={228} r={7} fill="#5fd4ff" opacity={0.25 + 0.2 * wave(t, 2.5)} />
    </>
  );
};

/** Planche à dessin : le menu, tracé à la main. */
const Draft = ({ t }: { t: number }) => {
  const draw = (i: number) => at(t, 0.3 + i * 0.13, 0.4, 'power1.inOut');
  const tip = clamp((t - 0.3) / 2.3);
  const cell = Math.min(11, Math.floor(tip * 12));
  const px = 118 + (cell % 4) * 66 + 24 * ((tip * 12) % 1);
  const py = 62 + Math.floor(cell / 4) * 42 + 14;
  const colour = (i: number) => at(t, 2.6 + (i % 4) * 0.12 + Math.floor(i / 4) * 0.1, 0.5, 'power2.out');
  return (
    <>
      <Backdrop f={['#a8602f', '#8a4a22', '#5d2d13']}>
        <Light x={70} y={20} r={320} o={0.6} />
      </Backdrop>
      <path
        d="M72 30H424V222H72Z"
        fill="#1c0a04"
        opacity="0.55"
        filter="url(#soft)"
        transform="translate(6 8)"
      />
      <G r={-1.5} cx={240} cy={130}>
        <Grain soft>
          <R x={70} y={28} w={350} h={190} r={2} f={['#2f65a0', '#1f4a80', '#16375f']} />
        </Grain>
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M${86 + i * 16} 28V218`} stroke="#8fc3ea" strokeWidth={0.5} opacity={0.35} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M70 ${44 + i * 16}H420`} stroke="#8fc3ea" strokeWidth={0.5} opacity={0.35} />
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = [142 + (i % 4) * 66, 74 + Math.floor(i / 4) * 42];
          return (
            <G key={i} x={x} y={y}>
              <G o={colour(i)}>
                <Grain>
                  <R
                    x={-28}
                    y={-17}
                    w={56}
                    h={34}
                    r={8}
                    f={
                      [SILVER, ['#ffb067', '#c4481c'], ['#8fd6f2', '#2f7fb8'], ['#ffe08a', '#d98a22']][
                        (i * 5) % 4
                      ]!
                    }
                  />
                </Grain>
              </G>
              <path
                d="M-20-17H20A8 8 0 0 1 28-9V9A8 8 0 0 1 20 17H-20A8 8 0 0 1-28 9V-9A8 8 0 0 1-20-17Z"
                fill="none"
                stroke="#f2f8ff"
                strokeWidth={1.8}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - draw(i)}
                opacity={draw(i) > 0.01 ? 1 : 0}
              />
            </G>
          );
        })}
        <L
          d="M84 192H166C184 192 184 202 204 202H284C304 202 304 192 322 192H406"
          c="#f2f8ff"
          w={2}
          k={at(t, 1.9, 0.8, 'power1.inOut')}
        />
      </G>
      <G x={mix(px, 450, at(t, 2.7, 0.6))} y={mix(py, 120, at(t, 2.7, 0.6))} r={32}>
        <path d="M4 6L14-8H26V-96H14Z" fill="#1c0a04" opacity="0.4" filter="url(#soft)" />
        <Grain>
          <P d="M0 0L-5-14H5Z" f={['#f6d9a8', '#d19b5c']} dir="c" />
          <R x={-5} y={-90} w={10} h={76} f={['#ff8a5c', '#d2431f', '#7d1f0c']} dir="c" />
          <R x={-5} y={-96} w={10} h={7} f={SILVER} dir="c" />
        </Grain>
      </G>
      <G x={60} y={226} r={-4}>
        <Grain>
          <R x={-40} y={-10} w={250} h={20} r={1} f={['#f6cf82', '#c98a3a']} />
        </Grain>
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d={`M${-34 + i * 10}-9V${i % 5 ? -4 : 0}`} stroke="#5d2d13" strokeWidth={0.9} />
        ))}
      </G>
    </>
  );
};

/** Clavier, souris, doigt : trois façons de faire pareil. */
const Controls = ({ t }: { t: number }) => {
  const turn = (i: number) => pulse(t, 0.6 + i * 1.15, 0.7);
  return (
    <>
      <Backdrop f={['#0d3a55', '#12607a', '#1b7f86']}>
        <Light x={240} y={60} r={280} c="#ffd98a" o={0.6} />
      </Backdrop>
      <Grain soft>
        <R x={-40} y={186} w={560} h={120} f={['#a8602f', '#5d2d13']} />
      </Grain>
      <Pool x={112} y={196} w={170} />
      <G x={112} y={142}>
        <Grain>
          <P d={poly(-76, 30, -66, -24, 66, -24, 76, 30)} f={['#f3f3ee', '#c5cacc', '#8b939a']} />
          <R x={-76} y={30} w={152} h={10} r={2} f={['#aeb6ba', '#646d75']} />
        </Grain>
        {(
          [
            [0, -10],
            [-26, 12],
            [0, 12],
            [26, 12],
          ] as const
        ).map(([x, y], i) => {
          const down = i === 3 ? turn(0) : 0;
          return (
            <G key={i} x={x} y={y + down * 3}>
              <Grain>
                <R
                  x={-11}
                  y={-9}
                  w={22}
                  h={19}
                  r={3}
                  f={down > 0.1 ? ['#8fe0fb', '#2a9fd0'] : ['#fffdf6', '#b9bfc1']}
                />
              </Grain>
              <path d="M-4 0L4-4V4Z" transform={`rotate(${[90, 0, -90, 180][i]})`} fill="#3b4650" />
            </G>
          );
        })}
      </G>
      <Pool x={250} y={196} w={90} />
      <G x={250} y={152}>
        <L d="M0-46C-4-80 20-90 16-130" c="#2b2f38" w={3.4} />
        <Grain>
          <P
            d="M-28 6C-28-30-20-46 0-46S28-30 28 6 20 44 0 44-28 42-28 6Z"
            f={['#fffdf6', '#d3d6d5', '#868e95']}
          />
          <P d="M0-46C20-46 28-30 28-4H1V-46Z" f={['#8fe0fb', '#2a9fd0']} o={turn(1)} />
          <R x={-4} y={-34} w={8} h={18} r={4} f={BLACK} />
        </Grain>
        <L d="M-28-3H28M0-46V-34" c="#6d767d" w={1.2} />
      </G>
      <Pool x={382} y={198} w={110} />
      <G x={382} y={132} r={3}>
        <Grain>
          <R x={-34} y={-62} w={68} h={124} r={9} f={BLACK} />
          <R x={-29} y={-52} w={58} h={102} r={3} f={['#fdfdfb', '#dfe5e8']} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const on = i === 3 ? turn(2) : 0;
            return (
              <G key={i} x={-14 + (i % 2) * 28} y={-36 + Math.floor(i / 2) * 26} s={1 + on * 0.14}>
                <R
                  x={-12}
                  y={-9}
                  w={24}
                  h={19}
                  r={5}
                  f={
                    on > 0.1
                      ? ['#8fe0fb', '#2a9fd0']
                      : [
                          WOOD,
                          SILVER,
                          ['#ffb067', '#c4481c'],
                          ['#ffe08a', '#d98a22'],
                          ['#8fded0', '#17615f'],
                          CREAM,
                        ][i]!
                  }
                />
              </G>
            );
          })}
        </Grain>
        <circle
          cx={14}
          cy={-10}
          r={8 + turn(2) * 14}
          fill="none"
          stroke="#2a9fd0"
          strokeWidth={2.4}
          opacity={turn(2)}
        />
      </G>
    </>
  );
};

export const site: Show = {
  title: { fr: 'Ce site', en: 'This site' },
  look: {
    font: '"M PLUS Rounded 1c"',
    weight: 800,
    size: 52,
    f: ['#ffffff', '#e4eef2', '#9fc6d8'],
    edge: '#2b6f94',
    y: 52,
  },
  Hero,
  shots: [Draft, Controls],
};
