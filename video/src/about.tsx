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
  R,
  rnd,
  Smoke,
  tube,
  wave,
  useTall,
} from './kit';
import { createContext, useContext } from 'react';
import { Letter } from './agent';
import { CREAM, Helmet, Programme, SILVER, TvSet, WOOD } from './props';
import type { Show } from './show';

/**
 * Décors en deux images : `walls` sans aucune lumière, `glow` les seules lumières sur fond transparent.
 * La page allume la seconde autour du promeneur.
 */
export const Layer = createContext<'all' | 'walls' | 'glow'>('all');

export const MARK =
  'M62 12A24 24 0 0 1 86 36V104C100 96 116 92 134 92A76 76 0 0 1 134 244C80 244 38 212 38 160V36A24 24 0 0 1 62 12ZM112 138A12 15 0 1 0 112 168A12 15 0 1 0 112 138ZM164 138A12 15 0 1 0 164 168A12 15 0 1 0 164 138ZM104 186A6 6 0 0 1 115 183C124 199 152 199 161 183A6 6 0 0 1 172 186C162 216 114 216 104 186Z';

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

/** `on` de 0 à 1 : la vitre s'allume, et la lumière déborde un peu sur le mur. */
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
}) => {
  const layer = useContext(Layer);
  if (layer === 'walls') on = 0;
  return (
    <>
      {on > 0.05 ? <Light x={x} y={y} r={w * 1.5} c="#ffcf6a" o={0.6 * on} /> : null}
      <R x={x - w / 2 - 2} y={y - h / 2 - 2} w={w + 4} h={h + 4} r={2} f="#3a1f2a" />
      <R x={x - w / 2} y={y - h / 2} w={w} h={h} r={1} f={['#33406f', '#26305a']} />
      <R x={x - w / 2} y={y - h / 2} w={w} h={h} r={1} f={['#fff0a8', '#ffbd4a']} o={on} />
      <path
        d={`M${x} ${y - h / 2}V${y + h / 2}M${x - w / 2} ${y}H${x + w / 2}`}
        stroke="#3a1f2a"
        strokeWidth={1.4}
      />
    </>
  );
};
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
  lit = () => 1,
}: {
  w?: number;
  h?: number;
  wall?: readonly string[];
  roof?: readonly string[];
  door?: string | null;
  windows?: number;
  gable?: boolean;
  floors?: number;
  /** Lumière de la n-ième fenêtre, de 0 à 1. */
  lit?: (n: number) => number;
}) => {
  const layer = useContext(Layer);
  return (
    <>
      {layer === 'glow' ? null : (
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
          </Grain>
          {/* Soubassement de pierre et marche : la maison est posée sur le trottoir. */}
          <Grain>
            <R x={-w / 2 - 2.5} y={-7} w={w + 5} h={8} r={1} f={['#8d86a8', '#5b547c']} />
          </Grain>
          {door ? (
            <Grain>
              <P d="M-10 0V-22C-10-35 10-35 10-22V0Z" f={['#f1e2c4', '#b89c78']} />
              <P d="M-7.500 0V-22C-7.500-31 7.500-31 7.500-22V0Z" f={[door, door]} />
              <R x={-13} y={-2.5} w={26} h={4.5} r={1} f={['#c9c3dd', '#8d86a8']} />
            </Grain>
          ) : null}
          {door ? <circle cx={4.2} cy={-12} r={1.4} fill="#ffe08a" /> : null}
        </>
      )}
      {Array.from({ length: floors }, (_, f) =>
        Array.from({ length: windows }, (_, i) => (
          <Window
            key={`${f}${i}`}
            x={windows === 1 ? 0 : mix(-w / 2 + 15, w / 2 - 15, i / (windows - 1))}
            y={-h + 19 + f * 27}
            on={lit(f * windows + i)}
          />
        )),
      )}
      {gable ? <Window x={0} y={-h - w * 0.13} w={8} h={9} on={lit(9)} /> : null}
    </>
  );
};
export const Street = ({ y = 216 }: { y?: number }) => {
  const rows = useTall() ? 24 : 4;
  return (
    <>
      <Grain soft>
        <R x={-40} y={y} w={560} h={100} f={['#5a5590', '#312c5c']} />
        <R x={-40} y={y} w={560} h={6} f={['#8f88c4', '#6a63a2']} />
      </Grain>
      {Array.from({ length: rows }, (_, row) =>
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
};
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

const COATS = {
  blue: ['#5fa8dc', '#2c63a4', '#173a6b'],
  red: ['#ef6a4a', '#b8301f', '#6d1613'],
  green: ['#6cc48c', '#2a8a5c', '#12503a'],
} as const;
/**
 * Promeneur vu de profil, qui va vers la droite. Origine au sol. `step` de 0 à 1 : un cycle de marche.
 * Aucun visage : bonnet, écharpe au vent, une petite lanterne à la main.
 */
export const Walker = ({
  step,
  coat = 'blue',
  lantern = true,
}: {
  step: number;
  coat?: keyof typeof COATS;
  lantern?: boolean;
}) => {
  const f = COATS[coat];
  const a = step * Math.PI * 2;
  const bob = -Math.abs(Math.sin(a)) * 3;
  /** Une jambe : la hanche ne bouge pas, le pied avance au sol puis se lève en revenant. */
  const leg = (phase: number, tint: readonly string[]) => {
    const p = a + phase;
    const x = Math.sin(p) * 15;
    const y = -4 - Math.max(0, Math.cos(p)) * 9;
    const tilt = Math.cos(p) > 0 ? 20 * Math.cos(p) : 0;
    return (
      <>
        <P
          d={tube(
            [
              [0, -40 + bob],
              [x * 0.5 + 4 + Math.max(0, Math.cos(p)) * 5, -22 + bob * 0.5 + y * 0.12],
              [x, y - 3],
            ],
            [15, 12, 9],
          )}
          f={tint}
        />
        <G x={x} y={y} r={tilt}>
          <P d="M-7-6H5C13-5 16-1 16 4H-7Z" f={WOOD} />
        </G>
      </>
    );
  };
  return (
    <>
      <Grain>{leg(Math.PI, ['#33395f', '#1c2145'])}</Grain>
      <Grain>{leg(0, ['#4c558c', '#2a3163'])}</Grain>
      <G y={bob}>
        {/* Écharpe au vent, derrière. */}
        <Grain>
          <P
            d={tube(
              [
                [-4, -79],
                [-22, -78 + Math.sin(a) * 4],
                [-40, -70 - Math.sin(a + 1) * 7],
              ],
              [9, 10, 7],
            )}
            f={['#ffd75e', '#e08a1e']}
          />
        </Grain>
        <Grain>
          <P d="M-15-78C-8-84 9-84 14-77L22-34C10-29-10-29-21-34Z" f={f} />
        </Grain>
        <L d="M4-78C8-64 10-50 11-35" c="#0f1d3a" w={1.4} o={0.45} />
        <Grain>
          <E x={3} y={-93} rx={13.5} ry={13} f={['#f6c79c', '#c98458']} />
          <P d="M-13-94C-13-116 16-116 18-97 10-101-2-101-13-94Z" f={f} />
          <P d="M-14-95C-4-102 10-103 20-98L19-92C9-97-3-96-13-89Z" f={['#fff3d8', '#d8bf96']} />
          <E x={-3} y={-113} rx={5} f={['#fff3d8', '#d8bf96']} />
          <P d="M-13-85C-4-80 8-80 16-84L15-75C7-72-6-72-13-76Z" f={['#ffd75e', '#e08a1e']} />
        </Grain>
        {/* Bras avant : il se balance, la lanterne suit avec du retard. */}
        <G x={-2} y={-73} r={-8 + Math.sin(a) * (lantern ? 9 : 26)}>
          <Grain>
            <P
              d={tube(
                [
                  [0, 0],
                  [7, 15],
                  [20, 22],
                ],
                [13, 12, 9],
              )}
              f={[f[0], f[1]]}
            />
            <E x={22} y={23} rx={5} f={['#f6c79c', '#c98458']} />
          </Grain>
          {lantern ? (
            <G x={23} y={26} r={8 - Math.sin(a - 0.8) * 14}>
              <Light x={0} y={14} r={24} c="#ffd98a" o={0.95} />
              <L d="M0 0V6" c="#1a2140" w={2} />
              <Grain>
                <R x={-6} y={6} w={12} h={15} r={2.5} f={['#fffbe0', '#ffc64a']} />
              </Grain>
              <path d="M-7 6H7M-7 21H7" stroke="#1a2140" strokeWidth={2.4} strokeLinecap="round" />
            </G>
          ) : null}
        </G>
      </G>
    </>
  );
};
/** Chat assis sur un toit : seule sa queue bouge. */
const Cat = ({ t }: { t: number }) => (
  <>
    <P
      d={tube(
        [
          [7, -3],
          [17, 2],
          [22 + wave(t, 2.5) * 6, 12],
          [18 + wave(t, 2.5) * 11, 21],
        ],
        [5, 4, 4, 2.5],
      )}
      f="#1a1433"
    />
    <P d="M-8 0C-9-9-6-14-4-17L-6-26-1-23H3L8-26 7-17C10-12 11-6 10 0Z" f={['#2f2756', '#1a1433']} />
    <circle cx={-1} cy={-19} r={1.2} fill="#ffe08a" />
    <circle cx={4} cy={-19} r={1.2} fill="#ffe08a" />
  </>
);

/** Le village vit : les fenêtres s'allument l'une après l'autre, on passe dans la rue, les cheminées fument. */
const Hero = ({ t }: { t: number }) => {
  /** Une fenêtre reste allumée un moment, puis s'éteint. La boucle se referme. */
  const lamp = (seed: number) => (n: number) => {
    const u = cycle(t, 5, rnd(seed * 7 + n * 3));
    return at(u * 5, 0.2, 0.25, 'power2.out') - at(u * 5, 3.1, 0.25, 'power2.in');
  };
  const walk = cycle(t, 5);
  const back = cycle(t, 5, 0.45);
  return (
    <>
      <Night t={t} />
      <G x={112} y={190} s={0.66}>
        <House wall={['#8f86c4', '#5f5698']} roof={['#574a94', '#362c6c']} door={null} lit={lamp(1)} />
      </G>
      <G x={336} y={186} s={0.7}>
        <House wall={['#8f86c4', '#5f5698']} roof={['#574a94', '#362c6c']} door={null} w={90} lit={lamp(2)} />
      </G>
      <Smoke x={78} y={104} t={t} />
      <Smoke x={448} y={100} t={t + 1.7} s={0.9} />
      <G x={58} y={218} s={1.12}>
        <House
          w={78}
          h={62}
          wall={['#f0bd8a', '#c47a52']}
          roof={['#d2563c', '#8a2a2a']}
          door="#1f7a72"
          lit={lamp(3)}
        />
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
          lit={lamp(4)}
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
            <Programme i={Math.floor(cycle(t, 5) * 4)} t={t} />
          </TvSet>
        </G>
        <Grain>
          {Array.from({ length: 7 }, (_, i) => {
            const flap = wave(t, 1.25, i * 0.13) * 1.8;
            return (
              <P
                key={i}
                d={`M${-66 + i * 19} -74H${-47 + i * 19}V${-58 + flap}C${-47 + i * 19} ${-52 + flap} ${-66 + i * 19} ${-52 + flap} ${-66 + i * 19} ${-58 + flap}Z`}
                f={i % 2 ? ['#fff3d8', '#e6cfa0'] : ['#e9543c', '#b82f22']}
              />
            );
          })}
        </Grain>
        <G x={40} y={-112}>
          <Cat t={t} />
        </G>
      </G>
      <Street y={216} />
      <Light d="M182 218H262L300 280H150Z" x={222} y={214} r={80} c="#ffd98a" o={0.55} />
      <G x={mix(520, -40, back)} y={229} s={0.62} sx={-0.62}>
        <Walker step={cycle(t, 5 / 7)} coat="red" lantern={false} />
      </G>
      <G x={142} y={228}>
        <StreetLamp h={92} />
      </G>
      <G x={344} y={228}>
        <StreetLamp h={92} />
      </G>
      <Pool x={mix(-60, 540, walk)} y={256} w={54} c="#0a0a28" />
      <G x={mix(-60, 540, walk)} y={256} s={0.9}>
        <Walker step={cycle(t, 5 / 6)} />
      </G>
    </>
  );
};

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
      <Smoke x={104} y={62} t={t * 1.1} s={1.4} h={60} />
      <G x={74} y={222} s={1.5}>
        <House
          lit={(n) => at(t, 0.3 + n * 0.5, 0.3, 'power2.out')}
          w={84}
          h={64}
          wall={['#f0bd8a', '#c47a52']}
          roof={['#d2563c', '#8a2a2a']}
          door="#1f7a72"
        />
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
      <G x={mix(520, 178, at(t, 2, 2.4, 'power1.out'))} y={262} s={1.15} sx={-1.15}>
        <Walker step={t < 4.3 ? cycle(t, 0.8) : 0} coat="green" />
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
  frames: [{ w: 285 }, { w: 330 }, { x: 262, w: 320 }],
};
