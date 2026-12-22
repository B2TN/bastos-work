import {
  at,
  Ball,
  Box,
  clamp,
  Cloud,
  cycle,
  G,
  Glyph,
  mix,
  pulse,
  Shadow,
  Sky,
  Sparkle,
  wave,
  type GlyphName,
} from './kit';
import type { Show } from './show';

const GOLD = '#ffcf6b';
const LILAC = '#c3b4f7';

const Bolt = ({ s = 1, c = GOLD }: { s?: number; c?: string }) => (
  <g transform={`scale(${s})`} strokeLinejoin="round">
    <path
      d="M22-96L-46 12H-6L-24 96 50-22H8Z"
      fill="#d99b2b"
      stroke="#d99b2b"
      strokeWidth="22"
      transform="translate(0 9)"
      opacity="0.4"
    />
    <path d="M22-96L-46 12H-6L-24 96 50-22H8Z" fill={c} stroke={c} strokeWidth="22" />
    <path
      d="M18-84L-30-6H-8"
      fill="none"
      stroke="#fff"
      strokeWidth="12"
      strokeLinecap="round"
      opacity="0.8"
    />
  </g>
);

const Temple = ({ s = 1, k = [1, 1, 1, 1] }: { s?: number; k?: number[] }) => (
  <g transform={`scale(${s})`}>
    <G y={156}>
      <Box w={500} h={44} r={16} c="#f1ecff" />
    </G>
    <G y={120}>
      <Box w={440} h={40} r={14} c="#faf7ff" drop={false} />
    </G>
    {k.map((grow, i) => (
      <G key={i} x={(i - 1.5) * 116} y={100} sy={grow}>
        <g transform="translate(0 -92)">
          <Box w={62} h={184} r={16} c="#f6f2ff" gloss={0.3} drop={false} />
          <path d="M-12-74V78M12-74V78" stroke="#d5caf6" strokeWidth="7" strokeLinecap="round" />
        </g>
      </G>
    ))}
    <G y={-104}>
      <Box w={480} h={46} r={16} c="#ffe3a0" />
    </G>
    <path d="M-240-136L0-250 240-136Z" fill="#fff" stroke="#fff" strokeWidth="26" strokeLinejoin="round" />
    <path d="M-190-140L0-232 190-140Z" fill="#e6defd" />
    <circle cy={-176} r={26} fill={GOLD} />
    <circle cy={-182} r={12} fill="#fff" opacity="0.6" />
  </g>
);

function Hexa({ r = 70, c, icon, s = 1.5 }: { r?: number; c: string; icon?: GlyphName; s?: number }) {
  const path = Array.from(
    { length: 6 },
    (_, i) =>
      `${Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r},${Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r}`,
  ).join(' ');
  return (
    <g strokeLinejoin="round">
      <polygon
        points={path}
        fill="#8b78c9"
        stroke="#8b78c9"
        strokeWidth={r * 0.4}
        opacity="0.25"
        transform="translate(0 9)"
      />
      <polygon points={path} fill="#fff" stroke="#fff" strokeWidth={r * 0.42} />
      <polygon points={path} fill={c} stroke={c} strokeWidth={r * 0.22} />
      <ellipse cy={-r * 0.45} rx={r * 0.72} ry={r * 0.36} fill="#fff" opacity="0.4" />
      {icon ? <Glyph name={icon} s={s} w={6} /> : null}
    </g>
  );
}

const Clouds = ({ t, period }: { t: number; period: number }) => (
  <>
    <G x={150 + wave(t, period) * 26} y={560}>
      <Cloud s={1.9} />
    </G>
    <G x={1140 - wave(t, period, 0.2) * 26} y={570}>
      <Cloud s={2.1} />
    </G>
    <G x={190 - wave(t, period, 0.4) * 34} y={170}>
      <Cloud s={0.9} o={0.8} />
    </G>
    <G x={1090 + wave(t, period, 0.6) * 34} y={130}>
      <Cloud s={1} o={0.8} />
    </G>
  </>
);

const icons: [GlyphName, string][] = [
  ['sword', '#ff9fae'],
  ['shield', '#8fc4fb'],
  ['boot', '#8fdcae'],
  ['potion', '#f3a6ea'],
];

