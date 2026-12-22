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
  Steam,
  tube,
  wave,
} from './kit';
import { Letter } from './agent';
import { BLACK, Helmet, Programme, SILVER, TvSet, WOOD } from './props';
import type { Show } from './show';

/** Marque Bastos Dev : un B dont le ventre du bas s'ouvre en chevron de terminal. Même tracé que public/favicon.svg. */
export const MARK =
  'M14 8H35C47 8 53 14 53 22.500 53 27.500 50.500 31 46.500 33 52 35 55.500 39.500 55.500 45.500 55.500 55 48 60 37 60H14Z';

const City = ({ t }: { t: number }) => (
  <>
    <R x={-120} y={-90} w={240} h={180} f={['#141a44', '#2b2f6b', '#7a3f74', '#e0805a']} />
    <E x={62} y={-54} rx={13} f={['#fffbe0', '#ffe6a0']} />
    {Array.from({ length: 26 }, (_, i) => (
      <circle
        key={i}
        cx={-116 + rnd(i) * 232}
        cy={-86 + rnd(i + 40) * 80}
        r={0.7 + rnd(i + 5) * 0.7}
        fill="#fff"
        opacity={0.5 + 0.5 * wave(t, 2.5, rnd(i))}
      />
    ))}
    {(
      [
        [-104, 74, 34],
        [-70, 100, 28],
        [-40, 62, 30],
        [-8, 88, 32],
        [28, 70, 34],
        [62, 108, 30],
        [98, 80, 40],
      ] as const
    ).map(([x, h, w], i) => (
      <g key={x}>
        <R x={x - w / 2} y={90 - h} w={w} h={h} f={i % 2 ? ['#2a2558', '#17143a'] : ['#1f1c4a', '#100e2c']} />
        {Array.from({ length: Math.floor(h / 11) * 3 }, (_, n) => {
          const on = rnd(n * 7 + i * 31) > 0.42;
          const blink = rnd(n + i * 5) > 0.86 && cycle(t, 5, rnd(n)) > 0.5;
          return on && !blink ? (
            <rect
              key={n}
              x={x - w / 2 + 4 + (n % 3) * (w / 3.4)}
              y={95 - h + Math.floor(n / 3) * 11}
              width={4.4}
              height={5.4}
              fill={rnd(n + i) > 0.6 ? '#ffb85a' : '#ffe2a0'}
            />
          ) : null;
        })}
      </g>
    ))}
  </>
);

const Code = ({ t }: { t: number }) => {
  const rows = Array.from({ length: 12 }, (_, i) => i);
  const scroll = cycle(t, 5) * 12;
  return (
    <>
      {rows.map((i) => {
        const y = ((i - scroll + 24) % 12) * 7.4 - 42;
        const pad = Math.floor(rnd(i + 2) * 3) * 6;
        return (
          <g key={i}>
            <rect x={-52 + pad} y={y} width={12 + rnd(i) * 12} height={3} rx={1.5} fill="#ff9a5c" />
            <rect x={-34 + pad} y={y} width={14 + rnd(i + 9) * 22} height={3} rx={1.5} fill="#8fe0fb" />
            {rnd(i + 4) > 0.4 ? (
              <rect x={8 + pad} y={y} width={10 + rnd(i + 6) * 14} height={3} rx={1.5} fill="#ffe08a" />
            ) : null}
          </g>
        );
      })}
    </>
  );
};

