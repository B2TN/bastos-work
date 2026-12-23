import { useContext, type ReactNode } from 'react';
import { House, Layer, Mailbox, Street, StreetLamp, Walker, Window } from './about';
import { cycle, Defs, E, G, Grain, L, Light, P, Pool, poly, R, Shade, Tag } from './kit';
import { Drawers, Flask, Frame, Gear, Terminal } from './lab';
import { LongCloak, Coin, Column, Flame, Shield, Spear, Sword } from './olympus';
import { Cloud, DeskLamp, Helmet, Programme, TvSet } from './props';
import { Aquarium, Fish, Lamp, Room, Sofa, Television } from './room';
import { Blades, Open } from './site';
import { Badge, Pedestal } from './skills';
import { Adventurer, SKINS } from './skins';

/** Dessin sur fond transparent, dans son propre repère. */
const Sheet = ({ box, children }: { box: string; children: ReactNode }) => (
  <svg viewBox={box} width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
    <Defs />
    <Shade />
    {children}
  </svg>
);

/** L'IUT : fronton, horloge, trois étages de fenêtres. */
const School = () => {
  const glow = useContext(Layer) === 'glow';
  return (
    <>
      {glow ? null : (
        <Grain>
          <R x={-118} y={-118} w={236} h={118} f={['#d9dff0', '#96a0c4']} />
          <R x={-46} y={-150} w={92} h={150} f={['#eef1fa', '#a9b2d2']} />
          <P d={poly(-56, -146, 0, -186, 56, -146)} f={['#3f6fa8', '#22406f']} />
          <R x={-124} y={-124} w={78} h={9} f={['#3f6fa8', '#22406f']} />
          <R x={46} y={-124} w={78} h={9} f={['#3f6fa8', '#22406f']} />
          <P d="M-17 0V-34C-17-50 17-50 17-34V0Z" f={['#7a3f22', '#4a220f']} />
          <R x={-121} y={-7} w={242} h={8} r={1} f={['#8d86a8', '#5b547c']} />
          <R x={-30} y={-4} w={60} h={6} f={['#c9cfe4', '#8f98bc']} />
        </Grain>
      )}
      {glow ? null : <L d="M0-46V-5" c="#2e1408" w={1.6} />}
      <E y={-160} rx={10} f={['#fffbe6', '#ffe6a8']} />
      <L d="M0-160V-166M0-160L4-157" c="#22406f" w={1.8} />
      {[0, 1].map((row) =>
        [-100, -78, -56, 56, 78, 100].map((x) => (
          <Window key={`${row}${x}`} x={x} y={-88 + row * 44} on={x === -78 && row === 1 ? 0 : 1} />
        )),
      )}
      {[-26, 0, 26].map((x) => (
        <Window key={x} x={x} y={-112} />
      ))}
      {glow ? null : (
        <>
          <Grain>
            <R x={-42} y={-82} w={84} h={18} r={2} f={['#22406f', '#152a4e']} />
          </Grain>
          <Tag y={-73} size={11} c="#fff3c8" font="M PLUS Rounded 1c">
            BUT INFO
          </Tag>
        </>
      )}
    </>
  );
};
const Workshop = () => {
  if (useContext(Layer) === 'glow') return <Light x={-31} y={-45} r={96} c="#ffd98a" o={0.75} />;
  return (
    <>
      <Grain>
        <R x={-104} y={-112} w={208} h={112} f={['#d98a5a', '#a3543a']} />
        <P d={poly(-114, -108, -90, -146, 90, -146, 114, -108)} f={['#4a3a7c', '#2c2156']} />
        <R x={-92} y={-76} w={122} h={62} r={2} f={['#4a2418', '#2e140e']} />
        <R x={-87} y={-71} w={112} h={52} f={['#fff2b8', '#ffc65a']} />
        <R x={-107} y={-7} w={214} h={8} r={1} f={['#8d86a8', '#5b547c']} />
        <R x={46} y={-72} w={40} h={72} r={2} f={['#1f7a72', '#0f4a4c']} />
        <R x={53} y={-64} w={26} h={30} f={['#fff2b8', '#ffc65a']} />
      </Grain>
      <G x={-58} y={-38} s={0.26}>
        <TvSet t={0} antenna={false}>
          <Programme i={2} t={0} />
        </TvSet>
      </G>
      <G x={2} y={-41} s={0.27}>
        <Helmet t={0} />
      </G>
      <circle cx={74} cy={-26} r={2} fill="#ffe08a" />
      <Grain>
        {Array.from({ length: 11 }, (_, i) => (
          <P
            key={i}
            d={`M${-104.5 + i * 19} -98H${-85.5 + i * 19}V-80C${-85.5 + i * 19} -72 ${-104.5 + i * 19} -72 ${-104.5 + i * 19} -80Z`}
            f={i % 2 ? ['#fff3d8', '#e6cfa0'] : ['#e9543c', '#b82f22']}
          />
        ))}
        <R x={-62} y={-128} w={124} h={22} r={4} f={['#fff3d8', '#e6cfa0']} />
      </Grain>
      <Tag y={-117} size={14} c="#7a2a1c" font="M PLUS Rounded 1c">
        bastos.work
      </Tag>
    </>
  );
};

