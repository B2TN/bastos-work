'use client';

import { lazy, type ComponentProps } from 'react';

/**
 * Le code propre à une chaîne n'arrive qu'avec elle : ni le menu ni les autres pages ne le téléchargent.
 * Sans écran d'attente : le routeur garde la page précédente jusqu'à ce que la suivante soit prête.
 * Les composants sont enveloppés, car un composant serveur ne sait pas rendre directement un `lazy`.
 */
const LazyAbout = lazy(() => import('./worlds/About').then((m) => ({ default: m.About })));
const LazyLab = lazy(() => import('./worlds/Lab').then((m) => ({ default: m.Lab })));
const LazySkills = lazy(() => import('./worlds/Skills').then((m) => ({ default: m.Skills })));
const LazyAeroTv = lazy(() => import('./worlds/AeroTv').then((m) => ({ default: m.AeroTv })));
const LazyKitBoard = lazy(() => import('./worlds/KitBoard').then((m) => ({ default: m.KitBoard })));

export const About = (props: ComponentProps<typeof LazyAbout>) => <LazyAbout {...props} />;
export const Lab = (props: ComponentProps<typeof LazyLab>) => <LazyLab {...props} />;
export const Skills = (props: ComponentProps<typeof LazySkills>) => <LazySkills {...props} />;
export const AeroTv = (props: ComponentProps<typeof LazyAeroTv>) => <LazyAeroTv {...props} />;
export const KitBoard = (props: ComponentProps<typeof LazyKitBoard>) => <LazyKitBoard {...props} />;
