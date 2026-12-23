/**
 * Toutes les icônes du site à partir du logo officiel, public/favicon.svg : favicon.ico, écran d'accueil iOS et Android.
 * Usage : npm run icones, puis augmenter ICON_VERSION dans src/app/render.tsx pour que les navigateurs les rechargent.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const mark = await readFile('public/favicon.svg', 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
/** Le logo en PNG : sur fond transparent, ou posé sur le papier crème avec une marge. */
const draw = async (size, paper) => {
  await page.setViewportSize({ width: size, height: size });
  const pad = paper ? Math.round(size * 0.14) : 0;
  const background = paper ? 'linear-gradient(#fff6e6,#ffdfb0)' : 'transparent';
  await page.setContent(
    `<style>html{background:transparent}body{box-sizing:border-box;height:100vh;margin:0;padding:${pad}px;background:${background}}svg{display:block;width:100%;height:100%}</style>${mark}`,
  );
  return page.screenshot({ omitBackground: !paper });
};

await writeFile('public/apple-touch-icon.png', await draw(180, true));
for (const size of [192, 512]) await writeFile(`public/icone-${size}.png`, await draw(size, true));

// Un .ico n'est qu'un sommaire suivi d'images PNG.
const sizes = [16, 32, 48];
const images = [];
for (const size of sizes) images.push(await draw(size, false));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
await writeFile('public/favicon.ico', Buffer.concat([head, ...images]));
await browser.close();
console.log('Icônes créées : favicon.ico, apple-touch-icon.png, icone-192.png, icone-512.png.');
