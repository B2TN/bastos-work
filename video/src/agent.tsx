import type { ReactNode } from 'react';
import {
  at,
  Backdrop,
  clamp,
  cycle,
  E,
  elbow,
  G,
  Grain,
  hold,
  L,
  Light,
  mix,
  P,
  Pool,
  pulse,
  R,
  rnd,
  tube,
  wave,
} from './kit';
import { CREAM, Pointer, SILVER } from './props';
import type { Show } from './show';

const RED = ['#ee6a3c', '#d2431f', '#a62c14'] as const;
const STEEL = ['#dfe6e2', '#9fb0b0', '#5d7277', '#33454c'] as const;
const DARK = ['#2b3c44', '#16242b'] as const;
type Spot = readonly [number, number];

/** Enveloppe cachetée. */
export const Letter = ({ s = 1 }: { s?: number }) => (
  <G s={s}>
    <Grain>
      <R x={-24} y={-16} w={48} h={32} r={2} f={CREAM} />
      <P d="M-24-15L0 5 24-15C20-17-20-17-24-15Z" f={['#fffaf0', '#f3dcb0']} />
    </Grain>
    <L d="M-23-14L0 5 23-14" c="#b98a52" w={1.1} />
    <E y={4} rx={4.6} f={['#f0674a', '#b3271a']} />
  </G>
);

/** Bras du robot : une gaine articulée d'une seule pièce, épaule prise dans le corps, pince au bout. */
const Arm = ({
  from,
  to,
  bend,
  grip = 1,
}: {
  from: Spot;
  to: Spot;
  bend: 1 | -1;
  /** 1 : pince fermée. */
  grip?: number;
}) => {
  /** La gaine s'étire et se replie : le coude reste ouvert, il ne passe jamais devant la tête. */
  const reach = Math.max(27, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.56);
  const [mid, hand] = elbow(from, to, reach, reach * 0.94, bend);
  const open = mix(8, 4, grip);
  const soft = (a: Spot, b: Spot, k: number): Spot => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const line = [from, soft(from, mid, 0.72), soft(mid, hand, 0.28), hand] as const;
  const wrist = (Math.atan2(hand[1] - mid[1], hand[0] - mid[0]) * 180) / Math.PI - 90;
  return (
    <>
      <Grain>
        <P d={tube(line, [17, 15, 13, 11])} f={STEEL} />
      </Grain>
      {/* Soufflets de la gaine : des anneaux en travers, serrés au coude. */}
      {Array.from({ length: 9 }, (_, i) => {
        const u = (i + 1) / 10;
        const a = u < 0.5 ? soft(from, mid, u * 2) : soft(mid, hand, (u - 0.5) * 2);
        const near = 1 - Math.min(1, Math.abs(u - 0.5) * 3);
        const p = soft(a, soft(from, hand, 0.5), near * 0.13);
        const d = u < 0.5 ? [mid[0] - from[0], mid[1] - from[1]] : [hand[0] - mid[0], hand[1] - mid[1]];
        const n = Math.hypot(d[0]!, d[1]!) || 1;
        const w = mix(7.6, 5.2, u);
        return (
          <L
            key={i}
            d={`M${p[0] - (d[1]! / n) * w} ${p[1] + (d[0]! / n) * w}L${p[0] + (d[1]! / n) * w} ${p[1] - (d[0]! / n) * w}`}
            c="#33454c"
            w={1.8}
            o={0.6}
          />
        );
      })}
      <G x={hand[0]} y={hand[1]} r={clamp(wrist, -50, 50)}>
        <Grain>
          <P
            d={`M${-open} 4L${-open - 6} 12 ${-open - 2} 23 ${-open + 4} 19 ${-open + 1} 12 ${-open + 5} 5Z`}
            f={DARK}
          />
          <P
            d={`M${open} 4L${open + 6} 12 ${open + 2} 23 ${open - 4} 19 ${open - 1} 12 ${open - 5} 5Z`}
            f={DARK}
          />
          <R x={-10} y={-5} w={20} h={12} r={4} f={RED} />
        </Grain>
      </G>
    </>
  );
};

