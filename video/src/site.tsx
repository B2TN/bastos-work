import {
  at,
  Backdrop,
  cycle,
  E,
  G,
  Grain,
  L,
  Light,
  P,
  Pool,
  mix,
  poly,
  pulse,
  R,
  smooth,
  Tag,
  tube,
  wave,
} from './kit';
import { MARK } from './about';
import { BLACK, CREAM, LyingPencil, SILVER, WOOD } from './props';
import type { Show } from './show';

/** Puce : corps noir, pattes dorées, nom gravé. */
export const Chip = ({
  w,
  h,
  name,
  lit = 0,
  size = 10,
}: {
  w: number;
  h: number;
  name?: string;
  lit?: number;
  size?: number;
}) => {
  const pins = Math.floor(w / 9);
  return (
    <>
      {Array.from({ length: pins }, (_, i) => (
        <R key={i} x={-w / 2 + 4 + i * ((w - 8) / pins)} y={-h / 2 - 4} w={3.4} h={h + 8} f="#e8c060" />
      ))}
      <Grain>
        <R x={-w / 2} y={-h / 2} w={w} h={h} r={3} f={['#3a424e', '#20252e', '#14181f']} />
      </Grain>
      <circle cx={-w / 2 + 6} cy={-h / 2 + 6} r={1.8} fill="#0a0d12" />
      {lit > 0.02 ? <R x={-w / 2} y={-h / 2} w={w} h={h} r={3} f="#5fd4ff" o={lit * 0.3} /> : null}
      {name ? (
        <Tag size={size} c="#dfe8ee" font="M PLUS Rounded 1c">
          {name}
        </Tag>
      ) : null}
    </>
  );
};
const Condenser = ({ x, y, f = ['#5aa9d8', '#1f5f94'] }: { x: number; y: number; f?: readonly string[] }) => (
  <>
    <ellipse cx={x + 2} cy={y + 3} rx={7} ry={7} fill="#04140e" opacity="0.5" />
    <Grain>
      <E x={x} y={y} rx={7} f={f} />
      <E x={x} y={y} rx={4.6} f={SILVER} />
    </Grain>
  </>
);
/** Pale de ventilateur : large, incurvée dans le sens de la rotation, jamais un pétale. */
const blade = (r: number) => {
  const p = (a: number, k: number) =>
    `${(Math.sin(a) * r * k).toFixed(2)} ${(-Math.cos(a) * r * k).toFixed(2)}`;
  return `M${p(-0.25, 0.3)}Q${p(-0.1, 0.62)} ${p(0.28, 0.93)}A${r * 0.93} ${r * 0.93} 0 0 1 ${p(0.86, 0.93)}Q${p(0.62, 0.6)} ${p(0.42, 0.3)}Z`;
};
export const Blades = ({ r = 25 }: { r?: number }) => (
  <>
    {Array.from({ length: 7 }, (_, i) => (
      <G key={i} r={(i * 360) / 7}>
        <P d={blade(r)} f={['#aab8c4', '#5b6975']} dir="d" />
      </G>
    ))}
    <Grain>
      <E rx={r * 0.32} f={['#4a5561', '#20262e']} />
    </Grain>
    <circle r={r * 0.17} fill="#e8edf0" />
    <path d={`M${-r * 0.08} 0H${r * 0.08}`} stroke="#c8402a" strokeWidth={r * 0.07} />
  </>
);
/** Ventilateur : cadre carré vissé, puits rond, pales. `blades={false}` : la page fait tourner l'hélice elle-même. */
export const Fan = ({ t, r = 25, blades = true }: { t: number; r?: number; blades?: boolean }) => (
  <>
    <Grain>
      <R x={-r - 3} y={-r - 3} w={r * 2 + 6} h={r * 2 + 6} r={5} f={['#3a434d', '#1c2229']} />
      <E rx={r} f={['#0b0f14', '#161c23']} />
    </Grain>
    {[-1, 1].flatMap((x) =>
      [-1, 1].map((y) => (
        <circle key={`${x}${y}`} cx={x * (r - 1)} cy={y * (r - 1)} r={2.2} fill="#c2ccd3" />
      )),
    )}
    {blades ? (
      <G r={t * 360}>
        <Blades r={r} />
      </G>
    ) : null}
  </>
);
const Screw = ({ x, y, r = 20 }: { x: number; y: number; r?: number }) => (
  <G x={x} y={y}>
    <ellipse cx={1.4} cy={2.4} rx={5} ry={5} fill="#04140e" opacity="0.5" />
    <E rx={4.6} f={SILVER} />
    <G r={r}>
      <L d="M-2.600 0H2.600M0-2.600V2.600" c="#3a434c" w={1.3} />
    </G>
  </G>
);
/** Tapis de découpe d'atelier. */
const Mat = () => (
  <Backdrop f={['#0f4358', '#125068', '#0b3346']}>
    {Array.from({ length: 20 }, (_, i) => (
      <path
        key={i}
        d={`M${-20 + i * 27} -30V300`}
        stroke="#7cc6dc"
        strokeWidth={i % 4 ? 0.4 : 0.9}
        opacity={0.28}
      />
    ))}
    {Array.from({ length: 12 }, (_, i) => (
      <path
        key={i}
        d={`M-30 ${-14 + i * 27}H510`}
        stroke="#7cc6dc"
        strokeWidth={i % 4 ? 0.4 : 0.9}
        opacity={0.28}
      />
    ))}
    <Light x={150} y={40} r={300} c="#ffe2a8" o={0.5} />
  </Backdrop>
);
/** Pistes : les mêmes que PULSES dans src/components/worlds/Site.tsx, où la page y fait courir la lumière. */
const TRACES = [
  'M170 124H206L218 136V150',
  'M170 136H196L214 154H222',
  'M282 146H312L322 134H344',
  'M282 160H318L330 172H350',
  'M240 178V196L228 208H178',
  'M258 178V204H330L344 194',
  'M160 160V186H176',
] as const;

