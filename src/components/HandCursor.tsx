'use client';

import { useEffect, useRef, useState } from 'react';

const TARGET = 'a, button, label, input, textarea, [role=switch]';

/**
 * Main dessinée pour ce site. Elle remplace la flèche du système partout, champs compris : jamais deux curseurs.
 * Le bout de l'index est exactement le point de clic, et la main suit la souris sans retard.
 */
export default function HandCursor() {
  const hand = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [over, setOver] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !hand.current) return;
      hand.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      html.setAttribute('data-hand', '');
      setVisible(true);
      setOver(event.target instanceof Element && Boolean(event.target.closest(TARGET)));
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    html.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      html.removeEventListener('pointerleave', onLeave);
      html.removeAttribute('data-hand');
    };
  }, []);

  return (
    <div
      ref={hand}
      className="hand"
      data-visible={visible || undefined}
      data-over={over || undefined}
      data-pressed={pressed || undefined}
      aria-hidden="true"
    >
      <svg width="42" height="52" viewBox="0 0 58 72">
        <defs>
          <linearGradient id="hand-skin" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.6" stopColor="#f1f4f5" />
            <stop offset="1" stopColor="#b9c4ca" />
          </linearGradient>
        </defs>
        <g className="hand-shape" strokeLinejoin="round" strokeLinecap="round">
          <path className="hand-cuff" d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z" />
          <path
            className="hand-skin"
            d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z"
          />
          <path className="hand-skin hand-finger" d="M13 42V8.500C13 0 24 0 24 8.500V36" />
          <path className="hand-line" d="M33 32v7M42 33v6" />
        </g>
      </svg>
    </div>
  );
}
