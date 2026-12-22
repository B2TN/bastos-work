import {
  at,
  Ball,
  blink,
  Box,
  Burst,
  clamp,
  Cloud,
  cycle,
  Eyes,
  G,
  Glyph,
  hop,
  mix,
  pulse,
  Shadow,
  Sky,
  wave,
} from './kit';
import type { Show } from './show';

const ORANGE = '#ff9d6e';
const TEAL = '#6fd3cf';

/** Robot fait de blocs. `apart` écarte ses pièces, `kick` fait reculer son canon. */
export function Block({
  t,
  c,
  s = 1,
  flip = false,
  apart = 0,
  kick = 0,
  step = 0,
  coat = c,
}: {
  t: number;
  c: string;
  s?: number;
  flip?: boolean;
  apart?: number;
  kick?: number;
  step?: number;
  coat?: string;
}) {
  const leg = wave(step, 1) * 16;
  return (
    <g transform={`scale(${flip ? -s : s} ${s})`}>
      {[-1, 1].map((side) => (
        <G key={side} x={side * 52} y={150 + apart * 90 - Math.max(0, side * leg)}>
          <Box w={78} h={92} r={18} c={side < 0 ? '#e6ecf5' : '#f5f8fc'} gloss={0.4} />
          <G y={52}>
            <Box w={94} h={40} r={16} c={c} drop={false} />
          </G>
        </G>
      ))}
      <G x={-124 - apart * 120} y={20 + leg * 0.6}>
        <Box w={66} h={128} r={22} c="#eef3f9" gloss={0.4} />
        <G y={-46}>
          <Box w={86} h={64} r={20} c={coat} drop={false} />
        </G>
      </G>
      <G y={24}>
        <Box w={200} h={164} r={30} c={coat} />
        <G y={14}>
          <Box w={92} h={60} r={18} c="#ffffff" gloss={0} drop={false} />
          <circle r={16} fill={c} />
        </G>
      </G>
      <G x={124 + apart * 120} y={14 - leg * 0.6}>
        <G y={-40}>
          <Box w={86} h={64} r={20} c={coat} drop={false} />
        </G>
        <G x={44 - kick * 34} y={24}>
          <Box w={156} h={58} r={24} c="#eef3f9" gloss={0.5} />
          <G x={74}>
            <Box w={34} h={74} r={14} c="#ffd87a" drop={false} />
          </G>
        </G>
      </G>
      <G y={-118 - apart * 90}>
        <path d="M0-60V-96" stroke="#c9d6e6" strokeWidth="16" strokeLinecap="round" />
        <G y={-108}>
          <Ball r={24} c="#ffd87a" />
        </G>
        {[-1, 1].map((side) => (
          <G key={side} x={side * 88}>
            <Box w={30} h={62} r={14} c={coat} drop={false} />
          </G>
        ))}
        <Box w={168} h={136} r={34} c="#f8fbff" />
        <rect x={-66} y={-30} width={132} height={68} rx={26} fill="#5a6f9e" />
        <Eyes gap={58} h={34} open={blink(t)} dx={8} dy={4} c="#fff3b8" smile={false} />
      </G>
    </g>
  );
}

const Stage = ({ y = 540 }: { y?: number }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => (
      <G key={i} x={i * 160} y={y + 96 + [0, -26, 0, 18, 0, 18, 0, -26, 0][i]!}>
        <Box w={156} h={190} r={26} c={['#ffd9bd', '#ffe7c4', '#d6f0e6'][i % 3]!} gloss={0.45} drop={false} />
      </G>
    ))}
  </>
);

const Backdrop = ({ t, period }: { t: number; period: number }) => (
  <>
    <G x={230 + wave(t, period) * 30} y={140}>
      <Cloud s={1.1} o={0.9} />
    </G>
    <G x={1060 - wave(t, period) * 30} y={110}>
      <Cloud s={0.9} o={0.9} />
    </G>
  </>
);

const Thumb = ({ t }: { t: number }) => {
  const beat = cycle(t, 2.5) * 2.5;
  const shot = (delay: number) => clamp((beat - delay) / 0.55);
  const one = shot(0.4);
  const two = shot(1.6);
  const jumpA = hop(clamp((beat - 1.75) / 0.65)) * 130;
  const jumpB = hop(clamp((beat - 0.55) / 0.65)) * 130;
  return (
    <>
      <Backdrop t={t} period={5} />
      <Stage y={590} />
      <Shadow x={290} y={600} w={300} c="#a4572c" />
      <Shadow x={990} y={600} w={300} c="#2d7674" />
      <G x={290} y={410 - jumpA}>
        <Block t={t} c={ORANGE} s={1.06} kick={pulse(beat, 0.32, 0.35)} />
      </G>
      <G x={990} y={410 - jumpB}>
        <Block t={t + 0.7} c={TEAL} s={1.06} flip kick={pulse(beat, 1.52, 0.35)} />
      </G>
      {one > 0 && one < 1 ? (
        <G x={mix(530, 1330, one)} y={436}>
          <Ball r={42} c="#ffd45e" />
        </G>
      ) : null}
      {two > 0 && two < 1 ? (
        <G x={mix(750, -50, two)} y={436}>
          <Ball r={42} c="#ff9dc0" />
        </G>
      ) : null}
      <G x={535} y={436}>
        <Burst t={beat} start={0.36} n={8} reach={90} colors={['#fff', '#ffd45e']} />
      </G>
      <G x={745} y={436}>
        <Burst t={beat} start={1.56} n={8} reach={90} colors={['#fff', '#ff9dc0']} />
      </G>
    </>
  );
};

