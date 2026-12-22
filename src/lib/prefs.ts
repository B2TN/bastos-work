'use client';

import { useSyncExternalStore } from 'react';
import { PREFS_KEY } from './prefs-boot';

export interface Prefs {
  theme: 'light' | 'dark' | 'auto';
  sound: boolean;
  /** 0 à 100 */
  volume: number;
  music: boolean;
  cursor: boolean;
  /** `null` : suit le réglage du système. */
  reduced: boolean | null;
  mailSeen: boolean;
}

export const defaultPrefs: Prefs = {
  theme: 'light',
  sound: true,
  volume: 35,
  music: false,
  cursor: true,
  reduced: null,
  mailSeen: false,
};

let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    cache = raw ? { ...defaultPrefs, ...(JSON.parse(raw) as Partial<Prefs>) } : defaultPrefs;
  } catch {
    // Stockage bloqué ou illisible : le site marche avec les réglages par défaut.
    cache = defaultPrefs;
  }
  return cache;
}

function apply(prefs: Prefs) {
  const root = document.documentElement;
  const dark =
    prefs.theme === 'dark' || (prefs.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.motion = isReduced(prefs) ? 'reduced' : 'full';
}

function isReduced(prefs: Prefs) {
  return prefs.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function notify() {
  apply(read());
  listeners.forEach((listener) => listener());
}

export const getPrefs = read;
export const motionReduced = () => isReduced(read());

export function setPrefs(patch: Partial<Prefs>) {
  cache = { ...read(), ...patch };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(cache));
  } catch {
    // Le réglage vaut au moins pour cette visite.
  }
  notify();
}

export function resetPrefs() {
  try {
    localStorage.removeItem(PREFS_KEY);
  } catch {
    // Rien à effacer.
  }
  cache = defaultPrefs;
  notify();
}

export function subscribePrefs(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Suit les changements du système et des autres onglets. */
export function watchEnvironment() {
  const queries = [
    matchMedia('(prefers-color-scheme: dark)'),
    matchMedia('(prefers-reduced-motion: reduce)'),
  ];
  const onStorage = (event: StorageEvent) => {
    if (event.key !== PREFS_KEY && event.key !== null) return;
    cache = null;
    notify();
  };
  queries.forEach((query) => query.addEventListener('change', notify));
  window.addEventListener('storage', onStorage);
  return () => {
    queries.forEach((query) => query.removeEventListener('change', notify));
    window.removeEventListener('storage', onStorage);
  };
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribePrefs, read, () => defaultPrefs);
}

export function useReduced(): boolean {
  return useSyncExternalStore(subscribePrefs, motionReduced, () => false);
}

const FINE_POINTER = '(hover: hover) and (pointer: fine)';
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    (listener) => {
      const query = matchMedia(FINE_POINTER);
      query.addEventListener('change', listener);
      return () => query.removeEventListener('change', listener);
    },
    () => matchMedia(FINE_POINTER).matches,
    () => false,
  );
}