/** La rue d'À propos, sur trois écrans de large. */
const Town = ({ layer }: { layer: 'walls' | 'glow' }) => (
  <Layer.Provider value={layer}>
    <>
      {[
        { x: -36, w: 76, h: 66, wall: ['#e8a0a0', '#a85a68'], roof: ['#3f82a8', '#1f4a72'], door: '#1f7a72' },
        {
          x: -146,
          w: 84,
          h: 86,
          wall: ['#ecd3a0', '#c0925e'],
          roof: ['#574a94', '#362c6c'],
          door: '#a8322a',
        },
        {
          x: -262,
          w: 78,
          h: 64,
          wall: ['#cfd6a8', '#8f9a64'],
          roof: ['#d2563c', '#8a2a2a'],
          door: '#2a5f92',
        },
        {
          x: 1772,
          w: 82,
          h: 68,
          wall: ['#f0bd8a', '#b9714f'],
          roof: ['#574a94', '#362c6c'],
          door: '#1f7a72',
        },
        {
          x: 1884,
          w: 74,
          h: 84,
          wall: ['#ecd3a0', '#c0925e'],
          roof: ['#a8543c', '#6e2c26'],
          door: '#1f4a72',
        },
      ].map(({ x, h, ...house }) => (
        <G key={x} x={x} y={216}>
          <House {...house} h={h} floors={h > 80 ? 2 : 1} gable={h < 80} />
        </G>
      ))}
      <G x={250} y={216} s={1.25}>
        <House
          w={104}
          h={76}
          windows={2}
          wall={['#f0bd8a', '#c47a52']}
          roof={['#d2563c', '#8a2a2a']}
          door="#1f7a72"
        />
      </G>
      <G x={92} y={216} s={1.05}>
        <House
          w={82}
          h={88}
          floors={2}
          gable={false}
          wall={['#cfd6a8', '#8f9a64']}
          roof={['#4a6a8c', '#2a4266']}
          door="#7a3f22"
        />
      </G>
      <G x={420} y={216}>
        <House w={74} h={70} wall={['#e8a0a0', '#a85a68']} roof={['#574a94', '#362c6c']} door="#2a5f92" />
      </G>
      <G x={750} y={216} s={1.04}>
        <School />
      </G>
      <G x={572} y={216}>
        <House
          w={70}
          h={80}
          floors={2}
          wall={['#ecd3a0', '#c0925e']}
          roof={['#a8543c', '#6e2c26']}
          door="#1f4a72"
        />
      </G>
      <G x={945} y={216} s={0.96}>
        <House w={80} h={62} wall={['#f0bd8a', '#b9714f']} roof={['#3f82a8', '#1f4a72']} door="#a8322a" />
      </G>
      <G x={1230} y={216} s={1.1}>
        <Workshop />
      </G>
      <G x={1060} y={216}>
        <House w={70} h={72} wall={['#cfd6a8', '#8f9a64']} roof={['#d2563c', '#8a2a2a']} door="#4a3a7c" />
      </G>
      <G x={1420} y={216} s={1.05}>
        <House
          w={78}
          h={84}
          floors={2}
          gable={false}
          wall={['#e8a0a0', '#a85a68']}
          roof={['#4a6a8c', '#2a4266']}
          door="#1f7a72"
        />
      </G>
      {layer === 'glow' ? null : (
        <>
          <R x={-340} y={214} w={2280} h={66} f={['#5a5590', '#312c5c']} />
          {Array.from({ length: 5 }, (_, i) => (
            <G key={i} x={i * 520 - 340}>
              <Street y={214} />
            </G>
          ))}
          {[-204, -92, 40, 176, 340, 505, 640, 868, 1010, 1100, 1370, 1500, 1712, 1830].map((x) => (
            <G key={x} x={x} y={228}>
              <StreetLamp h={100} />
            </G>
          ))}
          <Pool x={1610} y={236} w={90} c="#0a0a28" />
          <G x={1606} y={140} s={0.96}>
            <Mailbox />
          </G>
        </>
      )}
    </>
  </Layer.Provider>
);

