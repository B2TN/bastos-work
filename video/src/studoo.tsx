import {
  at,
  Ball,
  blink,
  Box,
  Burst,
  clamp,
  cycle,
  Eyes,
  G,
  Glyph,
  hop,
  mix,
  Shadow,
  Star,
  tint,
  wave,
  W,
  H,
  type GlyphName,
} from './kit';
import type { Show } from './show';

const INK = '#4a5f8f';
const Paper = () => (
  <>
    <linearGradient id="paper" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#fffdf6" />
      <stop offset="1" stopColor="#fff3dc" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#paper)" />
    <g stroke="#c9dcf3" strokeWidth="3">
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d={`M${i * 66 + 12} 0V720`} />
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={`M0 ${i * 66 + 30}H1280`} />
      ))}
    </g>
    <path d="M144 0V720" stroke="#ffb3c4" strokeWidth="6" />
  </>
);

/** Post-it vivant, coin plié. */
const Note = ({
  c,
  t,
  s = 1,
  look = 0,
  face = true,
  children,
}: {
  c: string;
  t: number;
  s?: number;
  look?: number;
  face?: boolean;
  children?: React.ReactNode;
}) => (
  <g transform={`scale(${s})`}>
    <path d="M-124-112H128V96L88 142H-120Z" fill={INK} opacity="0.14" transform="translate(8 14)" />
    <linearGradient id={`n${c.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor={tint(c, 0.45)} />
      <stop offset="1" stopColor={c} />
    </linearGradient>
    <path
      d="M-112-126H112A16 16 0 0 1 128-110V86L82 130H-112A16 16 0 0 1-128 114V-110A16 16 0 0 1-112-126Z"
      fill={`url(#n${c.slice(1)})`}
    />
    <path d="M128 86H98A16 16 0 0 0 82 102V130Z" fill={tint(c, 0.6)} />
    <rect x={-46} y={-146} width={92} height={36} rx={6} fill="#fff" opacity="0.75" />
    {face ? <Eyes gap={92} h={54} open={blink(t)} dx={look * 14} dy={-14} c={INK} cheeks="#ff7fa5" /> : null}
    {children}
  </g>
);

const Pencil = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s}) rotate(32)`}>
    <path d="M0 0L-22-54H22Z" fill="#ffe3bd" />
    <path d="M0 0L-8-20H8Z" fill={INK} />
    <rect x={-22} y={-230} width={44} height={178} fill="#ffc94d" />
    <rect x={-22} y={-230} width={15} height={178} fill="#ffdf8f" />
    <rect x={-22} y={-256} width={44} height={28} fill="#c5d6e6" />
    <rect x={-22} y={-292} width={44} height={42} rx={14} fill="#ff9db5" />
  </g>
);

const LINE =
  'M0 0C20-46 48-46 44 0S72 30 92-10s34-34 40 0 24 34 48-8 40-34 44 0 28 26 44 0 26-52 52-52-16 62 12 62 34-40 60-40 14 46 42 46 34-24 56-32';

const Write = ({ k, x, y, s = 1 }: { k: number; x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d={LINE}
      pathLength={1}
      fill="none"
      stroke={INK}
      strokeWidth={13}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - k}
      opacity={k > 0.002 ? 1 : 0}
    />
  </g>
);

/** Fiche qui se retourne : question, puis réponse. */
const Flash = ({ turn, s = 1 }: { turn: number; s?: number }) => {
  const back = Math.cos(turn * Math.PI) < 0;
  return (
    <G sx={Math.max(0.03, Math.abs(Math.cos(turn * Math.PI))) * s} sy={s}>
      <Box w={330} h={226} r={36} c={back ? '#8fe0a6' : '#ffe07a'} />
      {back ? (
        <Glyph name="check" s={3} w={8} />
      ) : (
        <>
          <path
            d="M-32-22a33 33 0 1 1 46 31c-13 6-14 12-14 21"
            fill="none"
            stroke={INK}
            strokeWidth="17"
            strokeLinecap="round"
          />
          <circle cy={62} r={11} fill={INK} />
        </>
      )}
    </G>
  );
};

const Thumb = ({ t }: { t: number }) => {
  const write = clamp((cycle(t, 5) * 5) / 2.6);
  const gone = clamp((cycle(t, 5) * 5 - 4.4) / 0.5);
  const turn = at(t, 1, 0.8, 'power2.inOut') + at(t, 3.6, 0.8, 'power2.inOut');
  return (
    <>
      <G x={470} y={300 + wave(t, 2.5) * 12} r={-6 + wave(t, 5) * 3}>
        <Note c="#ff9ecb" t={t} s={1.55} look={wave(t, 5, 0.1)} />
      </G>
      <G x={900} y={266 + wave(t, 2.5, 0.4) * 10} r={7}>
        <G x={22} y={20} r={6}>
          <Box w={330} h={226} r={36} c="#a9d4ff" gloss={0.3} />
        </G>
        <Flash turn={turn} s={1.05 + Math.sin((turn % 1) * Math.PI) * 0.12} />
      </G>
      <g opacity={1 - gone}>
        <rect
          x={350}
          y={556}
          width={620 * at(t, 2.7, 0.9, 'power2.inOut')}
          height={62}
          rx={14}
          fill="#ffe873"
          opacity="0.8"
        />
        <Write k={write} x={360} y={600} s={1.18} />
      </g>
      <G
        x={mix(360 + write * 600, 360, at(t, 4.3, 0.7, 'power2.inOut'))}
        y={
          590 +
          (write < 1 ? wave(t, 0.5) * 14 : 0) -
          at(t, 2.6, 0.4) * 24 * (1 - at(t, 4.6, 0.4, 'power2.inOut'))
        }
      >
        <Pencil s={0.86} />
      </G>
    </>
  );
};

const Listen = ({ t }: { t: number }) => (
  <>
    <G x={330} y={320} s={at(t, 0.35)}>
      {[0, 1, 2].map((i) => {
        const k = cycle(t, 1.5, i / 3);
        return (
          <circle
            key={i}
            r={110 + k * 130}
            fill="none"
            stroke="#ff9ecb"
            strokeWidth={14}
            opacity={(1 - k) * 0.6}
          />
        );
      })}
      <Ball r={122} c="#ff9ecb">
        <Glyph name="mic" s={2.5} w={6} />
      </Ball>
    </G>
    {Array.from({ length: 6 }, (_, i) => {
      const h = 40 + Math.abs(wave(t, 0.9, i * 0.17)) * 90;
      return (
        <rect
          key={i}
          x={500 + i * 32}
          y={320 - h / 2}
          width={18}
          height={h}
          rx={9}
          fill={['#ffc94d', '#8fe0a6', '#a9d4ff'][i % 3]}
          opacity={at(t, 0.8 + i * 0.05, 0.3)}
        />
      );
    })}
    <G x={930} y={310} r={3} s={at(t, 0.55, 0.7)}>
      <Shadow y={250} w={440} o={0.18} />
      <Box w={420} h={450} r={34} c="#ffffff" gloss={0} />
      {[0, 1, 2, 3].map((i) => (
        <Write
          key={i}
          k={at(t, 1.1 + i * 0.6, 0.75, 'power1.inOut')}
          x={-165}
          y={-130 + i * 92}
          s={[0.66, 0.6, 0.64, 0.4][i]}
        />
      ))}
    </G>
  </>
);

const tools: [GlyphName, string, string][] = [
  ['doc', '#ff9ecb', '#fff'],
  ['headphones', '#8fd0ff', '#fff'],
  ['film', '#b9a4f5', '#fff'],
  ['pencil', '#8fe0a6', '#fff'],
];
const Make = ({ t }: { t: number }) => (
  <>
    <G x={640} y={330} s={at(t, 0.3) * (1 + Math.sin(clamp((t - 0.9) / 0.4) * Math.PI) * 0.12)}>
      <Note c="#ffe07a" t={t} s={1.05} look={wave(t, 2.25)} />
    </G>
    {tools.map(([icon, c], i) => {
      const k = at(t, 1 + i * 0.26, 0.8);
      const arc = clamp((t - 1 - i * 0.26) / 0.8);
      const x = [-420, -250, 250, 420][i]!;
      const y = [90, -150, -150, 90][i]!;
      return (
        <G
          key={icon}
          x={640 + x * k}
          y={310 + y * k - hop(arc) * 60 + wave(t, 2.25, i / 4) * 8}
          s={k}
          r={(i - 1.5) * 5 * k}
        >
          <Box w={190} h={190} r={48} c={c} />
          <Glyph name={icon} s={2.1} w={6} />
        </G>
      );
    })}
  </>
);

const Learn = ({ t }: { t: number }) => {
  const turn = at(t, 1.5, 0.75, 'power2.inOut');
  return (
    <>
      <G
        x={900}
        y={330 + wave(t, 2.25) * 8 - Math.sin(clamp((t - 2.1) / 0.5) * Math.PI) * 60}
        r={5}
        s={at(t, 0.5)}
      >
        <Note c="#ff9ecb" t={t} s={1.1} look={-1} />
      </G>
      <G x={460} y={310} r={-4}>
        <G x={24} y={26} r={8} s={at(t, 0.5)}>
          <Box w={330} h={226} r={36} c="#a9d4ff" gloss={0.3} />
        </G>
        <G s={at(t, 0.35)}>
          <Flash turn={turn} s={1.35} />
        </G>
        <Burst t={t} start={2.1} colors={['#ff9ecb', '#ffc94d', '#8fd0ff', '#8fe0a6']} reach={340} n={18} />
      </G>
      {[0, 1, 2].map((i) => (
        <G
          key={i}
          x={330 + i * 130}
          y={104 - (i === 1 ? 16 : 0)}
          s={at(t, 2.3 + i * 0.2, 0.6, 'elastic.out(1,0.5)')}
          r={(i - 1) * 10}
        >
          <Star r={42} c="#ffc94d" />
        </G>
      ))}
    </>
  );
};

export const studoo: Show = { sky: () => <Paper />, Thumb, shots: [Listen, Make, Learn] };
