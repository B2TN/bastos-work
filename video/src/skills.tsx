import {
  at,
  Backdrop,
  clamp,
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
  rnd,
  TAU,
  wave,
} from './kit';
import { BLACK, Remote, SILVER, WOOD } from './props';
import type { Show } from './show';

const RED = ['#ff7a55', '#d2281f', '#8a1118', '#4d0a14'] as const;
const Leather = () => (
  <Backdrop f={['#1d5b52', '#123f3f', '#0a2a30']}>
    <Light x={250} y={110} r={250} c="#ffe9b0" o={0.6} />
  </Backdrop>
);

/** Les cinq lames, une par terrain. Chacune est dessinée dépliée vers le haut depuis son axe. */
const blades = [
  // Web : la flèche du curseur.
  <g key="web">
    <P d="M-4 0L-3-52H3L4 0Z" f={SILVER} dir="c" />
    <P d="M-12-52L0-88 12-52 4-56H-4Z" f={SILVER} dir="c" />
  </g>,
  // Agents : l'antenne et son ampoule.
  <g key="agent">
    <P d="M-3.500 0L-2-66H2L3.500 0Z" f={SILVER} dir="c" />
    <R x={-7} y={-58} w={14} h={4} r={2} f={SILVER} />
    <R x={-10} y={-46} w={20} h={4} r={2} f={SILVER} />
    <E y={-74} rx={8.5} f={['#fff3b0', '#ffb52e', '#b8620c']} />
  </g>,
  // Télé : une petite dalle.
  <g key="tv">
    <P d="M-5 0L-4-50H4L5 0Z" f={SILVER} dir="c" />
    <R x={-19} y={-82} w={38} h={30} r={4} f={BLACK} />
    <R x={-15} y={-78} w={30} h={22} r={2} f={['#a8e6ff', '#3a8fc4', '#174a86']} />
  </g>,
  // Jeu : le manche.
  <g key="game">
    <P d="M-5 0L-3.500-62H3.500L5 0Z" f={SILVER} dir="c" />
    <E y={-70} rx={11.5} f={['#ffb067', '#e4501f', '#7d1f0c']} />
  </g>,
  // Windows : une fenêtre à quatre carreaux.
  <g key="win">
    <P d="M-5 0L-4-48H4L5 0Z" f={SILVER} dir="c" />
    <R x={-17} y={-82} w={34} h={34} r={3} f={['#d8a552', '#7b4a14']} />
    {[0, 1, 2, 3].map((i) => (
      <R
        key={i}
        x={-13.5 + (i % 2) * 14.5}
        y={-78.5 + Math.floor(i / 2) * 14.5}
        w={12.5}
        h={12.5}
        r={1}
        f={['#d9f6ff', '#6db8d8']}
      />
    ))}
  </g>,
];

const Knife = ({ open }: { open: (i: number) => number }) => {
  const angles = [-74, -39, 0, 39, 74];
  return (
    <>
      <path d="M-104 14H104V56H-104Z" fill="#04110f" opacity="0.6" filter="url(#soft)" />
      <Grain>
        <R x={-100} y={-6} w={200} h={16} r={7} f={SILVER} />
      </Grain>
      {blades.map((blade, i) => {
        const side = i < 2 ? -1 : 1;
        const rest = side * 90;
        const k = open(i);
        return (
          <G
            key={i}
            x={(i - 2) * 40}
            y={4}
            r={mix(rest, angles[i]! * 0.62, k)}
            s={0.98}
            sy={0.98 * mix(0.8, 1, k)}
          >
            <Grain>{blade}</Grain>
            <L d="M-1.500-8V-44" c="#fff" w={1.2} o={0.7} />
          </G>
        );
      })}
      <Grain>
        <R x={-106} y={0} w={212} h={46} r={23} f={RED} />
        <R x={-94} y={4} w={188} h={7} r={3.5} f="#ffb59a" o={0.65} />
        {[-80, 80].map((x) => (
          <E key={x} x={x} y={23} rx={5} f={SILVER} />
        ))}
        {/* Marque de Bastos Dev, incrustée. */}
        <P
          d="M-12 10H4C14 10 15 20 8 22.500 18 25 16 37 4 37H-12Z M-5 15.500V20.500H3C7 20.500 7 15.500 3 15.500Z M-5 26V31.500H4C9 31.500 9 26 4 26Z"
          f={SILVER}
        />
      </Grain>
      <Grain>
        <P
          d="M104 14C116 10 124 18 120 26S106 34 102 30L105 26C110 28 115 26 116 22S110 16 106 19Z"
          f={SILVER}
        />
      </Grain>
    </>
  );
};

