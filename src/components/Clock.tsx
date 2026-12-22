'use client';

import { useSyncExternalStore } from 'react';
import type { Lang } from '@/i18n/routes';

/**
 * Noms écrits ici plutôt que demandés à `Intl` : son premier appel bloque un téléphone lent
 * pendant plus d'un dixième de seconde, juste avant le premier affichage.
 */
const names: Record<Lang, { days: string; months: string }> = {
  fr: {
    days: 'dim.,lun.,mar.,mer.,jeu.,ven.,sam.',
    months: 'janvier,février,mars,avril,mai,juin,juillet,août,septembre,octobre,novembre,décembre',
  },
  en: {
    days: 'Sun,Mon,Tue,Wed,Thu,Fri,Sat',
    months: 'January,February,March,April,May,June,July,August,September,October,November,December',
  },
};
const pad = (value: number) => String(value).padStart(2, '0');

/**
 * La page est statique : l'heure du visiteur n'est connue que chez lui. Ce script, placé juste après
 * l'horloge, l'écrit avant le premier affichage. React reprend la main à la minute suivante.
 */
const firstPaint = (lang: Lang) =>
  `(function(c){var d=new Date(),p=function(n){return(n<10?'0':'')+n},s=c.querySelectorAll('[data-part]');s[0].textContent=p(d.getHours());s[1].textContent=p(d.getMinutes());s[2].textContent='${names[lang].days}'.split(',')[d.getDay()]+' '+d.getDate()+' '+'${names[lang].months}'.split(',')[d.getMonth()]})(document.currentScript.previousElementSibling)`;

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

/** `inline` : ajoute le script du premier affichage. Inutile dans un écran, où l'horloge est secondaire. */
export function Clock({ lang, inline = false }: { lang: Lang; inline?: boolean }) {
  const minute = useSyncExternalStore<number | null>(subscribe, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute * 60_000);
  const hours = now ? pad(now.getHours()) : '';
  const minutes = now ? pad(now.getMinutes()) : '';
  const date = now
    ? `${names[lang].days.split(',')[now.getDay()]} ${now.getDate()} ${names[lang].months.split(',')[now.getMonth()]}`
    : '';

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
      {inline ? <script dangerouslySetInnerHTML={{ __html: firstPaint(lang) }} /> : null}
    </>
  );
}
