import type { Localized } from '@/i18n/routes';

/**
 * Projets du BUT informatique, présentés comme des objets sur l'étagère de l'atelier.
 * Ajouter un projet = ajouter une entrée. Rien ici ne vient d'un dépôt privé : seulement le sujet et ma part.
 */
export interface Coursework {
  id: string;
  /** Étiquette collée sur l'étagère. */
  label: string;
  /** Dessin dans public/pages (video/src/art.tsx). */
  object: { name: 'terminal' | 'tiroirs' | 'cadre'; width: number; height: number };
  title: Localized;
  term: Localized;
  /** Le sujet. */
  brief: Localized;
  /** Ce que j'y ai fait. */
  mine: Localized;
  /** Où en est le projet. */
  result: Localized;
  tools: string[];
  links?: { label: Localized; href: string }[];
}
export const coursework: Coursework[] = [
  {
    id: 'concours',
    label: 'C',
    object: { name: 'terminal', width: 640, height: 540 },
    title: { fr: 'Interpréteur de commandes en C', en: 'Command interpreter in C' },
    term: {
      fr: 'SAÉ 1.01, BUT 1, de septembre à novembre 2026, en binôme avec Aydan Soupama',
      en: 'SAÉ 1.01 project, first year, September to November 2026, in a pair with Aydan Soupama',
    },
    brief: {
      fr: 'Gérer des participants et leurs concours au clavier : inscriptions, gains, scores, classements. Le programme lit dix commandes et doit répondre au caractère près comme la référence.',
      en: 'Manage participants and their contests from the keyboard: sign-ups, winnings, scores, rankings. The program reads ten commands and must match the reference output to the character.',
    },
    mine: {
      fr: 'J’ai écrit les commandes GAIN, SCORES, COMPARAISON et BILAN, puis corrigé le classement final des ex æquo. Aydan a posé l’architecture, le premier sprint et CLASSEMENT.',
      en: 'I wrote the GAIN, SCORES, COMPARAISON and BILAN commands, then fixed how ties are ranked. Aydan set up the architecture, the first sprint and CLASSEMENT.',
    },
    result: {
      fr: 'Quatre sprints sur quatre. La version finale passe les vingt jeux d’essai fournis.',
      en: 'Four sprints out of four. The final version passes all twenty test sets we were given.',
    },
    tools: ['C', 'Git et GitHub', 'CLion', 'Doxygen'],
  },
  {
    id: 'kdou',
    label: 'SQL',
    object: { name: 'tiroirs', width: 520, height: 640 },
    title: { fr: 'Base de données KDou', en: 'KDou database' },
    term: { fr: 'SAÉ 1.04, BUT 1, automne 2026', en: 'SAÉ 1.04 project, first year, autumn 2026' },
    brief: {
      fr: 'Faire parler la base d’une société fictive de négoce d’épicerie fine : commandes, fournisseurs, clients, stocks.',
      en: 'Get answers out of the database of a fictional fine-food trading company: orders, suppliers, customers, stock.',
    },
    mine: {
      fr: 'Un rapport individuel de requêtes SQL sous Access : jointures multiples, sous-requêtes, agrégats, auto-jointure. J’ai aussi proposé un indicateur, les stocks dormants : des produits très présents en réserve que plus personne ne commande.',
      en: 'An individual report of SQL queries in Access: multiple joins, subqueries, aggregates, a self-join. I also suggested an indicator, dormant stock: products that fill the warehouse and that nobody orders any more.',
    },
    result: { fr: 'Rapport rendu en novembre 2026.', en: 'Report handed in in November 2026.' },
    tools: ['SQL', 'Microsoft Access'],
  },
  {
    id: 'kdou-analytics',
    label: 'WEB',
    object: { name: 'cadre', width: 600, height: 540 },
    title: { fr: 'Kdou Analytics', en: 'Kdou Analytics' },
    term: {
      fr: 'Rapport de groupe de la même SAÉ, à quatre, octobre et novembre 2026',
      en: 'Group report for the same project, four people, October and November 2026',
    },
    brief: {
      fr: 'Présenter les requêtes et leurs résultats sur une page web plutôt que dans un document.',
      en: 'Present the queries and their results on a web page instead of in a document.',
    },
    mine: {
      fr: 'J’ai rédigé mes requêtes sur le chiffre d’affaires selon l’origine des fournisseurs, européenne ou non, et les liens du menu.',
      en: 'I wrote my queries on revenue by supplier origin, European or not, and the menu links.',
    },
    result: {
      fr: 'La page est en ligne et son code est public.',
      en: 'The page is online and its code is public.',
    },
    tools: ['HTML', 'CSS', 'SQL'],
    links: [
      {
        label: { fr: 'Ouvrir Kdou Analytics', en: 'Open Kdou Analytics' },
        href: 'https://kdou-analytics.leyvei.dev',
      },
      {
        label: { fr: 'Voir son code', en: 'See its code' },
        href: 'https://github.com/aydansoupama/kdou_analytics',
      },
    ],
  },
];

/** Essais épinglés au tableau de liège. Ajouter un essai = ajouter une entrée. */
export interface Experiment {
  title: Localized;
  text: Localized;
  tools: string[];
}

export const experiments: Experiment[] = [
  {
    title: { fr: 'Une télé par-dessus la page', en: 'A TV over the page' },
    text: {
      fr: 'Lignes de balayage, neige et bords sombres d’un vieux téléviseur, en CSS. Le dosage se règle dans les paramètres.',
      en: 'Scanlines, noise and the dark edges of an old television, in CSS. Its strength is adjustable in the settings.',
    },
    tools: ['CSS'],
  },
  {
    title: { fr: 'Des sons sans fichier audio', en: 'Sounds without audio files' },
    text: {
      fr: 'Tous les sons et la musique de ce site sont calculés en direct par le navigateur.',
      en: 'Every sound on this site, music included, is computed live by the browser.',
    },
    tools: ['Web Audio'],
  },
  {
    title: { fr: 'Des films écrits en code', en: 'Films written in code' },
    text: {
      fr: 'Les miniatures et les films des chaînes sont des composants React, rendus image par image puis compressés.',
      en: 'Channel thumbnails and films are React components, rendered frame by frame then compressed.',
    },
    tools: ['Remotion', 'GSAP', 'SVG'],
  },
];
