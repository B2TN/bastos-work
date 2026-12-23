'use client';

/** Mémoire de navigation entre le menu et les écrans : d'où part l'ouverture, où rendre le focus. */
export type OriginId = `channel:${string}` | 'settings' | 'contact';

interface Origin {
  id: OriginId;
  rect: DOMRect;
  time: number;
}

let origin: Origin | null = null;
let lastOrigin: OriginId | null = null;
let fromMenu = false;
let hydrated = false;

export const markHydrated = () => {
  hydrated = true;
};
export const isFirstLoad = () => !hydrated;

export function leaveMenu(id: OriginId, element: Element) {
  origin = { id, rect: element.getBoundingClientRect(), time: performance.now() };
  fromMenu = true;
}

/** Lien suivi à l'intérieur d'un écran : « Menu » ne doit plus faire un simple retour arrière. */
export function leaveScreen() {
  origin = null;
  fromMenu = false;
}

/** Zapping : la chaîne d'après entre par le côté de la flèche utilisée. -1 : à gauche, 1 : à droite. */
let zap = 0;
export const startZap = (side: -1 | 1) => {
  zap = side;
  origin = null;
};
export const takeZap = () => {
  const side = zap;
  zap = 0;
  return side;
};

export const openedFromMenu = () => fromMenu;

export function recentOrigin(id: OriginId): DOMRect | null {
  return origin && origin.id === id && performance.now() - origin.time < 4000 ? origin.rect : null;
}

export const rememberOrigin = (id: OriginId) => {
  lastOrigin = id;
};

export function originElement(id: OriginId | null = lastOrigin): HTMLElement | null {
  return id ? document.querySelector<HTMLElement>(`[data-origin="${CSS.escape(id)}"]`) : null;
}

type Direction = 'left' | 'right' | 'up' | 'down';
export const arrowDirection: Record<string, Direction | undefined> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

export interface Box {
  x: number;
  y: number;
}

/** Index de la cible la plus proche dans une direction, à partir des centres. -1 si aucune. */
export function nearest(from: Box, targets: Box[], direction: Direction): number {
  let best = -1;
  let bestScore = Infinity;
  targets.forEach((target, index) => {
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const horizontal = direction === 'left' || direction === 'right';
    const along = horizontal ? dx : dy;
    const forward = direction === 'right' || direction === 'down' ? along : -along;
    if (forward < 8) return;
    const across = Math.abs(horizontal ? dy : dx);
    // Une cible d'une autre ligne n'est jamais « à droite ».
    if (horizontal && across > forward) return;
    const score = forward + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
  });
  return best;
}
