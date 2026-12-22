'use client';

import { useState, type ReactNode } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { playSound } from '@/lib/sound';
import { ChevronLeft, ChevronRight } from './Icons';

export function ChannelGrid({ lang, pages }: { lang: Lang; pages: ReactNode[] }) {
  const t = getDictionary(lang);
  const [page, setPage] = useState(0);
  const go = (next: number) => {
    playSound('click');
    setPage(next);
  };

  return (
    <div className="pager">
      <div className="pager-track" style={{ transform: `translateX(${page * -100}%)` }}>
        {pages.map((content, index) => (
          <ul key={index} className="grid-page" inert={index !== page}>
            {content}
          </ul>
        ))}
      </div>
      {page > 0 ? (
        <button
          type="button"
          data-nav
          className="arrow arrow-left"
          aria-label={t.previousPage}
          onClick={() => go(page - 1)}
        >
          <ChevronLeft />
        </button>
      ) : null}
      {page < pages.length - 1 ? (
        <button
          type="button"
          data-nav
          className="arrow arrow-right"
          aria-label={t.nextPage}
          onClick={() => go(page + 1)}
        >
          <ChevronRight />
        </button>
      ) : null}
    </div>
  );
}
