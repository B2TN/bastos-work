'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { playSound } from '@/lib/sound';
import { PageArrow } from './Icons';

export function ChannelGrid({ lang, pages }: { lang: Lang; pages: ReactNode[] }) {
  const t = getDictionary(lang);
  const [page, setPage] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const last = pages.length - 1;

  const go = (next: number) => {
    playSound('click');
    moved.current = true;
    setPage(next);
  };

  // En bout de course la flèche utilisée se désactive : le focus passe à la première chaîne affichée.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    track.current?.children[page]?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }, [page]);

  const arrow = (side: 'left' | 'right') => {
    const next = side === 'left' ? page - 1 : page + 1;
    return (
      <button
        type="button"
        data-nav
        className={`arrow arrow-${side}`}
        aria-label={side === 'left' ? t.previousPage : t.nextPage}
        disabled={next < 0 || next > last}
        onPointerEnter={() => playSound('hover')}
        onClick={() => go(next)}
      >
        <PageArrow side={side} />
      </button>
    );
  };

  return (
    <div className="pager">
      {arrow('left')}
      <div className="pager-view">
        <div ref={track} className="pager-track" style={{ transform: `translateX(${page * -100}%)` }}>
          {pages.map((content, index) => (
            <ul key={index} className="grid-page" inert={index !== page}>
              {content}
            </ul>
          ))}
        </div>
      </div>
      {arrow('right')}
    </div>
  );
}
