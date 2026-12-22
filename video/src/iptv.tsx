import {
  at,
  Ball,
  blink,
  Box,
  clamp,
  cycle,
  Eyes,
  G,
  Glyph,
  Ground,
  hop,
  mix,
  pulse,
  Shadow,
  Sky,
  Sparkle,
  wave,
} from './kit';
import type { Show } from './show';

const TILES = ['#ff9f7d', '#8fdc8b', '#ffd36b', '#c8a5fa', '#70d8f7', '#ff9dc0'];

/** Télé en plastique blanc : l'écran reçoit ses enfants, découpés, centre sur l'origine. */
export function Tv({
  s = 1,
  children,
  id,
  face,
}: {
  s?: number;
  children: React.ReactNode;
  id: string;
  face?: React.ReactNode;
}) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M-120 214L-164 272M120 214L164 272" stroke="#b9d6e8" strokeWidth="24" strokeLinecap="round" />
      <Box w={650} h={430} r={64} c="#eef7fd" />
      <clipPath id={id}>
        <rect x={-284} y={-176} width={568} height={344} rx={38} />
      </clipPath>
      <linearGradient id={`${id}b`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#8fdcff" />
        <stop offset="1" stopColor="#4fa9ee" />
      </linearGradient>
      <g clipPath={`url(#${id})`}>
        <rect x={-284} y={-176} width={568} height={344} fill={`url(#${id}b)`} />
        {children}
        <path d="M-284-176H284V-120Q20-20-284 40Z" fill="#fff" opacity="0.2" />
      </g>
      <rect
        x={-284}
        y={-176}
        width={568}
        height={344}
        rx={38}
        fill="none"
        stroke="#fff"
        strokeWidth={6}
        opacity="0.8"
      />
      <g transform="translate(0 192)">{face ?? <circle r={7} fill="#6fdc9a" />}</g>
    </g>
  );
}

const Poster = ({ c, i }: { c: string; i: number }) => (
  <g>
    <Box w={132} h={176} r={22} c={c} />
    <circle cx={i % 2 ? -22 : 26} cy={-34} r={20} fill="#fff" opacity="0.8" />
    <path
      d="M-60 50L-20 0 8 34 26 14 60 50V62a18 18 0 0 1-18 18H-42a18 18 0 0 1-18-18Z"
      fill="#fff"
      opacity="0.5"
    />
  </g>
);

const Bubbles = ({ t, period = 5 }: { t: number; period?: number }) => (
  <>
    {[
      [110, 34],
      [250, 20],
      [1010, 26],
      [1150, 46],
      [1215, 18],
    ].map(([x, r], i) => {
      const k = cycle(t, period, i * 0.29);
      return (
        <G key={x} x={x! + wave(t, 2.5, i * 0.2) * 14} y={760 - k * 860} o={Math.sin(k * Math.PI)}>
          <Ball r={r! * 1.3} c="#9fe3ff" glass />
        </G>
      );
    })}
  </>
);

const Play = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <Ball r={82} c="#ffffff">
      <path d="M-22-38V38L42 0Z" fill="#3f9fe6" stroke="#3f9fe6" strokeWidth="14" strokeLinejoin="round" />
    </Ball>
  </g>
);

const Thumb = ({ t }: { t: number }) => (
  <>
    <Ground c="#b8ecaf" y={560} />
    <Ground c="#d3f5c5" y={612} />
    <Bubbles t={t} />
    <Shadow x={640} y={648} w={560} c="#2f7a4a" />
    <G x={640} y={340 + wave(t, 2.5) * 8} r={wave(t, 5) * 1.2}>
      <Tv s={1.16} id="tv-thumb">
        <g transform={`translate(${-cycle(t, 5) * 480} 30)`}>
          {Array.from({ length: 10 }, (_, i) => (
            <G key={i} x={-230 + i * 160} y={wave(t, 2.5, i * 0.33) * 6}>
              <Poster c={TILES[i % 3 === 0 ? 0 : i % 3 === 1 ? 2 : 1]!} i={i % 3} />
            </G>
          ))}
        </g>
        <G s={1.2 + wave(t, 1.25) * 0.05}>
          <Play />
        </G>
      </Tv>
    </G>
    <G x={1010} y={130} s={0.8 + wave(t, 2.5) * 0.4} r={t * 18}>
      <Sparkle r={52} />
    </G>
    <G x={250} y={210} s={0.8 - wave(t, 2.5) * 0.4}>
      <Sparkle r={38} />
    </G>
  </>
);

const OnTv = ({ t }: { t: number }) => {
  const on = clamp((t - 0.95) / 0.3);
  return (
    <>
      <Bubbles t={t} period={4.5} />
      <Shadow x={640} y={588} w={520} c="#2b6fa3" />
      <G x={640} y={318 - hop(clamp((t - 0.3) / 0.5)) * 20}>
        <Tv id="tv-on" face={<Eyes gap={44} h={18} open={blink(t)} smile={false} />}>
          {[0, 1].map((row) => (
            <g key={row} transform={`translate(${(row ? 1 : -1) * (t - 2) * 34} ${row ? 92 : -88})`}>
              {Array.from({ length: 8 }, (_, i) => (
                <G key={i} x={-560 + i * 160} s={at(t, 1.2 + i * 0.06 + row * 0.12, 0.6)}>
                  <Poster c={TILES[(i + row * 2) % 6]!} i={i} />
                </G>
              ))}
            </g>
          ))}
          <rect x={-284} y={-176} width={568} height={344} fill="#eafaff" opacity={1 - on} />
        </Tv>
      </G>
      {[
        ['tv', -470, 170],
        ['window', 470, 170],
      ].map(([icon, x, y], i) => (
        <G key={icon} x={640 + Number(x)} y={Number(y) + wave(t, 2.5, i / 2) * 10} s={at(t, 2.1 + i * 0.25)}>
          <Ball r={74} c={i ? '#c8a5fa' : '#ffb36b'}>
            <Glyph name={icon as 'tv'} s={1.35} w={6} />
          </Ball>
        </G>
      ))}
    </>
  );
};

