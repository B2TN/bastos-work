import type { ReactNode } from 'react';
import { cycle, E, G, Grain, L, Light, P, poly, pulse, R, Tag, tube, wave } from './kit';
import { SILVER, WOOD } from './props';

/** Le même aventurier, sept tenues : une par langage, dans l'ordre de src/data/skills.ts. */
const GOLD = ['#fff0b0', '#f2b53c', '#a8620f'] as const;
type Ramp = readonly [string, string, string];
interface Skin {
  hood: Ramp;
  cape: Ramp;
  tunic: Ramp;
  legs: readonly [string, string];
  eyes: string;
  /** Dans le dos, derrière la cape. */
  back?: ReactNode;
  /** Dessin sur la cape ou le torse. */
  chest?: ReactNode;
  /** Coiffe, posée sur la capuche. */
  hat?: ReactNode;
  /** Objet tenu dans la main droite. Origine : le poing. */
  hand: ReactNode;
  /** Objet du bras gauche. Origine : le poing. */
  off: ReactNode;
}
const shaft = (f: readonly string[] = WOOD) => <R x={-3} y={-88} w={6} h={136} r={3} f={f} dir="c" />;
const shield = (f: readonly string[], sign: ReactNode) => (
  <>
    <Grain>
      <P d="M-21-25H21V6C21 20 8 28 0 32-8 28-21 20-21 6Z" f={GOLD} />
      <P d="M-16-20H16V5C16 16 6 23 0 26-6 23-16 16-16 5Z" f={f} />
    </Grain>
    {sign}
  </>
);
const Coil = () => (
  <>
    <Grain>
      <P
        d={tube(
          [
            [-2, 40],
            [9, 28],
            [-9, 12],
            [9, -8],
            [-9, -28],
            [8, -48],
            [-4, -70],
            [-14, -84],
          ],
          [4, 9, 10, 10, 10, 10, 9, 9],
        )}
        f={['#ffe25a', '#4f9ad8', '#2a5f9e']}
      />
      <P d="M-26-92C-30-84-22-78-12-78L-6-86C-8-96-20-100-26-92Z" f={['#ffe98a', '#f0b63a']} />
    </Grain>
    <circle cx={-19} cy={-89} r={2.2} fill="#1b1230" />
    <L d="M-27-86L-35-84M-31-85L-35-88" c="#e2432a" w={1.8} />
  </>
);

