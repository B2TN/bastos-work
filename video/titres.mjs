/**
 * Noms des chaînes, à partir des vraies polices. `npm run titres` écrit :
 * - ../public/titres/<film>[-en].svg : le nom d'une miniature, un tracé net et fixe ;
 * - ../public/titres/<film>[-en].webp : le même nom en logo de jeu, lettre par lettre (tranche, liseré, face,
 *   reflet), passé sous la brosse de peintre.py. Au lancement, le site anime chaque lettre (src/components/Logo.tsx) ;
 * - ../src/data/lettrages.json : la place de chaque lettre dans ces planches, en hauteurs de lettre.
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { build } from 'esbuild';
import opentype from 'opentype.js';

const here = import.meta.dirname;
const compiled = path.join(here, 'out', 'shows.mjs');
await build({
  entryPoints: [path.join(here, 'src', 'shows.ts')],
  outfile: compiled,
  bundle: true,
  packages: 'external',
  format: 'esm',
  jsx: 'automatic',
});
const { shows } = await import(pathToFileURL(compiled).href);
const OUT = path.join(here, '..', 'public', 'titres');
await mkdir(OUT, { recursive: true });
const DEPTH = 5;

const { chromium } = createRequire(path.join(here, '..', 'package.json'))('@playwright/test');
const run = promisify(execFile);
const PYTHON = path.join(
  here,
  'out',
  'py',
  process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
);
const browser = await chromium.launch();
/** Hauteur d'une lettre peinte, marge comprise. */
const CELL = 300;
const sheets = {};

