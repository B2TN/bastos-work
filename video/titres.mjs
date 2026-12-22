/**
 * Noms des chaînes : vraies polices transformées en tracés, dans ../public/titres/<film>[-en].svg.
 * Ils sont posés par le site au-dessus de la vidéo : toujours nets, jamais déformés, jamais animés.
 *
 *   npm run titres
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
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