/** Robot de bureau. Origine au niveau du plateau, au milieu du corps. `look` de -1 (gauche) à 1 (droite). */
export const Bot = ({ t, look = 0, busy = 0 }: { t: number; look?: number; busy?: number }) => {
  const blink = pulse(cycle(t, 5) * 5, 3.9, 0.22);
  return (
    <>
      <Grain>
        <R x={-9} y={-90} w={18} h={18} f={STEEL} dir="c" />
        <R x={-52} y={-70} w={104} h={26} r={10} f={DARK} />
        <R x={-45} y={-76} w={90} h={84} r={17} f={RED} />
        <R x={-28} y={-56} w={56} h={38} r={7} f={DARK} />
      </Grain>
      <R x={-20} y={-47} w={40} h={5} r={2.5} f="#0a1418" />
      <R x={-20} y={-47} w={40 * clamp(busy)} h={5} r={2.5} f="#ffc14d" />
      {[-13, 0, 13].map((x, i) => (
        <circle key={x} cx={x} cy={-31} r={3.4} fill={busy * 3 > i + 0.4 ? '#6fe3c4' : '#3a5058'} />
      ))}
      <G x={look * 4} y={wave(t, 2.5) * 1.2} r={look * 5} cy={-88}>
        <L d="M0-134V-148" c="#5d7277" w={3.4} />
        <E y={-151} rx={5} f={['#ffe08a', '#f0a02a']} />
        <Grain>
          <R x={-46} y={-122} w={8} h={24} r={3} f={STEEL} />
          <R x={38} y={-122} w={8} h={24} r={3} f={STEEL} />
          <R x={-40} y={-136} w={80} h={52} r={16} f={CREAM} />
          <R x={-32} y={-128} w={64} h={36} r={10} f={DARK} />
        </Grain>
        {[-13, 13].map((x) => (
          <R
            key={x}
            x={x - 5 + look * 6}
            y={-117 + blink * 6}
            w={10}
            h={Math.max(1.6, 14 - blink * 12.4)}
            r={4}
            f="#8ff0d6"
          />
        ))}
      </G>
    </>
  );
};

const Tray = ({ x, f, children }: { x: number; f: readonly string[]; children?: ReactNode }) => (
  <G x={x} y={212}>
    {children}
    <Grain>
      <P d="M-40-24H40L36 2H-36Z" f={f} />
    </Grain>
    <R x={-14} y={-16} w={28} h={9} r={2} f="#fff3d8" />
  </G>
);
const Desk = () => (
  <Grain soft>
    <R x={-40} y={206} w={560} h={12} f={['#d08a4a', '#b06a32']} />
    <R x={-40} y={218} w={560} h={90} f={['#7a3c1c', '#4e220f']} />
  </Grain>
);
/** Bureau de tri : casiers au mur et tapis de courrier qui défile. */
const Room = ({ t }: { t: number }) => (
  <Backdrop f={['#0f5a5c', '#137068', '#0d4b50']}>
    <Grain soft>
      <R x={-40} y={74} w={560} h={62} f={['#0c4448', '#0a383d']} />
      {Array.from({ length: 11 }, (_, i) => (
        <R key={i} x={-6 + i * 46} y={80} w={40} h={50} r={3} f={['#0a2f34', '#072428']} />
      ))}
    </Grain>
    {Array.from({ length: 11 }, (_, i) => (
      <G key={i} x={14 + i * 46} y={118 - (rnd(i) > 0.5 ? 4 : 0)} r={(rnd(i + 4) - 0.5) * 14} s={0.62}>
        {rnd(i * 3) > 0.3 ? <Letter /> : null}
      </G>
    ))}
    {/* Le courrier passe au plafond, pendu à son câble. */}
    <L d="M-40 60H520" c="#0a383d" w={3} />
    {Array.from({ length: 5 }, (_, i) => (
      <G key={i} x={-60 + ((i * 120 + cycle(t, 5) * 120) % 600)} y={60} r={wave(t, 1.25, i / 5) * 9}>
        <L d="M0 0V9" c="#dfe6e2" w={2} />
        <G y={21} s={0.72}>
          <Letter />
        </G>
      </G>
    ))}
    <Light x={240} y={40} r={270} c="#ffe2a0" o={0.55} />
  </Backdrop>
);