const Thumb = ({ t }: { t: number }) => {
  const flash = pulse(t, 1.5, 0.5) + pulse(t, 4, 0.5);
  return (
    <>
      <circle cx={640} cy={300} r={300 + wave(t, 2.5) * 12} fill="#fff6d6" opacity={0.6 + flash * 0.3} />
      <Clouds t={t} period={5} />
      <G x={640} y={390 + wave(t, 5) * 9}>
        <Temple s={1.24} />
        <g transform="translate(0 250)">
          <G x={-190}>
            <Cloud s={1.7} />
          </G>
          <G x={190} y={12}>
            <Cloud s={1.9} />
          </G>
        </g>
      </G>
      {icons.slice(0, 2).map(([icon, c], i) => (
        <G key={icon} x={i ? 1050 : 230} y={350 + wave(t, 2.5, i / 2) * 24} r={wave(t, 5, i / 2) * 8}>
          <Hexa r={82} c={c} icon={icon} s={2} />
        </G>
      ))}
      <G x={640} y={366 - flash * 16} s={1.25 + flash * 0.3} r={wave(t, 2.5) * 5}>
        <Bolt />
      </G>
      <G x={420} y={110} s={0.6 + cycle(t, 2.5) * 0.7} o={Math.sin(cycle(t, 2.5) * Math.PI)}>
        <Sparkle r={44} />
      </G>
      <G x={870} y={90} s={0.6 + cycle(t, 2.5, 0.5) * 0.7} o={Math.sin(cycle(t, 2.5, 0.5) * Math.PI)}>
        <Sparkle r={36} />
      </G>
    </>
  );
};

const Field = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <Box w={760} h={430} r={52} c="#f7f3ff" gloss={0} />
    <clipPath id="field">
      <rect x={-352} y={-187} width={704} height={374} rx={34} />
    </clipPath>
    <g clipPath="url(#field)">
      <rect x={-352} y={-187} width={704} height={374} fill="#c6ecc0" />
      <path
        d="M-380 210L-300 120C-120 90-80-20 40-30S260-120 400-210L300-230C160-120 60-110-40-60S-220 40-400 90Z"
        fill="#a9dcf7"
      />
      <path d="M-330 170L330-170" stroke="#fff3cf" strokeWidth="46" strokeLinecap="round" />
      <path
        d="M-330 170V-120Q-330-164-280-164H300M-330 170H280Q330 170 330 120V-150"
        fill="none"
        stroke="#fff3cf"
        strokeWidth="38"
        strokeLinecap="round"
      />
      {[
        [-200, 90],
        [-150, -70],
        [90, 110],
        [190, 40],
        [-40, -120],
        [60, -90],
      ].map(([x, y]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
          <circle r={30} fill="#8fd08d" />
          <circle cx={26} cy={14} r={22} fill="#7cc57d" />
        </g>
      ))}
      {children}
    </g>
  </g>
);

const Companion = ({ t }: { t: number }) => (
  <>
    <Clouds t={t} period={4.5} />
    <G x={560} y={320} s={at(t, 0.3, 0.7)}>
      <Field>
        {[0, 1, 2].map((i) => {
          const k = cycle(t, 4.5, i * 0.06);
          return (
            <G
              key={i}
              x={-300 + k * 420 - i * 26}
              y={150 - k * 220 + i * 26 - Math.abs(wave(t, 0.5, i / 3)) * 12}
            >
              <Ball r={24} c="#7db8f7" />
            </G>
          );
        })}
        {[0, 1, 2].map((i) => {
          const k = cycle(t, 4.5, i * 0.06);
          return (
            <G
              key={i}
              x={300 - k * 200 + i * 26}
              y={-150 + k * 104 - i * 22 - Math.abs(wave(t, 0.5, i / 3 + 0.5)) * 12}
            >
              <Ball r={24} c="#ff9fae" />
            </G>
          );
        })}
      </Field>
    </G>
    <G x={mix(1500, 1010, at(t, 1, 0.9))} y={300 + wave(t, 2.25) * 7} r={2}>
      <Box w={330} h={400} r={46} c="#ffffff" gloss={0} />
      <G y={-138} x={-96} s={0.42}>
        <Bolt />
      </G>
      <rect x={-44} y={-152} width={160} height={24} rx={12} fill={LILAC} />
      {icons.slice(0, 3).map(([icon, c], i) => (
        <G key={icon} y={-52 + i * 86} s={at(t, 1.6 + i * 0.22, 0.5)}>
          <G x={-104} s={0.42}>
            <Hexa r={64} c={c} icon={icon} />
          </G>
          <rect x={-54} y={-10} width={170} height={20} rx={10} fill="#eae4fb" />
          <rect
            x={-54}
            y={-10}
            width={170 * [0.8, 0.55, 0.7][i]! * at(t, 1.9 + i * 0.22, 0.8, 'power2.out')}
            height={20}
            rx={10}
            fill={c}
          />
        </G>
      ))}
    </G>
  </>
);