/** La console du site, capot retiré : carte mère, ventilateur, nappe, vis rangées à côté. */
export const Open = ({ t, still = false }: { t: number; still?: boolean }) => (
  <>
    <Mat />
    {/* Capot posé derrière. */}
    <G x={420} y={118} r={14}>
      <rect
        x={-52}
        y={-58}
        width={110}
        height={132}
        rx={14}
        fill="#04141c"
        opacity="0.5"
        filter="url(#soft)"
      />
      <Grain>
        <R x={-56} y={-66} w={112} h={132} r={14} f={['#fdfdfb', '#e4e8ea', '#b9c1c6']} />
        <R x={-40} y={40} w={80} h={7} r={3.5} f={['#59636c', '#2b3138']} />
      </Grain>
      <G x={-13} y={-30} s={0.22}>
        <path d={MARK} fill="#aeb8be" fillRule="evenodd" />
      </G>
    </G>
    <rect x={104} y={92} width={282} height={148} rx={18} fill="#04141c" opacity="0.6" filter="url(#soft)" />
    <Grain>
      <R x={98} y={82} w={284} h={148} r={18} f={['#ffffff', '#dfe4e7', '#aab4ba']} />
    </Grain>
    <R x={109} y={93} w={262} h={126} r={10} f={['#2a323a', '#1a2026']} />
    <Grain>
      <R x={116} y={99} w={248} h={114} r={5} f={['#1f9a6c', '#157a55', '#0c5a40']} />
    </Grain>
    {TRACES.map((d, i) => (
      <g key={d}>
        <L d={d} c="#8fe0b4" w={1.5} o={0.55} />
        <path
          d={d}
          opacity={still ? 0 : 1}
          fill="none"
          stroke="#fff6b8"
          strokeWidth={2.6}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0.14 1.2"
          strokeDashoffset={0.14 - cycle(t, 2.5, i / 7) * 1.3}
        />
      </g>
    ))}
    <G x={146} y={130}>
      <Fan t={t / 2.5} blades={!still} />
    </G>
    <G x={250} y={156}>
      <Chip w={74} h={42} name="bastos.work" size={11} lit={0.5 + 0.5 * wave(t, 2.5)} />
    </G>
    <G x={332} y={122}>
      <Chip w={42} h={18} />
    </G>
    <G x={204} y={112}>
      <Chip w={34} h={14} />
    </G>
    <Condenser x={196} y={196} />
    <Condenser x={176} y={176} f={['#ffb067', '#c4481c']} />
    <Condenser x={340} y={186} />
    <Condenser x={296} y={116} f={['#ffb067', '#c4481c']} />
    <G x={262} y={202}>
      <Grain>
        <R x={-26} y={-5} w={52} h={11} r={2} f={['#f4f5f2', '#b8c0c4']} />
      </Grain>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-22 + i * 5} y={-2} width={2.4} height={5} fill="#3a434c" />
      ))}
    </G>
    {[
      [124, 107],
      [356, 107],
      [124, 205],
      [356, 205],
    ].map(([x, y], i) => (
      <Screw key={i} x={x!} y={y!} r={i * 25} />
    ))}
    {/* Nappe plate vers le capot : elle reste au-dessus du boîtier, ses fils sont dessinés un par un. */}
    {(() => {
      const line = [
        [286, 200],
        [312, 212],
        [346, 206],
        [372, 184],
        [394, 170],
      ] as const;
      return (
        <>
          <Grain>
            <P d={tube(line, [13, 13, 13, 13, 13])} f={['#ffb067', '#d2551f']} />
          </Grain>
          {[-4, -1.4, 1.4, 4].map((n) => (
            <L
              key={n}
              d={smooth(line.map(([x, y]) => [x + n * 0.35, y + n] as const))}
              c="#8a2f0e"
              w={0.8}
              o={0.7}
            />
          ))}
          <Grain>
            <R x={386} y={158} w={20} h={18} r={2} f={['#f4f5f2', '#b8c0c4']} />
          </Grain>
        </>
      );
    })()}
    {/* Tournevis : manche rainuré, tige, lame plate. */}
    <G x={56} y={98} r={78}>
      <rect x={-50} y={2} width={136} height={8} rx={4} fill="#04141c" opacity="0.55" filter="url(#soft)" />
      <Grain>
        <R x={8} y={-2.8} w={58} h={5.6} r={1} f={SILVER} />
        <P d="M64-2.800L72-5.400H84L86-4V4L84 5.400H72L64 2.800Z" f={['#eef3f6', '#7d8a95']} />
        <P
          d="M-46-6C-46-10-30-10-22-8H2C8-8 12-5 12-3V3C12 5 8 8 2 8H-22C-30 10-46 10-46 6Z"
          f={['#f26a3a', '#c6381d', '#8a2512']}
        />
      </Grain>
      <L d="M-38-4H-4M-38 0H-4M-38 4H-4" c="#7a1e0d" w={1.4} o={0.7} />
    </G>
    <circle cx={352} cy={222} r={3} fill="#5fd4ff" />
    <circle cx={352} cy={222} r={8} fill="#5fd4ff" opacity={0.25 + 0.2 * wave(t, 2.5)} />
    {[
      [40, 206],
      [58, 214],
      [48, 226],
    ].map(([x, y], i) => (
      <Screw key={i} x={x!} y={y!} r={i * 40} />
    ))}
  </>
);

