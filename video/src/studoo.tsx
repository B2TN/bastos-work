import { at, Backdrop, clamp, E, G, Grain, L, Light, mix, P, pulse, R, smooth, TAU, tube, wave } from './kit';
import { BLACK, CREAM, SILVER } from './props';
import type { Show } from './show';

const INK = '#2a3a78';
/** Bureau vu de dessus : planches, lampe à gauche. */
const Desk = () => (
  <Backdrop f={['#a8602f', '#8a4a22', '#5d2d13']}>
    {[36, 98, 160, 222].map((y) => (
      <g key={y}>
        <rect x={-40} y={y} width={560} height={1.6} fill="#2e1407" opacity={0.65} />
        <rect x={-40} y={y + 1.8} width={560} height={0.8} fill="#e0a066" opacity={0.5} />
        <L
          d={`M-20 ${y + 22}C100 ${y + 14} 160 ${y + 32} 300 ${y + 21}S440 ${y + 28} 520 ${y + 20}M-20 ${y + 42}C120 ${y + 50} 260 ${y + 34} 520 ${y + 46}`}
          c="#4d230d"
          w={0.9}
          o={0.4}
        />
      </g>
    ))}
    <Light x={90} y={30} r={300} o={0.5} />
  </Backdrop>
);
const Drop = ({ d, o = 0.5 }: { d: string; o?: number }) => (
  <path d={d} fill="#1c0a04" opacity={o} filter="url(#soft)" transform="translate(5 7)" />
);

