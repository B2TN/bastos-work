'use client';

import { useSyncExternalStore } from 'react';
import type { FilmId } from '@/data/channels';

/** Un « jeu » en cours de lancement. L'écran de démarrage vit dans la coque, il survit au changement de page. */
export interface Game {
  /** Page à ouvrir. */
  href: string;
  title: string;
  /** Son nom en logo peint, voir `Logo`. */
  film: FilmId;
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
