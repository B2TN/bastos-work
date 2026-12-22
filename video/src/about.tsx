import { at, Backdrop, clamp, E, G, Grain, L, Light, mix, P, Pool, poly, R, rnd, Steam, wave } from './kit';
import { Letter } from './agent';
import { CREAM, Helmet, Programme, SILVER, TvSet, WOOD } from './props';
import type { Show } from './show';

export const MARK =
  'M14 8H35C47 8 53 14 53 22.500 53 27.500 50.500 31 46.500 33 52 35 55.500 39.500 55.500 45.500 55.500 55 48 60 37 60H14Z';

/** Nuit claire : étoiles, lune, collines. */
export const Night = ({ t }: { t: number }) => (
  <Backdrop f={['#0c1440', '#1d2a68', '#47418a']}>
    {Array.from({ length: 44 }, (_, i) => (
      <circle
        key={i}
        cx={rnd(i) * 480}
        cy={rnd(i + 90) * 130}
        r={0.7 + rnd(i + 7) * 1.1}
        fill="#fff3c8"
        opacity={0.55 + 0.45 * wave(t, 2.5, rnd(i + 3))}
      />
    ))}
    <Light x={398} y={44} r={90} c="#ffeec0" o={0.55} />
    <Grain>
      <E x={398} y={44} rx={20} f={['#fffbe6', '#ffe6a8']} />
    </Grain>
    <Grain soft>
      <P d="M-40 178C40 118 120 150 190 132 280 108 360 156 520 116V310H-40Z" f={['#2a3478', '#1b2456']} />
    </Grain>
  </Backdrop>
);

export const Window = ({
  x,
  y,
  w = 13,
  h = 17,
  on = 1,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  on?: number;
}) => (
  <>
    <R x={x - w / 2 - 2} y={y - h / 2 - 2} w={w + 4} h={h + 4} r={2} f="#3a1f2a" />
    <R
      x={x - w / 2}
      y={y - h / 2}
      w={w}
      h={h}
      r={1}
      f={on > 0.5 ? ['#fff0a8', '#ffbd4a'] : ['#33406f', '#26305a']}
    />
    <path
      d={`M${x} ${y - h / 2}V${y + h / 2}M${x - w / 2} ${y}H${x + w / 2}`}
      stroke="#3a1f2a"
      strokeWidth={1.4}
    />
  </>
);
/** Petite maison de rue. Origine au milieu du seuil. `gable` : toit à pignon, sinon toit plat à corniche. */
export const House = ({
  w = 70,
  h = 66,
  wall = ['#e9b48a', '#b9714f'],
  roof = ['#c2503c', '#7f2a2a'],
  door = '#2a5f92',
  windows = 2,
  gable = true,
  floors = 1,
}: {
  w?: number;
  h?: number;
  wall?: readonly string[];
  roof?: readonly string[];
  door?: string | null;
  windows?: number;
  gable?: boolean;
  floors?: number;
}) => (
  <>
    <Grain>
      <R x={w * 0.2} y={-h - w * 0.42} w={10} h={26} f={['#8a4a3c', '#5c2a28']} />
      <R x={-w / 2} y={-h} w={w} h={h} f={wall} />
      {gable ? (
        <P d={poly(-w / 2 - 6, -h + 3, 0, -h - w * 0.42, w / 2 + 6, -h + 3)} f={roof} />
      ) : (
        <P
          d={poly(-w / 2 - 6, -h + 3, -w / 2 + 6, -h - 20, w / 2 - 6, -h - 20, w / 2 + 6, -h + 3)}
          f={roof}
        />
      )}
      {door ? <P d="M-8 0V-22C-8-32 8-32 8-22V0Z" f={[door, door]} /> : null}
    </Grain>
    {door ? <circle cx={4.4} cy={-12} r={1.4} fill="#ffe08a" /> : null}
    {Array.from({ length: floors }, (_, f) =>
      Array.from({ length: windows }, (_, i) => (
        <Window
          key={`${f}${i}`}
          x={windows === 1 ? 0 : mix(-w / 2 + 15, w / 2 - 15, i / (windows - 1))}
          y={-h + 19 + f * 27}
        />
      )),
    )}
    {gable ? <Window x={0} y={-h - w * 0.13} w={8} h={9} /> : null}
  </>
);
export const Street = ({ y = 216 }: { y?: number }) => (
  <>
    <Grain soft>
      <R x={-40} y={y} w={560} h={100} f={['#5a5590', '#312c5c']} />
      <R x={-40} y={y} w={560} h={6} f={['#8f88c4', '#6a63a2']} />
    </Grain>
    {Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 20 }, (_, i) => (
        <rect
          key={`${row}${i}`}
          x={-20 + i * 27 + (row % 2) * 13}
          y={y + 12 + row * 13}
          width={22}
          height={9}
          rx={4}
          fill={rnd(i * 3 + row * 17) > 0.72 ? '#f0b86a' : '#8a83c0'}
          opacity={rnd(i * 3 + row * 17) > 0.72 ? 0.4 : 0.32}
        />
      )),
    )}
  </>
);
export const StreetLamp = ({ h = 84 }: { h?: number }) => (
  <>
    <Light x={0} y={-h} r={62} c="#ffd98a" o={0.8} />
    <Light d={`M-7 ${-h + 8}L-40 4H40L7 ${-h + 8}Z`} x={0} y={-h} r={h * 1.25} c="#ffd98a" o={0.42} />
    <Grain>
      <R x={-2.5} y={-h + 8} w={5} h={h - 8} f={['#2e3a5c', '#141c36']} />
      <P d="M-9 0H9L6-9H-6Z" f={['#2e3a5c', '#141c36']} />
      <P d={`M-10 ${-h - 9}L0 ${-h - 19}L10 ${-h - 9}Z`} f={['#2e3a5c', '#141c36']} />
      <P d={`M-8 ${-h - 9}H8L5.500 ${-h + 9}H-5.500Z`} f={['#fffbe0', '#ffd05a']} />
    </Grain>
  </>
);

