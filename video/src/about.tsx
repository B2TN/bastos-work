import {
  at,
  Ball,
  blink,
  Box,
  clamp,
  Cloud,
  cycle,
  Eyes,
  G,
  Glyph,
  Ground,
  hop,
  mix,
  Shadow,
  Sky,
  wave,
  type GlyphName,
} from './kit';
import type { Show } from './show';

const BLUE = '#5cc4f2';

/** La marque Bastos prend vie : une barre et deux chaînes empilées. */
function Buddy({ t, s = 1, wavy = 0, look = 0 }: { t: number; s?: number; wavy?: number; look?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <G x={-70} y={170}>
        <Box w={66} h={60} r={26} c="#5b86b8" drop={false} />
      </G>
      <G x={56} y={170}>
        <Box w={66} h={60} r={26} c="#5b86b8" drop={false} />
      </G>
      <G x={150} y={40} r={-30 - wavy * 95 + wave(t, 0.625) * 16 * wavy}>
        <g transform="translate(34 30)">
          <Box w={48} h={116} r={24} c="#8fdcfb" drop={false} />
        </g>
      </G>
      <G x={-136} y={40} r={24 + wave(t, 2.5) * 5}>
        <g transform="translate(-20 34)">
          <Box w={48} h={108} r={24} c="#7fa9f2" drop={false} />
        </g>
      </G>
      <G x={-88}>
        <Box w={98} h={330} r={46} c="#7fa9f2" />
      </G>
      <G x={40} y={-84}>
        <Box w={190} h={158} r={52} c="#a5c8ff" />
      </G>
      <G x={58} y={80}>
        <Box w={226} h={174} r={56} c={BLUE} />
      </G>
      <Eyes gap={86} h={54} open={blink(t)} dx={34 + look * 14} dy={-84} c="#274766" smile={false} />
      <path d="M22-40Q46-10 72-40" fill="none" stroke="#274766" strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}

const Hills = ({ t, period }: { t: number; period: number }) => (
  <>
    <G x={210 + wave(t, period) * 36} y={150}>
      <Cloud s={1.25} />
    </G>
    <G x={1080 - wave(t, period) * 36} y={190}>
      <Cloud s={1.05} />
    </G>
  </>
);

const Thumb = ({ t }: { t: number }) => {
  const jump = hop(clamp((cycle(t, 2.5) * 2.5 - 1.7) / 0.6)) * 46;
  return (
    <>
      <Hills t={t} period={5} />
      <Ground c="#c4efb4" y={540} />
      <Ground c="#ddf7cc" y={610} />
      <G x={1010} y={500 + wave(t, 2.5) * 4}>
        <path d="M0 90V20" stroke="#8ccf86" strokeWidth="16" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => (
          <G key={i} r={i * 72 + wave(t, 5) * 14} x={0} y={-10}>
            <ellipse cy={-42} rx={27} ry={36} fill="#ffb1c9" />
          </G>
        ))}
        <circle cy={-10} r={24} fill="#ffd45e" />
      </G>
      <G x={250} y={540 - wave(t, 2.5) * 4} s={0.75}>
        <path d="M0 90V20" stroke="#8ccf86" strokeWidth="16" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => (
          <G key={i} r={i * 72 - wave(t, 5) * 14} y={-10}>
            <ellipse cy={-42} rx={27} ry={36} fill="#fff" />
          </G>
        ))}
        <circle cy={-10} r={24} fill="#ffb95e" />
      </G>
      <Shadow x={620} y={640} w={400 - jump} c="#3f7a4a" />
      <G x={620} y={370 - jump} sx={1} sy={1 + wave(t, 1.25) * 0.01}>
        <Buddy t={t} s={1.38} wavy={1} look={wave(t, 5)} />
      </G>
    </>
  );
};

const Hello = ({ t }: { t: number }) => (
  <>
    <Hills t={t} period={4.5} />
    <Shadow x={640} y={574} w={330} c="#3f7a4a" />
    <G x={640} y={mix(760, 350, at(t, 0.3, 0.8)) - hop(clamp((t - 2.6) / 0.5)) * 60}>
      <Buddy t={t} s={1.08} wavy={at(t, 1.1, 0.5) * (1 - at(t, 3.4, 0.4, 'power2.inOut'))} />
    </G>
    {[0, 1, 2].map((i) => (
      <G
        key={i}
        x={[380, 930, 1000][i]}
        y={[180, 170, 330][i]! + wave(t, 2.25, i / 3) * 10}
        s={at(t, 1.4 + i * 0.18)}
      >
        <Ball r={[34, 44, 28][i]!} c={['#ffb1c9', '#ffd45e', '#8fdcae'][i]!} />
      </G>
    ))}
  </>
);

