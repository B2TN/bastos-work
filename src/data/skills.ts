import type { Localized } from '@/i18n/routes';

/**
 * Compétences, dans l'ordre des insignes de public/pages/insignes.webp.
 * La jauge ne mesure pas un niveau : un cran allumé = un projet de la liste. Pas de projet, pas de cran.
 */
export interface Skill {
  id: string;
  title: Localized;
  text: Localized;
  /** `channel` : chaîne du site. `lab` : objet de l'étagère du Lab. */
  projects: ({ channel: string } | { lab: string })[];
}
/** Longueur des jauges à l'écran. */
export const GAUGE = 4;

export const skills: Skill[] = [
  {
    id: 'c',
    title: { fr: 'C', en: 'C' },
    text: {
      fr: 'Structures, tableaux, lecture de commandes et sorties vérifiées au caractère près. Appris en BUT, en binôme et avec Git.',
      en: 'Structures, arrays, command parsing and output checked to the character. Learnt on my degree, in a pair and with Git.',
    },
    projects: [{ lab: 'concours' }],
  },
  {
    id: 'python',
    title: { fr: 'Python', en: 'Python' },
    text: {
      fr: 'Le serveur d’un site avec FastAPI, un programme Windows qui se lance d’un clic, et des agents reliés à des outils.',
      en: 'A site’s server with FastAPI, a Windows program that starts in one click, and agents connected to tools.',
    },
    projects: [{ channel: 'studoo' }, { channel: 'olympus-overlay' }, { channel: 'ia-agent' }],
  },
  {
    id: 'web',
    title: { fr: 'Web', en: 'Web' },
    text: {
      fr: 'HTML, CSS, JavaScript et React, de la maquette à la mise en ligne, au clavier comme au doigt.',
      en: 'HTML, CSS, JavaScript and React, from mock-up to launch, for keyboards and fingers alike.',
    },
    projects: [{ channel: 'studoo' }, { channel: 'ce-site' }, { lab: 'kdou-analytics' }],
  },
  {
    id: 'bdd',
    title: { fr: 'Bases de données', en: 'Databases' },
    text: {
      fr: 'Requêtes SQL à plusieurs tables, indicateurs, et stockage dans de vraies applications : Postgres pour Studoo, Drift pour Aero IPTV.',
      en: 'SQL queries across several tables, indicators, and storage in real apps: Postgres for Studoo, Drift for Aero IPTV.',
    },
    projects: [{ lab: 'kdou' }, { lab: 'kdou-analytics' }, { channel: 'studoo' }, { channel: 'aero-iptv' }],
  },
  {
    id: 'typescript',
    title: { fr: 'TypeScript', en: 'TypeScript' },
    text: {
      fr: 'Le site que vous regardez, ses films, ses sons et sa fonction de contact.',
      en: 'The site you are looking at, its films, its sounds and its contact function.',
    },
    projects: [{ channel: 'ce-site' }, { channel: 'ia-agent' }],
  },
  {
    id: 'dart',
    title: { fr: 'Dart et Flutter', en: 'Dart and Flutter' },
    text: {
      fr: 'Une application pour la télé et le PC, qui se pilote à la télécommande et reste fluide sur un petit boîtier.',
      en: 'One app for TV and PC, driven by the remote and smooth even on a small device.',
    },
    projects: [{ channel: 'aero-iptv' }],
  },
  {
    id: 'luau',
    title: { fr: 'Luau', en: 'Luau' },
    text: {
      fr: 'Règles de jeu, modes, bots et interface sur Roblox.',
      en: 'Game rules, modes, bots and interface on Roblox.',
    },
    projects: [{ channel: 'gunbam-evolution' }],
  },
];