/** Il prend une lettre, la lit, la range. Deux lettres par boucle. */
const Hero = ({ t }: { t: number }) => {
  const u = cycle(t, 2.5) * 2.5;
  const base: Spot = [240, 212];
  const inTray: Spot = [96, 160];
  const front: Spot = [240, 150];
  const outTray: Spot = [384, 160];
  // La main gauche va au bac, revient au milieu ; la droite prend le relais jusqu'à l'autre bac.
  const a = hold(u, 0, 0.45, 0.6, 1.1) - hold(u, 1.45, 1.6, 2.2, 2.5) * 0;
  const left: Spot = [mix(206, inTray[0], a), mix(168, inTray[1], a) - Math.sin(a * Math.PI) * 26];
  const b = hold(u, 1.4, 1.9, 2.05, 2.5);
  const right: Spot = [mix(274, outTray[0], b), mix(168, outTray[1], b) - Math.sin(b * Math.PI) * 26];
  const carriedLeft = u >= 0.5 && u < 1.25;
  const carriedRight = u >= 1.25 && u < 1.97;
  const drop = clamp((u - 1.97) / 0.35);
  const at1 = clamp((u - 1.1) / 0.15);
  const letter: Spot = carriedLeft
    ? [mix(left[0], front[0], at1), mix(left[1] + 22, front[1] + 20, at1)]
    : carriedRight
      ? [
          mix(front[0], right[0], clamp((u - 1.4) / 0.2)),
          mix(front[1] + 20, right[1] + 22, clamp((u - 1.4) / 0.2)),
        ]
      : u >= 1.97
        ? [outTray[0], outTray[1] + 22 + drop * drop * 34]
        : [inTray[0], inTray[1] + 22 + (1 - at(u, 0, 0.4, 'power2.out')) * 30];
  const look = u < 1.25 ? -a : b;
  /** Tout le corps part avec la main, puis se redresse. */
  const lean = look;
  const swing = (x: number, y: number): Spot => {
    const r = (lean * 7 * Math.PI) / 180;
    return [
      base[0] + lean * 26 + x * Math.cos(r) - y * Math.sin(r),
      base[1] + 2 + x * Math.sin(r) + y * Math.cos(r),
    ];
  };
  return (
    <>
      <Room t={t} />
      <Pool x={240} y={214} w={190} />
      <G
        x={base[0] + lean * 26}
        y={base[1] + 2}
        r={lean * 7}
        s={0.96}
        sy={0.96 + Math.abs(wave(u, 1.25)) * 0.025}
      >
        <Bot t={t} look={look} busy={clamp((u - 0.9) / 0.6) * (u < 2.3 ? 1 : 0)} />
      </G>
      <G x={letter[0]} y={letter[1]} r={u >= 1.97 ? 0 : wave(u, 0.8) * 8}>
        <Letter s={1.15} />
      </G>
      <G x={82} y={184} r={-7}>
        <Letter />
      </G>
      <G x={398} y={186} r={6}>
        <Letter />
      </G>
      <Arm from={swing(-42, -58)} to={left} bend={1} grip={u > 0.45 && u < 1.3 ? 1 : 0.2} />
      <Arm from={swing(42, -58)} to={right} bend={-1} grip={u > 1.3 && u < 1.95 ? 1 : 0.2} />
      <Desk />
      <Tray x={90} f={['#ffc861', '#e49a2c', '#b86e14']} />
      <Tray x={390} f={['#5cc7ae', '#2c9a86', '#17695f']} />
    </>
  );
};

const Magnifier = () => (
  <Grain>
    <R x={-4} y={12} w={8} h={34} r={4} f={['#c98a4c', '#7b441d']} dir="c" />
    <E rx={18} f={SILVER} />
    <E rx={13.5} f={['#d9f6fb', '#8fd0e0']} />
  </Grain>
);
const Wrench = () => (
  <Grain>
    <P d="M-5-4C-16-10-14-26-5-30V-17H5V-30C14-26 16-10 5-4V40C5 47-5 47-5 40Z" f={SILVER} />
  </Grain>
);
const Dates = () => (
  <>
    <Grain>
      <R x={-19} y={-10} w={38} h={42} r={3} f={CREAM} />
      <R x={-19} y={-10} w={38} h={12} r={3} f={RED} />
    </Grain>
    {Array.from({ length: 9 }, (_, i) => (
      <R
        key={i}
        x={-13.5 + (i % 3) * 10}
        y={7 + Math.floor(i / 3) * 8}
        w={6}
        h={5}
        r={1}
        f={i === 4 ? '#d2431f' : '#c9a877'}
      />
    ))}
  </>
);

