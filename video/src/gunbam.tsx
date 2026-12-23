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
  poly,
  pulse,
  R,
  rnd,
  TAU,
  wave,
} from './kit';
import { Block, Mech, SILVER } from './props';
import type { Show } from './show';

const SAND = ['#f3b56b', '#c97638', '#7c3a1f', '#472015'] as const;

/** `walk` : le décor défile. Les tours se répètent tous les 560 unités et font un tour en `period`. */
const Arena = ({ t, period = 5, walk = false }: { t: number; period?: number; walk?: boolean }) => {
  const shift = walk ? cycle(t, period) * 560 : 0;
  const wrap = (x: number) => ((((x - shift + 60) % 560) + 560) % 560) - 60;
  return (
    <>
      <Backdrop f={['#7c1f2c', '#d2502b', '#f59a3f', '#ffd98a']}>
        <Light x={300} y={150} r={230} c="#fff0b8" o={0.6} />
      </Backdrop>
      <E x={330} y={142} rx={38} f={['#fff6d0', '#ffdc7e', '#f9a944']} o={0.95} />
      {/* Tours de blocs, à contre-jour. */}
      <Grain soft>
        {(
          [
            [30, 96, 58],
            [82, 60, 40],
            [150, 38, 30],
            [390, 52, 34],
            [432, 84, 44],
            [474, 118, 56],
            ...(walk
              ? ([
                  [262, 74, 46],
                  [300, 40, 26],
                ] as const)
              : []),
          ] as const
        ).map(([x, h, w]) => (
          <Block
            key={x}
            x={wrap(x)}
            y={206 - h / 2}
            w={w}
            h={h}
            d={10}
            f={['#c4553a', '#8c2f33', '#5d1d31', '#3d1228']}
          />
        ))}
      </Grain>
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={i}
          cx={(rnd(i) * 520 + cycle(t, period) * 520) % 520}
          cy={120 + rnd(i + 20) * 90}
          r={0.8 + rnd(i + 7) * 1.2}
          fill="#ffe9b0"
          opacity={0.6}
        />
      ))}
      <Grain soft>
        <P d="M-40 206H520V310H-40Z" f={['#e79a50', '#a2542a', '#5b2917']} />
        {[-90, 0, 90, 180, 270, 360, 450, 540].map((from) => {
          const x = from - (walk ? cycle(t, period / 5) * 90 : 0);
          return (
            <P
              key={from}
              d={poly(x, 206, x + 5, 206, 240 + (x - 240) * 1.7 + 8, 300, 240 + (x - 240) * 1.7, 300)}
              f="#7c3a1f"
              o={0.45}
            />
          );
        })}
      </Grain>
    </>
  );
};

const Flash = ({ k }: { k: number }) =>
  k > 0.02 ? (
    <g>
      <G s={0.6 + k * 0.7} o={clamp(k * 1.6)}>
        <Light x={0} y={0} r={52} c="#fff0b0" o={0.9} />
        <P
          d="M0-22L8-8 30-10 14 1 34 9 10 9 4 22-3 9-18 12-9 1-20-9-5-8Z"
          f={['#fffbe0', '#ffc648', '#f2662a']}
        />
      </G>
    </g>
  ) : null;

/** Gravillons qui sautent sous le pied, puis retombent. */
const Dust = ({ x, y, k }: { x: number; y: number; k: number }) =>
  k > 0 && k < 1 ? (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <G
          key={i}
          x={x + (i - 2) * 16 * (0.5 + k)}
          y={y - Math.sin(k * Math.PI) * (7 + rnd(i) * 11)}
          r={k * 200}
        >
          <rect x={-2.4} y={-2.4} width={4.8} height={4.8} fill={i % 2 ? '#ffd9a0' : '#a8522a'} />
        </G>
      ))}
    </>
  ) : null;

/** Il marche, la ville défile, et il tire toutes les 2,5 s, avec recul, douille et poussière. */
const Hero = ({ t }: { t: number }) => {
  const u = cycle(t, 2.5) * 2.5;
  const fire = pulse(u, 0.9, 0.5) * (u < 1.05 ? 1 : 0.75);
  const flash = pulse(u, 0.88, 0.2);
  const shell = clamp((u - 0.95) / 0.9);
  const bullet = clamp((u - 0.92) / 0.35);
  const step = wave(t, 1.25);
  const lift = wave(t, 1.25, 0.25);
  const bob = Math.abs(wave(t, 1.25)) * 7;
  return (
    <>
      <Arena t={t} walk />
      <Pool x={226} y={208} w={210} c="#3a1210" />
      <G x={fire * -16} y={bob} r={step * 2.4 - fire * 5} cx={214} cy={200}>
        <G x={214} y={137} s={1.14}>
          <Mech t={t} fire={fire} step={step} lift={lift} />
        </G>
      </G>
      <G x={344 - fire * 10} y={142 + bob} s={1.3}>
        <Flash k={flash} />
      </G>
      {bullet > 0 && bullet < 1 ? (
        <G x={mix(340, 560, bullet)} y={144}>
          <P d="M-44-2.500L10-4 18 0 10 4-44 2.500Z" f={['#fff7d0', '#ffb52e']} />
        </G>
      ) : null}
      {shell > 0 && shell < 1 ? (
        <G x={252 - shell * 66} y={110 - 4 * shell * (1 - shell) * 58 + shell * 96} r={shell * 540}>
          <Grain>
            <R x={-6} y={-3} w={12} h={6} r={1.4} f={['#ffe08a', '#c67d17']} />
          </Grain>
        </G>
      ) : null}
      <Dust x={194} y={206} k={cycle(t, 0.625)} />
    </>
  );
};

