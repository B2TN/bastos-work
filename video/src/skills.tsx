import {
  at,
  Ball,
  Box,
  clamp,
  G,
  Glyph,
  Ground,
  hop,
  mix,
  Shadow,
  Sky,
  Sparkle,
  TAU,
  wave,
  type GlyphName,
} from './kit';
import type { Show } from './show';

const fields: [GlyphName, string][] = [
  ['globe', '#74bdf7'],
  ['robot', '#66d3bb'],
  ['tv', '#b39cf7'],
  ['pad', '#ffa877'],
  ['window', '#ffcf62'],
];
const Orb = ({ i, r = 80 }: { i: number; r?: number }) => {
  const [icon, c] = fields[i]!;
  return (
    <Ball r={r} c={c}>
      <Glyph name={icon} s={r / (icon === 'pad' ? 56 : 48)} w={5.5} />
    </Ball>
  );
};

const Thumb = ({ t }: { t: number }) => (
  <>
    <Ground c="#fff6d6" y={600} />
    {[0, 1, 2, 3, 4]
      .map((i) => {
        const angle = (t / 5 + i / 5) * TAU;
        return { i, x: Math.sin(angle) * 420, depth: Math.cos(angle) };
      })
      .sort((a, b) => a.depth - b.depth)
      .map(({ i, x, depth }) => {
        const s = mix(0.72, 1.95, (depth + 1) / 2);
        return (
          <g key={i}>
            <Shadow x={640 + x} y={560 + depth * 60} w={190 * s} c="#b08a2e" o={0.2} />
            <G x={640 + x} y={316 + depth * 50 + wave(t, 2.5, i / 5) * 14} s={s}>
              <Orb i={i} r={92} />
            </G>
          </g>
        );
      })}
    <G x={1080} y={130} s={0.7 + wave(t, 2.5) * 0.4}>
      <Sparkle r={52} />
    </G>
    <G x={200} y={120} s={0.7 - wave(t, 2.5) * 0.4}>
      <Sparkle r={42} />
    </G>
  </>
);

const Five = ({ t }: { t: number }) => (
  <>
    {fields.map((_, i) => {
      const start = 0.3 + i * 0.22;
      const drop = at(t, start, 0.9, 'bounce.out');
      const jump = hop(clamp((t - 2.4 - i * 0.14) / 0.55)) * 110;
      return (
        <g key={i} opacity={clamp((t - start) / 0.12)}>
          <Shadow x={200 + i * 220} y={500} w={190} c="#b08a2e" o={0.24 * clamp(drop) * (1 - jump / 200)} />
          <G x={200 + i * 220} y={mix(-150, 372, drop) - jump}>
            <Orb i={i} r={96} />
          </G>
        </g>
      );
    })}
  </>
);

const Projects = ({ t }: { t: number }) => (
  <>
    {fields.map(([, c], i) => {
      const go = 1.1 + i * 0.3;
      const link = at(t, go, 0.45, 'power2.out');
      const pop = at(t, go + 0.3, 0.6);
      const x = 200 + i * 220;
      return (
        <g key={i}>
          {link > 0 ? (
            <path
              d={`M${x} 200V${mix(200, 400, link)}`}
              stroke="#fff"
              strokeWidth="18"
              strokeLinecap="round"
              strokeDasharray="2 30"
            />
          ) : null}
          <G x={x} y={166 + wave(t, 2.25, i / 5) * 7} s={at(t, 0.3 + i * 0.08)}>
            <Orb i={i} r={76} />
          </G>
          <G x={x} y={436} s={pop}>
            <Box w={192} h={140} r={40} c="#e3eaf0" gloss={0} />
            <Box w={174} h={122} r={34} c={c} drop={false} />
            <path d="M-14-26V26L28 0Z" fill="#fff" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />
          </G>
        </g>
      );
    })}
  </>
);

const NoGauge = ({ t }: { t: number }) => {
  const out = at(t, 1.7, 0.6, 'back.in(1.6)');
  return (
    <>
      <Shadow x={640} y={560} w={560} c="#b08a2e" o={0.18} />
      {[0, 1, 2].map((i) => (
        <G
          key={i}
          x={640}
          y={mix(170 + i * 120, 900, clamp(out * 1.2 - i * 0.05))}
          r={out * (i % 2 ? 24 : -24)}
          s={at(t, 0.3 + i * 0.12)}
        >
          <Box w={620} h={74} r={37} c="#ffffff" gloss={0} />
          <rect
            x={-292}
            y={-20}
            width={584 * [0.8, 0.55, 0.92][i]! * at(t, 0.6 + i * 0.12, 0.8, 'power2.out')}
            height={40}
            rx={20}
            fill={fields[i]![1]}
            opacity="0.7"
          />
        </G>
      ))}
      <path
        d="M380 130L900 480"
        stroke="#ff8fa3"
        strokeWidth={34}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - at(t, 1.35, 0.3, 'power2.out')}
        opacity={t > 1.35 ? 1 - clamp((t - 1.9) / 0.3) : 0}
      />
      {fields.map((_, i) => {
        const angle = (i / 5) * TAU - Math.PI / 2 + (t - 2.2) * 0.22;
        const k = at(t, 2.2 + i * 0.08, 0.8);
        return (
          <G key={i} x={640 + Math.cos(angle) * 330 * k} y={310 + Math.sin(angle) * 175 * k} s={k}>
            <Orb i={i} r={80} />
          </G>
        );
      })}
      <G x={640} y={310} s={at(t, 2.5, 0.8, 'elastic.out(1,0.5)')}>
        <Ball r={104} c="#6fd39a">
          <Glyph name="check" s={2.3} w={8} />
        </Ball>
      </G>
    </>
  );
};

export const skills: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#fffdf4', '#fff3cf', '#ffe7ad']} />,
  Thumb,
  shots: [Five, Projects, NoGauge],
};
