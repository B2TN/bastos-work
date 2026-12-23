/**
 * Rend les illustrations du site.
 *   npm run render                    tout
 *   npm run render -- agent iptv      les vidéos de quelques chaînes
 *   npm run render -- --boucles       seulement les miniatures (--films : seulement les films)
 *   npm run render -- --planche lab   planche-contact en brouillon dans video/out, sans toucher au site
 *   npm run render -- --pages tv rue  quelques décors de page et fonds de chaîne (sans nom : tous)
 *
 * Trois étapes : Remotion anime la scène, `peintre.py` la repeint touche par touche, ffmpeg la compresse
 * deux fois (VP9 en WebM, H.264 en MP4), avec une image d'attente en WebP. Le nom de la chaîne reste hors
 * de la vidéo (titres.mjs) : il ne bouge pas et n'est jamais repeint.
 *
 * Le peintre demande Python : python -m venv out/py, puis out/py/Scripts/pip install -r requirements.txt
 *
 * COULEURS : la sortie est forcée en gamme vidéo (16-235) et BT.709. En gamme pleine, le décodeur matériel
 * de Chrome sous Windows abandonne le VP9 après quelques images (PIPELINE_ERROR_DECODE) : la vidéo se fige.
 */
import { execFile } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { getCompositions, openBrowser, renderMedia, renderStill } from '@remotion/renderer';

const run = promisify(execFile);
const here = import.meta.dirname;
const PUBLIC = path.join(here, '..', 'public');
const TEMP = path.join(here, 'out');
/** Image d'attente, en secondes. */
const POSTER = { boucle: 1, film: 2.2 };
/** Épaisseur de la peinture : 0 = dessin net, 1 = gouache épaisse. */
const DOSE = 0.62;
/** Le salon d'Aero est fait de verre et de plastique brillant : à peine effleuré par la brosse. */
const DOSES = Object.fromEntries(
  ['salon', 'tele', 'canape', 'aquarium', 'poissons', 'neon', 'nuage'].map((name) => [name, 0.3]),
);
/** Miniatures validées telles quelles par le propriétaire : on ne les rend plus, sauf avec --force. */
const KEPT = ['site', 'skills'];
/** Planches de petites icônes : la brosse les rendrait illisibles. */
const CRISP = ['insignes'];
/** Calques servis aussi en plus petit (`-petite`) sur téléphone, avec leur largeur. */
const SMALL = { rue: '2280', 'rue-nuit': '2280', salon: '1280', tele: '720', marcheur: '1200' };

const args = process.argv.slice(2);
const pagesOnly = args.includes('--pages');
const sheet = args.includes('--planche');
const only = args.includes('--boucles') ? 'boucle' : args.includes('--films') ? 'film' : null;
const wanted = args.filter((arg) => !arg.startsWith('--'));

for (const folder of ['films', 'pages', 'bandes'])
  await mkdir(path.join(PUBLIC, folder), { recursive: true });
await mkdir(TEMP, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
const base = { serveUrl, puppeteerInstance: browser, logLevel: 'error' };
const ffmpeg = (...options) => run('ffmpeg', ['-v', 'error', '-y', ...options]);
const size = async (file) => `${Math.round((await stat(file)).size / 1024)} Ko`;
const TV = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];

/** Six peintres au plus : chacun garde ses images en mémoire. */
const PYTHON = path.join(
  here,
  'out',
  'py',
  process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
);
let free = 6;
const queue = [];
async function paint(from, to, dose, ...options) {
  if (free > 0) free -= 1;
  else await new Promise((resolve) => queue.push(resolve));
  try {
    await run(PYTHON, [path.join(here, 'peintre.py'), from, to, '--dose', String(dose), ...options]);
  } finally {
    const next = queue.shift();
    if (next) next();
    else free += 1;
  }
}

