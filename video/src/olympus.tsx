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
import { Cloud, Helmet, SILVER } from './props';
import type { Show } from './show';

const STONE = ['#efe4d2', '#c3b2a6', '#85737c', '#4a3f52'] as const;
const GOLD = ['#fff0b0', '#f2b53c', '#a8620f', '#5e2f06'] as const;

const Column = ({ x, s = 1 }: { x: number; s?: number }) => (
  <G x={x} y={212} s={s}>
    <Grain>
      <R x={-17} y={-150} w={34} h={150} f={STONE} dir="c" />
      {[-10, -4, 3, 9].map((n) => (
        <R key={n} x={n} y={-148} w={2} h={146} f="#51435a" o={0.45} />
      ))}
      <R x={-23} y={-158} w={46} h={10} r={2} f={STONE} />
      <R x={-28} y={-168} w={56} h={11} r={2} f={STONE} />
      <R x={-24} y={-8} w={48} h={10} r={2} f={STONE} />
    </Grain>
  </G>
);
const bolt = 'M0 0L-10 28 0 27-13 60 6 56-8 96 26 44 9 46 24 18 10 20 18 0Z';

/** Orage sur le mont Olympe : un éclair toutes les 2,5 s. */
const Storm = ({ t, period = 5 }: { t: number; period?: number }) => {
  const u = cycle(t, period / 2) * (period / 2);
  const flash = pulse(u, 0.7, 0.12) + pulse(u, 0.86, 0.4) * 0.8;
  const side = cycle(t, period) < 0.5;
  return (
    <>
      <Backdrop f={['#1f1547', '#4a2a73', '#a24a6c', '#f0a25c']}>
        <Light x={240} y={226} r={240} c="#ffd28a" o={0.6} />
      </Backdrop>
      <Grain soft>
        <P d="M-40 232L70 150 130 188 200 128 280 190 350 146 520 232V310H-40Z" f={['#5c3a6e', '#2c1d49']} />
      </Grain>
      <rect x={-40} y={-40} width={560} height={350} fill="#e7dcff" opacity={flash * 0.28} />
      {flash > 0.05 ? (
        <G x={side ? 96 : 386} y={54} s={1.15} o={clamp(flash)} sx={side ? 1.15 : -1.15}>
          <path d={bolt} fill="#d9c8ff" opacity="0.5" filter="url(#soft)" />
          <P d={bolt} f={['#ffffff', '#fff0b0']} />
        </G>
      ) : null}
      {(
        [
          [40, 56, 1.35],
          [160, 34, 1],
          [330, 40, 1.2],
          [452, 66, 1.3],
        ] as const
      ).map(([x, y, s], i) => (
        <G key={x} x={x + wave(t, period, i * 0.27) * 8} y={y} s={s}>
          <Cloud f={['#c9a5c2', '#71508b', '#392a5e']} />
        </G>
      ))}
    </>
  );
};
const Floor = () => (
  <Grain soft>
    <R x={-40} y={208} w={560} h={12} f={['#d9c6b8', '#937f88']} />
    <R x={-40} y={220} w={560} h={90} f={['#6a5870', '#2f2546']} />
  </Grain>
);

/** Lance de bronze, pointe en haut. */
const Spear = () => (
  <Grain>
    <R x={-3} y={-66} w={6} h={230} f={['#a8653a', '#6b3418', '#3a190b']} dir="c" />
    <P d="M0-112L11-80 5-62H-5L-11-80Z" f={SILVER} dir="c" />
    <R x={-5.5} y={-66} w={11} h={9} r={2} f={GOLD} />
  </Grain>
);
/** Pans du manteau, gonflés par le vent. */
const Cloak = ({ t }: { t: number }) => {
  const gust = wave(t, 2.5) * 12;
  return (
    <Grain>
      <P
        d={`M-30 44C-74 56-98 84-${126 + gust} 128H${112 - gust * 0.6}C94 84 70 56 30 44Z`}
        f={['#d2362a', '#8c1720', '#4a0b1a']}
      />
      {[-0.62, -0.28, 0.2, 0.6].map((k) => (
        <L key={k} d={`M${k * 42} 54Q${k * 100} 84 ${k * (150 + gust)} 126`} c="#3d0815" w={3.4} o={0.7} />
      ))}
    </Grain>
  );
};