const Hero = ({ t }: { t: number }) => <Open t={t} />;

/** Planche à dessin : le menu, tracé à la main. */
const Draft = ({ t }: { t: number }) => {
  const draw = (i: number) => at(t, 0.3 + i * 0.13, 0.4, 'power1.inOut');
  const colour = (i: number) => at(t, 2.6 + (i % 4) * 0.12 + Math.floor(i / 4) * 0.1, 0.5, 'power2.out');
  return (
    <>
      <Backdrop f={['#a8602f', '#8a4a22', '#5d2d13']}>
        <Light x={70} y={20} r={320} o={0.6} />
      </Backdrop>
      <path
        d="M72 30H424V222H72Z"
        fill="#1c0a04"
        opacity="0.55"
        filter="url(#soft)"
        transform="translate(6 8)"
      />
      <G r={-1.5} cx={240} cy={130}>
        <Grain soft>
          <R x={70} y={28} w={350} h={190} r={2} f={['#2f65a0', '#1f4a80', '#16375f']} />
        </Grain>
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M${86 + i * 16} 28V218`} stroke="#8fc3ea" strokeWidth={0.5} opacity={0.35} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M70 ${44 + i * 16}H420`} stroke="#8fc3ea" strokeWidth={0.5} opacity={0.35} />
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = [142 + (i % 4) * 66, 74 + Math.floor(i / 4) * 42];
          return (
            <G key={i} x={x} y={y}>
              <G o={colour(i)}>
                <Grain>
                  <R
                    x={-28}
                    y={-17}
                    w={56}
                    h={34}
                    r={8}
                    f={
                      [SILVER, ['#ffb067', '#c4481c'], ['#8fd6f2', '#2f7fb8'], ['#ffe08a', '#d98a22']][
                        (i * 5) % 4
                      ]!
                    }
                  />
                </Grain>
              </G>
              <path
                d="M-20-17H20A8 8 0 0 1 28-9V9A8 8 0 0 1 20 17H-20A8 8 0 0 1-28 9V-9A8 8 0 0 1-20-17Z"
                fill="none"
                stroke="#f2f8ff"
                strokeWidth={1.8}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - draw(i)}
                opacity={draw(i) > 0.01 ? 1 : 0}
              />
            </G>
          );
        })}
        <L
          d="M84 192H166C184 192 184 202 204 202H284C304 202 304 192 322 192H406"
          c="#f2f8ff"
          w={2}
          k={at(t, 1.9, 0.8, 'power1.inOut')}
        />
      </G>
      {/* Le crayon court d'une case à l'autre pendant le tracé, puis se repose. */}
      {(() => {
        const n = Math.max(0, Math.min(11.99, (t - 0.3) / 0.13));
        const i = Math.floor(n);
        const a = (n - i) * Math.PI * 2;
        const rest = at(t, 2.2, 0.6, 'power2.inOut');
        const [x, y] = [
          142 + (i % 4) * 66 + Math.cos(a) * 26,
          74 + Math.floor(i / 4) * 42 + Math.sin(a) * 15,
        ];
        return (
          <G x={mix(x, 372, rest)} y={mix(y, 246, rest)} r={mix(-52, -9, rest)}>
            <LyingPencil long={70} />
          </G>
        );
      })()}
      <G x={60} y={226} r={-4}>
        <Grain>
          <R x={-40} y={-10} w={250} h={20} r={1} f={['#f6cf82', '#c98a3a']} />
        </Grain>
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d={`M${-34 + i * 10}-9V${i % 5 ? -4 : 0}`} stroke="#5d2d13" strokeWidth={0.9} />
        ))}
      </G>
    </>
  );
};

