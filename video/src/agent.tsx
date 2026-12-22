import {
  at,
  Backdrop,
  cycle,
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
  Steam,
  tube,
  wave,
} from './kit';
import type { Show } from './show';

const RED = ['#f26a3a', '#d2431f', '#9b2712', '#6d170b'] as const;
const STEEL = ['#dfe6e2', '#9fb0b0', '#5d7277', '#33454c'] as const;
const DARK = ['#3b4a52', '#1f2b33', '#10181e'] as const;
const CREAM = ['#fff3d8', '#f3dcb0', '#d9b37c'] as const;

/** Enveloppe de papier crème, cachet rouge. */
export const Letter = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <Grain>
      <R x={-22} y={-14} w={44} h={28} r={1.5} f={CREAM} />
      <P d="M-22-13L0 5 22-13V-14H-22Z" f={['#fffaf0', '#ecd0a0']} />
      <P d="M-22 14L-5 0 0 4 5 0 22 14Z" f={['#e8cb98', '#f7e4be']} o={0.7} />
      <E x={0} y={4} rx={4.6} f={['#ef5a35', '#b72d13', '#7f1809']} />
    </Grain>
  </g>
);

/** Pince articulée au bout d'un bras de câble. */
const Arm = ({
  from,
  to,
  bend,
  grip,
}: {
  from: [number, number];
  to: [number, number];
  bend: number;
  grip: number;
}) => {
  const mid: [number, number] = [(from[0] + to[0]) / 2 + bend, (from[1] + to[1]) / 2 + Math.abs(bend) * 0.5];
  return (
    <>
      <Grain>
        <P d={tube([from, mid, to], [11, 9.5, 8.5])} f={STEEL} />
        {Array.from({ length: 9 }, (_, i) => {
          const u = (i + 0.5) / 9;
          const x =
            (1 - u) ** 2 * from[0] + 2 * u * (1 - u) * (mid[0] * 2 - (from[0] + to[0]) / 2) + u * u * to[0];
          const y =
            (1 - u) ** 2 * from[1] + 2 * u * (1 - u) * (mid[1] * 2 - (from[1] + to[1]) / 2) + u * u * to[1];
          return <E key={i} x={x} y={y} rx={5.6} ry={1.5} f="#2c3d45" o={0.55} />;
        })}
      </Grain>
      <G x={to[0]} y={to[1]}>
        <Grain>
          <E rx={8} f={RED} />
          <P
            d={tube(
              [
                [-3, 4],
                [-10 + grip * 3, 11],
                [-6 + grip * 3, 19],
              ],
              [5, 5, 3],
            )}
            f={DARK}
          />
          <P
            d={tube(
              [
                [3, 4],
                [10 - grip * 3, 11],
                [6 - grip * 3, 19],
              ],
              [5, 5, 3],
            )}
            f={DARK}
          />
        </Grain>
      </G>
    </>
  );
};

/** Robot de tôle émaillée, comme un vieux jouet mécanique. `look` : -1 gauche, 1 droite. */
export const TinRobot = ({ t, look = 0, glow = 1 }: { t: number; look?: number; glow?: number }) => (
  <>
    <Grain>
      <P d={poly(-46, 104, -40, 26, 40, 26, 46, 104)} f={RED} dir="c" />
      <R x={-42} y={22} w={84} h={9} r={3} f={STEEL} dir="c" />
      <R x={-12} y={8} w={24} h={16} f={STEEL} dir="c" />
      <R x={-28} y={42} w={56} h={42} r={4} f={DARK} />
      <E x={-11} y={62} rx={13} f={['#fff3d8', '#f0d6a2', '#b98c4c']} />
      <R x={8} y={48} w={14} h={5} r={2} f={['#ffd367', '#c67d17']} />
      <R x={8} y={58} w={14} h={5} r={2} f={['#7fd0b4', '#24705e']} />
      <R x={8} y={68} w={14} h={5} r={2} f={['#ff8a5c', '#a92f12']} />
      {[-35, 35].map((x) =>
        [38, 60, 82].map((y) => <E key={`${x}${y}`} x={x} y={y} rx={1.9} f={['#ffd9b8', '#7a1d0c']} />),
      )}
    </Grain>
    {/* Aiguille du cadran. */}
    <G x={-11} y={62} r={wave(t, 2.5) * 46}>
      <L d="M0 2V-9" c="#6d170b" w={1.6} />
    </G>
    <L d="M-20 62A9 9 0 0 1-2 62" c="#6b4a22" w={0.8} o={0.8} />
    <G r={look * 4 + wave(t, 5) * 1.2} y={wave(t, 2.5) * 1.2} cy={10}>
      <Grain>
        <R x={-1.6} y={-62} w={3.2} h={18} f={STEEL} dir="c" />
        <E y={-64} rx={5} f={['#ffe9a8', '#ffb52e', '#b8620c']} />
        <R x={-47} y={-28} w={10} h={24} r={4} f={STEEL} />
        <R x={37} y={-28} w={10} h={24} r={4} f={STEEL} />
        <P
          d="M-40 6V-24C-40-42-28-48 0-48S40-42 40-24V6C40 11 36 12 32 12H-32C-36 12-40 11-40 6Z"
          f={RED}
          dir="c"
        />
        <P d="M-34-26C-32-40-20-43 0-43 12-43 20-42 26-38 8-37-20-38-34-26Z" f="#ffb48e" o={0.55} />
        <R x={-33} y={-30} w={66} h={26} r={12} f={DARK} />
        <R x={-20} y={1} w={40} h={6} r={2} f={DARK} />
        {[-12, -4, 4, 12].map((x) => (
          <R key={x} x={x - 1} y={1} w={2} h={6} f={STEEL} />
        ))}
      </Grain>
      {[-14, 14].map((x) => (
        <g key={x}>
          <circle cx={x + look * 4} cy={-17} r={12} fill="#ffb52e" opacity={0.22 * glow} />
          <E
            x={x + look * 4}
            y={-17}
            rx={7.6}
            ry={7.6 * (cycle(t, 2.5) > 0.95 ? 0.15 : 1)}
            f={['#fffbe2', '#ffd05a', '#e88a1a']}
          />
        </g>
      ))}
      <L d="M-26-25C-20-28-8-28 2-27" c="#9fc3c4" w={1.6} o={0.55} />
    </G>
  </>
);

