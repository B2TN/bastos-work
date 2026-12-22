'use client';

import { useSyncExternalStore } from 'react';

/** Un « jeu » en cours de lancement. L'écran de démarrage vit dans la coque, il survit au changement de page. */
export interface Game {
  /** Page à ouvrir. */
  href: string;
  title: string;
  /** Tracé de son nom, voir `titleUrl`. */
  name: string;
  /** Fond de la chaîne, voir `bandUrl`. */
  band: string;
}

let game: Game | null = null;
const listeners = new Set<() => void>();
const set = (next: Game | null) => {
  game = next;
  listeners.forEach((listener) => listener());
};

export const launchGame = (next: Game) => set(next);
export const endLaunch = () => set(null);

export const useGame = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => game,
    () => null,
  );
