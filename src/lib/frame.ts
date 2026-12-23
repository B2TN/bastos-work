'use client';

/**
 * Une seule boucle d'images pour tout le site : main, décors en relief, promeneur.
 * Chacun s'inscrit tant qu'il bouge et se retire dès qu'il est posé ; quand personne n'est inscrit, rien ne tourne.
 * `step` reçoit le temps écoulé en secondes et rend `true` tant qu'il a encore à faire.
 */
type Step = (seconds: number) => boolean;

const steps = new Set<Step>();
let frame = 0;
let last = 0;

const loop = (now: number) => {
  // Au retour d'un onglet caché, l'écart se compte en minutes : on repart d'une image normale.
  const seconds = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
  last = now;
  for (const step of steps) if (!step(seconds)) steps.delete(step);
  if (steps.size) frame = requestAnimationFrame(loop);
  else frame = last = 0;
};

export function animate(step: Step) {
  steps.add(step);
  frame ||= requestAnimationFrame(loop);
}
export const settle = (step: Step) => void steps.delete(step);