/** Clavier, souris, doigt : trois façons de faire pareil. */
const Controls = ({ t }: { t: number }) => {
  const turn = (i: number) => pulse(t, 0.6 + i * 1.15, 0.7);
  /** Les quatre flèches s'enfoncent l'une après l'autre, la souris glisse, la page du téléphone défile. */
  const key = (i: number) => Math.max(pulse(t, 0.25 + i * 0.42, 0.42), pulse(t, 2.3 + i * 0.42, 0.42));
  const slide = Math.sin(t * 2.4);
  const swipe = at(t, 1.2, 0.7, 'power3.inOut') - at(t, 3.1, 0.7, 'power3.inOut');
  return (
    <>
      <Backdrop f={['#0d3a55', '#12607a', '#1b7f86']}>
        <Light x={240} y={60} r={280} c="#ffd98a" o={0.6} />
      </Backdrop>
      <Grain soft>
        <R x={-40} y={186} w={560} h={120} f={['#a8602f', '#5d2d13']} />
      </Grain>
      <Pool x={112} y={196} w={170} />
      <G x={112} y={142 - Math.max(key(0), key(3)) * 2}>
        <Grain>
          <P d={poly(-76, 30, -66, -24, 66, -24, 76, 30)} f={['#f3f3ee', '#c5cacc', '#8b939a']} />
          <R x={-76} y={30} w={152} h={10} r={2} f={['#aeb6ba', '#646d75']} />
        </Grain>
        {(
          [
            [0, -10],
            [-26, 12],
            [0, 12],
            [26, 12],
          ] as const
        ).map(([x, y], i) => {
          const down = key(i);
          return (
            <G key={i} x={x} y={y + down * 4}>
              <Grain>
                <R
                  x={-11}
                  y={-9}
                  w={22}
                  h={19}
                  r={3}
                  f={down > 0.1 ? ['#8fe0fb', '#2a9fd0'] : ['#fffdf6', '#b9bfc1']}
                />
              </Grain>
              <path d="M-4 0L4-4V4Z" transform={`rotate(${[90, 0, -90, 180][i]})`} fill="#3b4650" />
            </G>
          );
        })}
      </G>
      <Pool x={250} y={196} w={90} />
      <G x={250 + slide * 17} y={152 + Math.cos(t * 4.8) * 3} r={slide * 9}>
        <L d={`M0-46C-4-80 ${20 - slide * 16}-90 ${16 - slide * 22}-140`} c="#2b2f38" w={3.4} />
        <Grain>
          <P
            d="M-28 6C-28-30-20-46 0-46S28-30 28 6 20 44 0 44-28 42-28 6Z"
            f={['#fffdf6', '#d3d6d5', '#868e95']}
          />
          <P d="M0-46C20-46 28-30 28-4H1V-46Z" f={['#8fe0fb', '#2a9fd0']} o={turn(1)} />
          <R x={-4} y={-34} w={8} h={18} r={4} f={BLACK} />
        </Grain>
        <L d="M-28-3H28M0-46V-34" c="#6d767d" w={1.2} />
      </G>
      <Pool x={382} y={198} w={110} />
      <G x={382} y={132 - swipe * 4} r={3 - swipe * 9}>
        <Grain>
          <R x={-34} y={-62} w={68} h={124} r={9} f={BLACK} />
          <R x={-29} y={-52} w={58} h={102} r={3} f={['#fdfdfb', '#dfe5e8']} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const on = i === 3 ? turn(2) : 0;
            return (
              <G key={i} x={-14 + (i % 2) * 28} y={-36 + Math.floor(i / 2) * 26} s={1 + on * 0.14}>
                <R
                  x={-12}
                  y={-9}
                  w={24}
                  h={19}
                  r={5}
                  f={
                    on > 0.1
                      ? ['#8fe0fb', '#2a9fd0']
                      : [
                          WOOD,
                          SILVER,
                          ['#ffb067', '#c4481c'],
                          ['#ffe08a', '#d98a22'],
                          ['#8fded0', '#17615f'],
                          CREAM,
                        ][i]!
                  }
                />
              </G>
            );
          })}
        </Grain>
        <circle
          cx={14}
          cy={-10}
          r={8 + turn(2) * 14}
          fill="none"
          stroke="#2a9fd0"
          strokeWidth={2.4}
          opacity={turn(2)}
        />
      </G>
    </>
  );
};

export const site: Show = {
  title: { fr: 'Ce site', en: 'This site' },
  look: {
    font: 'm-plus-rounded-1c',
    weight: 800,
    size: 54,
    f: ['#ffffff', '#d3eef8', '#7cc4e4'],
    edge: '#0a3346',
  },
  Hero,
  shots: [Draft, Controls],
  frames: [{ w: 330 }, { w: 350 }, { w: 390 }],
};
