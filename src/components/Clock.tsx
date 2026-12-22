'use client';

import { useSyncExternalStore } from 'react';
import type { Lang } from '@/i18n/routes';

const locales: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB' };
const timeFormat = { hour: '2-digit', minute: '2-digit', hour12: false } as const;
const dateFormat = { weekday: 'short', day: 'numeric', month: 'long' } as const;

/**
 * La page est statique : l'heure du visiteur n'est connue que chez lui. Ce script, placé juste après
 * l'horloge, l'écrit avant le premier affichage. React reprend la main à la minute suivante.
 */
const firstPaint = (lang: Lang) =>
  `(function(c){var d=new Date(),f=function(o){return new Intl.DateTimeFormat('${locales[lang]}',o).format(d)},t=f(${JSON.stringify(timeFormat)}).split(':'),s=c.querySelectorAll('[data-part]');s[0].textContent=t[0];s[1].textContent=t[1];s[2].textContent=f(${JSON.stringify(dateFormat)})})(document.currentScript.previousElementSibling)`;

function subscribe(tick: () => void) {
  // Se cale sur le début de la minute suivante, et se recale au retour sur l'onglet.
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    timer = setTimeout(
      () => {
        tick();
        schedule();
      },
      60_000 - (Date.now() % 60_000) + 20,
    );
  };
  schedule();
  document.addEventListener('visibilitychange', tick);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', tick);
  };
}
const currentMinute = () => Math.floor(Date.now() / 60_000);

export function Clock({ lang }: { lang: Lang }) {
  const minute = useSyncExternalStore<number | null>(subscribe, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute * 60_000);
  const [hours, minutes] = now
    ? new Intl.DateTimeFormat(locales[lang], timeFormat).format(now).split(':')
    : ['', ''];
  const date = now ? new Intl.DateTimeFormat(locales[lang], dateFormat).format(now) : '';

  return (
    <>
      <time className="clock" dateTime={now?.toISOString()}>
        <span className="clock-time">
          <span data-part="h" suppressHydrationWarning>
            {hours}
          </span>
          <span className="clock-colon">:</span>
          <span data-part="m" suppressHydrationWarning>
            {minutes}
          </span>
        </span>
        <span className="clock-date" data-part="d" suppressHydrationWarning>
          {date}
        </span>
      </time>
      <script dangerouslySetInnerHTML={{ __html: firstPaint(lang) }} />
    </>
  );
}
