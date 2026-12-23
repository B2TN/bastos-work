'use client';

import { useEffect, useRef } from 'react';
import { motionReduced, usePrefs } from '@/lib/prefs';
import { atRest, spring, stepSpring } from '@/lib/spring';

const TARGET =
  'a, button, label, [role=switch], [role=slider], [role=tab], input:not([type=text], [type=email])';
/** Champs de saisie : le curseur de texte du système reprend la main. */
const TEXT =
  'textarea, input:is([type=text], [type=email], [type=search], [type=tel], [type=url], :not([type]))';

/**
 * Main tenue comme une télécommande à pointeur : elle suit avec un peu de retard, penche avec la vitesse
 * et se pose avec un léger rebond. Le clic, lui, reste au pixel : c'est toujours le vrai pointeur qui vise,
 * et la main le rejoint d'un coup dès que l'on appuie.
 * Avant le premier mouvement, `cursor: url()` (globals.css) montre déjà la même main : jamais de flèche.
 */
export function HandCursor() {
  return usePrefs().cursor ? <Hand /> : null;
}

function Hand() {
  const hand = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const element = hand.current;
    if (!element || !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return;
    const goal = { x: 0, y: 0 };
    const [x, y, tilt, press] = [spring(), spring(), spring(), spring(1)];
    let pressed = false;
    let shown = false;
    let frame = 0;
    let last = 0;

    const draw = () => {
      element.style.transform = `translate3d(${x.value.toFixed(2)}px, ${y.value.toFixed(2)}px, 0) rotate(${tilt.value.toFixed(2)}deg) scale(${press.value.toFixed(3)})`;
    };
    const tick = (now: number) => {
      const seconds = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      stepSpring(x, goal.x, 0.13, 0.72, seconds);
      stepSpring(y, goal.y, 0.13, 0.72, seconds);
      // La main penche dans le sens du geste, comme un poignet qui traîne derrière.
      const lean = Math.max(-26, Math.min(26, x.speed * 0.016));
      stepSpring(tilt, lean, 0.34, 0.42, seconds);
      const grip = pressed ? 0.86 : element.hasAttribute('data-over') ? 1.08 : 1;
      stepSpring(press, grip, 0.2, 0.5, seconds);
      draw();
      const still = atRest(x, goal.x) && atRest(y, goal.y) && atRest(tilt, 0) && atRest(press, grip, 0.002);
      if (still) {
        frame = 0;
        last = 0;
      } else frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(tick);
    };
    /** Rejoint le vrai pointeur sans délai. */
    const land = () => {
      [x.value, y.value] = [goal.x, goal.y];
      x.speed *= 0.2;
      y.speed *= 0.2;
    };
    const hide = () => {
      shown = false;
      element.removeAttribute('data-visible');
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        hide();
        html.removeAttribute('data-hand');
        return;
      }
      [goal.x, goal.y] = [event.clientX, event.clientY];
      const under = event.target instanceof Element ? event.target : null;
      html.setAttribute('data-hand', '');
      element.toggleAttribute('data-over', Boolean(under?.closest(TARGET)));
      if (under?.closest(TEXT)) return hide();
      if (!shown || motionReduced()) land();
      if (!shown) {
        shown = true;
        element.setAttribute('data-visible', '');
      }
      if (motionReduced()) {
        tilt.value = 0;
        draw();
      } else wake();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pressed = true;
      element.setAttribute('data-pressed', '');
      [goal.x, goal.y] = [event.clientX, event.clientY];
      land();
      draw();
      if (!motionReduced()) wake();
    };
    const onUp = () => {
      pressed = false;
      element.removeAttribute('data-pressed');
      if (shown && !motionReduced()) wake();
    };
    const options = { passive: true, capture: true } as const;
    window.addEventListener('pointermove', onMove, options);
    window.addEventListener('pointerdown', onDown, options);
    window.addEventListener('pointerup', onUp, options);
    window.addEventListener('pointercancel', onUp, options);
    html.addEventListener('pointerleave', hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove, options);
      window.removeEventListener('pointerdown', onDown, options);
      window.removeEventListener('pointerup', onUp, options);
      window.removeEventListener('pointercancel', onUp, options);
      html.removeEventListener('pointerleave', hide);
      html.removeAttribute('data-hand');
    };
  }, []);

  return (
    <div ref={hand} className="hand" aria-hidden="true">
      <svg width="43" height="53" viewBox="0 0 58 72">
        <defs>
          <linearGradient id="hand-skin" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.55" stopColor="#f3f1ea" />
            <stop offset="1" stopColor="#b3bcc4" />
          </linearGradient>
          <linearGradient id="hand-cuff" x1="0" x2="1">
            <stop offset="0" stopColor="#4fd0f7" />
            <stop offset="1" stopColor="#0f7fb0" />
          </linearGradient>
        </defs>
        <g stroke="#1f3442" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z" fill="url(#hand-cuff)" />
          <path
            d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z"
            fill="url(#hand-skin)"
          />
          <path className="hand-finger" d="M13 42V8.500C13 0 24 0 24 8.500V36" fill="url(#hand-skin)" />
          <path d="M33 32v7M42 33v6" fill="none" strokeWidth="2.4" />
        </g>
      </svg>
    </div>
  );
}
