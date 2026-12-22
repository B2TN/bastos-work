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

/** Machine à trier le courrier : une armoire émaillée, des casiers, un cadran. Aucun visage : c'est un outil. */
const Sorter = ({ t, lit }: { t: number; lit: number }) => (
  <>
    <Grain>
      <R x={-78} y={-62} w={156} h={132} r={7} f={RED} />
      <R x={-78} y={-62} w={156} h={9} r={4} f={['#ffb48e', '#e2542f']} />
      <R x={-68} y={-46} w={92} h={106} r={3} f={DARK} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = -64 + (i % 2) * 44;
        const y = -42 + Math.floor(i / 2) * 34;
        return (
          <g key={i}>
            <R x={x} y={y} w={40} h={30} r={2} f={['#0d1519', '#1a262c']} />
            {i === lit ? <R x={x} y={y} w={40} h={30} r={2} f={['#ffd367', '#b8620c']} o={0.75} /> : null}
            {[0, 1, 2].slice(0, 1 + ((i * 2) % 3)).map((n) => (
              <R key={n} x={x + 5 + n * 3} y={y + 22 - n * 5} w={27} h={5} r={1} f={CREAM} />
            ))}
          </g>
        );
      })}
      <E x={50} y={-22} rx={19} f={STEEL} />
      <E x={50} y={-22} rx={15} f={['#fff3d8', '#f0d6a2', '#b98c4c']} />
      {[0, 1, 2].map((i) => (
        <R
          key={i}
          x={34}
          y={10 + i * 15}
          w={32}
          h={9}
          r={2}
          f={(['#ffd367', '#7fd0b4', '#ff8a5c'] as const)[i]!}
        />
      ))}
    </Grain>
    <G x={50} y={-22} r={-60 + lit * 24 + wave(t, 0.625) * 7}>
      <L d="M0 3V-12" c="#6d170b" w={2.4} />
    </G>
  </>
);

/** Chariot qui court sur son rail, avec sa pince au bout d'un câble. */
const Trolley = ({ x, drop, grip }: { x: number; drop: number; grip: number }) => (
  <>
    <Grain>
      <R x={x - 18} y={64} w={36} h={15} r={3} f={['#ffc45a', '#c67d17', '#7b4414']} />
      <E x={x - 10} y={66} rx={5} f={STEEL} />
      <E x={x + 10} y={66} rx={5} f={STEEL} />
      <R x={x - 2.5} y={78} w={5} h={Math.max(4, drop - 78)} f={STEEL} dir="c" />
    </Grain>
    <Arm from={[x, drop - 6]} to={[x, drop]} bend={0} grip={grip} />
  </>
);
const Rail = () => (
  <Grain>
    <R x={-30} y={70} w={540} h={6} r={2} f={STEEL} />
  </Grain>
);

