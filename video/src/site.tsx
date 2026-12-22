import {
  at,
  Ball,
  Box,
  Burst,
  clamp,
  cycle,
  Eyes,
  G,
  Glyph,
  Hand,
  mix,
  pulse,
  Shadow,
  Sky,
  wave,
} from './kit';
import type { Show } from './show';

const COLORS = ['#ffb9a0', '#a5dcff', '#ffe08a', '#b9efc5', '#d2c0ff', '#ffc0dc'];

const Tile = ({ i, t, w = 250, h = 164 }: { i: number; t: number; w?: number; h?: number }) => (
  <g>
    <Box w={w + 18} h={h + 18} r={50} c="#dfe7ed" gloss={0} />
    <Box w={w} h={h} r={42} c={COLORS[i]!} drop={false} />
    {i === 0 ? (
      <G y={8 + wave(t, 2.5) * 8}>
        <Ball r={42} c="#ff9d7d">
          <Eyes gap={34} h={22} dy={6} />
        </Ball>
      </G>
    ) : null}
    {i === 1 ? (
      <path
        d={`M-86 40Q-43 ${20 + wave(t, 2.5) * 30} 0 40T86 40`}
        fill="none"
        stroke="#fff"
        strokeWidth="18"
        strokeLinecap="round"
      />
    ) : null}
    {i === 2 ? (
      <G r={t * 72}>
        <Glyph name="globe" s={1.7} w={6} />
      </G>
    ) : null}
    {i === 3
      ? [0, 1, 2].map((n) => (
          <circle
            key={n}
            cx={(n - 1) * 62}
            cy={10 - Math.abs(wave(t, 1.25, n / 6)) * 34}
            r={22}
            fill="#fff"
            opacity="0.9"
          />
        ))
      : null}
    {i === 4 ? (
      <G s={1.7 + wave(t, 1.25) * 0.1}>
        <Glyph name="pad" />
      </G>
    ) : null}
    {i === 5 ? (
      <G r={wave(t, 2.5) * 12}>
        <Glyph name="note" s={1.8} w={6} />
      </G>
    ) : null}
  </g>
);

const Bar = ({ y = 0 }: { y?: number }) => (
  <g transform={`translate(0 ${y})`}>
    <path
      d="M-20 590H270C400 590 400 650 520 650H760C880 650 880 590 1010 590H1300V760H-20Z"
      fill="#eaf0f4"
    />
    <path
      d="M-20 590H270C400 590 400 650 520 650H760C880 650 880 590 1010 590H1300"
      fill="none"
      stroke="#9fdcf6"
      strokeWidth="10"
    />
    <G x={130} y={660}>
      <Ball r={46} c="#f4f8fb" />
    </G>
    <G x={1150} y={660}>
      <Ball r={46} c="#a8e2fa" />
    </G>
  </g>
);

const Thumb = ({ t }: { t: number }) => {
  const stops = [0, 1, 5, 4, 3];
  const spot = (i: number) => ({ x: 640 + ((i % 3) - 1) * 345, y: 190 + Math.floor(i / 3) * 235 });
  const n = Math.floor(cycle(t, 5) * 5);
  const k = at(cycle(t, 5) * 5 - n, 0, 0.55, 'power3.inOut');
  const a = spot(stops[n]!);
  const b = spot(stops[(n + 1) % 5]!);
  const [x, y] = [mix(a.x, b.x, k), mix(a.y, b.y, k)];
  return (
    <>
      <Bar y={40} />
      {COLORS.map((_, i) => {
        const at2 = spot(i);
        const near = clamp(1 - Math.hypot(at2.x - x, at2.y - y) / 230);
        return (
          <G key={i} x={at2.x} y={at2.y} s={1.12 + near * 0.13}>
            {near > 0.02 ? (
              <rect x={-146} y={-103} width={292} height={206} rx={58} fill="#3fc0f3" opacity={near} />
            ) : null}
            <Tile i={i} t={t} w={272} h={184} />
          </G>
        );
      })}
      <G x={x + 30} y={y + 26}>
        <Hand s={1.75} press={pulse(cycle(t, 5) * 5 - n, 0.6, 0.3)} />
      </G>
    </>
  );
};

const Menu = ({ t }: { t: number }) => (
  <>
    <Shadow x={640} y={574} w={900} o={0.18} />
    <G x={640} y={308} s={at(t, 0.25, 0.6)}>
      <Box w={940} h={500} r={56} c="#f7fafc" gloss={0} />
      <G y={-222}>
        {['#ff9d8a', '#ffd36b', '#8fdcae'].map((c, i) => (
          <circle key={c} cx={-420 + i * 34} r={11} fill={c} />
        ))}
        <rect x={-270} y={-13} width={540} height={26} rx={13} fill="#e2eaf0" />
      </G>
    </G>
    {COLORS.map((_, i) => (
      <G
        key={i}
        x={640 + ((i % 3) - 1) * 285}
        y={236 + Math.floor(i / 3) * 196}
        s={at(t, 0.8 + i * 0.12, 0.6) * (1 + pulse(t, 2.2 + i * 0.2, 0.5) * 0.12)}
      >
        <Tile i={i} t={t} w={232} h={148} />
      </G>
    ))}
  </>
);

