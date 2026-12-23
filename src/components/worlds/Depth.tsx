'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { motionReduced } from '@/lib/prefs';
import { atRest, spring, stepSpring } from '@/lib/spring';

/**
 * Décor en relief : le conteneur reçoit `--mx` et `--my`, de -1 à 1, selon la souris, adoucis par un ressort.
 * Chaque calque s'en sert à sa façon dans worlds.css. Rien au doigt ni en animations réduites.
 */
export function Depth({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const goal = { x: 0, y: 0 };
    const [x, y] = [spring(), spring()];
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const seconds = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      stepSpring(x, goal.x, 0.9, 0.8, seconds);
      stepSpring(y, goal.y, 0.9, 0.8, seconds);
      element.style.setProperty('--mx', x.value.toFixed(3));
      element.style.setProperty('--my', y.value.toFixed(3));
      if (atRest(x, goal.x, 0.002) && atRest(y, goal.y, 0.002)) frame = last = 0;
      else frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || motionReduced()) return;
      const rect = element.getBoundingClientRect();
      goal.x = ((event.clientX - rect.x) / rect.width) * 2 - 1;
      goal.y = ((event.clientY - rect.y) / rect.height) * 2 - 1;
      frame ||= requestAnimationFrame(tick);
    };
    element.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointermove', onMove);
    };
  }, []);
  return (
    <header ref={box} className={className}>
      {children}
    </header>
  );
}