/** Le village, la nuit. Les cheminées fument, les étoiles clignotent, rien d'autre ne bouge. */
const Hero = ({ t }: { t: number }) => (
  <>
    <Night t={t} />
    <G x={112} y={190} s={0.66}>
      <House wall={['#8f86c4', '#5f5698']} roof={['#574a94', '#362c6c']} door={null} />
    </G>
    <G x={336} y={186} s={0.7}>
      <House wall={['#8f86c4', '#5f5698']} roof={['#574a94', '#362c6c']} door={null} w={90} />
    </G>
    <Steam x={78} y={98} t={t} h={30} n={2} gap={4} period={5} c="#c9c4ee" o={0.5} />
    <G x={58} y={218} s={1.12}>
      <House w={78} h={62} wall={['#f0bd8a', '#c47a52']} roof={['#d2563c', '#8a2a2a']} door="#1f7a72" />
    </G>
    <G x={424} y={218} s={1.1}>
      <House
        w={84}
        h={86}
        floors={2}
        wall={['#ecd3a0', '#c0925e']}
        roof={['#3f82a8', '#1f4a72']}
        door="#a8322a"
        gable={false}
      />
    </G>
    {/* L'atelier : la vitrine au centre de la rue. */}
    <G x={240} y={218}>
      <Grain>
        <R x={-68} y={-86} w={136} h={86} f={['#d98a5a', '#a3543a']} />
        <P d={poly(-76, -82, -58, -112, 58, -112, 76, -82)} f={['#4a3a7c', '#2c2156']} />
        <R x={-60} y={-60} w={82} h={48} r={2} f={['#4a2418', '#2e140e']} />
        <R x={-56} y={-56} w={74} h={40} f={['#fff2b8', '#ffc65a']} />
        <R x={32} y={-54} w={26} h={54} r={2} f={['#1f7a72', '#0f4a4c']} />
        <R x={37} y={-48} w={16} h={22} f={['#fff2b8', '#ffc65a']} />
      </Grain>
      <G x={-19} y={-29} s={0.24}>
        <TvSet t={0} antenna={false}>
          <Programme i={2} t={t} />
        </TvSet>
      </G>
      <Grain>
        {Array.from({ length: 7 }, (_, i) => (
          <P
            key={i}
            d={`M${-66 + i * 19} -74H${-47 + i * 19}V-58C${-47 + i * 19} -52 ${-66 + i * 19} -52 ${-66 + i * 19} -58Z`}
            f={i % 2 ? ['#fff3d8', '#e6cfa0'] : ['#e9543c', '#b82f22']}
          />
        ))}
      </Grain>
    </G>
    <Street y={216} />
    <Light d="M182 218H262L300 280H150Z" x={222} y={214} r={80} c="#ffd98a" o={0.55} />
    <G x={142} y={228}>
      <StreetLamp h={92} />
    </G>
    <G x={344} y={228}>
      <StreetLamp h={92} />
    </G>
  </>
);