/** Le gardien regarde d'un côté puis de l'autre ; à mi-course, ses lances se croisent et la foudre tombe. */
const Hero = ({ t }: { t: number }) => {
  const turn = wave(t, 5);
  const clash = pulse(cycle(t, 2.5) * 2.5, 0.42, 0.62);
  return (
    <>
      <Storm t={t} />
      <Column x={36} />
      <Column x={446} />
      <Column x={392} s={0.72} />
      <Floor />
      {Array.from({ length: 9 }, (_, i) => {
        const k = cycle(t, 2.5, i / 9);
        return (
          <G
            key={i}
            x={mix(-30, 510, k)}
            y={90 + rnd(i) * 110 + wave(k, 0.5, rnd(i)) * 14}
            r={k * 720 + i * 40}
            s={0.62}
          >
            <P d="M0 0C-7-7-7-18 0-26 7-18 7-7 0 0Z" f={GOLD} />
          </G>
        );
      })}
      <G x={236 + turn * 20} y={164 - clash * 5} r={turn * 4}>
        <Cloak t={t} />
        <G x={-86} y={34} r={mix(-13, 25, clash)}>
          <Spear />
        </G>
        <G x={86} y={34} r={mix(13, -25, clash)}>
          <Spear />
        </G>
        <G x={turn * 9} r={turn * 9} cy={50} s={1.06}>
          <Helmet t={t} glow={0.6 + clash * 0.4} turn={turn} />
        </G>
      </G>
      {clash > 0.86 ? (
        <G x={236 + turn * 20} y={70} s={clash * 1.1} r={t * 90}>
          <P d="M0-26L5-6 24-14 8 2 22 16 4 8 0 28-5 8-23 15-8 1-22-14-5-6Z" f={['#fffbe0', '#ffd25c']} />
        </G>
      ) : null}
    </>
  );
};

const Sword = () => (
  <Grain>
    <P d="M0-40L6-30V14H-6V-30Z" f={SILVER} dir="c" />
    <R x={-15} y={13} w={30} h={6} r={2} f={GOLD} />
    <R x={-3.5} y={18} w={7} h={17} r={2} f={['#7b2f1d', '#3d140e']} dir="c" />
    <E y={38} rx={5} f={GOLD} />
  </Grain>
);
const Potion = ({ t }: { t: number }) => (
  <>
    <Grain>
      <R x={-6} y={-36} w={12} h={9} r={2} f={['#c98a4c', '#7b441d']} />
      <P d="M-7-28H7V-14C26-6 27 32 0 34-27 32-26-6-7-14Z" f={['#f6d9e6', '#c98fae']} o={0.55} />
      <P
        d={`M-20 ${6 + wave(t, 1.5) * 1.4}Q0 ${2 - wave(t, 1.5) * 2} 20 ${6 - wave(t, 1.5) * 1.4}C20 26 12 32 0 32S-20 26-20 6Z`}
        f={['#ff7f9d', '#c21d4c', '#6d0b2c']}
      />
    </Grain>
    <L d="M-14 0C-12-6-8-9-4-10" c="#fff" w={2.4} o={0.8} />
  </>
);
const Shield = () => (
  <Grain>
    <E rx={32} f={GOLD} />
    <E rx={25} f={['#5a7fd0', '#27408c', '#131e52']} />
    <P d="M0-17L4-4 17 0 4 4 0 17-4 4-17 0-4-4Z" f={GOLD} />
  </Grain>
);

