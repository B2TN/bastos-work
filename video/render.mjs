/**
 * Rend les miniatures et les films vers ../public/films.
 *   npm run render                    tout
 *   npm run render -- agent iptv      quelques chaînes
 *   npm run render -- --planche agent planche-contact dans video/out, pour relire sans toucher au site
 *   --boucles ou --films              seulement les miniatures, ou seulement les films
 *
 * Trois étapes : Remotion anime la scène, `peintre.py` la repeint touche par touche, ffmpeg la compresse
 * deux fois (VP9 en WebM, H.264 en MP4), avec une image d'attente en WebP.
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
import { getCompositions, openBrowser, renderMedia } from '@remotion/renderer';

const run = promisify(execFile);
const here = import.meta.dirname;
const OUT = path.join(here, '..', 'public', 'films');
const TEMP = path.join(here, 'out');
/** Image d'attente du film, en secondes : le titre est posé, la scène complète. */
const FILM_POSTER = 2.2;

const args = process.argv.slice(2);
const sheet = args.includes('--planche');
const only = args.includes('--boucles') ? 'boucle' : args.includes('--films') ? 'film' : null;
const wanted = args.filter((arg) => !arg.startsWith('--'));

await mkdir(OUT, { recursive: true });
await mkdir(TEMP, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
const base = { serveUrl, puppeteerInstance: browser, logLevel: 'error' };
const ffmpeg = (...options) => run('ffmpeg', ['-v', 'error', '-y', ...options]);
const size = async (file) => `${Math.round((await stat(file)).size / 1024)} Ko`;
/** Quatre peintres au plus : chacun garde 600 Mo d'images en mémoire. */
const PYTHON = path.join(
  here,
  'out',
  'py',
  process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
);
let free = 4;
const queue = [];
async function paint(from, to, ...options) {
  if (free > 0) free -= 1;
  else await new Promise((resolve) => queue.push(resolve));
  try {
    await run(PYTHON, [path.join(here, 'peintre.py'), from, to, ...options]);
  } finally {
    const next = queue.shift();
    if (next) next();
    else free += 1;
  }
}
const TV = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];

async function compress(master, name, { width, vp9, h264, poster }) {
  const target = path.join(OUT, name);
  const scale = `scale=${width}:-2:flags=lanczos`;
  const video = `${scale}:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709`;
  const input = ['-i', master, '-an', '-vf', video, ...TV];
  await Promise.all([
    ffmpeg(
      ...input,
      ...['-c:v', 'libvpx-vp9', '-crf', vp9, '-b:v', '0', '-row-mt', '1'],
      ...['-deadline', 'good', '-cpu-used', '2', '-g', '150', `${target}.webm`],
    ),
    ffmpeg(
      ...input,
      ...['-c:v', 'libx264', '-profile:v', 'main', '-crf', h264, '-preset', 'slow'],
      ...['-movflags', '+faststart', `${target}.mp4`],
    ),
    ffmpeg(
      '-ss',
      String(poster),
      '-i',
      master,
      '-frames:v',
      '1',
      '-vf',
      scale,
      '-quality',
      '74',
      `${target}.webp`,
    ),
  ]);
  console.log(name, await size(`${target}.webm`), await size(`${target}.mp4`), await size(`${target}.webp`));
}

const jobs = [];
for (const composition of await getCompositions(serveUrl, base)) {
  const [, name, kind] = /^(.+)-(boucle|film)$/.exec(composition.id);
  if (wanted.length && !wanted.includes(name.replace(/-(fr|en)$/, ''))) continue;
  if (only && kind !== only) continue;
  const loop = kind === 'boucle';
  // Une seule langue suffit pour relire le dessin.
  if (sheet && name.endsWith('-en')) continue;
  const master = path.join(TEMP, `${composition.id}.mp4`);
  const painted = path.join(TEMP, `${composition.id}-peint.mkv`);
  await renderMedia({
    ...base,
    composition,
    codec: 'h264',
    crf: 4,
    pixelFormat: 'yuv444p',
    colorSpace: 'bt709',
    imageFormat: 'jpeg',
    jpegQuality: 98,
    muted: true,
    outputLocation: master,
    concurrency: 6,
  });
  jobs.push(
    paint(master, painted, ...(loop ? ['--boucle'] : [])).then(() =>
      sheet
        ? ffmpeg(
            ...[
              '-i',
              painted,
              '-vf',
              `fps=${loop ? 1.8 : 0.9},scale=480:-1,tile=3x${loop ? 3 : 4}:padding=6`,
            ],
            ...['-frames:v', '1', path.join(TEMP, `${composition.id}.jpg`)],
          )
        : compress(
            painted,
            loop ? name : `${name}-film`,
            loop
              ? { width: 640, vp9: '45', h264: '32', poster: 1 }
              : { width: 1280, vp9: '48', h264: '33', poster: FILM_POSTER },
          ),
    ),
  );
}
await browser.close({ silent: true });
await Promise.all(jobs);
