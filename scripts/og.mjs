/**
 * Régénère les images de partage (public/og) et l'icône Apple à partir du site.
 * Usage : npm run build, npm start dans un autre terminal, npm run og, puis npm run build.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.env.OG_BASE ?? 'http://127.0.0.1:3000';
const data = await readFile('src/data/channels.ts', 'utf8');
const slugs = [...data.matchAll(/^ {4}slug: '([^']+)'/gm)].map(([, slug]) => slug);

await mkdir('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.addInitScript(() => sessionStorage.setItem('bastos:allume', '1'));
const shoot = async (path, name, css) => {
  await page.goto(base + path);
  await page.addStyleTag({ content: css }).catch(() => {});
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `public/og/${name}.jpg`, type: 'jpeg', quality: 80 });
};
const hide = '.actions, .bar { display: none !important }';
await shoot('/', 'accueil', `${hide} .arrow { visibility: hidden } .menu { padding: 0 !important }`);
// Animations réduites : l'écran de lancement montre l'image fixe du film, son nom compris.
await page.emulateMedia({ reducedMotion: 'reduce' });
for (const slug of slugs) {
  await shoot(
    `/chaine/${slug}`,
    slug,
    `${hide} .launch-film { height: 630px !important }
     .launch-text { display: none !important }`,
  );
}
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(
  `<body style="margin:0;padding:22px;background:linear-gradient(#fff6e6,#ffdfb0)">${await readFile('public/favicon.svg', 'utf8')}</body>`,
);
await page.screenshot({ path: 'public/apple-touch-icon.png' });
await browser.close();
console.log(`${slugs.length + 1} images de partage créées.`);