type Art = { w: number; h: number; Draw: () => ReactNode };
const draw = (w: number, h: number, box: string, children: ReactNode): Art => ({
  w,
  h,
  Draw: () => <Sheet box={box}>{children}</Sheet>,
});

/** Fond d'une chaîne : trois couleurs franches, assez sombres pour porter un texte blanc. */
const BANDS = {
  agent: ['#0d4b50', '#137068', '#7a3c1c'],
  iptv: ['#0d4a94', '#1f7fc4', '#257a34'],
  studoo: ['#6b3718', '#8a4a22', '#24407c'],
  olympus: ['#0a0a1c', '#1d1c46', '#4a3410'],
  gunbam: ['#7c1f2c', '#ab3a20', '#7a3514'],
  lab: ['#4a2814', '#6f4022', '#8a4e27'],
  site: ['#0b3346', '#125068', '#0c5a40'],
  skills: ['#1a1650', '#33257a', '#150e38'],
  about: ['#0c1440', '#2a3478', '#312c5c'],
} as const;
const Band = ({ f }: { f: readonly [string, string, string] }) => (
  <Sheet box="0 0 480 270">
    <R x={-10} y={-10} w={500} h={290} f={[f[0], f[1]]} />
    <Light x={240} y={40} r={260} c="#fff" o={0.14} />
    <Grain soft>
      <P d="M-10 214C110 178 190 236 300 206 380 184 430 190 490 204V280H-10Z" f={[f[2], f[2]]} />
    </Grain>
  </Sheet>
);
export const bands: Record<string, Art> = Object.fromEntries(
  Object.entries(BANDS).map(([id, f]) => [id, { w: 960, h: 540, Draw: () => <Band f={f} /> }]),
);

