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
  pulse,
  R,
  rnd,
  TAU,
  wave,
} from './kit';
import { Cloud, Programme, Remote, Static, TvSet } from './props';
import type { Show } from './show';

const Sky = ({ t, period = 5 }: { t: number; period?: number }) => (
  <>
    <Backdrop f={['#1a6fc8', '#3fa4e4', '#9fdcf5', '#e8fbe0']}>
      <Light x={240} y={210} r={230} c="#f6ffd8" o={0.7} />
    </Backdrop>
    <G x={70 + wave(t, period) * 7} y={78} s={0.95}>
      <Cloud f={['#ffffff', '#e8f6fd', '#b4d8ee']} />
    </G>
    <G x={424 - wave(t, period, 0.3) * 8} y={104} s={1.15}>
      <Cloud f={['#ffffff', '#e8f6fd', '#b4d8ee']} />
    </G>
    <G x={330 + wave(t, period, 0.5) * 5} y={164} s={0.6} o={0.8}>
      <Cloud f={['#ffffff', '#e8f6fd', '#b4d8ee']} />
    </G>
    <Grain soft>
      <P d="M-40 226C40 176 120 196 190 214 280 178 380 170 520 214V310H-40Z" f={['#5cc45a', '#2f8f4a']} />
      <P
        d="M-40 244C60 200 180 196 260 206 350 204 430 224 520 240V310H-40Z"
        f={['#a4de4a', '#58b43a', '#257a34']}
      />
    </Grain>
  </>
);

/** Bulle de savon : verre fin, reflet, horizon renversé. */
export const Bubble = ({ r }: { r: number }) => (
  <>
    <circle r={r} fill="#dff6ff" opacity={0.16} />
    <circle r={r - 0.6} fill="none" stroke="#f2fcff" strokeWidth={1.2} opacity={0.75} />
    <path
      d={`M${-r * 0.72} ${-r * 0.2}C${-r * 0.6} ${-r * 0.66} ${-r * 0.2} ${-r * 0.8} ${r * 0.12} ${-r * 0.78}`}
      fill="none"
      stroke="#fff"
      strokeWidth={r * 0.13}
      strokeLinecap="round"
      opacity={0.9}
    />
    <path
      d={`M${r * 0.3} ${r * 0.74}C${r * 0.55} ${r * 0.64} ${r * 0.7} ${r * 0.44} ${r * 0.76} ${r * 0.2}`}
      fill="none"
      stroke="#a8f0c0"
      strokeWidth={r * 0.09}
      strokeLinecap="round"
      opacity={0.8}
    />
  </>
);
const Bubbles = ({ t, n = 9 }: { t: number; n?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const k = cycle(t, 5, rnd(i + 2));
      return (
        <G
          key={i}
          x={24 + rnd(i * 7 + 1) * 432 + wave(k, 0.5, rnd(i)) * 9}
          y={mix(236, 40, k)}
          o={Math.min(1, Math.sin(k * Math.PI) * 2.4)}
        >
          <Bubble r={5 + rnd(i + 11) * 11} />
        </G>
      );
    })}
  </>
);

/** L'image saute d'un programme à l'autre : 1,1 s d'image, un peu de neige. */
const Zapping = ({ t }: { t: number }) => {
  const u = cycle(t, 1.25) * 1.25;
  return u < 0.13 ? <Static t={t} /> : <Programme i={Math.floor(cycle(t, 5) * 4)} t={t} />;
};

/** Avion de papier. */
const Plane = () => (
  <>
    <Grain>
      <P d="M30 0L-24-17-13 0Z" f={['#ffffff', '#e4f2fb']} />
      <P d="M30 0L-13 0-18 10Z" f={['#8fb6d0', '#5f8fb2']} />
      <P d="M30 0L-20 17-13 1Z" f={['#f6fcff', '#bfdcee']} />
    </Grain>
    <L d="M29 0L-13 0" c="#4d7fa4" w={0.9} />
  </>
);

