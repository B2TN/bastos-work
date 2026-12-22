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

/** Marbre noir. */
const STONE = ['#5a5a72', '#2c2c40', '#17172a', '#0c0c18'] as const;
const GOLD = ['#fff0b0', '#f2b53c', '#a8620f', '#5e2f06'] as const;

/** Colonne de marbre noir veiné d'or, chapiteau et base dorés. Origine au milieu de la base. */
export const Column = ({ h = 176 }: { h?: number }) => (
  <>
    <Grain>
      <R x={-18} y={-h + 18} w={36} h={h - 28} f={STONE} dir="c" />
      {[-11, -4, 3, 10].map((n) => (
        <R key={n} x={n} y={-h + 20} w={1.8} h={h - 32} f="#05050c" o={0.6} />
      ))}
    </Grain>
    <L
      d={`M-14 ${-h * 0.72}L-5 ${-h * 0.6} -9 ${-h * 0.48} 4 ${-h * 0.34} 0 ${-h * 0.22}M-5 ${-h * 0.6}L8 ${-h * 0.54}`}
      c="#d9a441"
      w={1.1}
      o={0.75}
    />
    <Grain>
      <R x={-25} y={-h + 8} w={50} h={11} r={3} f={GOLD} />
      <R x={-31} y={-h} w={62} h={9} r={1} f={GOLD} />
      <E x={-25} y={-h + 13} rx={6} f={GOLD} />
      <E x={25} y={-h + 13} rx={6} f={GOLD} />
      <R x={-23} y={-14} w={46} h={7} r={3} f={GOLD} />
      <R x={-28} y={-8} w={56} h={9} r={1} f={STONE} />
    </Grain>
  </>
);
export const BOLT = 'M0 0L-10 28 0 27-13 60 6 56-8 96 26 44 9 46 24 18 10 20 18 0Z';

/** Nuit d'orage au-dessus de l'arène : un éclair toutes les 2,5 s. */
const Storm = ({ t, period = 5 }: { t: number; period?: number }) => {
  const u = cycle(t, period / 2) * (period / 2);
  const flash = pulse(u, 0.7, 0.12) + pulse(u, 0.86, 0.4) * 0.8;
  const side = cycle(t, period) < 0.5;
  return (
    <>
      <Backdrop f={['#0a0a1c', '#15163a', '#2a2458']}>
        <Light x={240} y={210} r={230} c="#e0a040" o={0.42} />
      </Backdrop>
      <Grain soft>
        <P d="M-40 226L70 142 130 182 200 120 280 184 350 138 520 226V310H-40Z" f={['#1c1b42', '#0d0d22']} />
      </Grain>
      <rect x={-40} y={-40} width={560} height={350} fill="#aab6ff" opacity={flash * 0.13} />
      {flash > 0.05 ? (
        <G x={side ? 112 : 368} y={48} s={1.2} o={clamp(flash)} sx={side ? 1.2 : -1.2}>
          <path d={BOLT} fill="#8fa8ff" opacity="0.6" filter="url(#soft)" />
          <path d={BOLT} fill="#fffbe6" />
        </G>
      ) : null}
      {(
        [
          [40, 44, 1.35],
          [160, 26, 1],
          [330, 30, 1.2],
          [452, 52, 1.3],
        ] as const
      ).map(([x, y, s], i) => (
        <G key={x} x={x + wave(t, period, i * 0.27) * 6} y={y} s={s}>
          <Cloud f={['#4a4a78', '#2a2a50', '#17172f']} />
        </G>
      ))}
    </>
  );
};
/** Sol de marbre noir poli, filet d'or. */
const Floor = () => (
  <>
    <Grain soft>
      <R x={-40} y={208} w={560} h={102} f={['#26263a', '#0e0e1a']} />
    </Grain>
    <R x={-40} y={207} w={560} h={4} f={GOLD} />
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
      <path
        key={i}
        d={`M${240 + i * 76} 212L${240 + i * 190} 310`}
        stroke="#d9a441"
        strokeWidth={1}
        opacity={0.35}
      />
    ))}
    <L d="M60 226L104 234 130 230 170 246M330 222L356 236 402 238" c="#6a6a8c" w={1.1} o={0.5} />
  </>
);

/** Le casque, seul au centre de l'arène, éclairé par la foudre. */
const Hero = ({ t }: { t: number }) => {
  const u = cycle(t, 2.5) * 2.5;
  const flash = pulse(u, 0.7, 0.75);
  return (
    <>
      <Storm t={t} />
      <Light x={240} y={150} r={150} c="#ffcf6a" o={0.45} />
      {[
        [108, 0.78],
        [372, 0.78],
        [34, 1],
        [446, 1],
      ].map(([x, s]) => (
        <G key={x} x={x} y={212} s={s}>
          <Column />
        </G>
      ))}
      <Floor />
      <Pool x={240} y={226} w={190} c="#05050c" o={0.8} />
      <G x={240} y={210}>
        <Grain>
          <R x={-64} y={4} w={128} h={18} r={2} f={STONE} dir="c" />
          <R x={-72} y={20} w={144} h={14} r={2} f={STONE} dir="c" />
          <R x={-66} y={0} w={132} h={6} r={2} f={GOLD} />
        </Grain>
      </G>
      <G x={240} y={164} s={0.84}>
        <Helmet t={t} glow={0.55 + flash * 0.45} />
      </G>
      {Array.from({ length: 12 }, (_, i) => {
        const k = cycle(t, 5, rnd(i));
        return (
          <circle
            key={i}
            cx={60 + rnd(i + 4) * 360 + wave(k, 0.5, rnd(i)) * 8}
            cy={214 - k * 150}
            r={1.2 + rnd(i + 8) * 1.3}
            fill="#ffc648"
            opacity={Math.sin(k * Math.PI) * 0.9}
          />
        );
      })}
    </>
  );
};

export const Sword = () => (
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
export const Shield = () => (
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
                <P d="M-9 188L0 166 9 188M-6 181H6" f="#d9a441" o={0.9} />
              </Grain>
              <G o={i === 1 ? next : at(t, 0.3 + i * 0.25, 0.4)}>
                <Light x={0} y={92} r={62} c="#ffe08a" o={0.6} />
              </G>
              <G y={[102, 108, 110][i]! + drop * 190} r={drop * 120} s={at(t, 0.15 + i * 0.2, 0.6) * 1.05}>
                {items[i]}
              </G>
              {i === 1 ? (
                <G y={103 - (1 - next) * 120} o={clamp(next * 3)} s={1.1}>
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

export const Coin = () => (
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
    font: 'cinzel',
    weight: 900,
    size: 44,
    f: ['#fff6cf', '#f7c752', '#b8711a'],
    edge: '#0a0a18',
    spacing: 2,
  },
  Hero,
  shots: [Adapt, Gold],
};