/** Un bureau, la nuit, vu de dos. */
const Hero = ({ t }: { t: number }) => {
  // Il code en musique : la tête marque le temps, les épaules suivent.
  const nod = wave(t, 1.25) * 8;
  const beat = Math.abs(wave(t, 1.25));
  return (
    <>
      <Backdrop f={['#0f2a55', '#164a78', '#123a5e']}>
        <Light x={86} y={96} r={170} c="#ffcf7a" o={0.8} />
      </Backdrop>
      <G x={246} y={100} s={1.08}>
        <clipPath id="pane">
          <rect x={-112} y={-84} width={224} height={164} />
        </clipPath>
        <g clipPath="url(#pane)">
          <City t={t} />
        </g>
        <Grain>
          <P d="M-120-92H120V86H-120ZM-111-83V77H-3V-83ZM3-83V77H111V-83Z" f={['#b97a48', '#6b3818']} />
          <R x={-128} y={80} w={256} h={10} r={2} f={WOOD} />
        </Grain>
      </G>
      <Grain soft>
        <R x={-40} y={204} w={560} h={12} f={['#c98a4c', '#94582a']} />
        <R x={-40} y={216} w={560} h={90} f={['#5b2f14', '#2c140c']} />
      </Grain>
      {/* Écrans. */}
      <Light x={240} y={150} r={130} c="#9fdcff" o={0.5} />
      <G x={240} y={150}>
        <Grain>
          <R x={-8} y={40} w={16} h={14} f={BLACK} />
          <R x={-30} y={51} w={60} h={5} r={2} f={BLACK} />
          <R x={-104} y={-46} w={208} h={90} r={5} f={BLACK} />
        </Grain>
        <clipPath id="screen">
          <rect x={-98} y={-40} width={196} height={78} rx={2} />
        </clipPath>
        <g clipPath="url(#screen)">
          <R x={-98} y={-40} w={196} h={78} f={['#17345c', '#0b1b38']} />
          <G x={-40}>
            <Code t={t} />
          </G>
          <R x={34} y={-40} w={64} h={78} f={['#1f4a7a', '#10294f']} />
          <g transform="translate(40.500 -29) scale(0.86)">
            <path d={MARK} fill="#f3f8fa" />
            <path d="M26 39L34 45.500 26 52" fill="none" stroke="#1f4a7a" strokeWidth={5} />
            <rect x={25} y={17} width={16} height={9} rx={3} fill="#1f4a7a" />
          </g>
        </g>
      </G>
      {/* Lampe et tasse. */}
      <Grain>
        <P
          d={tube(
            [
              [70, 202],
              [52, 162],
              [78, 128],
            ],
            [4.5, 4, 4],
          )}
          f={BLACK}
        />
        <P d="M54 206C56 198 86 198 88 206Z" f={BLACK} />
        <P d={poly(66, 122, 88, 112, 112, 138, 78, 154)} f={['#f2b53c', '#c4731a', '#7b3f0c']} />
      </Grain>
      <Light d={poly(80, 150, 110, 138, 168, 206, 58, 206)} x={95} y={146} r={86} o={0.9} />
      <G x={394} y={186}>
        <Grain>
          <P
            d={tube(
              [
                [10, 4],
                [22, 6],
                [20, 16],
                [9, 14],
              ],
              [4, 4, 4],
            )}
            f={['#d2431f', '#7d1f0c']}
          />
          <P d="M-13-4H13L11 19H-11Z" f={['#ff8a5c', '#d2431f', '#8a240f']} dir="c" />
        </Grain>
        <Steam x={0} y={-7} t={t} n={2} h={30} />
      </G>
      {/* De dos : fauteuil, épaules, casque audio. */}
      <G x={240 + wave(t, 2.5) * 17} y={252 + beat * 4} r={wave(t, 2.5) * 6}>
        <Grain>
          <P
            d="M-74 40C-76-8-54-34-26-40L0-46 26-40C54-34 76-8 74 40Z"
            f={['#3f8f86', '#215a5c', '#102f3a']}
          />
          <P d="M-15-36C-14-50 14-50 15-36 10-28-10-28-15-36Z" f={['#a8653e', '#6b3a22']} />
        </Grain>
        <L d="M-52 20C-52 0-44-16-34-24M52 20C52 0 44-16 34-24" c="#0c2630" w={1.4} o={0.6} />
        <G r={nod} y={beat * 5} cy={-44}>
          <Grain>
            <P
              d="M-27-66C-29-96-14-108 0-108S29-96 27-66C26-50 14-42 0-42S-26-50-27-66Z"
              f={['#4a3028', '#2a1814', '#150b0b']}
            />
            <P d="M-19-48C-10-41 10-41 19-48 17-38 8-36 0-36S-17-38-19-48Z" f={['#8a5030', '#5d3019']} />
            <P
              d={tube(
                [
                  [-30, -66],
                  [-27, -102],
                  [0, -116],
                  [27, -102],
                  [30, -66],
                ],
                [6, 7, 8, 7, 6],
              )}
              f={SILVER}
            />
            <R x={-38} y={-80} w={14} h={30} r={7} f={['#ff8a5c', '#d2431f', '#7d1f0c']} />
            <R x={24} y={-80} w={14} h={30} r={7} f={['#ff8a5c', '#d2431f', '#7d1f0c']} />
          </Grain>
          <L d="M-18-94C-10-101 4-102 12-99" c="#8a6a5c" w={1.6} o={0.7} />
        </G>
      </G>
    </>
  );
};