export const SKINS: Skin[] = [
  // C : forgeron. Marteau, plaque d'acier, rien de superflu.
  {
    hood: ['#7fbfe4', '#2f72ab', '#163d68'],
    cape: ['#3c4b66', '#232d44', '#121828'],
    tunic: ['#c9d2da', '#76838f', '#3b454f'],
    legs: ['#3b4a63', '#1d2740'],
    eyes: '#dff4ff',
    chest: (
      <Tag y={-64} size={25} c="#163d68" font="M PLUS Rounded 1c">
        C
      </Tag>
    ),
    hat: (
      <Grain>
        <P d="M-29-126C-24-150 24-150 29-126L24-120C12-128-12-128-24-120Z" f={SILVER} />
        <R x={-3} y={-146} w={6} h={24} r={2} f={['#eef3f6', '#8a969f']} />
      </Grain>
    ),
    hand: (
      <Grain>
        {shaft()}
        <R x={-24} y={-104} w={48} h={27} r={4} f={SILVER} />
        <R x={-28} y={-101} w={9} h={21} r={2} f={['#8a969f', '#3b454f']} />
      </Grain>
    ),
    off: shield(['#2f72ab', '#163d68'], <L d="M-8-8H8M-8 0H8M-8 8H3" c="#dff4ff" w={3} />),
  },
  // Python : dompteur. Le serpent monte autour du bâton.
  {
    hood: ['#ffe67a', '#efb02a', '#a8690c'],
    cape: ['#4f9ad8', '#2a5f9e', '#143660'],
    tunic: ['#5aa7e2', '#2f6aa8', '#173f70'],
    legs: ['#2a4a7a', '#152a4e'],
    eyes: '#b8ff9a',
    chest: <L d="M-14-78C-6-70 6-70 14-78M-15-64C-6-56 6-56 15-64" c="#ffe25a" w={4} />,
    hat: (
      <>
        <Grain>
          <P d="M-20-150C-12-166 12-166 20-150 14-142-14-142-20-150Z" f={['#fff0a8', '#e8a21c']} />
        </Grain>
        <circle cx={-9} cy={-153} r={2.8} fill="#1b1230" />
        <circle cx={9} cy={-153} r={2.8} fill="#1b1230" />
        <L d="M0-144V-137M0-137L-4-132M0-137L4-132" c="#e2432a" w={2.2} />
      </>
    ),
    hand: (
      <>
        <Grain>{shaft()}</Grain>
        <Coil />
      </>
    ),
    off: shield(
      ['#ffe07a', '#e8a21c'],
      <G s={0.95}>
        <Snakes a="#234f86" b="#fff8dc" />
      </G>,
    ),
  },
  // Web : tisseur. Toile sur la cape, lance en forme de curseur.
  {
    hood: ['#ffa27a', '#e4562a', '#8a2410'],
    cape: ['#ff7a45', '#c93c1a', '#6a170b'],
    tunic: ['#fdf1dc', '#e0c49a', '#a17c50'],
    legs: ['#6b3524', '#3c1a12'],
    eyes: '#fff3c0',
    chest: (
      <Tag y={-64} size={17} c="#c93c1a" font="M PLUS Rounded 1c">
        {'</>'}
      </Tag>
    ),
    hat: (
      <>
        <Grain>
          <R x={-26} y={-131} w={52} h={9} r={4} f={['#7a3a22', '#3c1a12']} />
          <E x={-11} y={-128} rx={9.5} f={GOLD} />
          <E x={11} y={-128} rx={9.5} f={GOLD} />
        </Grain>
        <circle cx={-11} cy={-128} r={6} fill="#8fe8ff" />
        <circle cx={11} cy={-128} r={6} fill="#8fe8ff" />
      </>
    ),
    hand: (
      <Grain>
        {shaft(['#8a97a2', '#4c5863', '#2a323b'])}
        <P d="M0-116L20-78 6-82 2-66-7-69-4-84-18-82Z" f={['#ffffff', '#cfd9e0']} />
      </Grain>
    ),
    off: (
      <G y={-4}>
        <Grain>
          <R x={-26} y={-20} w={52} h={40} r={4} f={['#fdf7ea', '#dcc9a4']} />
          <R x={-26} y={-20} w={52} h={10} r={3} f={['#ff8a55', '#d2431f']} />
        </Grain>
        <circle cx={-20} cy={-15} r={1.8} fill="#fff" />
        <circle cx={-14} cy={-15} r={1.8} fill="#fff" />
        <L d="M-19-2H-4M-19 5H-7M-19 12H-4" c="#a17c50" w={3} />
        <R x={3} y={-5} w={18} h={19} r={2} f={['#7fbfe4', '#2f72ab']} />
      </G>
    ),
  },
  // Bases de données : archiviste. Les tambours empilés dans le dos, la clé à la main.
  {
    hood: ['#8fe3b0', '#2a9a62', '#0f5134'],
    cape: ['#1f7a52', '#12543a', '#082b1e'],
    tunic: ['#f1dfb4', '#c49a58', '#7c5626'],
    legs: ['#5a4226', '#322312'],
    eyes: '#fff0a8',
    back: (
      <Grain>
        {[0, 1, 2].map((i) => (
          <G key={i} y={-76 - i * 27}>
            <P
              d="M-50-22V0C-50 13 50 13 50 0V-22Z"
              f={['#d8e2e8', '#8fa0ac', '#51606c', '#2f3a44']}
              dir="c"
            />
            <E y={-22} rx={50} ry={9} f={['#f6fafc', '#b8c6cf']} />
          </G>
        ))}
      </Grain>
    ),
    chest: <L d="M-10-76H10M-10-68H10M-10-60H4" c="#7c5626" w={3} />,
    hand: (
      <Grain>
        <R x={-3} y={-72} w={6} h={104} r={3} f={GOLD} dir="c" />
        <path d="M0-106A17 17 0 1 0 0.1-106ZM0-97A8 8 0 1 1-0.1-97Z" fill="#f2b53c" fillRule="evenodd" />
        <P d="M3 32H20V24H15V18H20V10H3Z" f={GOLD} />
      </Grain>
    ),
    off: (
      <G y={-2} r={-5}>
        <Grain>
          <R x={-24} y={-24} w={46} h={52} r={3} f={['#2a9a62', '#0f5134']} />
          <R x={-18} y={-20} w={42} h={45} r={2} f={['#fff6dc', '#dcc592']} />
        </Grain>
        <L d="M-18-7H24M-18 5H24M-18 16H24M-4-20V25M10-20V25" c="#7fae90" w={1.8} />
      </G>
    ),
  },
  // TypeScript : chevalier. Tout est vérifié avant de sortir.
  {
    hood: ['#9dbcff', '#3f66d8', '#1a2f7a'],
    cape: ['#4a72e8', '#2742a8', '#111f5c'],
    tunic: ['#eef3f8', '#a5b3c4', '#56647a'],
    legs: ['#8796ab', '#46546a'],
    eyes: '#a8f2ff',
    chest: <L d="M-16-80L0-66 16-80M-18-62L0-50 18-62" c="#3f66d8" w={3.4} />,
    hat: (
      <>
        <Grain>
          <P d="M-32-108C-36-140-18-154 0-154S36-140 32-108L22-104V-122H-22V-104Z" f={SILVER} dir="c" />
          <P d="M-4-168C10-176 22-164 20-148 12-156 4-156-2-152Z" f={['#9dbcff', '#2742a8']} />
        </Grain>
        <L d="M0-152V-124" c="#56647a" w={2} />
      </>
    ),
    hand: (
      <Grain>
        <P d="M-6-92L0-106 6-92V-12H-6Z" f={SILVER} dir="c" />
        <R x={-18} y={-14} w={36} h={8} r={3} f={GOLD} />
        <R x={-4} y={-8} w={8} h={24} r={3} f={WOOD} dir="c" />
        <E y={20} rx={6} f={GOLD} />
      </Grain>
    ),
    off: (
      <G s={1.12}>
        {shield(
          ['#4f86ea', '#2742a8'],
          <Tag y={1} size={19} c="#fff" font="M PLUS Rounded 1c">
            TS
          </Tag>,
        )}
      </G>
    ),
  },
  // Dart et Flutter : lanceur ailé.
  {
    hood: ['#a8f2ff', '#2fb4dc', '#0c5c86'],
    cape: ['#5fd4f5', '#1f97c8', '#0c4a78'],
    tunic: ['#fbfeff', '#bfe3f0', '#6aa6c2'],
    legs: ['#1f6f9a', '#0c3c60'],
    eyes: '#ffffff',
    back: (
      <Grain>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <P d="M14-86C40-150 76-158 92-150 94-120 80-92 22-74Z" f={['#e8fcff', '#6fd4f2', '#2a9ccc']} />
            <P d="M16-78C52-88 78-84 86-70 78-50 48-44 18-60Z" f={['#c4f4ff', '#44b8e4', '#1a7cae']} />
          </g>
        ))}
      </Grain>
    ),
    chest: <P d="M10-84L-8-66 0-58 18-76ZM0-58L8-50H18L6-62Z" f={['#5fd4f5', '#1a7cae']} />,
    hand: (
      <G r={-12} y={-4}>
        {[-9, 0, 9].map((x, i) => (
          <G key={x} x={x} r={x * 1.6}>
            <Grain>
              <R x={-1.8} y={-64 - (i % 2) * 8} w={3.6} h={62} f={SILVER} dir="c" />
              <P d="M0-82L4-62H-4Z" f={['#f4f8fa', '#8a97a2']} />
              <P d="M0-20L9-6V8L0 0-9 8V-6Z" f={i % 2 ? ['#ffe07a', '#e8a21c'] : ['#ff8f6a', '#d2431f']} />
            </Grain>
          </G>
        ))}
      </G>
    ),
    off: (
      <G y={-4}>
        <Grain>
          <E rx={27} f={['#f4fbff', '#b4cbd8']} />
          <E rx={20} f={['#38bfe8', '#0f6a9c']} />
          <E rx={13} f={['#f4fbff', '#b4cbd8']} />
          <E rx={6} f={['#ff8f6a', '#d2431f']} />
        </Grain>
      </G>
    ),
  },
  // Luau : bâtisseur de blocs. Croissant de lune au front, cube au bout du manche.
  {
    hood: ['#e3b0ff', '#8f45c8', '#4a1c78'],
    cape: ['#6a36a8', '#432072', '#210d3e'],
    tunic: ['#ffb0d8', '#d8509a', '#7c1f56'],
    legs: ['#4a2c7c', '#28154a'],
    eyes: '#fff27a',
    chest: (
      <>
        <R x={-15} y={-79} w={13} h={13} r={1.5} f="#fff27a" />
        <R x={2} y={-79} w={13} h={13} r={1.5} f="#8ff0e0" />
        <R x={-6.5} y={-63} w={13} h={13} r={1.5} f="#fff" />
      </>
    ),
    hat: (
      <>
        <Light x={0} y={-152} r={30} c="#fff27a" o={0.7} />
        <Grain>
          <P d="M-8-172A20 20 0 1 0 17-146 17 17 0 0 1-8-172Z" f={['#fffbd0', '#ffd23c']} />
        </Grain>
      </>
    ),
    hand: (
      <Grain>
        {shaft()}
        <P d={poly(-19, -78, -19, -110, 15, -110, 15, -78)} f={['#8ff0e0', '#2f9c94']} />
        <P d={poly(-19, -110, -10, -119, 24, -119, 15, -110)} f={['#d4fff6', '#a4f0e4']} />
        <P d={poly(15, -110, 24, -119, 24, -87, 15, -78)} f={['#1f7a74', '#0f4a48']} />
      </Grain>
    ),
    off: (
      <G y={-2}>
        <Grain>
          <R x={-25} y={-25} w={50} h={50} r={4} f={['#ffcf6b', '#d8781f']} />
          <R x={-17} y={-17} w={34} h={34} r={3} f={['#8f45c8', '#4a1c78']} />
        </Grain>
        <P d="M-7-10L11 0-7 10Z" f={['#fff', '#e3d4f2']} />
      </G>
    ),
  },
];