const Tray = ({ x, f }: { x: number; f: readonly string[] }) => (
  <G x={x} y={196}>
    <Grain>
      <P d={poly(-36, -16, 36, -16, 31, 12, -31, 12)} f={['#2a1a12', '#140b08']} />
      <P d={poly(-38, -6, 38, -6, 33, 14, -33, 14)} f={f} />
    </Grain>
  </G>
);

const Desk = () => (
  <Grain soft>
    <R x={-30} y={206} w={540} h={12} f={['#d58a45', '#a85c26']} />
    <R x={-30} y={217} w={540} h={80} f={['#6e3417', '#3d1a0d']} />
    <R x={-30} y={206} w={540} h={1.6} f="#f3bd7c" />
  </Grain>
);
const Room = () => (
  <Backdrop f={['#1d6a6b', '#12474f', '#0a2a35']}>
    <Light x={404} y={40} r={210} />
    <Grain>
      <R x={402.5} y={-20} w={3} h={40} f="#0c1b20" />
      <P d="M380 42C382 24 392 18 404 18S426 24 428 42Z" f={RED} dir="c" />
      <E x={404} y={42} rx={14} ry={4} f={['#fffbe0', '#ffd76a']} />
    </Grain>
  </Backdrop>
);

/** Un courrier passe de la pile de gauche au bac de droite toutes les 2,5 s. */
const Hero = ({ t }: { t: number }) => {
  const u = cycle(t, 2.5) * 2.5;
  const carry = at(u, 0.5, 0.9, 'power2.inOut') - at(u, 1.7, 0.8, 'power2.inOut');
  const holding = u > 0.4 && u < 1.5;
  const x = mix(112, 366, carry);
  const y = 160 - Math.sin(carry * Math.PI) * 46;
  return (
    <>
      <Room />
      <Pool x={240} y={210} w={230} />
      <G x={240} y={126} s={1.06}>
        <TinRobot t={t} look={mix(-1, 1, carry)} />
      </G>
      <Desk />
      <Tray x={112} f={['#e3a93c', '#a26412']} />
      <Tray x={366} f={['#3f9d86', '#1b5a4d']} />
      <G x={112} y={182} r={-4}>
        <Letter />
      </G>
      <G x={366} y={184 - (u > 1.5 ? 0 : 3)} r={5} o={1}>
        <Letter />
      </G>
      <Arm from={[204, 164]} to={[mix(150, 196, pulse(t, 0, 5) * 0.4), 190]} bend={-20} grip={0.2} />
      {holding ? (
        <G x={x} y={y + 27} r={mix(-4, 5, carry)}>
          <Letter />
        </G>
      ) : null}
      <Arm from={[276, 164]} to={[x, y]} bend={mix(24, 20, carry)} grip={holding ? 1 : 0} />
      <Tray2 />
    </>
  );
};
/** Bord avant des bacs, par-dessus les lettres. */
const Tray2 = () => (
  <>
    {(
      [
        [112, ['#f0b94c', '#a26412']],
        [366, ['#4fb399', '#1b5a4d']],
      ] as const
    ).map(([x, f]) => (
      <G key={x} x={x} y={196}>
        <Grain>
          <P d={poly(-38, -4, 38, -4, 33, 16, -33, 16)} f={f} />
        </Grain>
        <L d="M-36-3H36" c="#fff0c8" w={1} o={0.6} />
      </G>
    ))}
  </>
);