const Builds = ({ t }: { t: number }) => {
  const swap = at(t, 2.4, 0.7, 'power2.inOut');
  const slots: [GlyphName, string][] = [
    ['boot', '#8fdcae'],
    ['sword', '#ff9fae'],
    ['potion', '#f3a6ea'],
  ];
  return (
    <>
      <Clouds t={t} period={4.5} />
      <G x={640} y={452} s={at(t, 0.3)}>
        <Box w={960} h={150} r={75} c="#f3edff" />
      </G>
      {slots.map(([icon, c], i) => {
        const middle = i === 1;
        const k = at(t, 0.7 + i * 0.25, 0.75, 'bounce.out');
        const land = clamp((t - 0.7 - i * 0.25) / 0.2);
        return (
          <G
            key={icon}
            x={640 + (i - 1) * 290}
            y={mix(-120, 400, k) + (middle ? swap * 420 : 0)}
            o={land}
            r={middle ? swap * 50 : 0}
          >
            <Hexa r={98} c={c} icon={icon} s={2.4} />
            {middle ? (
              <path
                d="M-74 74L74-74"
                stroke="#e0607a"
                strokeWidth={20}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - at(t, 2, 0.3, 'power2.out')}
                opacity={t > 2 ? 1 : 0}
              />
            ) : null}
          </G>
        );
      })}
      <G x={640} y={mix(-150, 400, at(t, 2.75, 0.8, 'bounce.out'))} o={clamp((t - 2.75) / 0.15)}>
        <circle r={150 + pulse(t, 3.2, 0.7) * 60} fill="#fff" opacity={pulse(t, 3.2, 0.7) * 0.6} />
        <Hexa r={98} c="#8fc4fb" icon="shield" s={2.4} />
      </G>
      <G x={640} y={132} s={at(t, 0.5) * (1 + pulse(t, 2.3, 0.5) * 0.35)} r={wave(t, 2.25) * 6}>
        <Bolt s={0.95} />
      </G>
    </>
  );
};

const Coin = ({ r = 40 }: { r?: number }) => (
  <Ball r={r} c={GOLD}>
    <circle r={r * 0.66} fill="none" stroke="#fff" strokeWidth={r * 0.1} opacity="0.8" />
    <G s={r * 0.0062}>
      <Bolt c="#fff" />
    </G>
  </Ball>
);

const Gold = ({ t }: { t: number }) => {
  const lead = at(t, 1.2, 2.4, 'power1.inOut') * 0.24 + wave(t, 1.5) * 0.02;
  const split = 0.5 + lead;
  return (
    <>
      <Clouds t={t} period={4.5} />
      <Shadow x={640} y={560} w={760} o={0.16} />
      <G x={640} y={350} s={at(t, 0.3)}>
        <Box w={900} h={150} r={75} c="#ffffff" gloss={0} />
        <clipPath id="gold">
          <rect x={-420} y={-46} width={840} height={92} rx={46} />
        </clipPath>
        <g clipPath="url(#gold)">
          <rect x={-420} y={-46} width={840} height={92} fill="#ffb1bd" />
          <rect x={-420} y={-46} width={840 * split} height={92} fill="#8fc4fb" />
          <rect x={-420} y={-46} width={840} height={36} fill="#fff" opacity="0.4" />
        </g>
        <G x={-420 + 840 * split} s={1 + wave(t, 1.5) * 0.04} r={lead * 300}>
          <Coin r={82} />
        </G>
      </G>
      {Array.from({ length: 7 }, (_, i) => {
        const k = clamp((t - 1.2 - i * 0.32) / 0.75);
        return k > 0 && k < 1 ? (
          <G key={i} x={mix(180 + i * 40, 420 + i * 60, k)} y={mix(-40, 290, k * k)} r={k * 200}>
            <Coin r={36} />
          </G>
        ) : null;
      })}
      <G x={640} y={170} s={at(t, 0.7)}>
        {[0.3, 0.45, 0.4, 0.62, 0.8, 1].map((h, i) => {
          const grow = at(t, 1 + i * 0.3, 0.6) * h * 150;
          return (
            <rect
              key={i}
              x={-190 + i * 66}
              y={70 - grow}
              width={46}
              height={Math.max(0, grow)}
              rx={14}
              fill={i > 3 ? GOLD : '#cfc2fa'}
            />
          );
        })}
      </G>
    </>
  );
};

export const olympus: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#f7f3ff', '#e2daff', '#cfe4ff']} />,
  Thumb,
  shots: [Companion, Builds, Gold],
};