const Hero = ({ t }: { t: number }) => (
  <>
    <Leather />
    <G x={236} y={164 + wave(t, 5) * 2} r={-3 + wave(t, 5, 0.2) * 1.6} s={1.16}>
      <Knife
        open={(i) =>
          hold(
            t % 5,
            0.1 + i * 0.16,
            0.75 + i * 0.16,
            3.9 + (4 - i) * 0.08,
            4.5 + (4 - i) * 0.08,
            'back.inOut(1.3)',
          )
        }
      />
    </G>
    {[0, 1, 2].map((i) => {
      const k = pulse(t % 5, 1.6 + i * 0.7, 0.6);
      const [x, y] = [
        [132, 112],
        [300, 84],
        [350, 126],
      ][i]!;
      return (
        <G key={i} x={x} y={y} s={k} r={k * 40}>
          <path
            d="M0-14Q1.500-1.500 14 0 1.500 1.500 0 14-1.500 1.500-14 0-1.500-1.500 0-14Z"
            fill="#fffbe8"
          />
        </G>
      );
    })}
  </>
);

/** Panneau d'outils : un objet accroché par projet. */
const Wall = ({ t }: { t: number }) => {
  const sway = (i: number) => {
    const u = t - 0.4 - i * 0.35;
    return u < 0 ? 0 : Math.sin(u * 7) * 14 * Math.exp(-u * 1.3);
  };
  const objects = [
    <g key="globe">
      <Grain>
        <E y={34} rx={27} f={['#a8e6ff', '#3a8fc4', '#143f77']} />
        <P
          d="M-20 26C-14 14-2 16-4 24-8 30-2 36-8 42-16 44-22 36-20 26ZM6 14C16 14 24 24 24 32 16 34 12 28 8 26 2 22 2 16 6 14ZM4 42C12 38 18 42 14 50 8 58 2 52 4 42Z"
          f={['#b6dc6a', '#4a8f3a']}
        />
      </Grain>
    </g>,
    <g key="head">
      <Grain>
        <P
          d="M-26 56V24C-26 10-16 6 0 6S26 10 26 24V56C26 60 22 61 20 61H-20C-22 61-26 60-26 56Z"
          f={['#f26a3a', '#d2431f', '#7d1f0c']}
          dir="c"
        />
        <R x={-21} y={18} w={42} h={18} r={8} f={BLACK} />
        <R x={-13} y={46} w={26} h={6} r={2} f={BLACK} />
      </Grain>
      <circle cx={-9} cy={27} r={5} fill="#ffd05a" />
      <circle cx={9} cy={27} r={5} fill="#ffd05a" />
    </g>,
    <G key="remote" y={52} s={0.52}>
      <Remote press="ok" k={1} />
    </G>,
    <g key="pad">
      <Grain>
        <P
          d="M-20 14H20C36 14 42 50 34 56 26 60 20 46 12 44H-12C-20 46-26 60-34 56-42 50-36 14-20 14Z"
          f={['#fffdf6', '#cfd3d3', '#7f878e']}
        />
        <P d="M-21 22H-15V28H-9V34H-15V40H-21V34H-27V28H-21Z" f={BLACK} />
        <E x={15} y={35} rx={4.4} f={['#ff8a5c', '#a92f12']} />
        <E x={24} y={27} rx={4.4} f={['#7fd0b4', '#24705e']} />
      </Grain>
    </g>,
    <g key="window">
      <Grain>
        <R x={-29} y={8} w={58} h={52} r={3} f={WOOD} />
        {[0, 1, 2, 3].map((i) => (
          <R
            key={i}
            x={-24 + (i % 2) * 25.5}
            y={13 + Math.floor(i / 2) * 22}
            w={22.5}
            h={19}
            f={['#d9f6ff', '#6db8d8', '#2f6f9c']}
          />
        ))}
      </Grain>
      <L d="M-22 30L-10 15M4 30L14 17" c="#fff" w={1.8} o={0.6} />
    </g>,
  ];
  return (
    <>
      <Leather />
      <Grain soft>
        <R x={18} y={22} w={444} h={172} r={3} f={['#d79a58', '#a3632f', '#6b3818']} />
      </Grain>
      {Array.from({ length: 105 }, (_, i) => (
        <circle key={i} cx={36 + (i % 21) * 20.4} cy={38 + Math.floor(i / 21) * 34} r={1.5} fill="#43200c" />
      ))}
      {objects.map((object, i) => (
        <G key={i} x={74 + i * 83} y={72 + (i % 2) * 24}>
          <Grain>
            <R x={-3} y={-9} w={6} h={13} r={2} f={SILVER} dir="c" />
          </Grain>
          <G
            r={sway(i)}
            y={(1 - at(t, 0.2 + i * 0.35, 0.3, 'power2.out')) * -30}
            o={at(t, 0.2 + i * 0.35, 0.2, 'none')}
          >
            <path
              d="M-26 14H30V66H-26Z"
              fill="#1c0a04"
              opacity="0.4"
              filter="url(#soft)"
              transform="translate(4 5)"
            />
            <L d="M-9 12L0-4 9 12" c="#2b1a10" w={1.8} />
            {object}
          </G>
        </G>
      ))}
    </>
  );
};

