'use client';

import Link, { useLinkStatus } from 'next/link';
import type { ReactNode } from 'react';
import { leaveMenu } from '@/lib/navigation';
import { playSound } from '@/lib/sound';

interface Props {
  slug: string;
  href: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Case de plastique : l'image occupe tout et porte déjà son nom. Le même, en texte, est lu par les lecteurs d'écran. */
export function ChannelTile({ slug, href, title, subtitle, children }: Props) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        className="tile"
        data-nav
        data-origin={`channel:${slug}`}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') playSound('hover');
        }}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          leaveMenu(`channel:${slug}`, event.currentTarget);
          playSound('open');
        }}
      >
        <span className="tile-frame">
          <span className="tile-face">{children}</span>
          <Pending />
        </span>
        <span className="sr-only">
          {title}, {subtitle}
        </span>
      </Link>
    </li>
  );
}

/** Connexion lente : la case montre qu'elle a bien reçu le clic (le délai est dans le CSS). */
function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span className="tile-pending" aria-hidden="true" /> : null;
}
