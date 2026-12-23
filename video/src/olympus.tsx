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

/** Flamme de brasero : trois langues qui se couchent et se redressent. Origine à la base du feu. */
export const Flame = ({ t, s = 1, halo = true }: { t: number; s?: number; halo?: boolean }) => (
  <G s={s}>
    {halo ? <Light x={0} y={-16} r={54 + wave(t, 0.625) * 5} c="#ff9d2e" o={0.8} /> : null}
    {(
      [
        [26, 17, ['#ff7a2a', '#d1301a']],
        [20, 12, ['#ffb52e', '#f2662a']],
        [12, 7, ['#fffbe0', '#ffd25c']],
      ] as const
    ).map(([h, w, f], i) => {
      const lean = wave(t, 1.25, i * 0.21) * 5 + wave(t, 0.625, i * 0.4) * 2;
      const top = h * (1 + wave(t, 0.625, i * 0.3) * 0.16);
      return (
        <P
          key={i}
          d={`M${-w} 0C${-w - 3} ${-top * 0.5} ${lean - w * 0.3} ${-top * 0.6} ${lean} ${-top * 1.35}C${lean + w * 0.4} ${-top * 0.7} ${w + 3} ${-top * 0.5} ${w} 0Z`}
          f={f}
        />
      );
    })}
  </G>
);
/** Colonne de marbre noir veiné d'or, coiffée d'une vasque : elle porte un feu, le chapiteau n'est plus en l'air. */
export const Column = ({ h = 176, bowl = true }: { h?: number; bowl?: boolean }) => (
  <>
    <Grain>
      <P d={poly(-15, -h + 12, 15, -h + 12, 19, -8, -19, -8)} f={STONE} dir="c" />
      {[-9, -3.5, 2, 7.5].map((n) => (
        <P
          key={n}
          d={poly(n, -h + 14, n + 1.6, -h + 14, n * 1.25 + 1.9, -10, n * 1.25, -10)}
          f="#05050c"
          o={0.6}
        />
      ))}
    </Grain>
    <L
      d={`M-13 ${-h * 0.72}L-5 ${-h * 0.6} -9 ${-h * 0.48} 4 ${-h * 0.34} 0 ${-h * 0.22}M-5 ${-h * 0.6}L8 ${-h * 0.54}`}
      c="#d9a441"
      w={1.1}
      o={0.75}
    />
    <Grain>
      <P d={poly(-15, -h + 16, 15, -h + 16, 25, -h + 3, -25, -h + 3)} f={GOLD} />
      <R x={-28} y={-h - 4} w={56} h={9} r={1.5} f={GOLD} />
      <R x={-23} y={-14} w={46} h={7} r={3} f={GOLD} />
      <R x={-28} y={-8} w={56} h={9} r={1} f={STONE} />
      {bowl ? (
        <P
          d={`M-26 ${-h - 20}H26C24 ${-h - 9} 12 ${-h - 4} 0 ${-h - 4}S-24 ${-h - 9} -26 ${-h - 20}Z`}
          f={GOLD}
        />
      ) : null}
    </Grain>
  </>
);
/** Lance de bronze, pointe en haut. */
export const Spear = () => (
  <Grain>
    <R x={-3} y={-66} w={6} h={230} f={['#c07a48', '#7a3d1c', '#3a190b']} dir="c" />
    <P d="M0-114L12-80 5-60H-5L-12-80Z" f={SILVER} dir="c" />
    <R x={-5.5} y={-66} w={11} h={9} r={2} f={GOLD} />
  </Grain>
);
/** Épaules cuirassées et manteau rouge gonflé par le vent. `gust` : écart du vent. */
export const Cloak = ({ gust = 0 }: { gust?: number }) => (
  <>
    <Grain>
      <P
        d={`M-30 44C-74 56-98 84-${126 + gust} 128H${112 - gust * 0.6}C94 84 70 56 30 44Z`}
        f={['#e2402f', '#9c1a22', '#4a0b1a']}
      />
      {[-0.62, -0.28, 0.2, 0.6].map((k) => (
        <L key={k} d={`M${k * 42} 54Q${k * 100} 84 ${k * (150 + gust)} 126`} c="#3d0815" w={3.4} o={0.7} />
      ))}
    </Grain>
    <Grain>
      <P d="M-44 62C-34 46-18 44 0 52 18 44 34 46 44 62L38 78C16 70-16 70-38 78Z" f={GOLD} />
    </Grain>
  </>
);
/** Le même manteau, en pied : il descend jusqu'au bas de la première page d'Olympus et se perd dans l'ombre. */
export const LongCloak = () => (
  <>
    <Grain>
      <P
        d="M-30 44C-70 56-96 90-122 150-142 210-160 330-172 470H172C160 330 142 210 122 150 96 90 70 56 30 44Z"
        f={['#e2402f', '#b3252a', '#7c1522', '#4a0b1a', '#2c0713']}
      />
      {[-0.86, -0.6, -0.34, -0.1, 0.14, 0.38, 0.62, 0.86].map((k, i) => (
        <P
          key={k}
          d={`M${k * 40} 56Q${k * 96} 130 ${k * 128} 250T${k * 170} 470L${k * 170 + 11 + (i % 3) * 5} 470Q${k * 128 + 9} 330 ${k * 128 + 6} 250T${k * 40 + 2} 56Z`}
          f={['#5c0d1c', '#3d0815', '#22050f']}
          o={0.75}
        />
      ))}
    </Grain>
    <Grain>
      <P d="M-44 62C-34 46-18 44 0 52 18 44 34 46 44 62L38 78C16 70-16 70-38 78Z" f={GOLD} />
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
      <R x={-40} y={-40} w={560} h={350} f="#aab6ff" o={flash * 0.13} />
      {flash > 0.05 ? (
        <G x={side ? 176 : 304} y={36} s={1.2} o={clamp(flash)} sx={side ? 1.2 : -1.2}>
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
        d={`M${240 + i * 76} 212L${240 + i * 713} 760`}
        stroke="#d9a441"
        strokeWidth={1}
        opacity={0.35}
      />
    ))}
    <L d="M60 226L104 234 130 230 170 246M330 222L356 236 402 238" c="#6a6a8c" w={1.1} o={0.5} />
  </>
);

