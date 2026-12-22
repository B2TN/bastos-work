/**
 * Dessine la main du curseur en PNG, pour en faire un vrai curseur du système (`cursor: url()`).
 * Le navigateur la pose lui-même à la place de la flèche : il ne peut donc jamais y en avoir deux.
 *
 *   npm run cursor
 *
 * Le bout de l'index doit tomber sur TIP. Les mêmes valeurs sont dans src/app/globals.css.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const OUT = 'public/curseur';
/** Taille en pixels CSS, puis bout de l'index. Au-delà de 32 px, Chrome refuse un curseur qui dépasse de la page :
 *  la petite main prend alors le relais, le long des bords droit et bas. */
const SIZES = {
  main: { box: [48, 60], tip: [14, 3], scale: 0.74 },
  petite: { box: [30, 32], tip: [8, 2], scale: 0.4 },
};

const hand = (pressed) => `
  <defs>
    <linearGradient id="skin" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f3f1ea"/><stop offset="1" stop-color="#b3bcc4"/>
    </linearGradient>
    <linearGradient id="cuff" x1="0" x2="1"><stop offset="0" stop-color="#4fd0f7"/><stop offset="1" stop-color="#0f7fb0"/></linearGradient>
    <filter id="shadow" x="-40%" y="-20%" width="200%" height="170%">
      <feDropShadow dx="4" dy="7" stdDeviation="2.4" flood-color="#0a1620" flood-opacity=".5"/>
    </filter>
  </defs>
  <g filter="url(#shadow)" stroke="#1f3442" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"
     transform="translate(-18.500 -1.500)">
    <path d="M15 58h29l2 10a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z" fill="url(#cuff)"/>
    <path d="M12 34C7 29 2 33 5 38l9 15c2 4 5 6 9 6h15c7 0 12-5 12-12V34c0-6-7-7-8-2 0-6-8-7-9-1 0-5-8-6-9-1l-4 12Z" fill="url(#skin)"/>
    <path d="${pressed ? 'M13 42V12C13 1 24 1 24 12V36' : 'M13 42V8.500C13 0 24 0 24 8.500V36'}" fill="url(#skin)"/>
    <path d="M33 32v7M42 33v6" fill="none" stroke-width="2.4"/>
  </g>`;

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
/** Deux tailles : écran ordinaire (`-1x`) et écran fin. */
for (const density of [1, 2]) {
  const page = await browser.newPage({ deviceScaleFactor: density });
  for (const [name, { box, tip, scale }] of Object.entries(SIZES)) {
    for (const pressed of [false, true]) {
      const k = scale * (pressed ? 0.92 : 1);
      await page.setViewportSize({ width: box[0], height: box[1] });
      await page.setContent(
        `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${box[0]}" height="${box[1]}" style="display:block">
        <g transform="translate(${tip[0]} ${tip[1]}) rotate(-14) scale(${k})">${hand(pressed)}</g></svg></body>`,
      );
      await page.screenshot({
        path: `${OUT}/${name}${pressed ? '-appui' : ''}${density === 1 ? '-1x' : ''}.png`,
        omitBackground: true,
      });
    }
  }
}
await browser.close();
