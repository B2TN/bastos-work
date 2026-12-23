import type { ReactNode } from 'react';
import { G, L, Light, P, poly, R, tube } from './kit';
import { SILVER } from './props';

/**
 * Salon télé des années 2000, version Frutiger Aero : mur d'eau claire, baie vitrée, tapis d'herbe.
 * Tout ici est lisse et brillant : pas de `Grain`, et une peinture très légère (voir DOSES dans render.mjs).
 */
const GLOSS = ['#ffffff', '#dcebf2', '#9fb6c4', '#6b8494'] as const;

/** Ouverture de la baie : trouée dans le mur, le ciel animé de la page passe derrière. */
const BAY =
  'M40 34H440C450 34 456 40 456 50V150C456 160 450 166 440 166H40C30 166 24 160 24 150V50C24 40 30 34 40 34Z';
export const Room = () => (
  <>
    <defs>
      <linearGradient id="mur" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e4faff" />
        <stop offset="0.5" stopColor="#93d8ee" />
        <stop offset="1" stopColor="#4aa9d4" />
      </linearGradient>
    </defs>
    <g>
      <path d={`M-10-10H490V204H-10Z${BAY}`} fillRule="evenodd" fill="url(#mur)" />
    </g>
    {/* Grandes courbes de lumière sur le mur. */}
    <path d={`M-10-10H490V22C380 6 300 30 190 18 110 10 50 22-10 34Z`} fill="#d8f6ff" opacity="0.7" />
    <path d="M-10 176C100 164 240 188 490 170V204H-10Z" fill="#4aa6cc" opacity="0.55" />
    <path d={BAY} fill="none" stroke="#f6feff" strokeWidth="7" />
    <path
      d={BAY}
      fill="none"
      stroke="#8fb8ca"
      strokeWidth="1.6"
      transform="translate(0 3.500)"
      opacity="0.8"
    />
    {[166, 314].map((x) => (
      <g key={x}>
        <R x={x - 2.5} y={34} w={5} h={132} f={['#ffffff', '#bcd8e4']} dir="h" />
      </g>
    ))}
    {/* Rideaux légers, tirés sur les côtés. */}
    {[-1, 1].map((side) => (
      <g key={side} transform={side < 0 ? undefined : 'translate(480 0) scale(-1 1)'}>
        <g>
          <P d="M-10 20H34C40 60 22 110 30 178H-10Z" f={['#f2ffe0', '#a8dc6a', '#5da83a']} dir="h" />
        </g>
        <L d="M4 24C8 80 0 130 6 176M18 24C22 80 10 130 17 176" c="#4c8f30" w={1.6} o={0.45} />
      </g>
    ))}
    <R x={-10} y={15} w={500} h={6} r={3} f={['#ffffff', '#8fa8b6']} />
    {/* Plinthe brillante, puis le tapis d'herbe. */}
    <g>
      <R x={-10} y={194} w={500} h={11} f={['#ffffff', '#bcd6e2']} />
    </g>
    <g>
      <R x={-10} y={204} w={500} h={80} f={['#a6e04a', '#58b43a', '#257a34']} />
    </g>
    <Light x={240} y={214} r={190} c="#f2ffb8" o={0.55} />
    {Array.from({ length: 130 }, (_, i) => {
      const x = (i * 137.5) % 490;
      const y = 208 + ((i * 53) % 64);
      const h = 5 + ((i * 29) % 7);
      return (
        <path
          key={i}
          d={`M${x - 1.6} ${y}Q${x} ${y - h * 0.6} ${x + 2} ${y - h}Q${x + 1.4} ${y - h * 0.5} ${x + 1.6} ${y}Z`}
          fill={['#d4f77e', '#2f8f38', '#7fce46'][i % 3]}
          opacity="0.85"
        />
      );
    })}
  </>
);