/** La vitrine de l'atelier : ce qui y est fabriqué. */
const Shelf = ({ t }: { t: number }) => {
  const lit = (i: number) => at(t, 0.35 + i * 0.7, 0.5, 'power2.out');
  return (
    <>
      <Backdrop f={['#c9744a', '#a8553a', '#7a3526']}>
        {Array.from({ length: 60 }, (_, i) => (
          <rect
            key={i}
            x={-20 + (i % 10) * 54 + (Math.floor(i / 10) % 2) * 26}
            y={-6 + Math.floor(i / 10) * 48}
            width={46}
            height={18}
            rx={2}
            fill="#6a2c20"
            opacity={0.2}
          />
        ))}
      </Backdrop>
      <Grain>
        <R x={22} y={30} w={436} h={196} r={4} f={['#5b2f1c', '#381a0e']} />
      </Grain>
      <R x={34} y={42} w={412} h={172} f={['#ffe6a0', '#ffc868', '#e8973c']} />
      <Grain soft>
        <R x={34} y={186} w={412} h={28} f={['#a8632f', '#6b3718']} />
      </Grain>
      {[0, 1, 2].map((i) => (
        <Light key={i} x={104 + i * 136} y={120} r={74} c="#fffbe0" o={0.9 * lit(i)} />
      ))}
      <Pool x={106} y={192} w={130} c="#4a200c" />
      <G x={106} y={144} s={0.66}>
        <TvSet t={t} antenna={false} on={clamp(lit(0))}>
          <Programme i={Math.floor(t / 1.2) % 4} t={t} />
        </TvSet>
      </G>
      <Pool x={240} y={192} w={100} c="#4a200c" />
      <G x={240}>
        <Grain>
          <R x={-44} y={178} w={88} h={13} r={2} f={['#36508f', '#1c2c5a']} />
          <R x={-38} y={166} w={78} h={12} r={2} f={['#ffcf6b', '#c67d17']} />
          <R x={-42} y={153} w={80} h={13} r={2} f={['#e9633c', '#96280f']} />
          <R x={-27} y={84} w={54} h={69} r={2} f={CREAM} />
        </Grain>
        {[0, 1, 2, 3].map((i) => (
          <L
            key={i}
            d={`M-18 ${98 + i * 13}h${[36, 30, 38, 20][i]}`}
            c={i ? '#2a3a78' : '#b5342a'}
            w={2.6}
            k={at(t, 1.2 + i * 0.3, 0.4, 'none')}
          />
        ))}
      </G>
      <Pool x={376} y={192} w={100} c="#4a200c" />
      <G x={376} y={142} s={0.76}>
        <Helmet t={t} glow={lit(2)} />
      </G>
      <path d="M34 42H150L70 214H34ZM190 42H226L146 214H110Z" fill="#fff" opacity="0.1" />
      <Grain>
        {Array.from({ length: 13 }, (_, i) => (
          <P
            key={i}
            d={`M${6 + i * 36} -10H${42 + i * 36}V32C${42 + i * 36} 46 ${6 + i * 36} 46 ${6 + i * 36} 32Z`}
            f={i % 2 ? ['#fff3d8', '#e6cfa0'] : ['#e9543c', '#b82f22']}
          />
        ))}
      </Grain>
      <Grain soft>
        <R x={-40} y={226} w={560} h={80} f={['#5a5590', '#312c5c']} />
      </Grain>
    </>
  );
};

/** La boîte aux lettres, sous le lampadaire. */
export const Mailbox = ({ flag = 1 }: { flag?: number }) => (
  <>
    <Grain>
      <R x={-8} y={30} w={16} h={72} f={WOOD} dir="c" />
      <P d="M-52 34V-8C-52-34-24-34-24-8V34Z" f={['#0d2146', '#081226']} />
    </Grain>
    <Grain>
      <P
        d="M-38-28H44C60-28 66-20 66-6V34H-24V-8C-24-20-30-28-38-28Z"
        f={['#f0705a', '#c8362a', '#8a1c20']}
      />
      <R x={-24} y={29} w={90} h={6} f="#6a1418" />
      <G x={42} y={-2} r={mix(90, 0, flag)}>
        <R x={-2} y={-32} w={5} h={36} r={2} f={SILVER} dir="c" />
        <P d="M2-32H24L18-24 24-16H2Z" f={['#ffe07a', '#f0a92a']} />
      </G>
    </Grain>
    <R x={-14} y={0} w={34} h={4} r={2} f="#5a1014" />
  </>
);
const Post = ({ t }: { t: number }) => {
  const fly = at(t, 0.8, 1.2, 'power2.inOut');
  const inside = clamp((fly - 0.86) / 0.14);
  const flag = at(t, 2.1, 0.5, 'back.out(2.4)');
  const s = mix(1.45, 0.86, fly);
  return (
    <>
      <Night t={t * 1.1} />
      <G x={74} y={222} s={1.5}>
        <House w={84} h={64} wall={['#f0bd8a', '#c47a52']} roof={['#d2563c', '#8a2a2a']} door="#1f7a72" />
      </G>
      <Street y={218} />
      <G x={410} y={232}>
        <StreetLamp h={150} />
      </G>
      <Pool x={300} y={232} w={110} c="#0a0a28" />
      <G x={300} y={128}>
        <G
          x={mix(-210, -46, fly)}
          y={mix(40, 6, fly) - Math.sin(fly * Math.PI) * 58}
          r={mix(-18, 0, fly)}
          s={s}
          sx={s * (1 - inside)}
        >
          <Letter />
        </G>
        <Mailbox flag={flag} />
      </G>
      <Light x={300} y={100} r={80 * clamp(flag)} c="#ffe08a" o={0.35} />
    </>
  );
};

export const about: Show = {
  title: { fr: 'À propos', en: 'About' },
  look: { font: 'berkshire-swash', size: 56, f: ['#fffbe6', '#ffe08a', '#ffb347'], edge: '#1a1240' },
  Hero,
  shots: [Shelf, Post],
};