/** Deux serpents imbriqués : l'emblème de Python, simplifié. */
export function Snakes({ a, b, eye }: { a: string; b: string; eye?: string }) {
  const d =
    'M-.2-12.500C-5.500-12.500-6.200-10-6.200-8V-5.200H.4V-4H-8.800C-11.500-4-13-1.800-13 1S-11.500 6.200-9 6.200H-6.600V3C-6.600.8-4.800-.8-2.600-.8H3.600C5.600-.8 6.800-2.200 6.800-4V-8C6.800-10.700 4.200-12.500-.2-12.500Z';
  return (
    <>
      <path d={d} fill={a} />
      <path d={d} fill={b} transform="rotate(180)" />
      <circle cx={-3} cy={-9} r={1.4} fill={eye ?? b} />
      <circle cx={3} cy={9} r={1.4} fill={eye ?? a} />
    </>
  );
}

/** Poing ganté, doigts repliés autour du manche. */
const Fist = ({ flip = false }: { flip?: boolean }) => (
  <g transform={flip ? 'scale(-1 1)' : undefined}>
    <Grain>
      <R x={-11} y={-12} w={21} h={7} r={3} f={GOLD} />
      <R x={-10} y={-7} w={20} h={18} r={6} f={['#b8713c', '#7a441e', '#4a260e']} />
    </Grain>
    <L d="M-8-2H4M-8 2.500H5M-8 7H4" c="#3a1c0a" w={1.6} o={0.85} />
    <Grain>
      <P
        d={tube(
          [
            [8, -4],
            [3, -5.5],
            [-3, -4.5],
          ],
          [7, 6, 5],
        )}
        f={['#d08a4e', '#8a4f24']}
      />
    </Grain>
  </g>
);

