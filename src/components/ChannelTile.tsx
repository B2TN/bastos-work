'use client';

import Link, { useLinkStatus } from 'next/link';
import { useRef, useState, type ReactNode } from 'react';
import { leaveMenu } from '@/lib/navigation';
import { playSound } from '@/lib/sound';

interface Props {
  slug: string;
  href: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Case de plastique : l'image occupe tout, le nom n'apparaît qu'au survol ou au focus.
 * Au doigt, le premier appui montre le nom et le deuxième ouvre la chaîne.
 */
export function ChannelTile({ slug, href, title, subtitle, children }: Props) {
  const [named, setNamed] = useState(false);
  /** Le toucher en cours doit-il seulement montrer le nom ? */
  const reveal = useRef(false);
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        className="tile"
        data-nav
        data-named={named || undefined}
        data-origin={`channel:${slug}`}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') playSound('hover');
        }}
        onPointerDown={(event) => {
          // Un lecteur d'écran a déjà mis le focus sur la case et lu son nom : il ouvre du premier coup.
          reveal.current =
            event.pointerType === 'touch' && !named && document.activeElement !== event.currentTarget;
        }}
        onBlur={() => setNamed(false)}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          if (reveal.current) {
            reveal.current = false;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            setNamed(true);
            playSound('hover');
            return;
          }
          leaveMenu(`channel:${slug}`, event.currentTarget);
          playSound('open');
        }}
      >
        <span className="tile-frame">
          <span className="tile-face">{children}</span>
          <Pending />
        </span>
        <span className="tile-label">{title}</span>
        <span className="sr-only">, {subtitle}</span>
      </Link>
    </li>
  );
}

/** Connexion lente : la case montre qu'elle a bien reçu le clic (le délai est dans le CSS). */
function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span className="tile-pending" aria-hidden="true" /> : null;
}
