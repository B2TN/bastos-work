/**
 * Cinq pistes de logo, deuxième série : écrit un SVG noir, un en couleur et un avec le nom, puis la planche logos/planche.png.
 * Les versions en couleur et avec le nom vont dans public/logos : la page « Ce site » les montre.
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
const served = path.join(here, '../public/logos');
const fonts = path.join(here, '../video/node_modules/@fontsource');

/**
 * Chaque piste : des formes pleines, séparées par des vides, sans trait ni texte.
 * `parts` : tracé, puis numéro de couleur. `letter` : le signe remplace le b du nom.
 */
const LOGOS = [
  {
    id: 'a-main',
    name: 'La main',
    parts: [
      [
        // Index levé, trois doigts repliés, la paume fait la panse du b.
        'M34 40A28 28 0 0 1 90 40V104A22 22 0 0 1 132 97A22 22 0 0 1 175 106A21 21 0 0 1 212 128C218 138 220 150 220 162A84 84 0 0 1 128 244C74 244 34 212 34 160Z' +
          'M129 134A33 33 0 1 0 129 200A33 33 0 1 0 129 134Z',
        0,
      ],
      ['M62 24A14 14 0 0 1 76 38V50A7 7 0 0 1 69 57H55A7 7 0 0 1 48 50V38A14 14 0 0 1 62 24Z', 1],
    ],
    knock: true,
    colors: ['#0f3557', '#f2622e'],
    font: 'm-plus-rounded-1c',
    letter: true,
  },
  {
    id: 'b-quatre-cases',
    name: 'Quatre cases',
    parts: [
      ['M40 24H112A8 8 0 0 1 120 32V114A8 8 0 0 1 112 122H40A8 8 0 0 1 32 114V32A8 8 0 0 1 40 24Z', 0],
      ['M40 134H112A8 8 0 0 1 120 142V224A8 8 0 0 1 112 232H40A8 8 0 0 1 32 224V142A8 8 0 0 1 40 134Z', 0],
      ['M140 24H163A49 49 0 0 1 163 122H140A8 8 0 0 1 132 114V32A8 8 0 0 1 140 24Z', 0],
      ['M140 134H175A49 49 0 0 1 175 232H140A8 8 0 0 1 132 224V142A8 8 0 0 1 140 134Z', 1],
    ],
    colors: ['#3a1f6e', '#ff5a36'],
    font: 'righteous',
  },
  {
    id: 'c-manette',
    name: 'La manette',
    parts: [
      [
        'M60 16H142C182 16 206 40 206 74C206 98 194 114 178 122C204 130 222 150 222 180C222 216 196 240 154 240H60A28 28 0 0 1 32 212V44A28 28 0 0 1 60 16Z' +
          'M110 42A5 5 0 0 0 105 47V60H92A5 5 0 0 0 87 65V81A5 5 0 0 0 92 86H105V99A5 5 0 0 0 110 104H126A5 5 0 0 0 131 99V86H144A5 5 0 0 0 149 81V65A5 5 0 0 0 144 60H131V47A5 5 0 0 0 126 42Z' +
          'M94 176A18 18 0 1 0 94 212A18 18 0 1 0 94 176ZM154 152A18 18 0 1 0 154 188A18 18 0 1 0 154 152Z',
        0,
      ],
    ],
    colors: ['#0a6f78'],
    font: 'russo-one',
  },
  {
    id: 'd-as-de-baton',
    name: 'L’as de bâton',
    parts: [
      [
        'M34 42C34 24 46 12 64 12S94 24 94 42L84 226A18 18 0 0 1 48 226L45 178L24 161A12 12 0 0 1 39 142L43 145L38 84Z',
        0,
      ],
      [
        'M154 96A73 73 0 0 1 154 242C130 242 109 231 95 214L101 116C114 104 133 96 154 96ZM154 134A35 35 0 1 0 154 204A35 35 0 1 0 154 134Z',
        1,
      ],
    ],
    colors: ['#17603a', '#e09a14'],
    font: 'bitter',
    letter: true,
  },
  {
    id: 'e-bonjour',
    name: 'Bonjour',
    parts: [
      [
        'M62 12A24 24 0 0 1 86 36V104C100 96 116 92 134 92A76 76 0 0 1 134 244C80 244 38 212 38 160V36A24 24 0 0 1 62 12Z' +
          'M112 138A12 15 0 1 0 112 168A12 15 0 1 0 112 138ZM164 138A12 15 0 1 0 164 168A12 15 0 1 0 164 138Z' +
          'M104 186A6 6 0 0 1 115 183C124 199 152 199 161 183A6 6 0 0 1 172 186C162 216 114 216 104 186Z',
        0,
      ],
    ],
    colors: ['#e4570f'],
    font: 'm-plus-rounded-1c',
    letter: true,
  },
];

/** En une seule couleur, la seconde partie d'une piste `knock` devient un vide dans la première. */
const shapes = (logo, colors) =>
  (logo.knock && colors.length === 1 ? [[logo.parts.map(([d]) => d).join(''), 0]] : logo.parts)
    .map(([d, n]) => `<path fill="${colors[n] ?? colors[0]}" fill-rule="evenodd" d="${d}"/>`)
    .join('');
const svg = (logo, body, box = '0 0 256 256') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><title>bastos.work, piste ${logo.name}</title>${body}</svg>\n`;

async function lockup(logo) {
  const weight = { righteous: 400, 'russo-one': 400 }[logo.font] ?? 800;
  const data = await readFile(
    path.join(fonts, logo.font, 'files', `${logo.font}-latin-${weight}-normal.woff`),
  );
  const font = opentype.parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.length));
  // Sur une lettre, le nom continue le signe ; sinon il se pose à côté, entier.
  const [name, x, y, size] = logo.letter ? ['astos.work', 246, 242, 272] : ['bastos.work', 268, 196, 190];
  const text = font.getPath(name, x, y, size, { letterSpacing: -0.02 });
  const { x2 } = text.getBoundingBox();
  return svg(
    logo,
    `${shapes(logo, logo.colors)}<path fill="${logo.colors[0]}" d="${text.toPathData(1)}"/>`,
    `0 0 ${Math.ceil(x2 + 16)} 256`,
  );
}

const files = [];
for (const logo of LOGOS) {
  const set = {
    noir: svg(logo, shapes(logo, ['#000000'])),
    couleur: svg(logo, shapes(logo, logo.colors)),
    nom: await lockup(logo),
  };
  for (const [kind, body] of Object.entries(set))
    await writeFile(path.join(kind === 'noir' ? here : served, `${logo.id}-${kind}.svg`), body);
  files.push({ ...logo, ...set, blanc: svg(logo, shapes(logo, ['#ffffff'])) });
}

const card = (logo, index) => `<article>
  <div class="big">${logo.noir}</div>
  <div class="row"><span class="c64">${logo.noir}</span><span class="c32">${logo.noir}</span><span class="c16">${logo.noir}</span>
    <span class="inv">${logo.blanc}</span><span class="col">${logo.couleur}</span></div>
  <div class="cap"><i style="width:64px">64</i><i style="width:32px">32</i><i style="width:16px">16</i><i style="width:88px">inversé</i><i style="width:88px">couleur</i></div>
  <div class="nom">${logo.nom}</div>
  <h2>${'ABCDE'[index]}. ${logo.name}${logo.id.startsWith('a') ? ' <b>conseillé</b>' : ''}</h2></article>`;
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
