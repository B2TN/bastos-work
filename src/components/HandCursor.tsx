'use client';

import { useEffect, useRef } from 'react';
import { animate, settle } from '@/lib/frame';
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
 * Une seule main à la fois : tant que la page se charge, celle de `cursor: url()` (globals.css) ; dès que ce
 * composant est là, le pointeur du système est masqué partout, pseudo-éléments et barres de défilement compris,
 * et seule la main dessinée reste.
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

    const draw = () => {
      element.style.transform = `translate3d(${x.value.toFixed(2)}px, ${y.value.toFixed(2)}px, 0) rotate(${tilt.value.toFixed(2)}deg) scale(${press.value.toFixed(3)})`;
    };
    const tick = (seconds: number) => {
      stepSpring(x, goal.x, 0.13, 0.72, seconds);
      stepSpring(y, goal.y, 0.13, 0.72, seconds);
      // La main penche dans le sens du geste, comme un poignet qui traîne derrière.
      const lean = Math.max(-26, Math.min(26, x.speed * 0.016));
      stepSpring(tilt, lean, 0.34, 0.42, seconds);
      const grip = pressed ? 0.86 : element.hasAttribute('data-over') ? 1.08 : 1;
      stepSpring(press, grip, 0.2, 0.5, seconds);
      draw();
      return !(atRest(x, goal.x) && atRest(y, goal.y) && atRest(tilt, 0) && atRest(press, grip, 0.002));
    };
    const wake = () => animate(tick);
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
    // Chrome, Edge et Safari : le site dessine les barres de défilement (globals.css), la main passe dessus.
    const ownBars = CSS.supports('selector(::-webkit-scrollbar)');
    /** Ailleurs, le navigateur montre toujours sa flèche sur la barre du bord droit : la main s'efface. */
    const onScrollbar = (event: PointerEvent) => {
      if (ownBars || event.clientX < innerWidth - 24) return false;
      const scroller = document.querySelector('.screen-scroll') ?? document.documentElement;
      return event.clientX >= scroller.clientWidth;
    };

    /**
     * Barre tirée : le navigateur garde pour lui les mouvements de la souris, jusqu'au relâchement compris.
     * La main suit alors le défilement, ramené à la course de la barre.
     */
    let bar: { box: Element; left: number; top: number; x: number; y: number } | null = null;
    const grabBar = (event: PointerEvent) => {
      const box = event.target;
      if (!ownBars || !(box instanceof Element)) return null;
      const { left, top } = box.getBoundingClientRect();
      const inside =
        event.clientX < left + box.clientLeft + box.clientWidth &&
        event.clientY < top + box.clientTop + box.clientHeight;
      if (inside || getComputedStyle(box).display === 'inline') return null;
      return { box, left: box.scrollLeft, top: box.scrollTop, x: event.clientX, y: event.clientY };
    };
    const onScroll = (event: Event) => {
      if (!bar || event.target !== bar.box) return;
      const { box } = bar;
      goal.x = bar.x + ((box.scrollLeft - bar.left) * box.clientWidth) / box.scrollWidth;
      goal.y = bar.y + ((box.scrollTop - bar.top) * box.clientHeight) / box.scrollHeight;
      land();
      draw();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        hide();
        return;
      }
      if (bar && !event.buttons) onUp();
      [goal.x, goal.y] = [event.clientX, event.clientY];
      const under = event.target instanceof Element ? event.target : null;
      element.toggleAttribute('data-over', Boolean(under?.closest(TARGET)));
      if (under?.closest(TEXT) || onScrollbar(event)) return hide();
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
      bar = grabBar(event);
      land();
      draw();
      if (!motionReduced()) wake();
    };
    const onUp = () => {
      pressed = false;
      bar = null;
      element.removeAttribute('data-pressed');
      if (shown && !motionReduced()) wake();
    };
    // Un lien ou une image « emporté » par un geste vif : le navigateur traînerait une copie, sous sa propre flèche.
    const noGhost = (event: DragEvent) => event.preventDefault();
    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget) hide();
    };
    // Posé avant le premier mouvement : quand la main dessinée arrive, l'autre a déjà disparu.
    html.setAttribute('data-hand', '');
    const options = { passive: true, capture: true } as const;
    window.addEventListener('pointermove', onMove, options);
    window.addEventListener('pointerdown', onDown, options);
    window.addEventListener('pointerup', onUp, options);
    window.addEventListener('pointercancel', onUp, options);
    window.addEventListener('pointerout', onOut, options);
    window.addEventListener('scroll', onScroll, options);
    window.addEventListener('dragstart', noGhost);
    window.addEventListener('blur', hide);
    return () => {
      settle(tick);
      window.removeEventListener('pointermove', onMove, options);
      window.removeEventListener('pointerdown', onDown, options);
      window.removeEventListener('pointerup', onUp, options);
      window.removeEventListener('pointercancel', onUp, options);
      window.removeEventListener('pointerout', onOut, options);
      window.removeEventListener('scroll', onScroll, options);
      window.removeEventListener('dragstart', noGhost);
      window.removeEventListener('blur', hide);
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
