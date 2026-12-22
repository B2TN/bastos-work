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
        <span className="tile-scene">{children}</span>
        <Pending />
        <span className="tile-label">
          <strong>{title}</strong>
          <span className="tile-subtitle">{subtitle}</span>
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

/** Case vide : filigrane en relief sur des ondes, parcouru de temps en temps par un reflet. */
export function EmptyTile({ label }: { label: string }) {
  return (
    <li className="tile-empty">
      <span className="ripples" aria-hidden="true" />
      <span className="emboss" aria-hidden="true">
        Bastos
      </span>
      <span className="sheen" aria-hidden="true" />
      <span className="soon">{label}</span>
    </li>
  );
}