/** Il choisit la loupe au mur et relit la demande avec. */
const Tools = ({ t }: { t: number }) => {
  const take = at(t, 0.35, 0.7, 'power2.inOut');
  const back = at(t, 1.25, 0.8, 'power2.inOut');
  const scan = clamp((t - 2.05) / 1.9);
  const hung: Spot = [292, 84];
  const held: Spot = [
    238 + (scan % 0.334) * 3 * 46 * (scan > 0 && scan < 1 ? 1 : 0),
    142 + Math.floor(scan * 3) * 9,
  ];
  const hand: Spot = [
    mix(mix(196, hung[0], take), held[0], back),
    mix(mix(176, hung[1] + 26, take), held[1] + 26, back),
  ];
  return (
    <>
      <Room t={t} />
      <Grain soft>
        <R x={232} y={36} w={222} h={104} r={4} f={['#c98a4c', '#a86a32']} />
      </Grain>
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={246 + (i % 12) * 17.6} cy={48 + Math.floor(i / 12) * 20} r={1.5} fill="#6b3a18" />
      ))}
      {[292, 352, 412].map((x) => (
        <L key={x} d={`M${x} 60V66`} c="#3c1c0c" w={3} />
      ))}
      <G x={352} y={96}>
        <Wrench />
      </G>
      <G x={412} y={78}>
        <Dates />
      </G>
      <Pool x={120} y={214} w={190} />
      <G x={120} y={212}>
        <Bot t={t} look={mix(take, 0.75, back)} busy={scan} />
      </G>
      <G x={262} y={164}>
        <Grain>
          <R x={-38} y={-40} w={76} h={84} r={3} f={['#fff6e0', '#eed8ac']} />
        </Grain>
        {[0, 1, 2, 3, 4].map((i) => (
          <L
            key={i}
            d={`M-28 ${-28 + i * 13}h${[34, 54, 48, 54, 30][i]}`}
            c={scan * 5 > i ? '#d2431f' : '#b49a70'}
            w={3}
          />
        ))}
      </G>
      <G x={back > 0 || take > 0.98 ? hand[0] : hung[0]} y={back > 0 || take > 0.98 ? hand[1] - 26 : hung[1]}>
        <Magnifier />
      </G>
      <Arm from={[165, 152]} to={hand} bend={-1} grip={take > 0.95 ? 1 : 0.1} />
      <Desk />
    </>
  );
};

/** Rien ne part sans vous : une main appuie, la lettre est validée. */
const Approve = ({ t }: { t: number }) => {
  const come = at(t, 0.5, 0.8, 'power2.out');
  const press = pulse(t, 1.5, 0.45);
  const ok = at(t, 1.72, 0.45, 'back.out(2)');
  const leave = at(t, 3, 0.8, 'power2.in');
  return (
    <>
      <Room t={t} />
      <Pool x={150} y={214} w={220} />
      <G x={150} y={156}>
        <Letter s={3.1} />
        <G x={52} y={26} s={ok}>
          <Grain>
            <E rx={25} f={['#6fd98c', '#27a457', '#127039']} />
          </Grain>
          <L d="M-11 0L-3 9 12-9" c="#fff" w={6} />
        </G>
      </G>
      <Desk />
      <Pool x={350} y={222} w={150} />
      <G x={350} y={208}>
        <Grain>
          <P d="M-62 10C-62-14 62-14 62 10V18H-62Z" f={['#39474e', '#1b272d']} />
          <G y={press * 9}>
            <P
              d="M-42 2C-42-42 42-42 42 2Z"
              f={ok > 0.5 ? ['#a8f5bb', '#3fc56c', '#178a42'] : ['#7ee095', '#2aa757', '#127039']}
            />
          </G>
          <P d="M-46 4C-46-6 46-6 46 4 46 10-46 10-46 4Z" f={['#54656d', '#28353b']} />
        </Grain>
      </G>
      {ok > 0.1 ? <Light x={350} y={184} r={90} c="#9dffb8" o={0.45 * (1 - leave)} /> : null}
      <G x={mix(470, 352, come) + leave * 120} y={mix(60, 160, come) + press * 11 - leave * 90} s={1.5}>
        <Pointer press={press} />
      </G>
    </>
  );
};

export const agent: Show = {
  title: { fr: 'IA AGENT', en: 'AI AGENT' },
  look: { font: 'righteous', size: 46, f: ['#fff3c8', '#ffc14d', '#f08a24'], edge: '#0a3a3c', spacing: 1 },
  Hero,
  shots: [Tools, Approve],
  frames: [{ w: 320 }, { x: 262, w: 350 }, { x: 255, w: 350 }],
};