/** Le robot choisit un outil au mur. */
const Tools = ({ t }: { t: number }) => {
  const reach = hold(t, 0.7, 1.7, 2.3, 3.2);
  const taken = t > 1.8;
  const tip: [number, number] = [mix(250, 318, reach), mix(176, 92, reach)];
  const hooks = [
    [236, 58],
    [318, 58],
    [400, 58],
  ] as const;
  const wrench = (
    <Grain>
      <P d="M-5 8V44C-5 50 5 50 5 44V8C13 4 14-6 8-12V-2L0 3-8-2V-12C-14-6-13 4-5 8Z" f={STEEL} dir="c" />
    </Grain>
  );
  return (
    <>
      <Room />
      <Grain soft>
        <R x={186} y={26} w={264} h={132} r={3} f={['#c98a4c', '#8f5526', '#663714']} />
      </Grain>
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={200 + (i % 12) * 21.5} cy={40 + Math.floor(i / 12) * 26} r={1.3} fill="#4a260e" />
      ))}
      {hooks.map(([x, y]) => (
        <L key={x} d={`M${x} ${y}v8`} c="#22150d" w={3} />
      ))}
      <G x={236} y={68} r={wave(t, 2.2) * 2}>
        <Grain>
          <R x={-4} y={18} w={8} h={34} r={3} f={['#7a3a17', '#3f1a08']} dir="c" />
          <E y={6} rx={17} f={STEEL} />
          <E y={6} rx={12.5} f={['#e9fbf5', '#8cc9bd', '#3b7f7a']} />
        </Grain>
      </G>
      <G x={400} y={68} r={wave(t, 2.2, 0.3) * 2}>
        <Grain>
          <R x={-20} y={0} w={40} h={44} r={2} f={CREAM} />
          <R x={-20} y={0} w={40} h={11} r={2} f={RED} />
          {Array.from({ length: 12 }, (_, i) => (
            <R
              key={i}
              x={-16 + (i % 4) * 8.6}
              y={16 + Math.floor(i / 4) * 9}
              w={5.4}
              h={5.4}
              r={1}
              f={i === 6 ? '#d2431f' : '#b99566'}
            />
          ))}
        </Grain>
      </G>
      {taken ? null : (
        <G x={318} y={78}>
          {wrench}
        </G>
      )}
      <Pool x={130} y={212} w={190} />
      <G x={128} y={112} s={1.05}>
        <TinRobot t={t} look={1} />
      </G>
      <Desk />
      {taken ? (
        <G x={tip[0]} y={tip[1] + 16} r={at(t, 2.6, 0.7) * -40}>
          {wrench}
        </G>
      ) : null}
      <Arm from={[168, 160]} to={tip} bend={18} grip={taken ? 1 : 0} />
    </>
  );
};

/** Rien ne part sans le coup de tampon. */
const Approve = ({ t }: { t: number }) => {
  const down = at(t, 1.1, 0.35, 'power3.in') - at(t, 1.65, 0.6, 'power2.out');
  const leave = at(t, 2.9, 1, 'power2.in');
  const stamped = t > 1.45;
  const shake = pulse(t, 1.45, 0.25) * 3;
  return (
    <>
      <Room />
      <G y={shake}>
        <Desk />
        <Pool x={240} y={206} w={240} />
        <G x={240 + leave * 330} y={146 - leave * 120} r={-3 + leave * 14} s={1 - leave * 0.3}>
          <Grain>
            <R x={-84} y={-52} w={168} h={104} r={3} f={CREAM} />
            <R x={-70} y={-38} w={60} h={6} r={2} f="#8a5a34" />
            {[0, 1, 2, 3].map((i) => (
              <R key={i} x={-70} y={-22 + i * 13} w={[86, 78, 90, 52][i]!} h={3.4} r={1.6} f="#c9a470" />
            ))}
            <R x={44} y={-40} w={26} h={30} r={1} f={['#4fb399', '#1b5a4d']} />
          </Grain>
          {stamped ? (
            <G x={44} y={22} r={-9}>
              <g opacity="0.88">
                <circle r={22} fill="none" stroke="#1f7d5b" strokeWidth={3} />
                <L d="M-10 0L-3 8 11-9" c="#1f7d5b" w={5} />
              </g>
            </G>
          ) : null}
        </G>
        <G x={284} y={mix(38, 122, down)} r={mix(10, 0, down)}>
          <Grain>
            <E y={-34} rx={13} f={RED} />
            <P d="M-5-26C-3-10-6-2-13 8H13C6-2 3-10 5-26Z" f={RED} dir="c" />
            <R x={-25} y={8} w={50} h={12} r={3} f={['#c98a4c', '#7b441d']} />
            <R x={-23} y={20} w={46} h={5} r={1} f={DARK} />
          </Grain>
          <L d="M-6-40C-3-44 3-44 6-41" c="#ffd2b6" w={2} o={0.8} />
        </G>
        <G x={76} y={186}>
          <Grain>
            <R x={-22} y={0} w={44} h={24} r={3} f={['#4fb399', '#2b7d69', '#174f44']} dir="c" />
          </Grain>
          <Steam x={0} y={-2} t={t} />
        </G>
      </G>
    </>
  );
};

export const agent: Show = {
  title: { fr: 'IA AGENT', en: 'AI AGENT' },
  look: {
    font: 'Righteous',
    size: 52,
    f: ['#ffe08a', '#ffb52e', '#e8751a'],
    edge: '#5c1a0c',
    spacing: 2,
    y: 54,
  },
  Hero,
  shots: [Tools, Approve],
};
