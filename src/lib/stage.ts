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

const onVisibility = (listener: () => void) => {
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
};
/** Onglet caché : les vidéos s'arrêtent, elles ne décodent plus rien pour personne. */
const useTab = () =>
  useSyncExternalStore(
    onVisibility,
    () => !document.hidden,
    () => true,
  );

/**
 * Met en pause les animations CSS d'une page lancée dont le décor est sorti de l'écran, et les reprend à son retour.
 * On surveille le parent de chaque élément animé : un nuage qui attend hors champ doit pouvoir y entrer.
 */
export function restOffscreen(root: Element) {
  const groups = new Map<Element, Animation[]>();
  for (const animation of root.getAnimations({ subtree: true })) {
    const effect = animation.effect;
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    if (!target || !(animation instanceof CSSAnimation) || effect!.getTiming().iterations !== Infinity)
      continue;
    const host = (effect as KeyframeEffect).pseudoElement ? target : (target.parentElement ?? target);
    groups.set(host, [...(groups.get(host) ?? []), animation]);
  }
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) =>
        groups.get(target)?.forEach((animation) => (isIntersecting ? animation.play() : animation.pause())),
      ),
    { rootMargin: '-8px' },
  );
  groups.forEach((_, host) => observer.observe(host));
  return () => observer.disconnect();
}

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
  const tab = useTab();
  return ready && tab && visible && !reduced && layer === front;
}