/** La jauge s'emballe, puis lâche. */
const NoGauge = ({ t }: { t: number }) => {
  const burst = t > 2.1;
  const k = clamp((t - 2.1) / 1.4);
  const needle =
    -120 + at(t, 0.4, 1.7, 'power2.in') * 250 + (t < 2.1 ? Math.sin(t * 60) * clamp(t - 1) * 5 : 0);
  const shake = burst
    ? Math.sin(t * 50) * 5 * Math.exp(-(t - 2.1) * 4)
    : clamp(t - 1.2) * Math.sin(t * 70) * 1.6;
  return (
    <>
      <Leather />
      <Pool x={240} y={208} w={230} c="#04110f" />
      <G x={240 + shake} y={126}>
        <Grain>
          <R x={-14} y={66} w={28} h={18} f={SILVER} dir="c" />
          <R x={-52} y={78} w={104} h={10} r={4} f={BLACK} />
          <E rx={76} f={['#ffe08a', '#c67d17', '#5e2f06']} />
          <E rx={67} f={['#fffaf0', '#f3dcb0', '#c49a5c']} />
        </Grain>
        {Array.from({ length: 11 }, (_, i) => (
          <G key={i} r={-125 + i * 25}>
            <path d="M0-58V-47" stroke={i > 7 ? '#c62a1c' : '#4a2c14'} strokeWidth={i % 5 ? 2 : 3.6} />
          </G>
        ))}
        {burst ? (
          <>
            <L d="M-8-4L-22-22-12-30-30-50M4 6L22 14 18 26 40 38" c="#4a2c14" w={1.8} />
            {/* Ressort. */}
            <L
              d={`M0 0${Array.from({ length: 30 }, (_, i) => `L${Math.sin(i * 1.5) * 8 + i * 1.5} ${-i * (2.6 + wave(t, 0.45) * Math.exp(-(t - 2.1)) * 0.9)}`).join('')}`}
              c="#aab4ba"
              w={2.6}
            />
          </>
        ) : null}
        <G
          x={k * 150}
          y={-Math.sin(k * 2.4) * 110 + k * 90}
          r={needle + k * 700}
          o={1 - clamp((k - 0.85) / 0.15)}
        >
          <Grain>
            <P d={poly(-4.5, 12, 0, -56, 4.5, 12)} f={RED} />
          </Grain>
        </G>
        <Grain>
          <E rx={8} f={BLACK} />
        </Grain>
        {burst && k < 1
          ? Array.from({ length: 9 }, (_, i) => {
              const a = rnd(i) * TAU;
              return (
                <G
                  key={i}
                  x={Math.cos(a) * 120 * k}
                  y={Math.sin(a) * 90 * k + k * k * 80}
                  r={k * 400 * (rnd(i + 4) - 0.5)}
                  o={1 - k}
                >
                  <P d={poly(-5, -4, 6, -2, 1, 7)} f={['#ffe08a', '#c67d17']} />
                </G>
              );
            })
          : null}
      </G>
      <G x={240} y={126} o={pulse(t, 2.05, 0.35)}>
        <Light x={0} y={0} r={130} c="#fff" o={0.9} />
      </G>
    </>
  );
};

export const skills: Show = {
  title: { fr: 'Compétences', en: 'Skills' },
  look: {
    font: 'Alfa Slab One',
    size: 41,
    f: ['#fff3d8', '#ffcf6b', '#ef8a2a'],
    edge: '#5c1210',
    y: 50,
    spacing: 0.5,
  },
  Hero,
  shots: [Wall, NoGauge],
};
