'use client';

import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { useReduced } from './prefs';

/** Ce qui décide si une vidéo tourne : page prête, menu découvert, animations permises, image à l'écran. */
let live = false;
let covered = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Une seconde après l'activation de la page : les vidéos ne retardent pas le premier affichage. */
export function setLive() {
  live = true;
  notify();
}
/** Un écran recouvre entièrement le menu. */
export function setCovered(value: boolean) {
  covered = value;
  document.documentElement.toggleAttribute('data-covered', value);
  notify();
}

const useLive = () =>
  useSyncExternalStore(
    subscribe,
    () => live,
    () => false,
  );
const useCovered = () =>
  useSyncExternalStore(
    subscribe,
    () => covered,
    () => false,
  );

function useOnScreen(ref: RefObject<Element | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), {
      threshold: 0.15,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}

/** `menu` : tourne tant que rien ne recouvre le menu. `screen` : attend que l'écran ait fini de s'ouvrir. */
export type Layer = 'menu' | 'screen';

export function usePlaying(ref: RefObject<Element | null>, layer: Layer) {
  const ready = useLive();
  const front = useCovered() ? 'screen' : 'menu';
  const reduced = useReduced();
  const visible = useOnScreen(ref);
  return ready && visible && !reduced && layer === front;
}
