/**
 * Après `next build` :
 *
 * 1. Sous Windows, Next range les fichiers de préchargement dans des sous-dossiers
 *    (__next.a/b/c.txt) alors que le navigateur demande __next.a.b.c.txt. On ajoute ces noms à plat.
 *
 * 2. Ajoute à chaque page une CSP qui n'autorise que ses propres scripts intégrés,
 * par empreinte. Elle se cumule avec celle de public/_headers, plus large car commune à tout le site.
 */
import { createHash } from 'node:crypto';
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = 'out';
const SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;

const everything = (await readdir(OUT, { recursive: true })).map((file) => file.split(path.sep));
const nested = everything.filter(
  (parts) => parts.at(-1).endsWith('.txt') && parts.slice(0, -1).some((part) => part.startsWith('__next.')),
);
await Promise.all(
  nested.map((parts) => {
    const start = parts.findIndex((part) => part.startsWith('__next.'));
    const flat = path.join(OUT, ...parts.slice(0, start), parts.slice(start).join('.'));
    return copyFile(path.join(OUT, ...parts), flat);
  }),
);

const files = (await readdir(OUT, { recursive: true })).filter((file) => file.endsWith('.html'));
await Promise.all(
  files.map(async (file) => {
    const target = path.join(OUT, file);
    const html = await readFile(target, 'utf8');
    const hashes = new Set(
      [...html.matchAll(SCRIPT)].map(
        ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
      ),
    );
    const policy = `script-src 'self' ${[...hashes].join(' ')}; object-src 'none'; base-uri 'self'`;
    const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`;
    if (!html.includes('<head>')) throw new Error(`Pas de <head> dans ${file}`);
    await writeFile(
      target,
      html.replace('<head>', () => `<head>${meta}`),
    );
  }),
);
console.log(`CSP par empreinte ajoutée à ${files.length} pages.`);
