'use client';

/**
 * Image à charger sans attendre. Rendue côté navigateur exprès : depuis un composant serveur, React lance aussi
 * le chargement pour les pages préparées d'avance, donc les images des neuf chaînes d'un coup.
 */
export const Early = ({
  src,
  priority,
  media,
}: {
  src: string;
  priority: 'high' | 'low';
  media?: string;
}) => <link rel="preload" as="image" href={src} media={media} fetchPriority={priority} />;