/** Aventurier à capuche, de face. Origine au sol, entre les deux bottes. */
export const Adventurer = ({ skin, t = 0.4 }: { skin: number; t?: number }) => {
  const s = SKINS[skin]!;
  const breath = wave(t, 2.5) * 1.6;
  const wind = wave(t, 5) * 3;
  const blink = pulse(cycle(t, 5) * 5, 3.4, 0.2);
  return (
    <>
      {s.back ? <G y={breath}>{s.back}</G> : null}
      <Grain>
        <P
          d={`M-27 ${-102 + breath}C-50-74-54-44 ${-47 + wind}-20-24-13 24-13 ${47 + wind}-20 54-44 50-74 27 ${-102 + breath}Z`}
          f={s.cape}
        />
      </Grain>
      {/* Jambes et bottes : semelle, revers, bout rond. */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <Grain>
            <P d="M3-40H21L20-16H5Z" f={s.legs} dir="c" />
            <P d="M2-22H23L23-9C31-6 35-2 34 3H1Z" f={['#c08248', '#7a441e', '#4a260e']} />
            <R x={0} y={-25} w={25} h={8} r={3} f={['#e8c08a', '#a8713a']} />
          </Grain>
          <R x={0} y={2} w={35} h={4.5} r={2} f="#2a1408" />
          <L d="M7-12H19M8-6H22" c="#e8c08a" w={1.8} o={0.8} />
        </g>
      ))}
      <G y={breath}>
        <Grain>
          <P d="M-27-88C-20-98 20-98 27-88L31-32C14-24-14-24-31-32Z" f={s.tunic} />
          <P d="M-27-88L-31-32C-24-28-14-26-7-26L-5-92Z" f={[s.tunic[0], s.tunic[1]]} o={0.55} />
        </Grain>
        {s.chest}
        <Grain>
          <R x={-31} y={-46} w={62} h={9} r={2} f={WOOD} />
          <R x={-8} y={-48} w={16} h={13} r={2.5} f={GOLD} />
        </Grain>
        {/* Bras droit : l'objet passe derrière les doigts. */}
        <Grain>
          <P
            d={tube(
              [
                [24, -82],
                [42, -70],
                [54, -58],
              ],
              [18, 16, 13],
            )}
            f={s.tunic}
          />
        </Grain>
        <G x={60} y={-52}>
          {s.hand}
          <Fist />
        </G>
        <Grain>
          <P
            d={tube(
              [
                [-24, -82],
                [-44, -68],
                [-50, -52],
              ],
              [18, 16, 13],
            )}
            f={s.tunic}
          />
        </Grain>
        <G x={-54} y={-46}>
          <G x={-2} y={8}>
            {s.off}
          </G>
        </G>
        <Grain>
          <P
            d="M-33-94C-42-136-20-158 4-160-2-156 0-152 6-150 32-142 40-120 33-94 18-84-18-84-33-94Z"
            f={s.hood}
          />
          <P d="M-23-98C-28-126-14-140 0-140S28-126 23-98C12-92-12-92-23-98Z" f={['#241536', '#130a20']} />
        </Grain>
        {[-9, 9].map((x) => (
          <R key={x} x={x - 3.6} y={-117 + blink * 5} w={7.2} h={12.5 - blink * 10.8} r={3.2} f={s.eyes} />
        ))}
        {s.hat}
        <Grain>
          <P d="M-24-92C-12-84 12-84 24-92L20-82C10-76-10-76-20-82Z" f={GOLD} />
        </Grain>
      </G>
    </>
  );
};