/** Une étagère, trois projets. */
const Shelf = ({ t }: { t: number }) => {
  const rise = (i: number) => at(t, 0.3 + i * 0.4, 0.7);
  return (
    <>
      <Backdrop f={['#0f2a55', '#1a5a86', '#123a5e']}>
        <Light x={240} y={20} r={300} c="#ffd98a" o={0.75} />
      </Backdrop>
      <Grain soft>
        <R x={-40} y={188} w={560} h={14} f={['#d79a58', '#94582a']} />
        <R x={-40} y={202} w={560} h={14} f={['#5b2f14', '#2c140c']} />
      </Grain>
      <Pool x={96} y={190} w={140} />
      <G x={96} y={142 - (1 - rise(0)) * 40} s={0.68} o={clamp(rise(0) * 2)}>
        <TvSet t={t} antenna={false}>
          <Programme i={Math.floor(t / 1.2) % 4} t={t} />
        </TvSet>
      </G>
      <Pool x={248} y={190} w={110} />
      <G x={248} y={(1 - rise(1)) * -40} o={clamp(rise(1) * 2)}>
        <Grain>
          <G r={0}>
            <R x={-46} y={176} w={92} h={13} r={2} f={['#36508f', '#1c2c5a']} />
            <R x={-40} y={164} w={82} h={12} r={2} f={['#ffcf6b', '#c67d17']} />
            <R x={-44} y={151} w={84} h={13} r={2} f={['#e9633c', '#96280f']} />
          </G>
          <G y={150} r={-7}>
            <R x={-26} y={-66} w={56} h={64} r={3} f={['#fff6e0', '#e6cfa0']} />
          </G>
        </Grain>
        <G y={150} r={-7}>
          {[0, 1, 2, 3].map((i) => (
            <L
              key={i}
              d={`M-17 ${-52 + i * 12}h${[36, 30, 38, 20][i]}`}
              c={i ? '#2a3a78' : '#b5342a'}
              w={2.4}
              k={at(t, 1.2 + i * 0.35, 0.4, 'none')}
            />
          ))}
        </G>
      </G>
      <Pool x={394} y={190} w={110} />
      <G x={394} y={134 - (1 - rise(2)) * 40} s={0.84} o={clamp(rise(2) * 2)}>
        <Helmet t={t} glow={0.7 + wave(t, 1.5) * 0.3} />
      </G>
    </>
  );
};

/** Une lettre part vers la boîte. */
const Post = ({ t }: { t: number }) => {
  const fly = at(t, 0.9, 1.3, 'power2.inOut');
  const inside = clamp((fly - 0.86) / 0.14);
  const flag = at(t, 2.3, 0.5, 'back.out(2.4)');
  const x = mix(60, 238, fly);
  const y = mix(168, 128, fly) - Math.sin(fly * Math.PI) * 74;
  return (
    <>
      <Backdrop f={['#1f2a5c', '#4f3d7a', '#c8656a', '#f9b56a']}>
        <Light x={380} y={190} r={240} c="#ffe0a0" o={0.6} />
      </Backdrop>
      <Grain soft>
        <P d="M-40 200C80 170 190 194 300 184 400 176 460 186 520 178V310H-40Z" f={['#3f7a5c', '#1c4640']} />
        <P d="M-40 220C100 200 260 212 520 202V310H-40Z" f={['#6fa04a', '#2f6a3f', '#12332f']} />
      </Grain>
      <Pool x={300} y={216} w={120} c="#0d2a24" />
      <Grain>
        <R x={292} y={150} w={16} h={66} f={WOOD} dir="c" />
      </Grain>
      <G x={300} y={122} s={1.12 + Math.sin(clamp((t - 2.1) / 0.5) * Math.PI) * 0.05}>
        <Grain>
          <P d="M-52 34V-8C-52-34-24-34-24-8V34Z" f={['#0d2146', '#081226']} />
        </Grain>
      </G>
      <G x={x} y={y} r={mix(-24, 0, fly)} s={mix(1.5, 0.92, fly)} sx={mix(1.5, 0.92, fly) * (1 - inside)}>
        <Letter />
      </G>
      <G x={300} y={122} s={1.12 + Math.sin(clamp((t - 2.1) / 0.5) * Math.PI) * 0.05}>
        <Grain>
          <P
            d="M-38-28H44C60-28 66-20 66-6V34H-24V-8C-24-20-30-28-38-28Z"
            f={['#7cc7ee', '#2f86c4', '#154a86']}
          />
          <P d="M-38-27H44C56-27 62-22 64-14 40-22-10-22-27-18-30-24-34-27-38-27Z" f="#d3f1ff" o={0.55} />
          <R x={-24} y={29} w={90} h={6} f="#103a6c" />
          <G x={40} y={-2} r={mix(90, 0, flag)}>
            <R x={-2} y={-32} w={5} h={36} r={2} f={SILVER} dir="c" />
            <P d="M2-32H24L18-24 24-16H2Z" f={['#ff7a55', '#c62a1c']} />
          </G>
        </Grain>
        <g transform="translate(-8 -14) scale(0.52)">
          <path d={MARK} fill="#f3f8fa" />
          <path d="M26 39L34 45.500 26 52" fill="none" stroke="#2468a4" strokeWidth={5} />
          <rect x={25} y={17} width={16} height={9} rx={3} fill="#2f86c4" />
        </g>
      </G>
    </>
  );
};

export const about: Show = {
  title: { fr: 'À propos', en: 'About' },
  look: { font: 'Lobster', size: 50, f: ['#fff6e0', '#ffcf7a', '#f0823c'], edge: '#4a1738', y: 56, tilt: -2 },
  Hero,
  shots: [Shelf, Post],
};
