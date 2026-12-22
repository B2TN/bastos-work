import { at, Backdrop, clamp, cycle, E, G, Grain, L, Light, mix, P, Pool, pulse, R, TAU, wave } from './kit';
import { Cloud, Programme, Remote, Static, TvSet } from './props';
import type { Show } from './show';

const Sky = ({ t, period = 5 }: { t: number; period?: number }) => (
  <>
    <Backdrop f={['#122a68', '#2566ae', '#64b0d3', '#f8cf95']}>
      <Light x={240} y={210} r={230} c="#ffe6b0" o={0.55} />
    </Backdrop>
    <G x={70 + wave(t, period) * 7} y={78} s={0.95}>
      <Cloud />
    </G>
    <G x={424 - wave(t, period, 0.3) * 8} y={104} s={1.15}>
      <Cloud />
    </G>
    <G x={330 + wave(t, period, 0.5) * 5} y={164} s={0.6} o={0.8}>
      <Cloud />
    </G>
    <Grain soft>
      <P d="M-40 226C40 176 120 196 190 214 280 178 380 170 520 214V310H-40Z" f={['#3f8a7d', '#1f4f5c']} />
      <P
        d="M-40 244C60 200 180 196 260 206 350 204 430 224 520 240V310H-40Z"
        f={['#7dab4c', '#3e7a45', '#173f3a']}
      />
    </Grain>
  </>
);

/** Avion de papier. */
const Plane = () => (
  <>
    <Grain>
      <P d="M30 0L-24-17-13 0Z" f={['#fffdf2', '#f1dcb8']} />
      <P d="M30 0L-13 0-18 10Z" f={['#c49a72', '#8f6350']} />
      <P d="M30 0L-20 17-13 1Z" f={['#fff4da', '#dcb888']} />
    </Grain>
    <L d="M29 0L-13 0" c="#8a5b3e" w={0.8} />
  </>
);

/** L'image saute d'un programme à l'autre : 1,1 s d'image, un peu de neige. */
const Zapping = ({ t }: { t: number }) => {
  const u = cycle(t, 1.25) * 1.25;
  return u < 0.13 ? <Static t={t} /> : <Programme i={Math.floor(cycle(t, 5) * 4)} t={t} />;
};

const Hero = ({ t }: { t: number }) => {
  const a = (t / 5) * TAU;
  const place = (angle: number) => ({ x: 240 + Math.cos(angle) * 178, y: 146 + Math.sin(angle) * 44 });
  const depth = Math.sin(a);
  // Le poste sursaute à chaque changement de chaîne.
  const u = cycle(t, 1.25) * 1.25;
  const hop = pulse(u, 0, 0.46);
  const squash = hop * 0.05 - pulse(u, 0.44, 0.24) * 0.09;
  const lean = hop * (cycle(t, 2.5) < 0.5 ? 1 : -1);
  const dy = Math.cos(a) * 44;
  const dx = -Math.sin(a) * 178;
  const plane = (
    <>
      {Array.from({ length: 11 }, (_, i) => {
        const p = place(a - 0.2 - i * 0.085);
        return (
          <circle key={i} cx={p.x} cy={p.y} r={1.9 - i * 0.12} fill="#fff6df" opacity={0.85 - i * 0.07} />
        );
      })}
      <G
        {...place(a)}
        s={1.02 + depth * 0.3}
        sx={(1.02 + depth * 0.3) * Math.sign(dx || 1) * Math.max(0.35, Math.abs(dx) / 178)}
        r={((Math.atan2(dy, Math.abs(dx) + 60) * 180) / Math.PI) * Math.sign(dx || 1)}
      >
        <Plane />
      </G>
    </>
  );
  return (
    <>
      <Sky t={t} />
      {depth < 0 ? plane : null}
      <Pool x={244} y={220} w={220} c="#0d2a24" />
      <G x={242} y={148 - hop * 17} r={lean * 5} cy={70} sy={1 + squash} sx={1 - squash * 0.7}>
        <TvSet t={t} antenna={false}>
          <Zapping t={t} />
        </TvSet>
      </G>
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
      <G x={386} y={mix(330, 142, at(t, 0, 0.6))} r={-13 + k * 1.5} s={1.05}>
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
      <G x={246} y={134} s={1.42}>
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
  look: {
    font: 'Audiowide',
    size: 40,
    f: ['#ffffff', '#bfe9fb', '#4fa9de'],
    edge: '#0c2f6e',
    spacing: 1,
    y: 50,
  },
  Hero,
  shots: [Control, Resume],
};
