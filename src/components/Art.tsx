import type { ReactNode } from 'react';
import type { ArtId } from '@/data/channels';

function Gradient({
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

function Block({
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

/** Illustrations originales, pour les projets sans capture publiable. Fixes : elles accompagnent un texte. */
const INK = '#0b3f45';

function AgentSort() {
  const mail = (x: number, y: number, turn: number) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect width="66" height="44" rx="7" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M4 5l24 19a8 8 0 0 0 10 0L62 5" fill="none" stroke={INK} strokeWidth="3" />
    </g>
  );
  const trays = ['#ffb02e', '#5aa9f5', '#ff86b3'];
  return (
    <>
      <defs>
        <Gradient
          id="art-sort"
          stops={[
            [0, '#e4fff7'],
            [1, '#8fe5d6'],
          ]}
        />
      </defs>
      <rect width="480" height="300" fill="url(#art-sort)" />
      <path d="M0 236h480v64H0Z" fill="#fff" opacity="0.5" />
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 13">
        <path d="M118 96C150 100 160 130 184 138M112 176c30 0 44-10 72-20" />
        <path d="M296 128c30-8 30-62 62-68M298 148h58M296 168c30 8 30 60 62 66" />
      </g>
      {mail(40, 62, -8)}
      {mail(30, 156, 5)}
      <ellipse cx="240" cy="240" rx="62" ry="9" fill={INK} opacity="0.2" />
      <path d="M240 84V66" stroke="#6b9aa3" strokeWidth="6" strokeLinecap="round" />
      <circle cx="240" cy="60" r="9" fill="#ffb02e" />
      <path d="M210 186h60l10 44a10 10 0 0 1-10 12h-60a10 10 0 0 1-10-12Z" fill="#dcecee" />
      <rect x="180" y="84" width="120" height="108" rx="38" fill="#fff" stroke="#b9d5da" strokeWidth="3" />
      <rect x="194" y="106" width="92" height="58" rx="26" fill="#0c3040" />
      <g fill="#5ff0e0">
        <rect x="216" y="122" width="12" height="22" rx="6" />
        <rect x="252" y="122" width="12" height="22" rx="6" />
      </g>
      {trays.map((color, index) => (
        <g key={color} transform={`translate(366 ${28 + index * 88})`}>
          <rect x="14" y="0" width="52" height="34" rx="5" fill="#fff" stroke={INK} strokeWidth="3" />
          <path d="M24 11h30M24 20h18" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
          <path d="M0 22h16l6 12h36l6-12h16v30a9 9 0 0 1-9 9H9a9 9 0 0 1-9-9Z" fill={color} />
          <path d="M0 22h16l6 12h36l6-12h16" fill="none" stroke="#fff" strokeWidth="3" opacity="0.7" />
        </g>
      ))}
    </>
  );
}

function AgentApprove() {
  const log = ['#5ff0e0', '#5ff0e0', '#ffb02e'];
  return (
    <>
      <defs>
        <Gradient
          id="art-approve"
          stops={[
            [0, '#1c6f74'],
            [1, '#0b3f45'],
          ]}
        />
      </defs>
      <rect width="480" height="300" fill="url(#art-approve)" />
      <path d="M-20 60Q240-30 500 60V-10H-20Z" fill="#fff" opacity="0.1" />
      <rect x="36" y="46" width="248" height="190" rx="18" fill="#fff" />
      <rect x="36" y="46" width="248" height="38" rx="18" fill="#d5f5ee" />
      <rect x="36" y="66" width="248" height="18" fill="#d5f5ee" />
      <circle cx="60" cy="65" r="8" fill="#17a596" />
      <path d="M78 65h84" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <path
        d="M58 108h200M58 126h176M58 144h190M58 162h96"
        stroke={INK}
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.22"
      />
      <rect x="58" y="188" width="78" height="32" rx="16" fill="none" stroke="#8aa9ad" strokeWidth="3" />
      <path d="M90 197l14 14m0-14l-14 14" stroke="#8aa9ad" strokeWidth="4" strokeLinecap="round" />
      <rect x="150" y="182" width="112" height="44" rx="22" fill="#17a596" />
      <path
        d="M190 204l11 11 21-23"
        stroke="#fff"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(222 196) rotate(-14) scale(1.15)" strokeLinejoin="round" strokeWidth="2.6">
        <path d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z" fill="#ffb02e" stroke={INK} />
        <path
          d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z"
          fill="#fff"
          stroke={INK}
        />
        <path d="M13 42V8.5C13 0 24 0 24 8.5V36" fill="#fff" stroke={INK} />
      </g>
      <rect x="318" y="46" width="128" height="190" rx="18" fill="#08303a" stroke="#3f9c98" strokeWidth="3" />
      <path d="M344 84v110" stroke="#3f9c98" strokeWidth="4" />
      {log.map((color, index) => (
        <g key={index} transform={`translate(344 ${84 + index * 55})`}>
          <circle r="10" fill={color} stroke="#08303a" strokeWidth="4" />
          <path
            d={`M22-5h${[62, 48, 58][index]}M22 8h${[38, 56, 30][index]}`}
            stroke="#d5f5ee"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>
      ))}
    </>
  );
}

function AeroRemote() {
  const rows = [
    ['#ff8a5c', '#7ee081', '#ffd25c', '#c79bff'],
    ['#5ce1ff', '#ff86b3', '#9dff7a', '#ffb02e'],
  ];
  return (
    <>
      <defs>
        <Gradient
          id="art-aero"
          stops={[
            [0, '#0a56b8'],
            [1, '#31b6ee'],
          ]}
        />
        <Gradient
          id="art-aero-screen"
          stops={[
            [0, '#04245f'],
            [1, '#0f6fce'],
          ]}
        />
      </defs>
      <rect width="480" height="300" fill="url(#art-aero)" />
      <path d="M0 190C90 130 190 250 300 180S440 150 480 168V300H0Z" fill="#a6ffe4" opacity="0.35" />
      <path d="M150 244h150l16 18H134Z" fill="#083a80" opacity="0.6" />
      <rect x="38" y="30" width="374" height="214" rx="16" fill="#e9f7ff" />
      <rect x="48" y="40" width="354" height="194" rx="9" fill="url(#art-aero-screen)" />
      <path d="M48 150Q190 90 402 128V234H48Z" fill="#7ff5ff" opacity="0.13" />
      <circle cx="72" cy="62" r="9" fill="#bff0ff" />
      <path
        d="M92 62h52M168 62h34M220 62h34"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {rows.flatMap((row, line) =>
        row.map((color, index) => {
          const focused = line === 0 && index === 1;
          return (
            <g key={color} transform={`translate(${64 + index * 84} ${86 + line * 74})`}>
              {focused ? <rect x="-6" y="-6" width="86" height="68" rx="13" fill="#fff" /> : null}
              <rect width="74" height="56" rx="8" fill={color} />
              <circle cx="54" cy="17" r="8" fill="#fff" opacity="0.7" />
              <path
                d="M0 42l20-18 18 14 14-10 22 14v6a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z"
                fill="#042a66"
                opacity="0.4"
              />
            </g>
          );
        }),
      )}
      <g transform="translate(372 96) rotate(9)">
        <rect x="5" y="8" width="76" height="196" rx="30" fill="#04245f" opacity="0.35" />
        <rect width="76" height="196" rx="30" fill="#f7fcff" stroke="#a9d3ec" strokeWidth="3" />
        <circle cx="38" cy="26" r="8" fill="#ff6b57" />
        <circle cx="38" cy="78" r="28" fill="#0a5fb4" />
        <circle cx="38" cy="78" r="11" fill="#d6f4ff" />
        <path d="M38 55l5 6h-10ZM38 101l5-6h-10ZM15 78l6-5v10ZM61 78l-6-5v10Z" fill="#fff" />
        <g fill="#b5d9ee">
          <circle cx="22" cy="128" r="8" />
          <circle cx="54" cy="128" r="8" />
          <circle cx="22" cy="154" r="8" />
          <circle cx="54" cy="154" r="8" />
        </g>
      </g>
    </>
  );
}

const orange = { face: '#ff7a3d', top: '#ffa877', side: '#cc4e1c' };
const teal = { face: '#1f8f9e', top: '#58c3cf', side: '#125f6b' };
const cream = { face: '#fff3d9', top: '#ffffff', side: '#d8c39a' };

function GunbamBlock() {
  return (
    <>
      <rect width="480" height="300" fill="#3b2262" />
      <path
        d={`${Array.from({ length: 16 }, (_, i) => `M${i * 32} 0V300`).join('')}${Array.from({ length: 10 }, (_, i) => `M0 ${i * 32}H480`).join('')}`}
        stroke="#fff"
        opacity="0.08"
      />
      <g stroke="#ffc46b" strokeWidth="2.5" strokeDasharray="5 7" opacity="0.8">
        <path d="M244 84V96M244 188v18M172 142h-28M316 142h22" />
      </g>
      <g stroke="#ffc46b" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M280 52h70M126 186v52H46M294 244h72" />
        <circle cx="352" cy="52" r="4" fill="#ffc46b" />
        <circle cx="44" cy="238" r="4" fill="#ffc46b" />
        <circle cx="368" cy="244" r="4" fill="#ffc46b" />
      </g>
      <Block x={232} y={16} w={18} h={12} d={7} {...teal} />
      <Block x={214} y={38} w={54} h={42} d={12} {...cream} />
      <rect x="224" y="50" width="44" height="15" fill="#2a1540" />
      <rect x="240" y="54" width="14" height="7" fill="#6ff5ff" />
      <Block x={198} y={108} w={84} h={74} d={14} {...orange} />
      <rect x="216" y="128" width="48" height="26" rx="3" fill="#2a1540" />
      <rect x="223" y="135" width="34" height="12" fill="#ffe873" />
      <Block x={112} y={114} w={24} h={64} d={10} {...cream} />
      <Block x={344} y={120} w={84} h={24} d={9} {...teal} />
      <rect x="428" y="124" width="14" height="14" fill="#1a0c2c" />
      <Block x={204} y={222} w={30} h={50} d={10} {...teal} />
      <Block x={254} y={222} w={30} h={50} d={10} {...teal} />
      <g transform="translate(400 206)">
        <rect width="50" height="50" rx="7" fill="#2a1540" stroke="#ffc46b" strokeWidth="2.5" />
        <path d="M25 11l12 25H13Z" fill="#ffe873" />
      </g>
      <g transform="translate(30 30)">
        <rect width="50" height="50" rx="7" fill="#2a1540" stroke="#ffc46b" strokeWidth="2.5" />
        <rect x="14" y="14" width="22" height="22" fill="#ff7a3d" />
      </g>
    </>
  );
}

function GunbamArena() {
  const W = 26;
  const H = 13;
  /** Hauteur de chaque case, ligne par ligne. */
  const map = ['10000001', '00200000', '00001100', '02000020', '00110000', '00000200', '10000001'];
  const cube = (column: number, row: number, height: number) => {
    const x = 226 + (column - row) * W;
    const y = 62 + (column + row) * H - height * 20;
    const base = 14 + height * 20;
    const colors = height === 0 ? null : column < 3 ? orange : column > 4 ? teal : cream;
    const { face, top, side } = colors ?? {
      face: '#6b3560',
      top: (column + row) % 2 ? '#a65a74' : '#94506e',
      side: '#4b2446',
    };
    return (
      <g key={`${column}-${row}`} transform={`translate(${x} ${y})`}>
        <path d={`M0 0l${W} ${H}L0 ${H * 2}l-${W}-${H}Z`} fill={top} />
        <path d={`M-${W} ${H}L0 ${H * 2}v${base}l-${W}-${H}Z`} fill={face} />
        <path d={`M${W} ${H}L0 ${H * 2}v${base}l${W}-${H}Z`} fill={side} />
      </g>
    );
  };
  return (
    <>
      <defs>
        <Gradient
          id="art-arena"
          stops={[
            [0, '#4a2a7b'],
            [0.6, '#e8605a'],
            [1, '#ffc46b'],
          ]}
        />
      </defs>
      <rect width="480" height="300" fill="url(#art-arena)" />
      <circle cx="396" cy="70" r="34" fill="#ffe9a8" opacity="0.9" />
      {map.flatMap((line, row) => [...line].map((height, column) => cube(column, row, Number(height))))}
      <g strokeWidth="3" stroke="#2a1540">
        <path d="M226 55V14" />
        <path d="M228 15l30 9-30 10Z" fill="#ffa877" />
        <path d="M252 224v-41" />
        <path d="M254 184l30 9-30 10Z" fill="#58c3cf" />
      </g>
    </>
  );
}

const drawings: Record<ArtId, () => ReactNode> = {
  'agent-sort': AgentSort,
  'agent-approve': AgentApprove,
  'aero-remote': AeroRemote,
  'gunbam-block': GunbamBlock,
  'gunbam-arena': GunbamArena,
};

export function Art({ id, label }: { id: ArtId; label: string }) {
  const Drawing = drawings[id];
  return (
    <svg className="art" viewBox="0 0 480 300" role="img" aria-label={label} focusable="false">
      <Drawing />
    </svg>
  );
}