const Remote = ({ t }: { t: number }) => {
  const steps = [1.2, 1.9, 2.6, 3.3];
  const path = [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
    [1, 1],
  ] as const;
  const index = steps.filter((step) => t >= step).length;
  const from = path[Math.max(0, index - 1)]!;
  const to = path[index]!;
  const k = index ? at(t, steps[index - 1]!, 0.35, 'back.out(1.8)') : 1;
  const cx = mix(from[0], to[0], k);
  const cy = mix(from[1], to[1], k);
  const push = Math.max(...steps.map((step) => pulse(t, step - 0.1, 0.26)));
  const side = [
    [1, 0],
    [1, 0],
    [0, 1],
    [-1, 0],
  ][
    Math.max(
      0,
      steps.findIndex((s) => t < s + 0.2),
    )
  ] ?? [0, 0];
  return (
    <>
      <G x={500} y={300}>
        {[0, 1].map((row) =>
          [0, 1, 2].map((col) => {
            const near = Math.max(0, 1 - Math.hypot(col - cx, row - cy));
            return (
              <G
                key={`${row}${col}`}
                x={(col - 1) * 220}
                y={(row - 0.5) * 230}
                s={at(t, 0.35 + (row + col) * 0.08, 0.6) * (1 + near * 0.12)}
              >
                <Poster c={TILES[row * 3 + col]!} i={row + col} />
              </G>
            );
          }),
        )}
        <G x={(cx - 1) * 220} y={(cy - 0.5) * 230} o={clamp((t - 0.9) / 0.2)}>
          <rect
            x={-84}
            y={-108}
            width={168}
            height={216}
            rx={34}
            fill="none"
            stroke="#fff"
            strokeWidth={22}
            opacity={0.6}
          />
          <rect
            x={-84}
            y={-108}
            width={168}
            height={216}
            rx={34}
            fill="none"
            stroke="#2fb4f0"
            strokeWidth={11}
          />
        </G>
      </G>
      <G x={1010} y={mix(760, 320, at(t, 0.5, 0.8))} r={10 + push * 1.5}>
        <Box w={190} h={470} r={80} c="#f4f9fd" />
        <G y={-112}>
          <Ball r={70} c="#8fd3f8" />
          {[
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ].map(([x, y]) => {
            const active = side[0] === x && side[1] === y ? push : 0;
            return <circle key={`${x}${y}`} cx={x! * 46} cy={y! * 46} r={9 + active * 9} fill="#fff" />;
          })}
          <circle r={22} fill="#fff" />
        </G>
        {[0, 1, 2, 3].map((i) => (
          <G key={i} x={i % 2 ? 38 : -38} y={34 + Math.floor(i / 2) * 74}>
            <Ball r={25} c={TILES[i]!} />
          </G>
        ))}
      </G>
    </>
  );
};

const Resume = ({ t }: { t: number }) => {
  const go = at(t, 1.7, 0.5);
  const film = clamp((t - 1.7) / 2.8);
  const bar = 0.46 + film * 0.3;
  return (
    <>
      <Bubbles t={t} period={4.5} />
      <Shadow x={640} y={588} w={520} c="#2b6fa3" />
      <G x={640} y={318}>
        <Tv id="tv-resume">
          <rect x={-284} y={-176} width={568} height={344} fill="#ffe3c2" />
          <G x={150} y={-50 + film * 20}>
            <Ball r={54} c="#ffc15e" />
          </G>
          <g transform={`translate(${-film * 60} 0)`}>
            <path d="M-340 90L-180-50-60 60 40-20 200 100 330 10 480 110V190H-340Z" fill="#b6a3ee" />
          </g>
          <g transform={`translate(${-film * 150} 0)`}>
            <path d="M-340 130Q-200 40-60 110T230 100 520 90V190H-340Z" fill="#7dcf9c" />
          </g>
          <G
            x={-40 + film * 40}
            y={78 - Math.abs(wave(film * 2.8, 0.9)) * 26}
            s={0.62}
            r={wave(film * 2.8, 0.9) * 6}
          >
            <Ball r={60} c="#ff9dc0">
              <Eyes gap={44} h={26} dy={6} />
            </Ball>
          </G>
          <rect x={-240} y={124} width={480} height={18} rx={9} fill="#fff" opacity="0.65" />
          <rect x={-240} y={124} width={480 * bar} height={18} rx={9} fill="#2fb4f0" />
          <circle cx={-240 + 480 * bar} cy={133} r={18} fill="#fff" stroke="#2fb4f0" strokeWidth={7} />
        </Tv>
      </G>
      <G x={640} y={300} s={at(t, 0.7, 0.6) * (1 + go * 0.9)} o={1 - clamp(go)}>
        <Play s={1.1} />
      </G>
      <G
        x={mix(640, 640 - 278 + 558 * 0.46, at(t, 0.9, 0.7))}
        y={392 + wave(t, 1.25) * 5}
        o={clamp((t - 0.9) / 0.2) * (1 - clamp((t - 2) / 0.3))}
      >
        <Box w={66} h={66} r={24} c="#ff9f7d" />
        <path d="M-14 36L0 56 14 36Z" fill="#ff9f7d" />
        <Glyph name="clock" s={0.75} w={7} />
      </G>
    </>
  );
};

export const iptv: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#e9f9ff', '#b9e8fd', '#8fd4f7']} />,
  Thumb,
  shots: [OnTv, Remote, Resume],
};
