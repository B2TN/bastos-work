import type { ReactNode } from 'react';

export interface Show {
  /** Fond partagé par la miniature et le film. */
  sky: (t: number, period: number) => ReactNode;
  /** Boucle de 5 s. */
  Thumb: (props: { t: number }) => ReactNode;
  /** Trois scènes de 4,5 s ; le site affiche une phrase sous chacune. */
  shots: ((props: { t: number }) => ReactNode)[];
}