/** Deux équipes face à face, un mur de blocs entre elles. */
const Duel = ({ t }: { t: number }) => {
  const shots = [0.7, 1.9, 3.1];
  const back = [1.3, 2.5, 3.7];
  const fire = (list: number[]) => Math.max(...list.map((s) => pulse(t, s, 0.4)));
  return (
    <>
      <Arena t={t} period={4.5} />
      <Pool x={104} y={210} w={150} c="#3a1210" />
      <Pool x={378} y={210} w={150} c="#3a1210" />
      <G x={104} y={148} s={0.94}>
        <Mech t={t} fire={fire(shots)} />
      </G>
      <G x={378} y={148} sx={-0.94} sy={0.94}>
        <Mech t={t + 0.6} team="teal" fire={fire(back)} />
      </G>
      <Grain>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const hit = i === 5 ? at(t, 2.05, 0.7, 'power2.in') : i === 4 ? at(t, 3.25, 0.7, 'power2.in') : 0;
          return (
            <G
              key={i}
              x={222 + (i % 2) * 30 + hit * 34}
              y={196 - Math.floor(i / 2) * 24 + hit * 40}
              r={hit * 80}
              o={1 - hit}
            >
              <Block w={29} h={23} d={9} f={SAND} />
            </G>
          );
        })}
      </Grain>
      {shots.map((s) => {
        const k = clamp((t - s) / 0.22);
        return (
          <g key={s}>
            <G x={212} y={149} s={0.7}>
              <Flash k={pulse(t, s, 0.18)} />
            </G>
            {k > 0 && k < 1 ? (
              <R x={mix(208, 252, k)} y={146} w={26} h={4} r={2} f={['#fff7d0', '#ffb52e']} />
            ) : null}
          </g>
        );
      })}
      {back.map((s) => {
        const k = clamp((t - s) / 0.4);
        return (
          <g key={s}>
            <G x={270} y={149} s={0.7} sx={-0.7}>
              <Flash k={pulse(t, s, 0.18)} />
            </G>
            {k > 0 && k < 1 ? (
              <R x={mix(262, 110, k)} y={140 - k * 34} w={26} h={4} r={2} f={['#e9fff8', '#5fe0cc']} />
            ) : null}
          </g>
        );
      })}
    </>
  );
};

/** À l'atelier : la peinture change de couleur, les soudures crépitent. */
const Workshop = ({ t }: { t: number }) => {
  const paint = at(t, 1, 2.6, 'power1.inOut');
  const line = mix(60, 210, paint);
  const arc = Math.floor(t * 9) % 3 !== 0;
  return (
    <>
      <Backdrop f={['#2b3346', '#3d3a4c', '#6d4a44']}>
        <Light x={240} y={20} r={230} c="#ffe0a0" o={0.7} />
      </Backdrop>
      <Grain soft>
        <R x={-40} y={206} w={560} h={100} f={['#8a7a78', '#41364a']} />
        {[60, 420].map((x) => (
          <g key={x}>
            <R x={x - 5} y={-20} w={10} h={228} f={['#ffc45a', '#c67d17', '#6b3a0c']} dir="c" />
            {[20, 74, 128, 182].map((y) => (
              <P key={y} d={poly(x - 5, y, x + 5, y + 10, x + 5, y + 20, x - 5, y + 10)} f="#23272f" />
            ))}
          </g>
        ))}
        <R x={50} y={6} w={380} h={12} f={['#ffc45a', '#a8620f']} />
      </Grain>
      <Pool x={240} y={210} w={220} c="#120c1c" />
      <clipPath id="before">
        <rect x={0} y={line} width={480} height={300} />
      </clipPath>
      <clipPath id="after">
        <rect x={0} y={-20} width={480} height={line + 20} />
      </clipPath>
      <g clipPath="url(#before)">
        <G x={234} y={138} s={1.16}>
          <Mech t={0} />
        </G>
      </g>
      <g clipPath="url(#after)">
        <G x={234} y={138} s={1.16}>
          <Mech t={0} team="teal" />
        </G>
      </g>
      {/* Rampe de peinture qui descend. */}
      <Grain>
        <R x={64} y={line - 5} w={352} h={9} r={3} f={SILVER} />
        {[150, 210, 270, 330].map((x) => (
          <R key={x} x={x - 5} y={line - 11} w={10} h={18} r={2} f={['#5fc9bb', '#17615f']} />
        ))}
      </Grain>
      {arc
        ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = rnd(i + Math.floor(t * 9)) * TAU;
            const r = 8 + rnd(i * 5 + Math.floor(t * 9)) * 20;
            return (
              <L
                key={i}
                d={`M160 176L${160 + Math.cos(a) * r} ${176 + Math.sin(a) * r}`}
                c="#fff3c0"
                w={1.5}
              />
            );
          })
        : null}
      <Light x={160} y={176} r={arc ? 44 : 20} c="#d8f2ff" o={0.9} />
    </>
  );
};

export const gunbam: Show = {
  title: 'GUNBAM',
  look: {
    font: 'russo-one',
    size: 56,
    f: ['#fff3c4', '#ffb52e', '#e4501f'],
    edge: '#3d1228',
    spacing: 1,
  },
  Hero,
  shots: [Duel, Workshop],
  frames: [{ w: 285 }, { x: 250, w: 380 }, { w: 270 }],
};