const Pilot = ({ t }: { t: number }) => {
  const apart = (1 - at(t, 1.1, 0.8, 'back.out(1.4)')) * 1;
  const wake = hop(clamp((t - 2.3) / 0.6)) * 90;
  return (
    <>
      <Backdrop t={t} period={4.5} />
      <Shadow x={640} y={588} w={380} c="#a4572c" />
      <circle cx={640} cy={320} r={260 * at(t, 1.6, 0.6)} fill="#fff" opacity="0.4" />
      <G x={640} y={356 - wake} s={at(t, 0.3, 0.6)}>
        <Block
          t={t}
          c={ORANGE}
          s={1.1}
          apart={apart}
          step={t > 2.9 ? (t - 2.9) * 1.4 : 0}
          kick={pulse(t, 3.3, 0.3)}
        />
      </G>
      <G x={640} y={320}>
        <Burst t={t} start={1.75} n={14} reach={380} colors={['#ffd45e', '#fff', TEAL, ORANGE]} />
      </G>
    </>
  );
};

const Teams = ({ t }: { t: number }) => {
  const shots = [
    [0.9, 0],
    [1.6, 1],
    [2.3, 0],
    [3, 1],
  ] as const;
  return (
    <>
      <Backdrop t={t} period={4.5} />
      {[0, 1].map((side) => (
        <G key={side} x={side ? 1090 : 190} y={300} s={at(t, 0.3, 0.6)}>
          <path d="M0-150V230" stroke="#fff" strokeWidth="18" strokeLinecap="round" />
          <path
            d={`M0-146C${side ? -50 : 50}-${170 - wave(t, 1.5) * 14} ${side ? -80 : 80}-${110 + wave(t, 1.5) * 14} ${side ? -130 : 130}-136V-52C${side ? -80 : 80}-${26 + wave(t, 1.5) * 14} ${side ? -50 : 50}-${86 - wave(t, 1.5) * 14} 0-62Z`}
            fill={side ? TEAL : ORANGE}
          />
        </G>
      ))}
      {[
        [-1, 350, 400, 0.9],
        [-1, 250, 470, 0.72],
        [1, 930, 400, 0.9],
        [1, 1030, 470, 0.72],
      ].map(([side, x, y, s], i) => {
        const mine = shots.filter(([, team]) => team === (side! < 0 ? 0 : 1));
        const kick = i % 2 ? 0 : Math.max(...mine.map(([start]) => pulse(t, start - 0.08, 0.3)));
        const dodge =
          i % 2
            ? 0
            : Math.max(
                ...shots
                  .filter(([, team]) => team !== (side! < 0 ? 0 : 1))
                  .map(([start]) => hop(clamp((t - start - 0.15) / 0.6))),
              );
        return (
          <G key={i} x={x} y={y! - dodge * 90 + wave(t, 1.5, i / 4) * 4} s={at(t, 0.4 + i * 0.1)}>
            <Shadow y={175 * s! + dodge * 90} w={230 * s!} c="#8a5a3c" />
            <Block t={t + i * 0.6} c={side! < 0 ? ORANGE : TEAL} s={s! * 0.82} flip={side! > 0} kick={kick} />
          </G>
        );
      })}
      {shots.map(([start, team]) => {
        const k = clamp((t - start) / 0.55);
        return k > 0 && k < 1 ? (
          <G key={start} x={team ? mix(780, 300, k) : mix(500, 980, k)} y={418 - hop(k) * 40}>
            <Ball r={30} c={team ? '#ff9dc0' : '#ffd45e'} />
          </G>
        ) : null;
      })}
    </>
  );
};

const Rework = ({ t }: { t: number }) => {
  const roll = clamp((t - 0.9) / 1.7);
  const y = mix(-90, 110, roll);
  return (
    <>
      <Backdrop t={t} period={4.5} />
      <Shadow x={560} y={588} w={380} c="#a4572c" />
      <G x={560} y={356} s={at(t, 0.3)}>
        <Block t={t} c="#cfd9e6" s={1.1} />
        <clipPath id="coat">
          <rect x={-330} y={-330} width={660} height={330 + y * 1.6 + (roll >= 1 ? 200 : 0)} />
        </clipPath>
        {roll > 0 ? (
          <g clipPath="url(#coat)">
            <Block t={t} c={ORANGE} coat="#ff8fb0" s={1.1} />
          </g>
        ) : null}
        <Burst t={t} start={2.7} n={16} reach={360} colors={['#ffd45e', '#fff', '#ff8fb0', TEAL]} />
      </G>
      <G
        x={
          mix(1200, 640 + wave(t, 0.85) * 90, at(t, 0.5, 0.5, 'power2.out')) +
          at(t, 2.7, 0.6, 'power2.in') * 700
        }
        y={356 + y * 1.6}
      >
        <path
          d="M0 0H170V70H250V150"
          fill="none"
          stroke="#b7c6d8"
          strokeWidth="16"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <G x={250} y={190}>
          <Box w={48} h={120} r={22} c="#8fc4fb" />
        </G>
        <Box w={250} h={78} r={34} c="#ff8fb0" />
      </G>
      {(['pencil', 'pad', 'note'] as const).map((icon, i) => (
        <G
          key={icon}
          x={[210, 1010, 1100][i]}
          y={[230, 170, 390][i]! + wave(t, 2.25, i / 3) * 10}
          s={at(t, 2.6 + i * 0.2)}
        >
          <Ball r={68} c={['#b9a4f5', '#8fc4fb', '#8fdcae'][i]!}>
            <Glyph name={icon} s={1.35} w={6} />
          </Ball>
        </G>
      ))}
    </>
  );
};

export const gunbam: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#fff9ee', '#ffe9d3', '#ffd6bf']} />,
  Thumb,
  shots: [Pilot, Teams, Rework],
};
