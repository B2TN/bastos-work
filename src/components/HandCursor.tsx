'use client';

import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import { useEffect, useState } from 'react';

/** Zones où le pointeur du système reste plus précis que la main. */
const NATIVE = 'input:not([type=checkbox]), textarea, select, [data-native-cursor]';
const TARGET = 'a, button, label, [role=switch], [role=radio], input[type=checkbox]';

/** Main dessinée pour ce site. Le point de clic est juste au bout de l'index, qui ne cache donc pas la cible. */
export default function HandCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  // Léger retard et petit dépassement : la main semble tirée par un élastique.
  const spring = { stiffness: 620, damping: 34, mass: 0.6 };
  const smoothX = useSpring(x, spring);
  const smoothY = useSpring(y, spring);
  const lean = useTransform(useVelocity(smoothX), [-2400, 0, 2400], [-20, 0, 20], { clamp: true });
  const rotate = useSpring(lean, { stiffness: 260, damping: 20 });
  const [visible, setVisible] = useState(false);
  const [over, setOver] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    let entered = false;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x.set(event.clientX);
      y.set(event.clientY);
      if (!entered) {
        entered = true;
        smoothX.jump(event.clientX);
        smoothY.jump(event.clientY);
        html.setAttribute('data-hand', '');
      }
      const element = event.target instanceof Element ? event.target : null;
      setVisible(!element?.closest(NATIVE));
      setOver(Boolean(element?.closest(TARGET)));
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => {
      entered = false;
      setVisible(false);
    };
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
  }, [x, y, smoothX, smoothY]);

  return (
    <motion.div
      className="hand"
      data-visible={visible || undefined}
      data-over={over || undefined}
      data-pressed={pressed || undefined}
      style={{ x: smoothX, y: smoothY, rotate }}
      aria-hidden="true"
    >
      <svg width="38" height="47" viewBox="0 0 58 72">
        <g className="hand-shape" strokeLinejoin="round" strokeLinecap="round">
          <path className="hand-cuff" d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z" />
          <path
            className="hand-skin"
            d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z"
          />
          <path className="hand-skin hand-finger" d="M13 42V8.5C13 0 24 0 24 8.5V36" />
          <path className="hand-line" d="M33 32v7M42 33v6" />
        </g>
      </svg>
    </motion.div>
  );
}