/** Planche des lettres : chacune dans sa case, avec sa tranche épaisse, son liseré clair, sa face et son reflet. */
async function letters(name, font, text, look) {
  const box = font.getPath(text, 0, 0, look.size).getBoundingBox();
  const pad = look.size * 0.17;
  const deep = look.size * 0.13;
  const height = box.y2 - box.y1 + pad * 2 + deep;
  const k = CELL / height;
  const [light, mid, low] = [look.f[0], look.f[Math.floor(look.f.length / 2)], look.f.at(-1)];
  let x = 0;
  const cells = [];
  const words = text.split(' ').map((word) =>
    [...word].map((char) => {
      const glyph = font.charToGlyph(char);
      const shape = glyph.getPath(0, 0, look.size);
      const b = shape.getBoundingBox();
      const width = b.x2 - b.x1 + pad * 2;
      const [dx, dy] = [x + pad - b.x1, pad - box.y1];
      // Certaines polices laissent leurs contours ouverts : sans ces Z, le liseré s'arrêterait en route.
      const d = `${shape
        .toPathData(2)
        .replace(/Z/g, '')
        .replace(/(?!^)M/g, 'ZM')}Z`;
      const id = `l${cells.length}`;
      cells.push(`<g transform="translate(${dx} ${dy})"><clipPath id="${id}"><path d="${d}"/></clipPath>
        <g stroke-linejoin="round" stroke="#07060f" fill="#07060f" stroke-width="${pad * 1.45}">${Array.from({ length: 12 }, (_, i) => `<path d="${d}" transform="translate(${(deep * i) / 30} ${(deep * i) / 11})"/>`).join('')}</g>
        <g stroke-linejoin="round" stroke="${look.edge}" fill="${look.edge}" stroke-width="${pad * 1.05}">${Array.from({ length: 9 }, (_, i) => `<path d="${d}" transform="translate(${(deep * i) / 34} ${(deep * i) / 13})"/>`).join('')}</g>
        <path d="${d}" stroke="${low}" stroke-width="${pad * 0.5}" stroke-linejoin="round" fill="${low}"/>
        <path d="${d}" stroke="${light}" stroke-width="${pad * 0.2}" stroke-linejoin="round" fill="url(#f)"/>
        <g clip-path="url(#${id})">
          <path d="${d}" fill="none" stroke="${low}" stroke-width="${pad * 0.42}" transform="translate(${-pad * 0.12} ${-pad * 0.16})" opacity=".75"/>
          <ellipse cx="${(b.x1 + b.x2) / 2 - width * 0.12}" cy="${box.y1}" rx="${width * 0.72}" ry="${(box.y2 - box.y1) * 0.42}" fill="#fff" opacity=".5"/>
          <path d="${d}" fill="none" stroke="#fff" stroke-width="${pad * 0.26}" transform="translate(${pad * 0.12} ${pad * 0.14})" opacity=".55"/>
        </g></g>`);
      const cell = [x, width, glyph.advanceWidth * (look.size / font.unitsPerEm) + (look.spacing ?? 0) * 1.6];
      // Un vide entre deux cases : la brosse déborde un peu, elle ne doit pas laisser de trait chez la voisine.
      x += width + look.size * 0.1;
      return cell;
    }),
  );
  const stops = [light, mid, low]
    .map((c, i) => `<stop offset="${[0.1, 0.5, 1][i]}" stop-color="${c}"/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${x * k}" height="${CELL}" viewBox="0 0 ${x} ${height}"><defs><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${box.y1}" y2="${box.y2}">${stops}</linearGradient></defs>${cells.join('')}</svg>`;
  const page = await browser.newPage({ viewport: { width: Math.ceil(x * k), height: CELL } });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
  const drawn = path.join(here, 'out', `titre-${name}.png`);
  await page.screenshot({ path: drawn, omitBackground: true });
  await page.close();
  const painted = drawn.replace('.png', '-peint.png');
  await run(PYTHON, [path.join(here, 'peintre.py'), drawn, painted, '--dose', '0.72']);
  await run(PYTHON, [path.join(here, 'leger.py'), painted, path.join(OUT, `${name}.webp`), '74']);
  const em = (n) => +(n / height).toFixed(3);
  sheets[name] = { w: em(x), words: words.map((word) => word.map((cell) => cell.map(em))) };
}
const painting = [];

for (const [id, { title, look }] of Object.entries(shows)) {
  const weight = look.weight ?? 400;
  const file = path.join(
    here,
    'node_modules/@fontsource',
    look.font,
    'files',
    `${look.font}-latin-${weight}-normal.woff`,
  );
  const buffer = await readFile(file);
  const font = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.length));
  for (const [suffix, text] of typeof title === 'string'
    ? [['', title]]
    : [
        ['', title.fr],
        ['-en', title.en],
      ]) {
    painting.push(letters(`${id}${suffix}`, font, text, look));
    const shape = font.getPath(text, 0, 0, look.size, { letterSpacing: (look.spacing ?? 0) / look.size });
    const box = shape.getBoundingBox();
    const pad = 4;
    const view = [box.x1 - pad, box.y1 - pad, box.x2 - box.x1 + pad * 2, box.y2 - box.y1 + pad * 2 + DEPTH];
    const d = shape.toPathData(1);
    const stops = look.f
      .map((c, i) => `<stop offset="${i / (look.f.length - 1)}" stop-color="${c}"/>`)
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${view.map((n) => +n.toFixed(1)).join(' ')}"><defs><linearGradient id="g" x2="0" y2="1">${stops}</linearGradient><path id="t" d="${d}"/></defs><g fill="${look.edge}" stroke="${look.edge}" stroke-width="5" stroke-linejoin="round">${Array.from({ length: DEPTH }, (_, i) => `<use xlink:href="#t" y="${DEPTH - i}"/>`).join('')}<use xlink:href="#t"/></g><use xlink:href="#t" fill="url(#g)"/></svg>\n`;
    await writeFile(path.join(OUT, `${id}${suffix}.svg`), svg);
    console.log(
      `${id}${suffix}`,
      view.slice(2).map(Math.round).join(' × '),
      `${Math.round(svg.length / 102.4) / 10} Ko`,
    );
  }
}
await Promise.all(painting);
await browser.close();
await writeFile(
  path.join(here, '..', 'src', 'data', 'lettrages.json'),
  `${JSON.stringify(Object.fromEntries(Object.entries(sheets).sort()))}\n`,
);
