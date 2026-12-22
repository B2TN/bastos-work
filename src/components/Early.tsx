'use client';

/**
 * Image à charger sans attendre. Rendue côté navigateur exprès : depuis un composant serveur, React lance aussi
 * le chargement pour les pages préparées d'avance, donc les images des neuf chaînes d'un coup.
 */
export const Early = ({ src, priority }: { src: string; priority: 'high' | 'low' }) => (
  <link rel="preload" as="image" href={src} fetchPriority={priority} />
);