/** Une vraie main, manche retroussée, qui tient le tampon. L'origine est sous la semelle du tampon. */
const StampHand = () => (
  <Grain>
    <P
      d={tube(
        [
          [112, -118],
          [66, -74],
          [26, -46],
        ],
        [54, 46, 34],
      )}
      f={['#3f7fb8', '#235486', '#12305a']}
    />
    <P
      d={tube(
        [
          [46, -62],
          [24, -46],
          [6, -38],
        ],
        [30, 28, 30],
      )}
      f={['#c98a5e', '#9c5f3a', '#6b3a22']}
    />
    <P d="M-5-34C-4-16-7-10-15 0H15C7-10 4-16 5-34Z" f={['#e2542f', '#8a240f']} dir="c" />
    {[0, 1, 2, 3].map((i) => (
      <P
        key={i}
        d={tube(
          [
            [14, -50 + i * 8],
            [-6, -51 + i * 8.5],
            [-13, -44 + i * 8],
          ],
          [11, 10, 8],
        )}
        f={['#d79a6c', '#a5683f']}
      />
    ))}
    <R x={-26} y={-2} w={52} h={10} r={2} f={['#c98a4c', '#7b441d']} />
    <R x={-24} y={7} w={48} h={5} r={1} f={DARK} />
  </Grain>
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

/** La machine attrape une lettre et l'apporte ; une main la tamponne, et elle seule. Une lettre toutes les 2,5 s. */
const Hero = ({ t }: { t: number }) => {
  const u = cycle(t, 2.5) * 2.5;
  const n = Math.floor(cycle(t, 5) * 2);
  const go = at(u, 0.5, 0.65, 'power2.inOut') - at(u, 1.55, 0.7, 'power2.inOut');
  const x = mix(74, 330, go);
  const dip = pulse(u, 0.05, 0.6) + pulse(u, 0.95, 0.5);
  const drop = 116 + dip * 62;
  const held = u > 0.34 && u < 1.2;
  const slam = at(u, 1.45, 0.14, 'power3.in') - at(u, 1.68, 0.5, 'power2.out');
  const away = at(u, 1.95, 0.5, 'power2.in');
  const shake = pulse(u, 1.58, 0.16) * 4;
  return (
    <>
      <Room />
      <Pool x={204} y={210} w={210} />
      <G x={204} y={142} r={wave(t, 0.625) * 0.8}>
        <Sorter t={t} lit={(Math.floor(u / 0.42) + n * 3) % 6} />
      </G>
      <Rail />
      <G y={shake}>
        <Desk />
        {/* Tapis où arrive la lettre à valider. */}
        <Grain>
          <R x={284} y={196} w={230} h={13} r={6} f={DARK} />
          {Array.from({ length: 9 }, (_, i) => (
            <R
              key={i}
              x={290 + ((((i * 26 + away * 78) % 234) + 234) % 234)}
              y={198}
              w={9}
              h={4}
              r={1}
              f={STEEL}
            />
          ))}
        </Grain>
        <Tray x={74} f={['#e3a93c', '#a26412']} />
        <G x={74} y={176} r={-5}>
          <Letter s={1.3} />
        </G>
        {held ? (
          <G x={x} y={drop + 28} r={mix(-5, 6, go)}>
            <Letter s={1.3} />
          </G>
        ) : null}
        {u >= 1.2 ? (
          <G x={330 + away * 200} y={180}>
            <Letter s={1.3} />
            {u > 1.58 ? (
              <G r={-10}>
                <circle r={15} fill="none" stroke="#167a54" strokeWidth={4} />
                <L d="M-7 0L-2 6 8-7" c="#167a54" w={4.6} />
              </G>
            ) : null}
          </G>
        ) : null}
        <Tray2 />
      </G>
      <Trolley x={x} drop={drop} grip={held ? 1 : 0} />
      <G x={mix(362, 330, slam)} y={mix(118, 160, slam)} r={mix(16, 0, slam)}>
        <StampHand />
      </G>
    </>
  );
};
/** Bord avant des bacs, par-dessus les lettres. */
const Tray2 = () => (
  <>
    {([[74, ['#f0b94c', '#a26412']]] as const).map(([x, f]) => (
      <G key={x} x={x} y={196}>
        <Grain>
          <P d={poly(-38, -4, 38, -4, 33, 16, -33, 16)} f={f} />
        </Grain>
        <L d="M-36-3H36" c="#fff0c8" w={1} o={0.6} />
      </G>
    ))}
  </>
);

/** La pince choisit un outil au mur. */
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
      <G x={98} y={140}>
        <Sorter t={t} lit={Math.floor(t / 0.75) % 6} />
      </G>
      <Desk />
      {taken ? (
        <G x={tip[0]} y={tip[1] + 16} r={at(t, 2.6, 0.7) * -40}>
          {wrench}
        </G>
      ) : null}
      <Arm from={[172, 170]} to={tip} bend={18} grip={taken ? 1 : 0} />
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
          <G y={14} s={1.3}>
            <StampHand />
          </G>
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
