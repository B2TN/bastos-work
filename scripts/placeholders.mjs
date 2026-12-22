/** Liste ce qui reste à compléter : valeurs `null` de src/config/site.ts et marqueurs dans le code. */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const config = await readFile('src/config/site.ts', 'utf8');
const missing = [...config.matchAll(/^ {2}(\w+): null,(?: \/\/ (.*))?$/gm)];
console.log(`src/config/site.ts : ${missing.length} valeur(s) à remplir`);
for (const [, key, hint] of missing) console.log(`  - ${key}${hint ? `  (ex. ${hint})` : ''}`);

const data = await readFile('src/data/channels.ts', 'utf8');
for (const [, label] of data.matchAll(/missingCaptures: \{ fr: '([^']+)'/g)) {
  console.log(`src/data/channels.ts : ${label}`);
}
for (const root of ['wrangler.toml', 'server']) {
  const files = root.includes('.')
    ? [root]
    : (await readdir(root, { recursive: true, withFileTypes: true }))
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name));
  for (const file of files) {
    const count = (await readFile(file, 'utf8')).match(/A_REMPLACER/g)?.length ?? 0;
    if (count) console.log(`${file} : ${count} valeur(s) A_REMPLACER`);
  }
}