/** Télé cathodique argentée posée sur son meuble de verre. Le trou de l'écran est transparent. */
const SCREEN = 'M-80-88C-40-92 40-92 80-88 83-60 83-22 80 6 40 10-40 10-80 6-83-22-83-60-80-88Z';
export const Television = () => (
  <>
    <ellipse cx={0} cy={82} rx={118} ry={8} fill="#0d3a24" opacity="0.45" filter="url(#soft)" />
    {/* Meuble : plateau blanc, étagère de verre, consoles rangées dessous. */}
    <g>
      <P d={poly(-104, 36, 104, 36, 112, 46, -112, 46)} f={['#ffffff', '#d4e6ee']} />
      <R x={-112} y={45} w={224} h={7} r={3} f={['#e8f4f8', '#9db9c6']} />
      <R x={-104} y={74} w={208} h={8} r={3} f={['#ffffff', '#9db9c6']} />
      <R x={-104} y={50} w={11} h={28} f={GLOSS} dir="c" />
      <R x={93} y={50} w={11} h={28} f={GLOSS} dir="c" />
    </g>
    <R x={-93} y={52} w={186} h={22} f={['#1b6d9c', '#0c3d62']} o={0.75} />
    <g>
      <R x={-78} y={62} w={62} h={11} r={3} f={['#f8fcfe', '#a9bcc6']} />
      <R x={2} y={59} w={26} h={14} r={3} f={['#5f7482', '#22303a']} />
      <R x={34} y={64} w={46} h={9} r={2} f={['#7cc6ec', '#1f7fc4']} />
    </g>
    <circle cx={-24} cy={67.5} r={1.8} fill="#7cff8a" />
    <L d="M-72 66H-46" c="#6d8390" w={1.6} />
    <defs>
      <linearGradient id="shell" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fdfeff" />
        <stop offset="0.35" stopColor="#dbe6ec" />
        <stop offset="0.62" stopColor="#aebfca" />
        <stop offset="0.7" stopColor="#d3dfe6" />
        <stop offset="1" stopColor="#7f95a3" />
      </linearGradient>
    </defs>
    {/* Coque du poste : large, ronde, façon 2003. */}
    <g>
      <path
        d={`M-92-104C-40-110 40-110 92-104 104-102 106-94 106-84V12C106 26 98 32 86 33 40 38-40 38-86 33-98 32-106 26-106 12V-84C-106-94-104-102-92-104Z${SCREEN}`}
        fillRule="evenodd"
        fill="url(#shell)"
      />
    </g>
    <L d="M-94-97C-44-103 44-103 94-97" c="#ffffff" w={5} o={0.95} />
    <L d="M-86 30C-40 35 40 35 86 30" c="#6d8390" w={2.4} o={0.7} />
    <path d={SCREEN} fill="none" stroke="#18222b" strokeWidth="9" />
    <path
      d={SCREEN}
      fill="none"
      stroke="#5d6f7b"
      strokeWidth="1.4"
      transform="scale(1.055 1.09)"
      opacity="0.9"
    />
    {[-1, 1].map((side) => (
      <g key={side}>
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={side * 96} cy={-74 + i * 9} r={2.4} fill="#53636f" />
        ))}
      </g>
    ))}
    <g>
      <R x={-46} y={18} w={92} h={10} r={5} f={['#eef6fa', '#93a6b2']} />
    </g>
    {[-30, -18, -6].map((x) => (
      <circle key={x} cx={x} cy={23} r={3} fill="#5d6f7b" />
    ))}
    <circle cx={30} cy={23} r={3.6} fill="#8dff5a" />
    <circle cx={30} cy={23} r={8} fill="#8dff5a" opacity="0.35" />
  </>
);

/** Canapé gonflable des années 2000 : vinyle translucide, boudins ronds, deux coussins. */
export const Sofa = () => {
  const vinyl = ['#d6fbff', '#58cdea', '#1688bc', '#0b5788'] as const;
  return (
    <>
      <ellipse cx={0} cy={62} rx={140} ry={9} fill="#0d3a24" opacity="0.5" filter="url(#soft)" />
      <g>
        <R x={-112} y={-50} w={224} h={70} r={30} f={vinyl} />
        <R x={-108} y={2} w={108} h={42} r={19} f={['#e6fdff', '#7adcf2', '#2496c6']} />
        <R x={0} y={2} w={108} h={42} r={19} f={['#e6fdff', '#7adcf2', '#2496c6']} />
        <R x={-118} y={32} w={236} h={28} r={14} f={vinyl} />
        <R x={-142} y={-16} w={46} h={76} r={22} f={vinyl} />
        <R x={96} y={-16} w={46} h={76} r={22} f={vinyl} />
      </g>
      <L
        d="M-84-40C-50-46 40-46 84-40M-131-4C-128-9-116-10-110-6M108-4C112-9 124-10 130-6"
        c="#fff"
        w={5}
        o={0.85}
      />
      <L d="M-92 9H-20M16 9H88" c="#fff" w={4} o={0.7} />
      <L d="M-56-18V-14M0-18V-14M56-18V-14" c="#0b5788" w={4} o={0.5} />
      <G x={-66} y={-8} r={-14}>
        <g>
          <R x={-23} y={-21} w={46} h={42} r={11} f={['#f0ff9a', '#9ad63a', '#4c9628']} />
        </g>
        <circle r={8} fill="#f8ffe0" opacity="0.85" />
      </G>
      <G x={62} y={-6} r={11}>
        <g>
          <R x={-22} y={-20} w={44} h={40} r={11} f={['#ffd98a', '#ff9a3a', '#d2551f']} />
        </g>
        <L d="M-10 0C-5-9 5-9 10 0 5 9-5 9-10 0" c="#fff3d0" w={3} />
      </G>
    </>
  );
};

