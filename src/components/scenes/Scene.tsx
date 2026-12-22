import type { ReactNode } from 'react';
import type { SceneId } from '@/data/channels';
import { SkillGlyph } from '../Icons';

/**
 * Miniatures animées, dessinées en SVG et animées en CSS (scenes.css).
 * `uid` évite les collisions d'identifiants de dégradés entre la grille et la bannière.
 */
type SceneProps = { uid: string; view?: string };

function Frame({ view = '0 0 320 180', children }: { view?: string; children: ReactNode }) {
  return (
    <svg
      className="scene"
      viewBox={view}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function Gradient({
  id,
  stops,
  angle = 90,
}: {
  id: string;
  stops: [number, string, number?][];
  angle?: number;
}) {
  return (
    <linearGradient id={id} gradientTransform={`rotate(${angle})`}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </linearGradient>
  );
}

function Agent({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('sky')}
          stops={[
            [0, '#e4fff7'],
            [0.55, '#8fe5d6'],
            [1, '#2faea4'],
          ]}
        />
        <Gradient
          id={id('shell')}
          stops={[
            [0, '#ffffff'],
            [0.6, '#eef7f8'],
            [1, '#b9d5da'],
          ]}
        />
        <Gradient
          id={id('visor')}
          stops={[
            [0, '#17465a'],
            [1, '#06202e'],
          ]}
        />
        <Gradient
          id={id('orb')}
          stops={[
            [0, '#ffffff', 0.95],
            [0.5, '#ffffff', 0.45],
            [1, '#ffffff', 0.8],
          ]}
        />
      </defs>
      <rect width="320" height="180" fill={`url(#${id('sky')})`} />
      <ellipse cx="160" cy="6" rx="230" ry="62" fill="#fff" opacity="0.35" />
      <ellipse cx="160" cy="176" rx="96" ry="12" fill="#0d6f69" opacity="0.28" />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9">
        <path className="a-flow" d="M62 62C92 62 96 92 124 96" />
        <path className="a-flow a-late" d="M52 128C84 134 96 126 124 118" />
        <path className="a-flow a-back" d="M196 100C226 92 228 70 260 66" />
        <path className="a-flow a-back a-late" d="M196 120C226 128 236 128 266 128" />
      </g>
      {[
        { x: 54, y: 58, d: 'M-10-6h20v13h-20zM-10-6l10 8 10-8' },
        { x: 46, y: 126, d: 'M-7-9h9l5 5v14h-14zM-3 1h6M-3 5h6' },
        { x: 268, y: 62, d: 'M-9 0l6 6L9-7' },
        { x: 274, y: 126, d: 'M-9-7h18v15h-18zM-9-2h18M-4-10v5M4-10v5' },
      ].map((node, index) => (
        <g key={node.x} transform={`translate(${node.x} ${node.y})`}>
          <g className="a-float" style={{ animationDelay: `${index * -0.9}s` }}>
            <circle r="21" fill={`url(#${id('orb')})`} stroke="#fff" strokeWidth="1.5" />
            <path
              d={node.d}
              fill="none"
              stroke="#0b7a70"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ))}
      <g className="a-bob">
        <path d="M160 40V26" stroke="#7fa9b1" strokeWidth="4" strokeLinecap="round" />
        <circle className="a-pulse" cx="160" cy="22" r="6.5" fill="#ffb02e" />
        <rect x="103" y="68" width="14" height="28" rx="7" fill="#9cc4cb" />
        <rect x="203" y="68" width="14" height="28" rx="7" fill="#9cc4cb" />
        <path d="M130 124h60l8 34a10 10 0 0 1-10 12h-56a10 10 0 0 1-10-12z" fill={`url(#${id('shell')})`} />
        <rect x="112" y="40" width="96" height="82" rx="30" fill={`url(#${id('shell')})`} />
        <rect x="122" y="56" width="76" height="46" rx="21" fill={`url(#${id('visor')})`} />
        <g className="a-blink" fill="#5ff0e0">
          <rect x="138" y="69" width="10" height="17" rx="5" />
          <rect x="172" y="69" width="10" height="17" rx="5" />
        </g>
        <path d="M152 91q8 6 16 0" stroke="#5ff0e0" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path
          d="M130 63q30-12 58-1"
          stroke="#fff"
          strokeWidth="4"
          opacity="0.28"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="160" cy="146" r="7" fill="#2fb5a8" />
      </g>
    </Frame>
  );
}

function Iptv({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const posters = ['#ff8a5c', '#7ee081', '#ffd25c', '#c79bff', '#5ce1ff', '#ff86b3'];
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('sky')}
          stops={[
            [0, '#031c56'],
            [0.55, '#0a56b8'],
            [1, '#17a3e6'],
          ]}
        />
        <Gradient
          id={id('ribbon')}
          angle={0}
          stops={[
            [0, '#7ff5ff', 0],
            [0.5, '#a6ffe4', 0.75],
            [1, '#6fd0ff', 0],
          ]}
        />
        <Gradient
          id={id('glass')}
          stops={[
            [0, '#ffffff', 0.92],
            [0.48, '#cdeeff', 0.5],
            [0.5, '#69bff5', 0.45],
            [1, '#dff6ff', 0.75],
          ]}
        />
        <radialGradient id={id('bubble')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#c9f3ff" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${id('sky')})`} />
      <g className="v-ribbon">
        <path
          d="M-40 92C40 40 120 128 200 74S340 60 380 88V112C320 84 260 108 200 104S60 78-40 122Z"
          fill={`url(#${id('ribbon')})`}
        />
        <path
          d="M-40 60C60 110 120 20 220 58S340 30 380 44"
          stroke="#d6fbff"
          strokeWidth="1.5"
          fill="none"
          opacity="0.6"
        />
      </g>
      {[
        [38, 9, 0],
        [82, 5, -3.2],
        [118, 12, -5],
        [214, 7, -1.6],
        [250, 14, -4.1],
        [292, 6, -6.3],
      ].map(([x, r, delay]) => (
        <circle
          key={x}
          className="v-rise"
          cx={x}
          cy="190"
          r={r}
          fill={`url(#${id('bubble')})`}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
      <g className="v-slide">
        {[...posters, ...posters].map((color, index) => (
          <g key={index} transform={`translate(${12 + index * 54} 128)`}>
            <rect width="46" height="66" rx="7" fill={color} />
            <circle cx={index % 2 ? 14 : 32} cy="20" r="9" fill="#fff" opacity="0.55" />
            <path
              d="M0 48L16 30 28 42 36 34 46 44V59a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z"
              fill="#042a66"
              opacity="0.4"
            />
          </g>
        ))}
      </g>
      <g className="a-bob">
        <circle cx="160" cy="68" r="38" fill={`url(#${id('glass')})`} stroke="#fff" strokeWidth="2.5" />
        <path d="M149 50v36a3 3 0 0 0 4.6 2.5l28-18a3 3 0 0 0 0-5l-28-18a3 3 0 0 0-4.6 2.5Z" fill="#0a5fb4" />
        <path d="M130 58a32 32 0 0 1 60 0q-30 12-60 0Z" fill="#fff" opacity="0.6" />
      </g>
      <rect x="70" y="114" width="180" height="5" rx="2.5" fill="#fff" opacity="0.3" />
      <rect className="v-progress" x="70" y="114" width="180" height="5" rx="2.5" fill="#9dff7a" />
    </Frame>
  );
}

function Studoo({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  return (
    <Frame view={view}>
      <defs>
        <pattern id={id('grid')} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#a9c4e8" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="320" height="180" fill="#fffaf0" />
      <rect width="320" height="180" fill={`url(#${id('grid')})`} opacity="0.75" />
      <path d="M34 0V180" stroke="#f58ba6" strokeWidth="1.6" />
      <g transform="rotate(-5 90 86)">
        <g className="s-peek">
          <rect x="49" y="43" width="86" height="86" rx="4" fill="#22315c" opacity="0.13" />
          <path d="M46 40h84v70l-16 16H46Z" fill="#ff9ecb" />
          <path d="M130 110h-16v16Z" fill="#e273a6" />
          <rect x="70" y="30" width="36" height="15" rx="2" fill="#ffe873" opacity="0.9" />
          <circle cx="72" cy="76" r="14" fill="#fff" stroke="#22315c" strokeWidth="3" />
          <circle cx="103" cy="76" r="14" fill="#fff" stroke="#22315c" strokeWidth="3" />
          <g className="s-look" fill="#22315c">
            <circle cx="74" cy="78" r="6" />
            <circle cx="105" cy="78" r="6" />
          </g>
          <path d="M78 102q10 8 20 0" stroke="#22315c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g stroke="#22315c" strokeWidth="2.5" strokeLinejoin="round">
        <rect x="190" y="38" width="98" height="64" rx="8" fill="#9ee6a8" transform="rotate(7 239 70)" />
        <rect x="184" y="40" width="98" height="64" rx="8" fill="#a9d4ff" transform="rotate(3 233 72)" />
      </g>
      <g className="s-flip">
        <rect
          x="176"
          y="42"
          width="98"
          height="64"
          rx="8"
          fill="#ffe873"
          stroke="#22315c"
          strokeWidth="2.5"
        />
        <g className="s-front">
          <path
            d="M214 66a11 11 0 1 1 15 10c-4 2-4 4-4 7"
            stroke="#22315c"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="225" cy="94" r="3.4" fill="#22315c" />
        </g>
        <g className="s-back">
          <path
            d="M206 75l13 13 26-28"
            stroke="#178a4a"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <rect className="s-mark" x="158" y="124" width="126" height="14" fill="#ffe873" />
      <path
        className="s-write"
        pathLength="1"
        d="M160 132c6-12 10-12 10 0s6 6 10-2 8-8 8 0 6 8 12-2 10-8 10 0 6 6 10 0 6-14 12-14-4 16 2 16 8-10 14-10 2 12 8 12 8-6 14-8 8 6 14 2"
        stroke="#22315c"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M160 154h84" stroke="#22315c" strokeWidth="3" strokeLinecap="round" opacity="0.25" />
    </Frame>
  );
}

function Olympus({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const columns = [54, 72, 46, 82, 62];
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('night')}
          stops={[
            [0, '#0b1a33'],
            [0.7, '#15305a'],
            [1, '#27507f'],
          ]}
        />
        <Gradient
          id={id('gold')}
          stops={[
            [0, '#ffeab0'],
            [0.5, '#d9ae55'],
            [1, '#8f6a1f'],
          ]}
        />
        <Gradient
          id={id('fluted')}
          angle={0}
          stops={[
            [0, '#b98d38'],
            [0.25, '#ffe9ae'],
            [0.5, '#c99d46'],
            [0.75, '#ffe9ae'],
            [1, '#a57a28'],
          ]}
        />
        <radialGradient id={id('sun')}>
          <stop offset="0" stopColor="#ffdf8e" stopOpacity="0.65" />
          <stop offset="1" stopColor="#ffdf8e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${id('night')})`} />
      <circle className="a-pulse" cx="116" cy="52" r="92" fill={`url(#${id('sun')})`} />
      <path d="M0 180L60 112 104 150 150 96 214 156 268 118 320 152V180Z" fill="#0a1830" opacity="0.7" />
      <path d="M40 46L116 14l76 32Z" fill={`url(#${id('gold')})`} />
      <path d="M62 41L116 20l54 21Z" fill="#8f6a1f" opacity="0.45" />
      <rect x="40" y="48" width="152" height="8" rx="1.5" fill={`url(#${id('gold')})`} />
      {columns.map((height, index) => (
        <g key={index} transform={`translate(${48 + index * 29} 0)`}>
          <rect x="1" y="62" width="18" height="86" fill="#fff" opacity="0.06" />
          <g className="o-column" style={{ animationDelay: `${index * -0.7}s` }}>
            <rect y={148 - height} width="20" height={height} fill={`url(#${id('fluted')})`} />
            <rect x="-3" y={144 - height} width="26" height="6" rx="2" fill={`url(#${id('gold')})`} />
          </g>
        </g>
      ))}
      <rect x="34" y="148" width="164" height="7" rx="1.5" fill={`url(#${id('gold')})`} />
      <rect x="26" y="155" width="180" height="9" rx="1.5" fill="#a57a28" />
      <g transform="translate(222 16)">
        <rect
          width="82"
          height="62"
          rx="9"
          fill="#061225"
          opacity="0.75"
          stroke="#d9ae55"
          strokeWidth="1.5"
        />
        <path d="M8 32h66" stroke="#fff" opacity="0.2" strokeDasharray="3 4" />
        <path
          className="o-line"
          pathLength="1"
          d="M8 34l10 6 10-12 10 5 10-14 10 6 16-15"
          fill="none"
          stroke="#5cc8ff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle className="a-pulse" cx="74" cy="10" r="4" fill="#fff" />
      </g>
      <g transform="translate(222 86)">
        {['#e2574c', '#4fb477', '#5c8df0', '#b277e8', '#e8a23c', '#50c7c7'].map((color, index) => (
          <g key={color} transform={`translate(${(index % 3) * 29} ${Math.floor(index / 3) * 29})`}>
            <rect width="24" height="24" rx="5" fill="#061225" stroke="#d9ae55" strokeWidth="1.5" />
            <path
              className="o-item"
              d="M12 4l7 8-7 8-7-8Z"
              fill={color}
              style={{ animationDelay: `${index * 0.8}s` }}
            />
          </g>
        ))}
      </g>
    </Frame>
  );
}

export function Block({
  x,
  y,
  w,
  h,
  d = 8,
  face,
  top,
  side,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  face: string;
  top: string;
  side: string;
}) {
  return (
    <g>
      <path d={`M${x} ${y}l${d}-${d}h${w}l-${d} ${d}Z`} fill={top} />
      <path d={`M${x + w} ${y}l${d}-${d}v${h}l-${d} ${d}Z`} fill={side} />
      <rect x={x} y={y} width={w} height={h} fill={face} />
    </g>
  );
}

function Gunbam({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const orange = { face: '#ff7a3d', top: '#ffa877', side: '#cc4e1c' };
  const teal = { face: '#1f8f9e', top: '#58c3cf', side: '#125f6b' };
  const cream = { face: '#fff3d9', top: '#ffffff', side: '#d8c39a' };
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('sky')}
          stops={[
            [0, '#4a2a7b'],
            [0.5, '#e8605a'],
            [1, '#ffc46b'],
          ]}
        />
      </defs>
      <rect width="320" height="180" fill={`url(#${id('sky')})`} />
      <circle cx="226" cy="98" r="40" fill="#ffe9a8" />
      <g fill="#7b2f5f" opacity="0.65">
        <path d="M0 140V84h22v-16h20v30h20V72h18v68ZM188 140v-34h22V88h16v20h22V72h26v20h20V60h26v80Z" />
      </g>
      <g className="g-far">
        <Block x={20} y={132} w={300} h={60} d={12} face="#5c2a52" top="#8d4468" side="#40203d" />
      </g>
      <g className="g-drop">
        <Block x={42} y={102} w={24} h={24} {...teal} />
      </g>
      <g className="g-drop g-late">
        <Block x={42} y={76} w={24} h={24} {...orange} />
      </g>
      <g className="g-drop">
        <Block x={264} y={102} w={26} h={26} {...cream} />
      </g>
      <g className="g-walk">
        <g className="g-leg">
          <Block x={134} y={116} w={16} h={28} d={6} {...teal} />
        </g>
        <g className="g-leg g-leg-b">
          <Block x={160} y={116} w={16} h={28} d={6} {...teal} />
        </g>
        <Block x={116} y={76} w={12} h={34} d={6} {...cream} />
        <Block x={132} y={72} w={46} h={42} {...orange} />
        <rect x="142" y="84" width="26" height="14" rx="2" fill="#2a1540" />
        <rect className="a-blink" x="146" y="88" width="18" height="6" fill="#ffe873" />
        <Block x={140} y={40} w={30} h={24} d={7} {...cream} />
        <rect x="146" y="47" width="24" height="8" fill="#2a1540" />
        <rect className="g-scan" x="148" y="49" width="7" height="4" fill="#6ff5ff" />
        <Block x={150} y={28} w={10} h={8} d={4} {...teal} />
        <Block x={184} y={80} w={46} h={12} d={5} {...teal} />
        <rect x="228" y="82" width="8" height="7" fill="#2a1540" />
      </g>
      <rect className="g-shot" x="238" y="83" width="22" height="5" rx="2.5" fill="#b6ffff" />
      <g transform="translate(14 14)">
        <rect width="92" height="9" rx="2" fill="#2a1540" opacity="0.7" />
        <rect className="g-life" x="1.5" y="1.5" width="89" height="6" rx="1" fill="#8dff8a" />
        {[0, 1, 2].map((index) => (
          <rect
            key={index}
            x={index * 19}
            y="14"
            width="15"
            height="15"
            rx="2"
            fill="#2a1540"
            opacity="0.7"
          />
        ))}
        <path d="M4 25l4-8 4 8ZM23 18h7v7h-7ZM45.5 17.5a4 4 0 1 0 .1 8Z" fill="#ffe873" />
      </g>
    </Frame>
  );
}

function About({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const lines: [number, number, string][] = [
    [0, 44, '#ff9ecb'],
    [10, 62, '#7ee0ff'],
    [10, 34, '#b7f08a'],
    [20, 50, '#ffffff'],
    [10, 26, '#7ee0ff'],
    [0, 14, '#ff9ecb'],
  ];
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('wall')}
          stops={[
            [0, '#d8f1fc'],
            [1, '#9fd4ee'],
          ]}
        />
        <Gradient
          id={id('window')}
          stops={[
            [0, '#4aa9e8'],
            [0.7, '#bdeaff'],
            [1, '#e9fbff'],
          ]}
        />
        <Gradient
          id={id('screen')}
          stops={[
            [0, '#143a5c'],
            [1, '#0a2238'],
          ]}
        />
        <Gradient
          id={id('desk')}
          stops={[
            [0, '#ffffff'],
            [1, '#c3d2da'],
          ]}
        />
        <clipPath id={id('pane')}>
          <rect x="20" y="20" width="92" height="82" rx="12" />
        </clipPath>
      </defs>
      <rect width="320" height="180" fill={`url(#${id('wall')})`} />
      <g clipPath={`url(#${id('pane')})`}>
        <rect x="20" y="20" width="92" height="82" fill={`url(#${id('window')})`} />
        <circle cx="88" cy="42" r="11" fill="#fff7c9" />
        <g className="p-cloud" fill="#fff">
          <path d="M26 62a9 9 0 0 1 9-9 12 12 0 0 1 22-3 10 10 0 0 1 12 12Z" opacity="0.95" />
        </g>
        <path d="M20 102V90q26-18 48-4t44-6v22Z" fill="#6cc65a" />
        <path d="M20 102v-6q40-12 92 2v4Z" fill="#48a447" />
      </g>
      <rect x="20" y="20" width="92" height="82" rx="12" fill="none" stroke="#fff" strokeWidth="6" />
      <path d="M66 20v82" stroke="#fff" strokeWidth="4" />
      <rect x="0" y="146" width="320" height="34" fill={`url(#${id('desk')})`} />
      <path d="M0 146h320" stroke="#fff" strokeWidth="2.5" />
      <path d="M186 124h28l5 22h-38Z" fill="#a9bcc6" />
      <rect x="132" y="26" width="136" height="100" rx="14" fill="#f7fbfd" stroke="#b5c8d2" strokeWidth="2" />
      <rect x="141" y="35" width="118" height="82" rx="7" fill={`url(#${id('screen')})`} />
      {lines.map(([indent, width, color], index) => (
        <rect
          key={index}
          className="p-type"
          x={152 + indent}
          y={46 + index * 10.5}
          width={width}
          height="4.6"
          rx="2.3"
          fill={color}
          style={{ animationDelay: `${index * 0.45}s` }}
        />
      ))}
      <rect className="p-caret" x="172" y="97.5" width="3" height="7" fill="#fff" />
      <path d="M141 42a7 7 0 0 1 7-7h104a7 7 0 0 1 7 7v14q-60 22-118 6Z" fill="#fff" opacity="0.09" />
      <rect x="150" y="150" width="96" height="10" rx="4" fill="#fff" stroke="#b5c8d2" strokeWidth="1.5" />
      <g transform="translate(284 128)">
        <path
          className="p-steam"
          d="M4-8q-5-6 0-12t0-12"
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          className="p-steam a-late"
          d="M14-8q-5-6 0-12t0-12"
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M-3 0h24v16a8 8 0 0 1-8 8H5a8 8 0 0 1-8-8Z" fill="#34beed" />
        <path d="M21 5h4a5 5 0 0 1 0 11h-4" stroke="#34beed" strokeWidth="4" fill="none" />
      </g>
      <g transform="translate(50 146)">
        <g className="p-leaf">
          <path d="M8-20Q-14-30-10-50 12-46 9-22ZM10-20Q14-52 34-52 36-30 12-18Z" fill="#48a447" />
          <path d="M9-20Q2-46 12-62 24-44 11-20Z" fill="#6cc65a" />
        </g>
        <path d="M-4-22h28l-4 22H0Z" fill="#ff9f5a" />
        <rect x="-6" y="-25" width="32" height="7" rx="2" fill="#ffb984" />
      </g>
    </Frame>
  );
}

function Skills({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const orbs = [
    { x: 50, y: 104, r: 30, color: '#2f9df0', icon: 'web' },
    { x: 104, y: 60, r: 32, color: '#17b3a3', icon: 'agent' },
    { x: 160, y: 112, r: 36, color: '#7a5cf0', icon: 'tv' },
    { x: 218, y: 58, r: 32, color: '#ff7a3d', icon: 'game' },
    { x: 270, y: 106, r: 30, color: '#e0a320', icon: 'windows' },
  ] as const;
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('sky')}
          stops={[
            [0, '#ffffff'],
            [0.6, '#dff3fb'],
            [1, '#aedff2'],
          ]}
        />
        <Gradient
          id={id('gloss')}
          stops={[
            [0, '#ffffff', 0.95],
            [1, '#ffffff', 0.1],
          ]}
        />
        <radialGradient id={id('depth')} cx="0.5" cy="0.95" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.65" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#00243d" stopOpacity="0.32" />
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${id('sky')})`} />
      <path d="M-10 150q90-44 170-14t170-18v72H-10Z" fill="#fff" opacity="0.65" />
      <path
        className="k-wire"
        d="M50 104L104 60 160 112 218 58 270 106"
        fill="none"
        stroke="#34beed"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="2 10"
      />
      {orbs.map((orb, index) => (
        <g key={orb.icon}>
          <ellipse cx={orb.x} cy={orb.y + orb.r + 13} rx={orb.r * 0.7} ry="4" fill="#0b4a6b" opacity="0.16" />
          <g className="a-float" style={{ animationDelay: `${index * -0.8}s` }}>
            <circle cx={orb.x} cy={orb.y} r={orb.r} fill={orb.color} />
            <circle cx={orb.x} cy={orb.y} r={orb.r} fill={`url(#${id('depth')})`} />
            <svg
              x={orb.x - orb.r * 0.56}
              y={orb.y - orb.r * 0.5}
              width={orb.r * 1.12}
              height={orb.r * 1.12}
              viewBox="0 0 24 24"
            >
              <SkillGlyph icon={orb.icon} color="#fff" />
            </svg>
            <ellipse
              cx={orb.x}
              cy={orb.y - orb.r * 0.52}
              rx={orb.r * 0.68}
              ry={orb.r * 0.38}
              fill={`url(#${id('gloss')})`}
              opacity="0.75"
            />
          </g>
        </g>
      ))}
    </Frame>
  );
}

