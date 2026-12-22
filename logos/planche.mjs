/**
 * Cinq pistes de logo : écrit un SVG noir, un en couleur et un avec le nom, puis la planche logos/planche.png.
 * Rien ici n'est utilisé par le site : le logo en place ne change pas tant qu'une piste n'est pas choisie.
 *
 *   node logos/planche.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from '@playwright/test';

const here = import.meta.dirname;
const require = createRequire(path.join(here, '../video/package.json'));
const opentype = require('opentype.js');
const fonts = path.join(here, '../video/node_modules/@fontsource');

/** Chaque piste : des formes pleines, sans trait ni texte. `hot` : la seule partie qui prend la seconde couleur. */
const LOGOS = [
  {
    id: 'a-deux-chaines',
    name: 'Deux chaînes',
    idea: 'Deux cases du menu empilées dessinent un B. Celle du bas est allumée.',
    main: 'M56 24H188A36 36 0 0 1 224 60V92A36 36 0 0 1 188 128 36 36 0 0 1 224 164V196A36 36 0 0 1 188 232H56A24 24 0 0 1 32 208V48A24 24 0 0 1 56 24ZM84 60A12 12 0 0 0 72 72V84A12 12 0 0 0 84 96H172A12 12 0 0 0 184 84V72A12 12 0 0 0 172 60ZM84 160A12 12 0 0 0 72 172V184A12 12 0 0 0 84 196H172A12 12 0 0 0 184 184V172A12 12 0 0 0 172 160Z',
    hot: 'M84 160A12 12 0 0 0 72 172V184A12 12 0 0 0 84 196H172A12 12 0 0 0 184 184V172A12 12 0 0 0 172 160Z',
    knock: true,
    colors: ['#123a5c', '#17a8dc'],
    font: 'm-plus-rounded-1c',
  },
  {
    id: 'b-allumage',
    name: 'Allumage',
    idea: 'Le bouton de mise en marche pivote et devient un b. C’est le premier geste du site.',
    ring: { cx: 142, cy: 152, r: 62, w: 36, from: -30, to: 252 },
    hot: 'M54 24H66A12 12 0 0 1 78 36V126A12 12 0 0 1 66 138H54A12 12 0 0 1 42 126V36A12 12 0 0 1 54 24Z',
    colors: ['#1d2630', '#e2452f'],
    font: 'barlow',
  },
  {
    id: 'c-point-work',
    name: 'Point work',
    idea: 'Le b et le point de « .work ». Le point est aussi le curseur d’un terminal.',
    main: 'M20 24H64V94A72 72 0 1 1 20 156ZM100 124A32 32 0 1 0 100 188 32 32 0 1 0 100 124Z',
    hot: 'M192 184H236V228H192Z',
    colors: ['#14181d', '#1b9e5a'],
    font: 'ibm-plex-mono',
  },
  {
    id: 'd-maison',
    name: 'La maison',
    idea: 'La cheminée fait la hampe, la maison fait la panse : un b où l’on rentre. Fenêtre allumée.',
    main: 'M40 24H80A8 8 0 0 1 88 32V104L132 67A12 12 0 0 1 148 67L219 127A14 14 0 0 1 224 138V220A12 12 0 0 1 212 232H44A12 12 0 0 1 32 220V32A8 8 0 0 1 40 24ZM112 140V188H168V140Z',
    hot: 'M112 140H168V188H112Z',
    knock: true,
    colors: ['#7a2f22', '#ffbe3d'],
    font: 'bitter',
  },
  {
    id: 'e-lecture',
    name: 'Lecture',
    idea: 'Deux touches lecture contre une barre : un B prêt à démarrer.',
    main: 'M44 24H60A12 12 0 0 1 72 36V220A12 12 0 0 1 60 232H44A12 12 0 0 1 32 220V36A12 12 0 0 1 44 24ZM92 141A12 12 0 0 1 109 130L217 173A12 12 0 0 1 217 195L109 231A12 12 0 0 1 92 220Z',
    hot: 'M92 36A12 12 0 0 1 109 25L187 62A12 12 0 0 1 187 84L109 121A12 12 0 0 1 92 110Z',
    colors: ['#3b2a8c', '#f0a91e'],
    font: 'jersey-15',
  },
];