const words = (x: number, y: number, n: number, seed: number) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n * 5; i++) {
    pts.push([x + i * 1.9, y + Math.sin(i * 1.9 + seed) * (2.1 + Math.sin(i * 0.7 + seed) * 1.3)]);
  }
  return smooth(pts);
};
const Lines = ({ x }: { x: number }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${x} ${-46 + i * 12}h104`} stroke="#8fb2cf" strokeWidth={0.7} />
    ))}
  </>
);
const Triangle = () => (
  <>
    <L d="M-92 20L-92-24-34 20Z" c={INK} w={1.8} />
    <L d="M-92 12H-84V20" c={INK} w={1.2} />
    <path d="M-92 20L-92-24-34 20Z" fill="#f4c64a" opacity="0.55" />
    <L d={words(-96, -42, 5, 1)} c="#b5342a" w={1.7} />
    <L d={words(-96, 38, 7, 4)} c={INK} w={1.4} />
  </>
);

const Pencil = ({ x, y, r = 34 }: { x: number; y: number; r?: number }) => (
  <G x={x} y={y} r={r}>
    <path d="M4 6L14-8H26V-96H14Z" fill="#1c0a04" opacity="0.4" filter="url(#soft)" />
    <Grain>
      <P d="M0 0L-5.500-15H5.500Z" f={['#f6d9a8', '#d19b5c']} dir="c" />
      <P d="M0 0L-1.800-5H1.800Z" f="#20222c" />
      <R x={-5.5} y={-88} w={11} h={73.5} f={['#ffe07a', '#f0a92a', '#b46a12']} dir="c" />
      <R x={-5.5} y={-95} w={11} h={8} f={SILVER} dir="c" />
      <R x={-5.5} y={-106} w={11} h={12} r={4} f={['#f59aa0', '#c94f5f', '#8f2c40']} dir="c" />
    </Grain>
    <L d="M-1.600-86V-17" c="#fff3c0" w={1.2} o={0.7} />
  </G>
);

const Mug = ({ t }: { t: number }) => (
  <>
    <Drop d="M-27 0A27 27 0 1 0 27 0A27 27 0 1 0-27 0Z" />
    <Grain>
      <P
        d={tube(
          [
            [18, 8],
            [30, 14],
            [43, 20],
          ],
          [9, 8, 9],
        )}
        f={['#e9633c', '#96280f']}
      />
      <E rx={26} f={['#ff8a5c', '#d2431f', '#7d1f0c']} />
      <E rx={20.5} f={['#8a4a22', '#4a220d', '#2a1006']} />
    </Grain>
    {[0, 1].map((i) => (
      <G key={i} r={(t / 5) * 360 + i * 180}>
        <L d="M4-3A9 9 0 0 1-9 8" c="#e9c9a0" w={2} o={0.6} />
      </G>
    ))}
  </>
);
const Headphones = () => (
  <>
    <Drop d="M-34 10A34 34 0 0 1 34 10L44 40H20L24 10A24 24 0 0 0-24 10L-20 40H-44Z" o={0.4} />
    <Grain>
      <P
        d={tube(
          [
            [-32, 18],
            [-30, -16],
            [0, -36],
            [30, -16],
            [32, 18],
          ],
          [8, 9, 10, 9, 8],
        )}
        f={BLACK}
      />
      <R x={-44} y={8} w={20} h={34} r={9} f={['#4fb399', '#2b7d69', '#123f38']} dir="c" />
      <R x={24} y={8} w={20} h={34} r={9} f={['#4fb399', '#2b7d69', '#123f38']} dir="c" />
    </Grain>
    <L d="M-22-24C-12-32 4-34 14-30" c="#fff" w={1.8} o={0.4} />
  </>
);
const Sticky = ({ f, children }: { f: readonly string[]; children?: React.ReactNode }) => (
  <>
    <Drop d="M-20-20H20V22H-20Z" o={0.35} />
    <Grain>
      <P d="M-20-20H20C20-4 21 8 23 20 8 19-6 20-20 20Z" f={f} />
    </Grain>
    {children}
  </>
);

const Notebook = ({ t }: { t: number }) => {
  const rows = [0, 1, 2, 3];
  const flip = at(t, 4.05, 0.9, 'power2.inOut');
  const write = (i: number) => clamp((t - 0.3 - i * 0.8) / 0.65);
  const page = (
    <>
      <Grain soft>
        <P d="M0-58C30-63 80-62 116-58V62C80 58 30 57 0 62Z" f={['#e6cfa0', '#fff6e0', '#fbe9c4']} dir="h" />
      </Grain>
      <Lines x={8} />
      <path d="M20-59V60" stroke="#d8655c" strokeWidth={0.8} />
    </>
  );
  return (
    <>
      <Drop d="M-120-60H120V66H-120Z" />
      <Grain>
        <R x={-121} y={-61} w={242} h={127} r={4} f={['#36508f', '#1c2c5a']} />
      </Grain>
      <Grain soft>
        <P
          d="M0-58C-30-63-80-62-116-58V62C-80 58-30 57 0 62Z"
          f={['#fbe9c4', '#fff6e0', '#dcc190']}
          dir="h"
        />
      </Grain>
      <Lines x={-112} />
      <Triangle />
      {page}
      {/* Au tour de page, l'écriture part avec la feuille. */}
      <g opacity={flip > 0 ? 0 : 1}>
        <rect
          x={25}
          y={-29}
          width={80 * at(t, 2.95, 0.6, 'power1.inOut')}
          height={8}
          fill="#ffd23c"
          opacity="0.7"
        />
        {rows.map((i) => (
          <L key={i} d={words(26, -37 + i * 24, [8, 8, 7, 5][i]!, i * 2)} c={INK} w={1.7} k={write(i)} />
        ))}
      </g>
      {flip > 0 && flip < 1 ? (
        <G
          sx={Math.cos(flip * Math.PI)}
          sy={1 + Math.sin(flip * Math.PI) * 0.05}
          y={-Math.sin(flip * Math.PI) * 5}
        >
          {page}
          {flip < 0.5 ? (
            rows.map((i) => (
              <L key={i} d={words(26, -37 + i * 24, [8, 8, 7, 5][i]!, i * 2)} c={INK} w={1.7} />
            ))
          ) : (
            <g transform="scale(-1 1)">
              <Triangle />
            </g>
          )}
        </G>
      ) : null}
    </>
  );
};

/** Une courbe tracée d'un grand geste sur la page de droite, puis soulignée. */
const PLOT = Array.from({ length: 41 }, (_, i) => {
  const u = i / 40;
  return [18 + u * 90, 30 - Math.sin(u * Math.PI * 2.5 + 0.4) * 30 * (0.55 + u * 0.5) - u * 26] as const;
});
const alongPlot = (k: number) => {
  const u = clamp(k) * 40;
  const n = Math.min(39, Math.floor(u));
  return [mix(PLOT[n]![0], PLOT[n + 1]![0], u - n), mix(PLOT[n]![1], PLOT[n + 1]![1], u - n)] as const;
};
const Sheet = ({ children }: { children?: React.ReactNode }) => (
  <>
    <P d="M0-58C30-63 80-62 116-58V62C80 58 30 57 0 62Z" f={['#e6cfa0', '#fff6e0', '#fbe9c4']} dir="h" />
    <Lines x={8} />
    {children}
  </>
);
const Graph = ({ k = 1, axis = 1 }: { k?: number; axis?: number }) => (
  <>
    <L d="M14-50V52M10 46H110" c={INK} w={2.2} k={axis} />
    <L d={smooth(PLOT)} c="#c8321f" w={4.2} k={k} />
  </>
);

/** Le crayon trace, la feuille tourne, il recommence : deux pages en cinq secondes. */
const Hero = ({ t: time }: { t: number }) => {
  const t = time % 2.5;
  const draw = at(t, 0.25, 1.05, 'power1.inOut');
  const flip = at(t, 1.6, 0.8, 'power2.inOut');
  const away = at(t, 1.35, 0.35, 'power2.out') - at(t, 2.2, 0.3, 'power2.in');
  const [px, py] = alongPlot(draw * (t > 2.05 ? 0 : 1));
  const air = Math.sin(flip * Math.PI);
  return (
    <>
      <Desk />
      <G x={52} y={106 + wave(time, 0.625) * 3} r={-8 + wave(time, 1.25) * 9}>
        <Headphones />
      </G>
      <G x={440} y={96}>
        <Mug t={time * 2} />
      </G>
      <G x={56 + air * 8} y={210 - air * 14} r={-11 - air * 24}>
        <Sticky f={['#ff9f8e', '#e0604f']}>
          <L d={words(-14, -8, 3, 1)} c="#5c1712" w={2} />
          <L d={words(-14, 2, 2, 3)} c="#5c1712" w={2} />
        </Sticky>
      </G>
      <G x={440 - air * 6} y={204 - air * 12} r={9 + air * 22}>
        <Sticky f={['#a7dbb0', '#4c9c78']}>
          <L d="M-10 0L-3 8 11-9" c="#123f2c" w={3.4} />
        </Sticky>
      </G>
      <G x={240} y={158} r={-6 + wave(time, 2.5) * 0.8} s={1.18}>
        <Drop d="M-120-60H120V66H-120Z" />
        <R x={-121} y={-61} w={242} h={127} r={4} f={['#36508f', '#1c2c5a']} />
        <g transform="scale(-1 1)">
          <Sheet />
        </g>
        <g transform="translate(-124 0)">
          <Graph />
        </g>
        <Sheet>{flip > 0 ? null : <Graph k={draw} axis={1} />}</Sheet>
        {flip > 0 && flip < 1 ? (
          <G sx={Math.cos(flip * Math.PI) || 0.01} sy={1 + air * 0.24} y={-air * 16} r={air * -5}>
            <Sheet>
              {flip < 0.5 ? (
                <Graph />
              ) : (
                <g transform="translate(124 0) scale(-1 1)">
                  <Graph />
                </g>
              )}
            </Sheet>
            <P d="M0-58C30-63 80-62 116-58V62C80 58 30 57 0 62Z" f="#6b4a22" o={air * 0.28} />
          </G>
        ) : null}
        {/* La mine suit la courbe : c'est elle qui trace. Elle se lève pendant que la page tourne. */}
        <Pencil x={mix(px, 104, away)} y={mix(py, -34, away)} r={38 + away * 26 + wave(t, 0.5) * 4} />
      </G>
    </>
  );
};

/** Bobine de film, vue de dessus. */
const Reel = ({ t }: { t: number }) => (
  <>
    <Drop d="M-34 0A34 34 0 1 0 34 0A34 34 0 1 0-34 0Z" />
    <Grain>
      <P
        d={tube(
          [
            [20, 26],
            [44, 34],
            [66, 26],
          ],
          [12, 12],
        )}
        f={['#3a2f4e', '#17111f']}
      />
    </Grain>
    <G r={(t / 4.5) * 200}>
      <Grain>
        <E rx={33} f={SILVER} />
        {[0, 1, 2, 3, 4].map((i) => (
          <E
            key={i}
            x={Math.cos((i / 5) * TAU) * 18}
            y={Math.sin((i / 5) * TAU) * 18}
            rx={7.6}
            f={['#5d2d13', '#2a1208']}
          />
        ))}
        <E rx={4.5} f={BLACK} />
      </Grain>
    </G>
  </>
);
const Card = ({ back, s = 1 }: { back: boolean; s?: number }) => (
  <g transform={`scale(${s})`}>
    <Drop d="M-34-23H34V25H-34Z" />
    <Grain>
      <R x={-34} y={-23} w={68} h={46} r={4} f={back ? ['#a7dbb0', '#4c9c78'] : ['#ffe07a', '#e9a02c']} />
    </Grain>
    {back ? (
      <L d="M-13 1L-3 11 16-11" c="#123f2c" w={5} />
    ) : (
      <>
        <L d="M-7-6A8 8 0 1 1 3 3C1 4 0 5 0 8" c="#5c2f08" w={4} />
        <circle cy={15} r={2.6} fill="#5c2f08" />
      </>
    )}
  </g>
);

const Make = ({ t }: { t: number }) => {
  const pop = (i: number) => at(t, 0.7 + i * 0.45, 0.6);
  return (
    <>
      <Desk />
      <G x={240} y={124} r={-2.5} s={0.72 + pulse(t, 0.5, 0.5) * 0.04}>
        <Notebook t={Math.min(3.9, t * 1.05)} />
        <Pencil
          x={30 + ((t * 1.25) % 1) * 74}
          y={-35 + Math.min(3, Math.floor(t * 1.25)) * 24}
          r={36 + wave(t, 0.3) * 5}
        />
      </G>
      <G x={72} y={mix(124, 76, pop(0))} s={pop(0) * 1.1} r={-10}>
        <Sticky f={['#fff0a8', '#f0bd3c']}>
          <L d={words(-14, -9, 3, 1)} c={INK} w={1.6} />
          <L d={words(-14, 0, 3, 5)} c={INK} w={1.6} />
          <L d={words(-14, 9, 2, 3)} c={INK} w={1.6} />
        </Sticky>
      </G>
      <G x={410} y={72} s={pop(1) * 1.15} r={8 + wave(t, 0.9) * 2}>
        <Headphones />
      </G>
      <G x={76} y={176} s={pop(2) * 1.05}>
        <Reel t={t} />
      </G>
      <G x={408} y={176} s={pop(3) * 1.1} r={-7}>
        <Card back={t > 3.2} />
      </G>
    </>
  );
};

const Learn = ({ t }: { t: number }) => {
  const turn = at(t, 1.5, 0.7, 'power2.inOut');
  const lift = Math.sin(turn * Math.PI);
  return (
    <>
      <Desk />
      <G x={66} y={84} s={1.1}>
        <Mug t={t} />
      </G>
      {[3, 2, 1].map((i) => (
        <G key={i} x={240 + i * 5} y={122 + i * 5} r={i * 3.4 - 2}>
          <Grain>
            <R x={-92} y={-62} w={184} h={124} r={9} f={i % 2 ? CREAM : ['#a7cde0', '#5a8fb5']} />
          </Grain>
        </G>
      ))}
      <G
        x={240}
        y={122 - lift * 18}
        r={-3 + lift * 5}
        sx={Math.max(0.03, Math.abs(Math.cos(turn * Math.PI)))}
        s={1 + lift * 0.1}
      >
        <Card back={turn > 0.5} s={2.7} />
      </G>
      <G x={mix(520, 396, at(t, 2.4, 0.7))} y={178} r={14}>
        <Sticky f={['#ff9f8e', '#e0604f']}>
          <path d="M0-13L4-4 13-3 6 3 8 12 0 7-8 12-6 3-13-3-4-4Z" fill="#ffe07a" />
        </Sticky>
      </G>
      <Pencil x={mix(70, 88, at(t, 0.2, 0.8))} y={214} r={64} />
    </>
  );
};

export const studoo: Show = {
  title: 'Studoo',
  look: { font: 'bowlby-one', size: 48, f: ['#fff9d0', '#ffd23c', '#f59a2a'], edge: '#4a1f0a', spacing: 1 },
  Hero,
  shots: [Make, Learn],
  frames: [{ w: 330 }, { x: 236, w: 340 }, { w: 270 }],
};