function Lab({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('room')}
          stops={[
            [0, '#efe6ff'],
            [1, '#b9a2ee'],
          ]}
        />
        <Gradient
          id={id('glass')}
          angle={0}
          stops={[
            [0, '#ffffff', 0.9],
            [0.3, '#ffffff', 0.25],
            [0.75, '#ffffff', 0.15],
            [1, '#ffffff', 0.7],
          ]}
        />
        <Gradient
          id={id('lime')}
          stops={[
            [0, '#d4ff6a'],
            [1, '#5cc22e'],
          ]}
        />
        <Gradient
          id={id('pink')}
          stops={[
            [0, '#ffa9da'],
            [1, '#e0489b'],
          ]}
        />
        <clipPath id={id('flask')}>
          <path d="M146 30h28v42l40 66a12 12 0 0 1-10 18h-88a12 12 0 0 1-10-18l40-66Z" />
        </clipPath>
        <clipPath id={id('tube')}>
          <path d="M0 0h22v66a11 11 0 0 1-22 0Z" />
        </clipPath>
      </defs>
      <rect width="320" height="180" fill={`url(#${id('room')})`} />
      <circle cx="160" cy="92" r="84" fill="#fff" opacity="0.32" />
      <path d="M0 158h320v22H0Z" fill="#fff" opacity="0.75" />
      <g clipPath={`url(#${id('flask')})`}>
        <rect x="90" y="20" width="140" height="140" fill="#fff" opacity="0.45" />
        <path
          className="l-wave"
          d="M40 104q20-10 40 0t40 0 40 0 40 0 40 0 40 0V170H40Z"
          fill={`url(#${id('lime')})`}
        />
        {[
          [132, 5, 0],
          [152, 8, -1.4],
          [172, 4, -2.3],
          [186, 6, -0.7],
          [160, 3.5, -3],
        ].map(([x, r, delay]) => (
          <circle
            key={x}
            className="l-bubble"
            cx={x}
            cy="150"
            r={r}
            fill="#fff"
            opacity="0.75"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
      <path
        d="M146 30h28v42l40 66a12 12 0 0 1-10 18h-88a12 12 0 0 1-10-18l40-66Z"
        fill={`url(#${id('glass')})`}
        stroke="#6b4fc0"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="139" y="22" width="42" height="11" rx="5.5" fill="#fff" stroke="#6b4fc0" strokeWidth="3.5" />
      {[52, 246].map((x, index) => (
        <g key={x} transform={`translate(${x} 76)`}>
          <g clipPath={`url(#${id('tube')})`}>
            <rect width="22" height="80" fill="#fff" opacity="0.5" />
            <rect
              className="l-level"
              y={index ? 34 : 24}
              width="22"
              height="60"
              fill={`url(#${id(index ? 'pink' : 'lime')})`}
              style={{ animationDelay: `${index * -1.7}s` }}
            />
          </g>
          <path
            d="M0 0h22v66a11 11 0 0 1-22 0Z"
            fill={`url(#${id('glass')})`}
            stroke="#6b4fc0"
            strokeWidth="3"
          />
          <rect x="-4" y="-5" width="30" height="8" rx="4" fill="#fff" stroke="#6b4fc0" strokeWidth="3" />
        </g>
      ))}
      <g className="a-float">
        <path d="M218 34l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" fill="#ffd25c" />
      </g>
      <g className="a-float a-late">
        <path d="M100 40l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5Z" fill="#fff" />
      </g>
    </Frame>
  );
}

function Site({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const tiles = ['#5fd0b8', '#2f7fd8', '#ff9ecb', '#d9ae55', '#ff7a3d', '#8fd6f2', '#7a5cf0', '#b7e06a'];
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('sky')}
          stops={[
            [0, '#f4fbff'],
            [0.6, '#cfeafa'],
            [1, '#9fd2ee'],
          ]}
        />
        <Gradient
          id={id('metal')}
          stops={[
            [0, '#f3f6f7'],
            [1, '#bcc7cd'],
          ]}
        />
      </defs>
      <rect width="320" height="180" fill={`url(#${id('sky')})`} />
      <circle cx="160" cy="74" r="96" fill="#fff" opacity="0.45" />
      <ellipse cx="160" cy="160" rx="112" ry="9" fill="#0b4a6b" opacity="0.18" />
      <rect x="62" y="16" width="196" height="122" rx="16" fill="#fff" stroke="#a9bbc5" strokeWidth="3" />
      <rect x="71" y="25" width="178" height="104" rx="9" fill="#eef2f4" />
      {tiles.map((color, index) => (
        <g key={color} transform={`translate(${80 + (index % 4) * 41} ${33 + Math.floor(index / 4) * 29})`}>
          <rect
            className="w-tile"
            width="36"
            height="24"
            rx="6"
            fill={color}
            stroke="#fff"
            strokeWidth="2"
            style={{ animationDelay: `${index * 0.8}s` }}
          />
          <path d="M5 4h26q-13 9-26 5Z" fill="#fff" opacity="0.4" />
        </g>
      ))}
      <path
        d="M71 98h32c14 0 12 9 26 9h62c14 0 12-9 26-9h32v22a9 9 0 0 1-9 9H80a9 9 0 0 1-9-9Z"
        fill={`url(#${id('metal')})`}
      />
      <path
        d="M71 98h32c14 0 12 9 26 9h62c14 0 12-9 26-9h32"
        fill="none"
        stroke="#34beed"
        strokeWidth="2.5"
      />
      <circle cx="88" cy="114" r="8" fill="#fff" stroke="#34beed" strokeWidth="2" />
      <circle cx="232" cy="114" r="8" fill="#fff" stroke="#34beed" strokeWidth="2" />
      <rect x="145" y="112" width="30" height="7" rx="3.5" fill="#7d8d97" />
      <path d="M140 138h40l5 16h-50Z" fill="#a9bbc5" />
      <g className="w-hand" transform="translate(196 78)">
        <g strokeLinejoin="round" strokeLinecap="round" transform="rotate(-14) scale(0.95)">
          <path
            d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z"
            fill="#34beed"
            stroke="#1b7fab"
            strokeWidth="2.6"
          />
          <path
            d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z"
            fill="#fff"
            stroke="#1b7fab"
            strokeWidth="2.6"
          />
          <path d="M13 42V8.5C13 0 24 0 24 8.5V36" fill="#fff" stroke="#1b7fab" strokeWidth="2.6" />
        </g>
      </g>
    </Frame>
  );
}

function Code({ uid, view }: SceneProps) {
  const id = (name: string) => `${uid}-${name}`;
  const folders = [
    { x: 36, color: '#4aa9ff', dark: '#1f6fc4' },
    { x: 124, color: '#ff9ecb', dark: '#d9609a' },
    { x: 212, color: '#ffd25c', dark: '#d59a1e' },
  ];
  return (
    <Frame view={view}>
      <defs>
        <Gradient
          id={id('sky')}
          stops={[
            [0, '#0c2f35'],
            [0.6, '#14595a'],
            [1, '#2a8f7a'],
          ]}
        />
      </defs>
      <rect width="320" height="180" fill={`url(#${id('sky')})`} />
      <g fill="none" stroke="#8ff0cf" strokeLinecap="round" strokeWidth="3.5">
        <path d="M-10 44H330" opacity="0.55" />
        <path d="M44 44c22 0 18-22 42-22h76c24 0 20 22 42 22" opacity="0.9" />
        <path
          className="c-pulse"
          d="M-10 44H44c22 0 18-22 42-22h76c24 0 20 22 42 22H330"
          stroke="#fff"
          strokeDasharray="16 400"
        />
      </g>
      {[
        [44, 44, '#8ff0cf'],
        [104, 22, '#ffd25c'],
        [146, 22, '#ff9ecb'],
        [204, 44, '#8ff0cf'],
        [264, 44, '#4aa9ff'],
      ].map(([x, y, color]) => (
        <circle key={x} cx={x} cy={y} r="7.5" fill={String(color)} stroke="#0c2f35" strokeWidth="3" />
      ))}
      {folders.map((folder, index) => (
        <g key={folder.x} transform={`translate(${folder.x} 74)`}>
          <ellipse cx="36" cy="76" rx="38" ry="6" fill="#041b1f" opacity="0.35" />
          <g className="a-float" style={{ animationDelay: `${index * -1.3}s` }}>
            <path
              d="M0 8a7 7 0 0 1 7-7h18l8 9h32a7 7 0 0 1 7 7v42a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z"
              fill={folder.dark}
            />
            <rect x="8" y="4" width="54" height="40" rx="4" fill="#fff" />
            <path
              d="M15 14h22M15 22h34"
              stroke={folder.dark}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d="M0 27a6 6 0 0 1 6-6h60a6 6 0 0 1 6 6v32a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z"
              fill={folder.color}
            />
            <path
              d="M27 36l-8 8 8 8M45 36l8 8-8 8M39 33l-6 22"
              fill="none"
              stroke="#0c2f35"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ))}
    </Frame>
  );
}

const scenes: Record<SceneId, (props: SceneProps) => ReactNode> = {
  agent: Agent,
  iptv: Iptv,
  studoo: Studoo,
  olympus: Olympus,
  gunbam: Gunbam,
  about: About,
  skills: Skills,
  lab: Lab,
  site: Site,
  code: Code,
};

export function Scene({ id, uid, view }: { id: SceneId } & SceneProps) {
  const Drawing = scenes[id];
  return <Drawing uid={uid} view={view} />;
}