const Apps = ({ t }: { t: number }) => {
  const list: [GlyphName, string, number, number][] = [
    ['tv', '#8fc4fb', -400, -40],
    ['pencil', '#ff9ecb', -235, -170],
    ['shield', '#c3b4f7', 235, -170],
    ['robot', '#66d3bb', 400, -40],
  ];
  return (
    <>
      <Hills t={t} period={4.5} />
      <Shadow x={640} y={574} w={330} c="#3f7a4a" />
      <G x={640} y={390} s={at(t, 0.3)}>
        <Buddy t={t} s={0.92} look={wave(t, 2.25)} wavy={0.2} />
      </G>
      {list.map(([icon, c, x, y], i) => {
        const k = at(t, 0.9 + i * 0.35, 0.8);
        return (
          <G key={icon} x={640 + x * k} y={330 + y * k + wave(t, 2.25, i / 4) * 10} s={k} r={(i - 1.5) * 4}>
            <Box w={186} h={142} r={42} c="#e3eaf0" gloss={0} />
            <Box w={168} h={124} r={36} c={c} drop={false} />
            <Glyph name={icon} s={1.7} w={6} />
          </G>
        );
      })}
    </>
  );
};

const Write = ({ t }: { t: number }) => {
  const open = at(t, 0.9, 0.6);
  const card = at(t, 1.2, 0.8);
  const close = at(t, 2.6, 0.4, 'power2.inOut');
  const fly = at(t, 3.05, 1, 'power2.in');
  return (
    <>
      <Hills t={t} period={4.5} />
      <Shadow x={330} y={574} w={300} c="#3f7a4a" />
      <G x={330} y={376} s={at(t, 0.3)}>
        <Buddy t={t} s={0.94} look={1} wavy={at(t, 3, 0.4)} />
      </G>
      <G x={830 + fly * 640} y={350 - fly * 330} r={-fly * 16} s={at(t, 0.45) * (1 - fly * 0.35)}>
        <Shadow y={190 + fly * 300} w={420} c="#3f7a4a" o={0.2 * (1 - fly)} />
        <path
          d="M-190-90L0-236 190-90Z"
          fill="#4db4e6"
          stroke="#4db4e6"
          strokeWidth="24"
          strokeLinejoin="round"
          opacity={open * (1 - close)}
        />
        <G y={mix(20, -96, card) + close * 120}>
          <Box w={320} h={220} r={26} c="#ffffff" gloss={0} />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={-120}
              y={-70 + i * 36}
              width={[240, 200, 130][i]! * at(t, 1.5 + i * 0.2, 0.4, 'power2.out')}
              height={16}
              rx={8}
              fill="#cfe0ec"
            />
          ))}
        </G>
        <path
          d="M-200-90L0 40 200-90V120A40 40 0 0 1 160 160H-160A40 40 0 0 1-200 120Z"
          fill={BLUE}
          stroke={BLUE}
          strokeWidth="20"
          strokeLinejoin="round"
        />
        <path
          d="M-196 146L-30 24M196 146L30 24"
          stroke="#fff"
          strokeWidth="9"
          opacity="0.5"
          strokeLinecap="round"
        />
        <path
          d={`M-200-90L0 ${mix(-236, 46, close)} 200-90Z`}
          fill="#8bd8f8"
          stroke="#8bd8f8"
          strokeWidth="20"
          strokeLinejoin="round"
          opacity={close}
        />
        <G y={18} s={at(t, 2.85, 0.4)}>
          <Ball r={40} c="#ff9f8a">
            <path d="M0 16C-24-2-14-20 0-8 14-20 24-2 0 16Z" fill="#fff" />
          </Ball>
        </G>
      </G>
    </>
  );
};

export const about: Show = {
  sky: (t, period) => <Sky t={t} period={period} colors={['#eefaff', '#cdeefd', '#b3e4fb']} />,
  Thumb,
  shots: [Hello, Apps, Write],
};
