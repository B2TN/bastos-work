import type { Localized } from '@/i18n/routes';

/** Ajouter une expérimentation = ajouter une entrée. `href` est facultatif. */
export interface Experiment {
  title: Localized;
  text: Localized;
  tools: string[];
  href?: string;
}

export const experiments: Experiment[] = [
  {
    title: { fr: 'La main au bout du ressort', en: 'The hand on a spring' },
    text: {
      fr: 'Un curseur dessiné en SVG qui suit la souris avec un ressort, penche selon la vitesse et plie l’index au clic.',
      en: 'A cursor drawn in SVG that follows the mouse on a spring, leans with speed and bends its finger on click.',
    },
    tools: ['SVG', 'Motion'],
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
    title: { fr: 'Des miniatures sans vidéo', en: 'Thumbnails without video' },
    text: {
      fr: 'Les aperçus du menu sont des dessins vectoriels animés en CSS, nets à toutes les tailles.',
      en: 'The previews in the menu are vector drawings animated with CSS, sharp at every size.',
    },
    tools: ['SVG', 'CSS'],
  },
];
