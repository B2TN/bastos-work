import type { Localized } from '@/i18n/routes';

/**
 * Projets du BUT informatique. Ajouter un projet = ajouter une entrée ; l'étagère se remplit dans cet ordre.
 * Tant que la liste est vide, la page montre une étagère vide et le dit.
 */
export interface Coursework {
  title: Localized;
  /** Par exemple « BUT 1, semestre 2 ». */
  term: Localized;
  /** Le sujet, puis ce que j'y ai fait. */
  text: Localized;
  tools: string[];
  /** Image dans public/captures, en 16:9. */
  image?: { src: string; alt: Localized };
  href?: string;
}
export const coursework: Coursework[] = [];

/** Ajouter une expérimentation = ajouter une entrée. `href` est facultatif. */
export interface Experiment {
  title: Localized;
  text: Localized;
  tools: string[];
  href?: string;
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
      fr: 'Tous les sons et la musique d’ambiance de ce site sont calculés en direct par le navigateur.',
      en: 'Every sound on this site, background music included, is computed live by the browser.',
    },
    tools: ['Web Audio'],
  },
  {
    title: { fr: 'Des films écrits en code', en: 'Films written in code' },
    text: {
      fr: 'Les miniatures et les films des chaînes sont des composants React : chaque image est calculée, puis compressée en vidéo légère.',
      en: 'Channel thumbnails and films are React components: every frame is computed, then compressed into light video.',
    },
    tools: ['Remotion', 'GSAP', 'SVG'],
  },
];