const Drawn = ({ t }: { t: number }) => {
  const draw = clamp((t - 0.7) / 1.3);
  const fill = at(t, 2, 0.7, 'elastic.out(1,0.6)');
  return (
    <>
      <G x={410} y={310}>
        <G s={at(t, 0.3)}>
          <Box w={480} h={350} r={60} c="#ffffff" gloss={0} />
        </G>
        <rect
          x={-170}
          y={-110}
          width={340}
          height={220}
          rx={62}
          fill="none"
          stroke="#3fc0f3"
          strokeWidth={9}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - draw}
          opacity={draw > 0 ? 1 : 0}
        />
        {[
          [-170, -110],
          [170, -110],
          [170, 110],
          [-170, 110],
        ].map(([x, y], i) => (
          <rect
            key={i}
            x={x! - 12}
            y={y! - 12}
            width={24}
            height={24}
            rx={6}
            fill="#fff"
            stroke="#3fc0f3"
            strokeWidth={6}
            opacity={clamp((t - 0.7 - i * 0.28) / 0.1) * (1 - clamp(fill))}
          />
        ))}
        <G s={fill * 1.3}>
          <Tile i={0} t={t} w={250} h={164} />
        </G>
        <Burst t={t} start={2.05} n={14} reach={300} colors={['#ffb9a0', '#a5dcff', '#ffe08a', '#fff']} />
      </G>
      <G x={930} y={310} s={at(t, 0.45)} r={2}>
        <Box w={430} h={350} r={50} c="#6f86b8" gloss={0.2} />
        {[
          [0, 150, 0],
          [34, 220, 1],
          [34, 130, 2],
          [68, 190, 3],
          [34, 90, 4],
          [0, 120, 5],
        ].map(([x, w, i]) => (
          <rect
            key={i}
            x={-170 + x!}
            y={-126 + i! * 44}
            width={w! * at(t, 0.8 + i! * 0.28, 0.4, 'power2.out')}
            height={20}
            rx={10}
            fill={COLORS[i!]}
          />
        ))}
      </G>
      <G
        x={mix(300, 560, draw)}
        y={mix(200, 420, draw) + at(t, 2.1, 0.5, 'power2.in') * 460}
        o={clamp((t - 0.6) / 0.15)}
      >
        <Hand s={1.2} />
      </G>
    </>
  );
};

const Input = ({ t }: { t: number }) => {
  const beats = [1, 1.7, 2.4, 3.1];
  const n = beats.filter((b) => t >= b).length;
  const slot = [0, 1, 2, 1, 0];
  const x = mix(slot[Math.max(0, n - 1)]!, slot[n]!, n ? at(t, beats[n - 1]!, 0.35) : 1);
  const push = Math.max(...beats.map((b) => pulse(t, b - 0.08, 0.26)));
  const right = n === 0 || t < 2.35;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const near = clamp(1 - Math.abs(i - x));
        return (
          <G key={i} x={300 + i * 340} y={200} s={at(t, 0.3 + i * 0.1) * (1 + near * 0.16)}>
            {near > 0.02 ? (
              <rect x={-142} y={-99} width={284} height={198} rx={58} fill="#3fc0f3" opacity={near} />
            ) : null}
            <Tile i={i} t={t} />
          </G>
        );
      })}
      <G x={330} y={452} s={at(t, 0.5)}>
        {[
          [-1, 0],
          [0, 0],
          [1, 0],
          [0, -1],
        ].map(([kx, ky], i) => {
          const hot = (right ? i === 2 : i === 0) ? push : 0;
          return (
            <G key={i} x={kx! * 100} y={ky! * 84 + 44 + hot * 9}>
              <Box w={90} h={76} r={22} c={hot > 0.05 ? '#8fdcfb' : '#ffffff'} gloss={0.3} drop={hot < 0.3} />
              <path
                d={['M10-14L-8 0 10 14', 'M-14-7L0 10 14-7', 'M-10-14L8 0-10 14', 'M-14 7L0-10 14 7'][i]}
                fill="none"
                stroke="#6a8aa3"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </G>
          );
        })}
      </G>
      <G x={660} y={470} s={at(t, 0.65)}>
        <Box w={124} h={176} r={60} c="#ffffff" gloss={0.4} />
        <path d="M0-86V-20M-60-18H60" stroke="#c9d6e0" strokeWidth="6" />
        <rect x={-9} y={-64} width={18} height={36} rx={9} fill="#3fc0f3" />
      </G>
      <G x={960} y={466} s={at(t, 0.8)}>
        <Box w={130} h={210} r={34} c="#6f86b8" gloss={0.2} />
        <rect x={-52} y={-82} width={104} height={162} rx={16} fill="#e6f6ff" />
        <circle r={16 + push * 34} fill="#3fc0f3" opacity={0.7 - push * 0.4} />
        <G x={6} y={8}>
          <Hand s={0.95} press={push} />
        </G>
      </G>
    </>
  );
};

export const site: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#fbfeff', '#e4f5fd', '#c9eafa']} />,
  Thumb,
  shots: [Menu, Drawn, Input],
};