/** L'objet dépassé tombe de l'autel, un meilleur prend sa place. */
const Adapt = ({ t }: { t: number }) => {
  const swap = at(t, 1.8, 0.5, 'power2.in');
  const next = at(t, 2.3, 0.7, 'back.out(1.7)');
  const items = [<Sword key="s" />, <Potion key="p" t={t} />, <Shield key="b" />];
  return (
    <>
      <Storm t={t} period={4.5} />
      <Floor />
      {[0, 1, 2].map((i) => {
        const x = 104 + i * 136;
        const drop = i === 1 ? swap : 0;
        return (
          <g key={i}>
            <Pool x={x} y={212} w={110} />
            <G x={x}>
              <Grain>
                <R x={-30} y={150} w={60} h={60} f={STONE} dir="c" />
                <R x={-38} y={142} w={76} h={11} r={2} f={STONE} />
                <R x={-38} y={202} w={76} h={11} r={2} f={STONE} />
                <P d="M-9 188L0 166 9 188M-6 181H6" f="#51435a" o={0.6} />
              </Grain>
              <G o={i === 1 ? next : at(t, 0.3 + i * 0.25, 0.4)}>
                <Light x={0} y={92} r={62} c="#ffe08a" o={0.6} />
              </G>
              <G
                y={100 + drop * 190 + wave(t, 2.25, i / 3) * 4}
                r={drop * 120}
                s={at(t, 0.15 + i * 0.2, 0.6) * 1.05}
              >
                {items[i]}
              </G>
              {i === 1 ? (
                <G y={98 - (1 - next) * 120 + wave(t, 2.25, 0.3) * 4} o={clamp(next * 3)} s={1.1}>
                  <Grain>
                    <P
                      d="M-24-28C-8-22-4-22 0-30 4-22 8-22 24-28 28 6 16 26 0 36-16 26-28 6-24-28Z"
                      f={SILVER}
                      dir="c"
                    />
                    <P
                      d="M-15-16C-6-12-3-13 0-18 3-13 6-12 15-16 17 6 10 18 0 25-10 18-17 6-15-16Z"
                      f={['#6fd3c0', '#1d7a78', '#0b3a45']}
                    />
                  </Grain>
                </G>
              ) : null}
            </G>
          </g>
        );
      })}
    </>
  );
};

const Coin = () => (
  <Grain>
    <E rx={10} ry={4.4} f={GOLD} />
    <E y={-1} rx={6.6} ry={2.6} f={['#ffe9a0', '#d8922a']} />
  </Grain>
);
/** Balance : les pièces tombent, le plateau descend. */
const Gold = ({ t }: { t: number }) => {
  const count = clamp((t - 0.6) / 2.6) * 9;
  const tilt = 10 - at(t, 0.8, 2.8, 'power1.inOut') * 22 + wave(t, 1.5) * 0.8;
  const a = (tilt / 360) * TAU;
  const pan = (side: -1 | 1) => ({
    x: 240 + side * Math.cos(a) * 118,
    y: 74 + side * Math.sin(a) * 118 * -1,
  });
  const [left, right] = [pan(-1), pan(1)];
  const plate = (p: { x: number; y: number }, coins: number) => (
    <G x={p.x} y={p.y}>
      <L d="M0 0L-36 66M0 0L36 66" c="#f0c873" w={1.3} />
      {Array.from({ length: Math.floor(coins) }, (_, i) => (
        <G key={i} x={(rnd(i + 3) - 0.5) * 38} y={62 - Math.floor(i / 2) * 5}>
          <Coin />
        </G>
      ))}
      <Grain>
        <P d="M-42 64H42C36 82-36 82-42 64Z" f={GOLD} />
      </Grain>
    </G>
  );
  return (
    <>
      <Storm t={t} period={4.5} />
      <Floor />
      <Pool x={240} y={212} w={190} />
      <Grain>
        <P d={poly(-44, 212, -34, 200, 34, 200, 44, 212)} f={GOLD} dir="c" t="translate(240 0)" />
        <R x={235} y={62} w={10} h={140} r={3} f={GOLD} dir="c" />
        <G x={240} y={74} r={-tilt}>
          <R x={-124} y={-4} w={248} h={8} r={4} f={GOLD} />
        </G>
        <E x={240} y={74} rx={10} f={GOLD} />
        <P d="M240 34L246 54 240 66 234 54Z" f={GOLD} />
      </Grain>
      {plate(left, 4)}
      {plate(right, count)}
      {Array.from({ length: 9 }, (_, i) => {
        const k = clamp((t - 0.35 - i * 0.289) / 0.45);
        return k > 0 && k < 1 ? (
          <G key={i} x={right.x + (rnd(i + 3) - 0.5) * 30} y={mix(-20, right.y + 58, k * k)} r={k * 180}>
            <Coin />
          </G>
        ) : null;
      })}
    </>
  );
};

export const olympus: Show = {
  title: 'OLYMPUS',
  look: {
    font: 'Cinzel',
    weight: 900,
    size: 44,
    f: ['#fff6cf', '#f7c752', '#b8711a'],
    edge: '#3f1a3a',
    spacing: 2,
    y: 42,
  },
  Hero,
  shots: [Adapt, Gold],
};
