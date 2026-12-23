'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { animate, settle } from '@/lib/frame';
import { motionReduced } from '@/lib/prefs';
import { atRest, spring, stepSpring } from '@/lib/spring';

/**
 * Décor en relief : chaque calque marqué par `far()` se décale selon la souris, adouci par un ressort.
 * Le déplacement est écrit sur le calque lui-même. Une variable CSS posée sur le conteneur obligerait le
 * navigateur à recalculer le style de toute la page à chaque image. Rien au doigt ni en animations réduites.
 */
export function Depth({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const layers = [...element.querySelectorAll<HTMLElement>('[data-depth]')].map((layer) => {
      const [x = 0, y = 0, turn = 0] = layer.dataset.depth!.split(' ').map(Number);
      return { style: layer.style, x, y, turn };
    });
    const goal = { x: 0, y: 0 };
    const [x, y] = [spring(), spring()];
    const step = (seconds: number) => {
      stepSpring(x, goal.x, 0.9, 0.8, seconds);
      stepSpring(y, goal.y, 0.9, 0.8, seconds);
      for (const { style, x: dx, y: dy, turn } of layers)
        style.transform = `translate3d(${(x.value * dx).toFixed(1)}px, ${(y.value * dy).toFixed(1)}px, 0) rotate(${(x.value * turn).toFixed(2)}deg)`;
      return !(atRest(x, goal.x, 0.002) && atRest(y, goal.y, 0.002));
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || motionReduced()) return;
      goal.x = (event.clientX / innerWidth) * 2 - 1;
      goal.y = (event.clientY / innerHeight) * 2 - 1;
      animate(step);
    };
    element.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      settle(step);
      element.removeEventListener('pointermove', onMove);
    };
  }, []);
  return (
    <header ref={box} className={className}>
      {children}
    </header>
  );
}
