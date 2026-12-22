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
  Ground,
  Hand,
  mix,
  pulse,
  Shadow,
  Sky,
  Star,
  TAU,
  wave,
} from './kit';
import type { Show } from './show';

/** Fiole de verre au liquide vivant. */
function Flask({
  t,
  s = 1,
  level = 1,
  face = true,
  id,
}: {
  t: number;
  s?: number;
  level?: number;
  face?: boolean;
  id: string;
}) {
  const body = 'M-44-190V-60L-176 128A56 56 0 0 0-128 212H128A56 56 0 0 0 176 128L44-60V-190Z';
  const y = mix(200, 10, level);
  return (
    <g transform={`scale(${s})`}>
      <clipPath id={id}>
        <path d={body} />
      </clipPath>
      <linearGradient id={`${id}l`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffa3d1" />
        <stop offset="1" stopColor="#b48cf5" />
      </linearGradient>
      <path d={body} fill="#fff" opacity="0.55" />
      <g clipPath={`url(#${id})`}>
        <path
          d={`M-220 ${y + wave(t, 2.5) * 10}Q-110 ${y - 26 * Math.cos((t / 2.5) * TAU)} 0 ${y}T220 ${y - wave(t, 2.5) * 10}V240H-220Z`}
          fill={`url(#${id}l)`}
        />
        {[-90, -30, 40, 100].map((x, i) => {
          const k = cycle(t, 2.5, i * 0.27);
          return (
            <circle
              key={x}
              cx={x}
              cy={mix(200, y, k)}
              r={(10 + i * 3) * Math.sin(k * Math.PI)}
              fill="#fff"
              opacity="0.65"
            />
          );
        })}
      </g>
      <path d={body} fill="none" stroke="#fff" strokeWidth="16" strokeLinejoin="round" />
      <path d={body} fill="none" stroke="#a88fe0" strokeWidth="5" strokeLinejoin="round" opacity="0.5" />
      <path
        d="M-20-160V-54L-120 90"
        fill="none"
        stroke="#fff"
        strokeWidth="16"
        strokeLinecap="round"
        opacity="0.85"
      />
      <G y={-196}>
        <Box w={124} h={38} r={19} c="#e9defd" drop={false} />
      </G>
      {face ? <Eyes gap={100} h={48} dy={104} open={blink(t)} c="#5b3f94" cheeks="#ff8fc0" /> : null}
    </g>
  );
}

const Thumb = ({ t }: { t: number }) => (
  <>
    <Ground c="#efe6ff" y={580} />
    <Shadow x={640} y={640} w={560} c="#6b4bb0" />
    {[0, 1, 2, 3, 4].map((i) => {
      const k = cycle(t, 5, i / 5);
      return (
        <G
          key={i}
          x={640 + wave(t, 2.5, i / 5) * 40 + [0, 90, -100, 60, -50][i]! * k * 3}
          y={mix(200, -90, k)}
          s={mix(0.2, 1.25, Math.sqrt(k))}
          o={clamp(k * 6)}
        >
          <Ball r={66} c={['#ffb1d8', '#a6d8ff', '#ffe08a', '#b9efc9', '#d4c1ff'][i]!} glass />
        </G>
      );
    })}
    <G
      x={640}
      y={398}
      r={wave(t, 2.5) * 4}
      sx={1.32 + wave(t, 1.25) * 0.015}
      sy={1.32 - wave(t, 1.25) * 0.015}
    >
      <Flask t={t} id="fl-thumb" />
    </G>
    <G x={250} y={460 + wave(t, 2.5, 0.3) * 10} r={-10}>
      <Box w={96} h={250} r={46} c="#d9f0ff" gloss={0.3} />
      <G y={48}>
        <Box w={72} h={138} r={34} c="#8fd6f5" gloss={0.4} drop={false} />
      </G>
    </G>
    <G x={1040} y={440 + wave(t, 2.5, 0.6) * 10} r={8}>
      <Box w={96} h={250} r={46} c="#fff3d2" gloss={0.3} />
      <G y={30}>
        <Box w={72} h={170} r={34} c="#ffd36b" gloss={0.4} drop={false} />
      </G>
    </G>
  </>
);

const Try = ({ t }: { t: number }) => {
  const pour = clamp((t - 1) / 1.3);
  const tilt = at(t, 0.8, 0.5, 'power2.out') * (1 - at(t, 2.4, 0.5, 'power2.inOut'));
  return (
    <>
      <Shadow x={560} y={590} w={430} c="#6b4bb0" />
      <G x={560} y={356} r={pulse(t, 2.6, 0.8) * wave(t, 0.25) * 4} s={at(t, 0.3)}>
        <Flask t={t} s={1.05} level={0.35 + pour * 0.65} id="fl-try" />
      </G>
      {tilt > 0.7 ? (
        <path
          d={`M640 120Q590 130 566 170V${mix(180, 380, clamp((t - 1.1) / 0.3))}`}
          fill="none"
          stroke="#8fd6f5"
          strokeWidth="24"
          strokeLinecap="round"
        />
      ) : null}
      <G x={730} y={120} r={-12 - tilt * 72} s={at(t, 0.5)}>
        <Box w={92} h={230} r={44} c="#e3f4ff" gloss={0.3} />
        <G y={44 - tilt * 60}>
          <Box w={68} h={120 - pour * 60} r={32} c="#8fd6f5" gloss={0.4} drop={false} />
        </G>
      </G>
      <G x={560} y={150}>
        <Burst t={t} start={2.7} n={16} reach={350} colors={['#ffa3d1', '#ffe08a', '#a6d8ff', '#fff']} />
      </G>
      {[0, 1, 2].map((i) => (
        <G
          key={i}
          x={[250, 940, 1040][i]}
          y={[230, 420, 230][i]! + wave(t, 2.25, i / 3) * 12}
          s={at(t, 2.9 + i * 0.15, 0.7, 'elastic.out(1,0.5)')}
          r={wave(t, 2.25, i / 3) * 12}
        >
          <Star r={[44, 36, 52][i]} c={['#ffd36b', '#ffa3d1', '#8fd6f5'][i]} />
        </G>
      ))}
    </>
  );
};

const Kinds = ({ t }: { t: number }) => (
  <>
    {[0, 1, 2].map((i) => (
      <G key={i} x={280 + i * 360} y={310 + wave(t, 2.25, i / 3) * 10} s={at(t, 0.35 + i * 0.3, 0.7)}>
        <Shadow y={220} w={260} c="#6b4bb0" o={0.16} />
        <Box w={300} h={300} r={78} c={['#ffd9ec', '#d6edff', '#fff0c6'][i]!} gloss={0.5} />
        {i === 0 ? (
          <G x={wave(t, 1.5) * 40 - 14} y={wave(t, 1.5, 0.25) * 30 - 60} r={wave(t, 1.5, 0.25) * 10}>
            <Hand s={1.2} press={pulse(cycle(t, 1.5) * 1.5, 1, 0.3)} c="#ff9ecb" />
          </G>
        ) : null}
        {i === 1
          ? [0, 1, 2, 3, 4].map((n) => {
              const h = 40 + Math.abs(wave(t, 1.125, n * 0.13)) * 120;
              return (
                <rect
                  key={n}
                  x={-104 + n * 44}
                  y={-h / 2}
                  width={28}
                  height={h}
                  rx={14}
                  fill={['#7cc6f7', '#8f9cf5', '#b48cf5', '#8f9cf5', '#7cc6f7'][n]}
                />
              );
            })
          : null}
        {i === 2 ? (
          <g>
            <Box w={206} h={136} r={34} c="#ffc764" />
            <g transform={`translate(${wave(t, 2.25) * 40} ${-Math.abs(wave(t, 1.125)) * 24 + 10})`}>
              <Ball r={30} c="#ff8fb0" />
            </g>
            <rect x={-80} y={46} width={160} height={9} rx={4.5} fill="#fff" opacity="0.8" />
          </g>
        ) : null}
      </G>
    ))}
  </>
);

const Graduate = ({ t }: { t: number }) => {
  const k = at(t, 1.2, 1.1, 'power2.inOut');
  const pop = at(t, 2.3, 0.7, 'elastic.out(1,0.5)');
  return (
    <>
      <Shadow x={270} y={590} w={330} c="#6b4bb0" />
      <G x={270} y={390} s={at(t, 0.3)}>
        <Flask t={t} s={0.82} id="fl-grad" />
      </G>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <G key={i} x={660 + (i % 3) * 200} y={220 + Math.floor(i / 3) * 190} s={at(t, 0.45 + i * 0.07)}>
          <Box
            w={176}
            h={164 * 0.94}
            r={40}
            c={i === 4 ? '#f3eeff' : ['#bfe6ff', '#ffd9b8', '#c9f2d3', '#ffd0e4', '#fff', '#ffeeb8'][i]!}
            gloss={i === 4 ? 0 : 0.6}
          />
        </G>
      ))}
      <G
        x={mix(270, 860, k)}
        y={mix(190, 410, k) - Math.sin(clamp(k) * Math.PI) * 190}
        s={at(t, 0.8) * (1 - clamp(pop * 1.2))}
      >
        <Ball r={70} c="#ffb1d8" glass>
          <Glyph name="code" s={1.2} w={7} />
        </Ball>
      </G>
      <G x={860} y={410} s={clamp(pop, 0, 1.3) * 1.12}>
        <Box w={176} h={154} r={40} c="#c9aefc" />
        <Glyph name="code" s={1.8} w={7} />
      </G>
      <G x={860} y={410}>
        <Burst t={t} start={2.3} n={16} reach={300} colors={['#ffa3d1', '#ffe08a', '#a6d8ff', '#fff']} />
      </G>
    </>
  );
};

export const lab: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#fbf7ff', '#ebe0ff', '#dccbfb']} />,
  Thumb,
  shots: [Try, Kinds, Graduate],
};