/** Anneau ouvert en forme pleine, bouts ronds : aucun trait ne reste à convertir. Angles depuis le haut. */
function arc({ cx, cy, r, w, from, to }) {
  const at = (radius, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx + radius * Math.cos(a)).toFixed(1)} ${(cy + radius * Math.sin(a)).toFixed(1)}`;
  };
  const [o, i, c] = [r + w / 2, r - w / 2, w / 2];
  return `M${at(o, from)}A${o} ${o} 0 1 1 ${at(o, to)}A${c} ${c} 0 0 1 ${at(i, to)}A${i} ${i} 0 1 0 ${at(i, from)}A${c} ${c} 0 0 1 ${at(o, from)}Z`;
}
for (const logo of LOGOS) if (logo.ring) logo.main = arc(logo.ring);

const shapes = (logo, one, two) =>
  `<path fill="${one}" fill-rule="evenodd" d="${logo.main}"/>` +
  (two || !logo.knock ? `<path fill="${two ?? one}" d="${logo.hot}"/>` : '');
const svg = (logo, body, box = '0 0 256 256') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><title>bastos.work, piste ${logo.name}</title>${body}</svg>\n`;

async function lockup(logo) {
  const weight = { 'jersey-15': 400 }[logo.font] ?? 700;
  const data = await readFile(
    path.join(fonts, logo.font, 'files', `${logo.font}-latin-${weight}-normal.woff`),
  );
  const font = opentype.parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.length));
  const text = font.getPath('bastos.work', 296, 190, logo.font === 'jersey-15' ? 210 : 170, {
    letterSpacing: -0.02,
  });
  const { x2 } = text.getBoundingBox();
  return svg(
    logo,
    `${shapes(logo, logo.colors[0], logo.colors[1])}<path fill="${logo.colors[0]}" d="${text.toPathData(1)}"/>`,
    `0 0 ${Math.ceil(x2 + 16)} 256`,
  );
}

const files = [];
for (const logo of LOGOS) {
  const set = {
    noir: svg(logo, shapes(logo, '#000000')),
    couleur: svg(logo, shapes(logo, ...logo.colors)),
    nom: await lockup(logo),
  };
  for (const [kind, body] of Object.entries(set))
    await writeFile(path.join(here, `${logo.id}-${kind}.svg`), body);
  files.push({ ...logo, ...set, blanc: svg(logo, shapes(logo, '#ffffff')) });
}

const card = (logo, index) => `<article>
  <div class="big">${logo.noir}</div>
  <div class="row"><span class="c64">${logo.noir}</span><span class="c32">${logo.noir}</span><span class="c16">${logo.noir}</span>
    <span class="inv">${logo.blanc}</span><span class="col">${logo.couleur}</span></div>
  <div class="cap"><i style="width:64px">64</i><i style="width:32px">32</i><i style="width:16px">16</i><i style="width:88px">inversé</i><i style="width:88px">couleur</i></div>
  <div class="nom">${logo.nom}</div>
  <h2>${'ABCDE'[index]}. ${logo.name}${logo.id.startsWith('d') ? ' <b>conseillé</b>' : ''}</h2><p>${logo.idea}</p></article>`;
const html = `<!doctype html><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:2000px;padding:56px;background:#e8e9e6;color:#14181d;font:500 21px/1.4 "Segoe UI",sans-serif}
h1{font-size:44px;margin-bottom:6px}main{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:22px;margin-top:34px}
article{background:#fff;padding:26px 24px 30px}.big{height:270px;display:grid;place-items:center}.big svg{width:230px}
.row{display:flex;align-items:end;gap:12px;margin-top:18px}.row svg{display:block;width:100%}.c64{width:64px}.c32{width:32px}.c16{width:16px}
.inv,.col{width:88px;height:88px;padding:14px}.inv{background:#14181d;margin-left:4px}.col{background:#f1f2ef}
.cap{display:flex;gap:12px;font-size:14px;color:#555;margin-top:6px}.cap i{font-style:normal;text-align:center}
.nom{height:70px;margin:22px 0 16px;display:flex;align-items:center}.nom svg{width:100%;max-height:64px}h2{font-size:27px;margin-bottom:6px}h2 b{padding:2px 10px 4px;background:#14181d;color:#fff;font-size:17px;vertical-align:4px}
</style><h1>bastos.work : cinq pistes de logo</h1><p>Noir d’abord, puis 64, 32 et 16 pixels, inversé, en couleur, et avec le nom. Le logo actuel reste en place.</p><main>${files.map(card).join('')}</main>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2000, height: 900 } });
await page.setContent(html);
await page.screenshot({ path: path.join(here, 'planche.png'), fullPage: true });
await browser.close();