/** Aquarium : l'eau est translucide, les poissons de la page nagent derrière la vitre. */
export const Aquarium = () => (
  <>
    <ellipse cx={0} cy={62} rx={66} ry={6} fill="#0d3a24" opacity="0.5" filter="url(#soft)" />
    <g>
      <P d={poly(-46, 32, 46, 32, 40, 62, -40, 62)} f={['#ffffff', '#c4d9e2', '#8aa3b0']} />
    </g>
    <R x={-56} y={-38} w={112} h={70} r={12} f={['#9ff0ff', '#2aa6dc', '#0d5ea8']} o={0.5} />
    <g>
      <P
        d="M-55 22C-30 12-6 24 20 16 36 12 48 18 55 20V24C55 29 50 32 44 32H-44C-50 32-55 29-55 24Z"
        f={['#ffe9b0', '#d99a4a']}
      />
      {[
        [-38, 34, -6],
        [-30, 24, 5],
        [34, 40, 5],
        [43, 26, -5],
      ].map(([x, h, lean]) => (
        <P
          key={x}
          d={tube(
            [
              [x!, 20],
              [x! + lean!, 20 - h! * 0.5],
              [x! - lean!, 20 - h!],
            ],
            [7, 6, 2],
          )}
          f={['#b8f06a', '#2f8f38']}
        />
      ))}
      <P d="M2 18C2 2 24 2 24 18Z" f={['#ff9d8a', '#c23a4a']} />
    </g>
    <path d="M9 18C9 9 17 9 17 18Z" fill="#5a1626" />
    <R x={-60} y={-44} w={120} h={11} r={5} f={GLOSS} />
    <path d="M-56-30C-40-34-20-32-14-32L-34 28H-46C-52 28-56 26-56 20Z" fill="#fff" opacity="0.3" />
    <path
      d="M-44-38H44C51-38 56-33 56-26V20C56 27 51 32 44 32H-44C-51 32-56 27-56 20V-26C-56-33-51-38-44-38Z"
      fill="none"
      stroke="#f2fdff"
      strokeWidth="2.6"
      opacity="0.9"
    />
  </>
);
export const Fish = ({ f }: { f: readonly string[] }) => (
  <>
    <g>
      <P d="M-14 0L-31-12C-26 0-26 0-31 12Z" f={[f[0]!, f[2]!]} />
      <P d="M-18 0C-10-14 12-16 24 0 12 16-10 14-18 0Z" f={f} />
      <P d="M-4-11C2-19 12-17 14-10Z" f={[f[0]!, f[2]!]} />
    </g>
    <L d="M4-9C0-3 0 3 4 9" c="#fff" w={3} o={0.85} />
    <circle cx={14} cy={-3} r={3.4} fill="#fff" />
    <circle cx={15} cy={-3} r={1.9} fill="#16110f" />
  </>
);
/** Lampe à bulles : un tube d'eau éclairé, posé sur son socle. */
export const Lamp = (): ReactNode => (
  <>
    <ellipse cx={0} cy={58} rx={30} ry={5} fill="#0d3a24" opacity="0.5" filter="url(#soft)" />
    <Light x={0} y={-10} r={74} c="#b8ff8a" o={0.6} />
    <R x={-15} y={-70} w={30} h={112} r={14} f={['#eaffd0', '#a4ea5a', '#58c23a']} o={0.85} />
    <L d="M-8-60V30" c="#fff" w={4} o={0.8} />
    <g>
      <R x={-18} y={-76} w={36} h={12} r={5} f={SILVER} />
      <P d={poly(-18, 38, 18, 38, 26, 58, -26, 58)} f={SILVER} />
    </g>
  </>
);
