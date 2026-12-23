import type { ReactNode } from 'react';
import type { Frame, Lettering } from './kit';

export type Lang = 'fr' | 'en';
export interface Show {
  /** Nom de la chaîne. Un seul texte quand il est le même dans les deux langues. */
  title: string | Record<Lang, string>;
  look: Lettering;
  /** Décor principal : miniature (boucle de 5 s) et première scène du film. Le haut reste calme, sous le titre. */
  Hero: (props: { t: number }) => ReactNode;
  /** Première scène du film, quand elle diffère de la miniature. */
  Opening?: (props: { t: number }) => ReactNode;
  /** Deux autres scènes de 4,5 s ; le site affiche une phrase sous chacune. */
  shots: [(props: { t: number }) => ReactNode, (props: { t: number }) => ReactNode];
  /** Cadrage des trois scènes dans le film vertical, quand le milieu de l'image ne suffit pas. */
  frames?: [Frame?, Frame?, Frame?];
}
