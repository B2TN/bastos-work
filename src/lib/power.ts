'use client';

import { useSyncExternalStore } from 'react';
import { POWER_KEY } from './prefs-boot';

/** `off` : écran noir et bouton « Allumer ». `starting` : le tube s'ouvre. `on` : le menu. */
type Power = 'off' | 'starting' | 'on';

let power: Power | null = null;
const listeners = new Set<() => void>();
/** Valeur de départ posée par bootScript, avant le premier affichage. */
const read = (): Power => (power ??= document.documentElement.dataset.power === 'off' ? 'off' : 'on');

export function setPower(next: Power) {
  power = next;
  document.documentElement.dataset.power = next;
  if (next !== 'off')
    try {
      sessionStorage.setItem(POWER_KEY, '1');
    } catch {
      // Stockage bloqué : l'écran s'allumera de nouveau à la prochaine visite.
    }
  listeners.forEach((listener) => listener());
}

export const isOff = () => read() === 'off';
export function subscribePower(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const usePower = () => useSyncExternalStore(subscribePower, read, (): Power => 'on');