/** Décors des pages lancées : calques sur fond transparent, rendus par `render.mjs --pages` dans public/pages. */
export const art: Record<string, Art> = {
  // Aero IPTV : un salon par morceaux. La baie et l'écran sont des trous, la page y met le ciel et les captures.
  salon: draw(1920, 1080, '0 0 480 270', <Room />),
  tele: draw(1200, 1020, '-116 -110 232 197', <Television />),
  canape: draw(1100, 500, '-146 -58 292 132', <Sofa />),
  aquarium: draw(640, 560, '-64 -48 128 112', <Aquarium />),
  poissons: draw(
    360,
    80,
    '-36 -20 180 40',
    <>
      <Fish f={['#ffcf6b', '#f2832e', '#b83a12']} />
      <G x={74}>
        <Fish f={['#ffa8c4', '#e0487e', '#8c1c4c']} />
      </G>
    </>,
  ),
  neon: draw(260, 540, '-34 -80 68 142', <Lamp />),
  // Olympus.
  colonne: draw(300, 960, '-34 -218 68 222', <Column h={196} />),
  // Huit poses de feu côte à côte : la page les fait défiler.
  flamme: draw(
    1600,
    260,
    '-36 -52 576 94',
    Array.from({ length: 8 }, (_, i) => (
      <G key={i} x={i * 72} y={36} s={1.35}>
        <Flame t={(i / 8) * 1.25} halo={false} />
      </G>
    )),
  ),
  lance: draw(140, 1240, '-16 -118 32 284', <Spear />),
  manteau: draw(1100, 1300, '-176 40 352 416', <LongCloak />),
  casque: draw(720, 720, '-82 -108 164 176', <Helmet t={0.4} />),
  epee: draw(300, 420, '-20 -44 40 92', <Sword />),
  bouclier: draw(360, 360, '-36 -36 72 72', <Shield />),
  or: draw(
    360,
    300,
    '-30 -40 60 50',
    [0, 1, 2, 3, 4, 5].map((i) => (
      <G key={i} x={[-13, 12, -11, 13, 0, 1][i]} y={[2, 3, -5, -4, -12, -19][i]!} s={1.35}>
        <Coin />
      </G>
    )),
  ),
  // Compétences.
  ...Object.fromEntries(
    SKINS.map((_, i) => [
      `heros-${i}`,
      draw(
        740,
        776,
        '-103 -186 206 216',
        <>
          <Pedestal glow={1} />
          <Adventurer skin={i} />
        </>,
      ),
    ]),
  ),
  insignes: draw(
    1400,
    400,
    '0 0 392 112',
    Array.from({ length: 14 }, (_, i) => (
      <G key={i} x={28 + (i % 7) * 56} y={28 + Math.floor(i / 7) * 56}>
        <Badge i={i % 7} on={i < 7 ? 1 : 0} />
      </G>
    )),
  ),
  // Ce site : la même console ouverte que sur la miniature.
  console: {
    w: 1400,
    h: 788,
    Draw: () => (
      <Sheet box="0 24 480 246">
        <Open t={0.6} still />
      </Sheet>
    ),
  },
  helice: draw(260, 260, '-26 -26 52 52', <Blades r={25} />),
  // Lab.
  roue: draw(320, 320, '-40 -40 80 80', <Gear r={32} teeth={12} f={['#ffcf6b', '#c67d17']} />),
  fiole: draw(300, 400, '-33 -44 66 88', <Flask t={1.4} f={['#8ff0a0', '#1f9a5a']} />),
  terminal: draw(640, 540, '-72 -112 144 122', <Terminal t={4.6} />),
  tiroirs: draw(520, 640, '-50 -116 100 122', <Drawers open={1} />),
  cadre: draw(600, 540, '-56 -96 112 100', <Frame />),
  lampe: draw(420, 520, '-56 -110 92 114', <DeskLamp />),
  // Aero : un nuage et une bande de hautes herbes.
  nuage: draw(480, 180, '-64 -32 128 48', <Cloud f={['#ffffff', '#f2faff', '#bfe2f6']} />),
  herbe: draw(
    1800,
    200,
    '0 0 900 100',
    <>
      {Array.from({ length: 210 }, (_, i) => {
        const x = (i * 137.5) % 900;
        const h = 34 + ((i * 53) % 58);
        const lean = ((i * 29) % 34) - 17;
        const c = i % 3;
        return (
          <P
            key={i}
            d={`M${x - 4} 104Q${x - 2 + lean * 0.3} ${100 - h * 0.6} ${x + lean} ${100 - h}Q${x + 3 + lean * 0.4} ${100 - h * 0.5} ${x + 5} 104Z`}
            f={
              [
                ['#c8f56a', '#3f9c2c'],
                ['#8fdc48', '#237a2a'],
                ['#5fbf3c', '#165f26'],
              ][c]!
            }
          />
        );
      })}
    </>,
  ),
  // À propos : les lointains et la rue, sur trois écrans de large.
  lointain: draw(
    1800,
    360,
    '0 0 900 180',
    <>
      <P
        d="M0 120C80 70 160 96 240 78 340 54 430 100 520 74 620 48 720 92 900 60V180H0Z"
        f={['#2a3478', '#1f2960']}
      />
      {[60, 150, 262, 350, 470, 560, 690, 800, 870].map((x, i) => (
        <G key={x} x={x} y={150 + (i % 3) * 8} s={0.56 + (i % 2) * 0.12}>
          <House
            wall={['#6f68aa', '#4a4384']}
            roof={['#463c84', '#2e265e']}
            door={null}
            w={70 + (i % 3) * 16}
            h={60 + (i % 4) * 9}
          />
        </G>
      ))}
      <R x={0} y={166} w={900} h={14} f="#2f2a5e" />
    </>,
  ),
  rue: draw(4560, 560, '-340 0 2280 280', <Town layer="walls" />),
  'rue-nuit': draw(4560, 560, '-340 0 2280 280', <Town layer="glow" />),
  // Promeneurs : huit poses d'un cycle de marche.
  marcheur: draw(
    2400,
    408,
    '-50 -126 800 136',
    Array.from({ length: 8 }, (_, i) => (
      <G key={i} x={i * 100}>
        <Walker step={i / 8} />
      </G>
    )),
  ),
  passant: draw(
    1600,
    272,
    '-50 -126 800 136',
    Array.from({ length: 8 }, (_, i) => (
      <G key={i} x={i * 100}>
        <Walker step={cycle(i, 8)} coat="red" lantern={false} />
      </G>
    )),
  ),
};
