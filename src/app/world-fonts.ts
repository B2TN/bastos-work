import localFont from 'next/font/local';
import type { World } from '@/data/channels';

/**
 * Chaque page lancée a sa typographie, comme chaque jeu a la sienne : `--w-title` et `--w-text`.
 * Sans préchargement : le navigateur ne télécharge que les deux polices de la page affichée.
 */
const istok = localFont({
  src: [
    { path: '../fonts/mondes/istok-web-400.woff2', weight: '400' },
    { path: '../fonts/mondes/istok-web-700.woff2', weight: '700' },
  ],
  variable: '--w-text',
  preload: false,
});
const cinzel = localFont({ src: '../fonts/mondes/cinzel-700.woff2', variable: '--w-title', preload: false });
const alegreyaSans = localFont({
  src: [
    { path: '../fonts/mondes/alegreya-sans-500.woff2', weight: '400' },
    { path: '../fonts/mondes/alegreya-sans-700.woff2', weight: '700' },
  ],
  variable: '--w-text',
  preload: false,
});
const jersey = localFont({
  src: '../fonts/mondes/jersey-15-400.woff2',
  variable: '--w-title',
  preload: false,
});
const barlow = localFont({
  src: [
    { path: '../fonts/mondes/barlow-500.woff2', weight: '400' },
    { path: '../fonts/mondes/barlow-700.woff2', weight: '700' },
  ],
  variable: '--w-text',
  preload: false,
});
const plexMono = localFont({
  src: [
    { path: '../fonts/mondes/ibm-plex-mono-500.woff2', weight: '400' },
    { path: '../fonts/mondes/ibm-plex-mono-700.woff2', weight: '700' },
  ],
  variable: '--w-title',
  preload: false,
});
const plexSans = localFont({
  src: [
    { path: '../fonts/mondes/ibm-plex-sans-500.woff2', weight: '400' },
    { path: '../fonts/mondes/ibm-plex-sans-700.woff2', weight: '700' },
  ],
  variable: '--w-text',
  preload: false,
});
const caveat = localFont({
  src: '../fonts/mondes/caveat-brush-400.woff2',
  variable: '--w-title',
  preload: false,
});
const bitter = localFont({
  src: [
    { path: '../fonts/mondes/bitter-500.woff2', weight: '400' },
    { path: '../fonts/mondes/bitter-700.woff2', weight: '700' },
  ],
  variable: '--w-text',
  preload: false,
});
const berkshire = localFont({
  src: '../fonts/mondes/berkshire-swash-400.woff2',
  variable: '--w-title',
  preload: false,
});
const alegreya = localFont({
  src: [
    { path: '../fonts/mondes/alegreya-500.woff2', weight: '400' },
    { path: '../fonts/mondes/alegreya-700.woff2', weight: '700' },
  ],
  variable: '--w-text',
  preload: false,
});

export const worldFonts: Record<World, string> = {
  aero: istok.variable,
  olympus: `${cinzel.variable} ${alegreyaSans.variable}`,
  skills: `${jersey.variable} ${barlow.variable}`,
  site: `${plexMono.variable} ${plexSans.variable}`,
  lab: `${caveat.variable} ${bitter.variable}`,
  about: `${berkshire.variable} ${alegreya.variable}`,
};