/** Le poste sursaute à chaque changement de chaîne ; un avion de papier tourne autour. */
const Hero = ({ t }: { t: number }) => {
  const a = (t / 5) * TAU;
  const place = (angle: number) => ({ x: 240 + Math.cos(angle) * 180, y: 142 + Math.sin(angle) * 46 });
  const depth = Math.sin(a);
  const u = cycle(t, 1.25) * 1.25;
  const hop = pulse(u, 0, 0.46);
  const squash = hop * 0.05 - pulse(u, 0.44, 0.24) * 0.09;
  const lean = hop * (cycle(t, 2.5) < 0.5 ? 1 : -1);
  const [dx, dy] = [-Math.sin(a) * 180, Math.cos(a) * 46];
  const size = 1.05 + depth * 0.3;
  const plane = (
    <>
      {Array.from({ length: 11 }, (_, i) => {
        const p = place(a - 0.2 - i * 0.085);
        return <circle key={i} cx={p.x} cy={p.y} r={2.2 - i * 0.14} fill="#fff" opacity={0.85 - i * 0.07} />;
      })}
      <G
        {...place(a)}
        s={size}
        sx={size * Math.sign(dx || 1) * Math.max(0.35, Math.abs(dx) / 180)}
        r={((Math.atan2(dy, Math.abs(dx) + 60) * 180) / Math.PI) * Math.sign(dx || 1)}
      >
        <Plane />
      </G>
    </>
  );
  return (
    <>
      <Sky t={t} />
      {/* L'herbe se couche et se relève sous le vent. */}
      {Array.from({ length: 46 }, (_, i) => {
        const x = -6 + i * 11 + rnd(i) * 7;
        const h = 14 + rnd(i + 30) * 17;
        const bend = wave(t, 2.5, x / 480) * 8 + 3;
        return (
          <P
            key={i}
            d={`M${x - 3} 274Q${x + bend * 0.3} ${268 - h * 0.6} ${x + bend} ${262 - h}Q${x + 3 + bend * 0.3} ${268 - h * 0.5} ${x + 4} 274Z`}
            f={i % 2 ? ['#c8f56a', '#3f9c2c'] : ['#8fdc48', '#237a2a']}
          />
        );
      })}
      {depth < 0 ? plane : null}
      <Pool x={244} y={226} w={230 - hop * 50} c="#0d3a24" />
      <G
        x={242}
        y={150 - hop * 19}
        r={lean * 6}
        cy={70}
        sy={1.06 * (1 + squash)}
        sx={1.06 * (1 - squash * 0.7)}
      >
        <TvSet t={t} antenna={false}>
          <Zapping t={t} />
        </TvSet>
      </G>
      <Bubbles t={t} />
      {depth >= 0 ? plane : null}
    </>
  );
};

const steps = ['right', 'down', 'right', 'ok'] as const;
const spots = [0, 1, 4, 5, 5];
const Control = ({ t }: { t: number }) => {
  const n = Math.floor(clamp((t - 0.5) / 0.75, 0, 4));
  const u = (t - 0.5) % 0.75;
  const press = t > 0.5 && n < 4 ? steps[n]! : null;
  const k = press ? pulse(u, 0, 0.35) : 0;
  const done = t > 0.5 + 0.75 * 3 + 0.2 ? at(t, 2.95, 0.5, 'power2.out') : 0;
  const spot = spots[t > 0.5 ? Math.min(n + (n < 3 ? 1 : 0), 3) : 0]!;
  return (
    <>
      <Sky t={t} period={4.5} />
      <Pool x={176} y={218} w={230} c="#0d2a24" />
      <G x={174} y={132} s={1.22}>
        <TvSet t={t} antenna={false}>
          <R x={-60} y={-44} w={120} h={88} f={['#174f8c', '#0a2450']} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const [x, y] = [-37 + (i % 3) * 37, -18 + Math.floor(i / 3) * 36];
            const on = i === spot;
            return (
              <G key={i} x={x} y={y} s={on ? 0.31 : 0.26}>
                {on ? <R x={-65} y={-49} w={130} h={98} r={9} f="#ffd05a" /> : null}
                <Programme i={i % 4} t={t} />
              </G>
            );
          })}
          {done > 0 ? (
            <G x={37 * (1 - done)} y={18 * (1 - done)} s={mix(0.31, 1, done)}>
              <Programme i={1} t={t} />
            </G>
          ) : null}
        </TvSet>
      </G>
      <Pool x={392} y={236} w={90} c="#0d3a24" />
      <Bubbles t={t * 1.11} n={6} />
      <G x={388} y={mix(330, 140, at(t, 0, 0.7))} r={-9 + k * 4} s={1.04 - k * 0.03}>
        <Remote press={press} k={k} />
      </G>
    </>
  );
};

const Resume = ({ t }: { t: number }) => {
  const on = at(t, 0.7, 0.4, 'power2.out');
  const bar = mix(0.58, 0.72, at(t, 1.5, 3, 'none'));
  const play = pulse(t, 1.1, 0.9);
  return (
    <>
      <Sky t={t} period={4.5} />
      <Pool x={244} y={226} w={280} c="#0d2a24" />
      <Light x={215} y={130} r={150 * on} c="#bfe6ff" o={0.4} />
      <Bubbles t={t * 1.11} n={7} />
      <G x={246} y={134 - pulse(t, 0.7, 0.5) * 9} s={1.36} r={pulse(t, 0.7, 0.5) * -2}>
        <TvSet t={t} on={on} antenna={false}>
          <Programme i={2} t={t} />
          <R x={-60} y={24} w={120} h={22} f="#0c1a2a" o={0.72} />
          <R x={-46} y={31} w={92} h={4} r={2} f="#7d93a3" />
          <R x={-46} y={31} w={92 * bar} h={4} r={2} f="#ffb52e" />
          <circle cx={-46 + 92 * bar} cy={33} r={4} fill="#fff3d0" />
          <G o={play} s={0.8 + play * 0.4}>
            <E rx={15} f="#0c1a2a" o={0.7} />
            <path d="M-5-8L9 0-5 8Z" fill="#fff3d0" />
          </G>
        </TvSet>
      </G>
    </>
  );
};

export const iptv: Show = {
  title: 'AERO IPTV',
  look: { font: 'audiowide', size: 41, f: ['#ffffff', '#d8f4ff', '#7fcdf2'], edge: '#0b4a94', spacing: 1 },
  Hero,
  shots: [Control, Resume],
  frames: [{ w: 280 }, { x: 266, w: 340 }, { w: 300 }],
};