/** Le gardien se balance de gauche à droite ; à mi-course, ses lances se croisent et la foudre tombe. */
const Hero = ({ t }: { t: number }) => {
  const turn = wave(t, 5);
  const clash = pulse(cycle(t, 2.5) * 2.5, 0.42, 0.62);
  return (
    <>
      <Storm t={t} />
      <Light x={240} y={150} r={150} c="#ffcf6a" o={0.4} />
      {(
        [
          [118, 0.62, 0.3],
          [362, 0.62, 0.7],
          [36, 0.88, 0],
          [444, 0.88, 0.5],
        ] as const
      ).map(([x, s, late]) => (
        <G key={x} x={x} y={212} s={s}>
          <G y={-194}>
            <Flame t={t + late * 5} s={1.15} />
          </G>
          <Column />
        </G>
      ))}
      <Floor />
      {Array.from({ length: 11 }, (_, i) => {
        const k = cycle(t, 2.5, i / 11);
        return (
          <G
            key={i}
            x={mix(-30, 510, k)}
            y={86 + rnd(i) * 120 + wave(k, 0.5, rnd(i)) * 14}
            r={k * 720 + i * 40}
            s={0.62}
          >
            <P d="M0 0C-7-7-7-18 0-26 7-18 7-7 0 0Z" f={GOLD} />
          </G>
        );
      })}
      <Pool x={236 + turn * 20} y={262} w={270} c="#05050c" o={0.8} />
      <G x={236 + turn * 24} y={170 - clash * 6} r={turn * 5} s={0.94}>
        <Cloak gust={wave(t, 2.5) * 12} />
        <G x={-88} y={40} r={mix(-13, 25, clash)}>
          <Spear />
        </G>
        <G x={88} y={40} r={mix(13, -25, clash)}>
          <Spear />
        </G>
        <G x={turn * 9} y={-6} r={turn * 9} cy={50} s={0.98}>
          <Helmet t={t} glow={0.6 + clash * 0.4} turn={turn} />
        </G>
      </G>
      {clash > 0.86 ? (
        <G x={236 + turn * 24} y={74} s={clash * 1.1} r={t * 90}>
          <P d="M0-26L5-6 24-14 8 2 22 16 4 8 0 28-5 8-23 15-8 1-22-14-5-6Z" f={['#fffbe0', '#ffd25c']} />
        </G>
      ) : null}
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
              <G
                y={[100, 104, 106][i]! + drop * 190 + wave(t, 2.25, i / 3) * 5}
                r={drop * 120}
                s={at(t, 0.15 + i * 0.2, 0.6) * 1.05}
              >
                {items[i]}
              </G>
              {i === 1 ? (
                <G y={100 - (1 - next) * 120 + wave(t, 2.25, 0.3) * 5} o={clamp(next * 3)} s={1.1}>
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
  frames: [{ w: 280 }, { w: 400 }, { w: 330 }],
};