async function compress(master, name, kind) {
  const loop = kind === 'boucle';
  const target = path.join(PUBLIC, 'films', loop ? name : `${name}-film`);
  const scale = `scale=${loop ? 640 : 1280}:-2:flags=lanczos`;
  const video = `${scale}:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709`;
  const input = ['-i', master, '-an', '-vf', video, ...TV];
  await Promise.all([
    ffmpeg(
      ...input,
      ...['-c:v', 'libvpx-vp9', '-crf', loop ? '43' : '46', '-b:v', '0', '-row-mt', '1'],
      ...['-deadline', 'good', '-cpu-used', '2', '-g', '150', `${target}.webm`],
    ),
    ffmpeg(
      ...input,
      ...['-c:v', 'libx264', '-profile:v', 'main', '-crf', loop ? '31' : '33', '-preset', 'slow'],
      ...['-movflags', '+faststart', `${target}.mp4`],
    ),
    ffmpeg(
      ...['-ss', String(POSTER[kind]), '-i', master, '-frames:v', '1', '-vf', scale],
      ...['-quality', '74', `${target}.webp`],
    ),
  ]);
  console.log(
    name,
    kind,
    await size(`${target}.webm`),
    await size(`${target}.mp4`),
    await size(`${target}.webp`),
  );
}

const jobs = [];
for (const composition of await getCompositions(serveUrl, base)) {
  const still = /^(page|bande)-(.+)$/.exec(composition.id);
  if (still) {
    const [, kind, name] = still;
    if (wanted.length && !(pagesOnly && wanted.includes(name))) continue;
    const drawn = path.join(TEMP, `${composition.id}.png`);
    const png = CRISP.includes(name) ? drawn : path.join(TEMP, `${composition.id}-peint.png`);
    const target = path.join(PUBLIC, kind === 'page' ? 'pages' : 'bandes', `${name}.webp`);
    await renderStill({ ...base, composition, output: drawn, imageFormat: 'png' });
    jobs.push(
      (async () => {
        if (png !== drawn) await paint(drawn, png, DOSES[name] ?? DOSE);
        const webp = (to, quality, ...width) =>
          run(PYTHON, [path.join(here, 'leger.py'), png, to, quality, ...width]);
        await webp(target, kind === 'page' ? '76' : '55');
        // Versions pour téléphone des plus grands calques.
        const small = target.replace(name, `${name}-petite`);
        if (SMALL[name]) await webp(small, '66', SMALL[name]);
        console.log(composition.id, await size(target));
      })(),
    );
    continue;
  }
  const [, name, kind] = /^(.+)-(boucle|film)$/.exec(composition.id);
  if (pagesOnly || (wanted.length && !wanted.includes(name)) || (only && kind !== only)) continue;
  if (!sheet && kind === 'boucle' && KEPT.includes(name) && !args.includes('--force')) continue;
  const master = path.join(TEMP, `${composition.id}.mp4`);
  await renderMedia({
    ...base,
    composition,
    codec: 'h264',
    crf: 4,
    scale: sheet ? 0.375 : 1,
    pixelFormat: 'yuv444p',
    colorSpace: 'bt709',
    imageFormat: 'jpeg',
    jpegQuality: 98,
    muted: true,
    outputLocation: master,
    concurrency: 6,
  });
  if (sheet) {
    const tiles = kind === 'boucle' ? 'fps=2.4,tile=4x3' : 'fps=0.9,tile=4x3';
    jobs.push(
      ffmpeg(
        '-i',
        master,
        '-vf',
        `${tiles}:padding=4`,
        '-frames:v',
        '1',
        path.join(TEMP, `${composition.id}.jpg`),
      ),
    );
    continue;
  }
  const painted = path.join(TEMP, `${composition.id}-peint.mkv`);
  jobs.push(
    paint(master, painted, DOSE, ...(kind === 'boucle' ? ['--boucle'] : [])).then(() =>
      compress(painted, name, kind),
    ),
  );
}
await browser.close({ silent: true });
await Promise.all(jobs);
