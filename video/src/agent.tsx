import {
  at,
  Ball,
  blend,
  blink,
  Box,
  Burst,
  clamp,
  Eyes,
  G,
  Glyph,
  Ground,
  Hand,
  hop,
  mix,
  pulse,
  Shadow,
  Sky,
  TAU,
  wave,
  type GlyphName,
} from './kit';
import type { Show } from './show';

const MINT = '#74dcc6';

/** L'agent : petit robot de plastique blanc, visière menthe. */
export function Robot({
  t,
  s = 1,
  look = 0,
  arms = 0,
  happy = false,
}: {
  t: number;
  s?: number;
  look?: number;
  arms?: number;
  happy?: boolean;
}) {
  return (
    <g transform={`scale(${s})`}>
      {[-1, 1].map((side) => (
        <G key={side} x={side * 92} y={74} r={side * (-18 - arms * 62)}>
          <g transform={`translate(${side * 22} 26)`}>
            <Box w={44} h={92} r={22} c="#dff1f1" gloss={0.4} drop={false} />
          </g>
        </G>
      ))}
      <G y={104}>
        <Box w={170} h={132} r={46} c="#e9f6f6" />
        <circle cy={6} r={23} fill="#fff" />
        <circle cy={6} r={16 + wave(t, 1.25) * 2} fill="#ffb95e" />
      </G>
      <G y={-54} r={look * 5}>
        <path d="M0-112V-146" stroke="#a9ccd2" strokeWidth="10" strokeLinecap="round" />
        <g transform={`translate(0 -156) scale(${1 + wave(t, 1.25) * 0.09})`}>
          <Ball r={19} c="#ffb95e" />
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 142} 0)`}>
            <Box w={34} h={76} r={16} c={MINT} drop={false} />
          </g>
        ))}
        <Box w={270} h={218} r={84} c="#eef8f8" />
        <rect x={-108} y={-62} width={216} height={132} rx={60} fill="#2d6673" />
        <rect x={-108} y={-62} width={216} height={66} rx={52} fill="#fff" opacity="0.12" />
        <Eyes gap={88} h={happy ? 40 : 50} open={blink(t)} dx={look * 20} dy={-4} c="#9ffbea" />
      </G>
    </g>
  );
}

function Token({ icon, c, r = 58 }: { icon: GlyphName; c: string; r?: number }) {
  return (
    <Ball r={r} c={c}>
      <Glyph name={icon} s={r / 50} w={6.5} />
    </Ball>
  );
}

const Letter = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <Box w={128} h={90} r={16} c="#ffffff" gloss={0} />
    <path
      d="M-56-34L0 12 56-34"
      fill="none"
      stroke="#7fc9bd"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const icons: [GlyphName, string][] = [
  ['mail', '#ff9db5'],
  ['calendar', '#7db8f7'],
  ['doc', '#ffc764'],
  ['check', '#6fd39a'],
];

const Thumb = ({ t }: { t: number }) => {
  const orbit = icons.map(([icon, c], i) => {
    const angle = (t / 5 + i / icons.length) * TAU;
    return { icon, c, x: Math.cos(angle) * 390, depth: Math.sin(angle) };
  });
  const draw = (front: boolean) =>
    orbit
      .filter(({ depth }) => depth > 0 === front)
      .map(({ icon, c, x, depth }) => (
        <G key={icon} x={640 + x} y={370 + depth * 120} s={1.25 + depth * 0.45}>
          <Token icon={icon} c={c} r={66} />
        </G>
      ));
  return (
    <>
      <Ground c="#c4f1e6" y={570} />
      <Shadow x={640} y={652} w={420} c="#2b7f78" />
      <ellipse
        cx={640}
        cy={370}
        rx={390}
        ry={120}
        fill="none"
        stroke="#fff"
        strokeWidth={10}
        strokeDasharray="2 34"
        strokeLinecap="round"
        strokeDashoffset={-t * 14.4}
      />
      {draw(false)}
      <G x={640} y={372 + wave(t, 2.5) * 13}>
        <Robot t={t} s={1.42} look={wave(t, 5, 0.25)} arms={0.35 + wave(t, 2.5) * 0.25} />
      </G>
      {draw(true)}
    </>
  );
};

const Read = ({ t }: { t: number }) => {
  const scan = clamp((t - 1.9) / 1.5);
  return (
    <>
      <Shadow x={820} y={560} w={330} c="#2b7f78" />
      <G x={820} y={330 + wave(t, 2.5) * 8}>
        <Robot t={t} s={1.12} look={-1} arms={at(t, 1.5, 0.7) * 0.5} />
      </G>
      {[0, 1, 2].map((i) => {
        const k = at(t, 0.35 + i * 0.32, 0.9, 'power3.out');
        const inHand = i === 2 ? at(t, 1.5, 0.6, 'power2.inOut') : 0;
        return (
          <G
            key={i}
            x={mix(mix(-160, 220 + i * 60, k), 470, inHand)}
            y={mix(190 + i * 130 - hop(clamp(k)) * 70, 330, inHand) + wave(t, 2.5, i * 0.3) * 7}
            r={mix(-20 + i * 9, 0, inHand)}
            s={mix(1.15, 2, inHand)}
          >
            <Letter />
          </G>
        );
      })}
      {scan > 0 && scan < 1 ? (
        <g opacity={Math.sin(scan * Math.PI)}>
          <path
            d={`M720 300L${342} ${250 + Math.abs(wave(scan, 1)) * 150}h256Z`}
            fill="#8ff5e2"
            opacity="0.4"
          />
          <rect
            x={342}
            y={246 + Math.abs(wave(scan, 1)) * 150}
            width={256}
            height={9}
            rx={4.5}
            fill="#2fc4ac"
          />
        </g>
      ) : null}
    </>
  );
};

const Act = ({ t }: { t: number }) => {
  const pick = at(t, 1.5, 0.5);
  const done = at(t, 2.5, 0.5);
  return (
    <>
      <Shadow x={640} y={590} w={330} c="#2b7f78" />
      {icons.slice(0, 3).map(([icon, c], i) => {
        const chosen = i === 1;
        const k = at(t, 0.45 + i * 0.14, 0.6);
        return (
          <G
            key={icon}
            x={640 + (i - 1) * 330}
            y={150 + Math.abs(i - 1) * 60 + wave(t, 2.5, i * 0.33) * 8 - (chosen ? pick * 10 : 0)}
            s={k * (chosen ? 1 + pick * 0.45 : 1 - pick * 0.18)}
            o={chosen ? 1 : 1 - clamp(pick) * 0.45}
          >
            {chosen ? <circle r={mix(60, 92, pick)} fill="#fff" opacity={clamp(pick) * 0.55} /> : null}
            <Token icon={icon} c={c} r={68} />
          </G>
        );
      })}
      <G x={640} y={450}>
        <Robot t={t} s={0.88} arms={0.2 + pick * 0.9} happy={done > 0.5} />
      </G>
      {[0, 1, 2].map((i) => (
        <G key={i} x={1020} y={360 + i * 74} s={at(t, 2.3 + i * 0.28, 0.5)}>
          <Box w={300} h={58} r={29} c="#ffffff" gloss={0} />
          <G x={-116} s={0.9}>
            <Ball r={20} c="#6fd39a">
              <Glyph name="check" s={0.45} w={9} draw={clamp((t - 2.5 - i * 0.28) / 0.3)} />
            </Ball>
          </G>
          <rect x={-78} y={-7} width={[170, 130, 150][i]} height={14} rx={7} fill="#c5dfe0" />
        </G>
      ))}
    </>
  );
};

const Approve = ({ t }: { t: number }) => {
  const press = pulse(t, 2.1, 0.34);
  const ok = at(t, 2.25, 0.6, 'elastic.out(1,0.5)');
  const fly = at(t, 3, 0.9, 'power2.in');
  return (
    <>
      <Shadow x={330} y={560} w={300} c="#2b7f78" />
      <G x={330} y={350 + wave(t, 2.5) * 7 - pulse(t, 2.3, 0.6) * 40}>
        <Robot t={t} s={1} look={1} arms={0.15 + ok * 0.8} happy={ok > 0.5} />
      </G>
      <G x={800} y={320} s={at(t, 0.4, 0.7)} r={-2}>
        <Box w={480} h={370} r={40} c="#ffffff" gloss={0} />
        <G y={-110} x={-150}>
          <Ball r={34} c="#ff9db5">
            <Glyph name="mail" s={0.72} w={7} />
          </Ball>
        </G>
        <rect x={-96} y={-126} width={230} height={18} rx={9} fill="#bfdcdb" />
        <rect x={-96} y={-96} width={150} height={14} rx={7} fill="#dcecec" />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={-190}
            y={-42 + i * 32}
            width={[380, 340, 250][i]! * at(t, 0.8 + i * 0.18, 0.5, 'power2.out')}
            height={14}
            rx={7}
            fill="#dcecec"
          />
        ))}
        <G y={112} s={1 - press * 0.08 + (ok > 0 ? 0 : wave(t, 1.25) * 0.02)}>
          <Box w={300} h={84} r={42} c={blend('#a8d9f3', '#6fd39a', clamp(ok))} />
          <Glyph name="check" s={1.05} w={9} draw={ok > 0 ? 1 : 0.999} />
        </G>
      </G>
      <G x={800} y={432}>
        <Burst t={t} start={2.25} colors={['#ff9db5', '#ffc764', '#7db8f7', '#6fd39a']} reach={330} n={18} />
      </G>
      <G x={mix(800, 1240, fly)} y={mix(220, 20, fly)} r={-12} s={at(t, 2.75, 0.3) * 1.1}>
        <Letter />
      </G>
      <G
        x={mix(1180, 812, at(t, 1.2, 0.8, 'power3.out'))}
        y={mix(640, 440, at(t, 1.2, 0.8, 'power3.out')) + at(t, 2.7, 0.5, 'power2.in') * 330}
      >
        <Hand s={1.25} press={press} c={MINT} />
      </G>
    </>
  );
};

export const agent: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#f2fffb', '#cdf5ea', '#a3e8d8']} />,
  Thumb,
  shots: [Read, Act, Approve],
};
