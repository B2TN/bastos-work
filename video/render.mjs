/**
 * Rend les miniatures et les films vers ../public/films.
 *   npm run render                    tout
 *   npm run render -- agent iptv      quelques chaînes
 *   npm run render -- --planche agent planche-contact d'images fixes dans video/out, pour relire sans tout rendre
 *
 * Chaque animation est rendue une fois en très haute qualité, puis compressée deux fois par ffmpeg
 * (VP9 en WebM, H.264 en MP4), avec une image d'attente en WebP.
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
const OUT = path.join(here, '..', 'public', 'films');
const TEMP = path.join(here, 'out');
/** Image d'attente du film, en secondes : le titre est posé, la scène complète. */
const FILM_POSTER = 2.2;

const args = process.argv.slice(2);
const sheet = args.includes('--planche');
const wanted = args.filter((arg) => !arg.startsWith('--'));

await mkdir(OUT, { recursive: true });
await mkdir(TEMP, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
const base = { serveUrl, puppeteerInstance: browser, logLevel: 'error' };
const ffmpeg = (...options) => run('ffmpeg', ['-v', 'error', '-y', ...options]);
const size = async (file) => `${Math.round((await stat(file)).size / 1024)} Ko`;
const TV = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];

async function compress(master, name, { width, vp9, h264, poster }) {
  const target = path.join(OUT, name);
  const scale = `scale=${width}:-2:flags=lanczos`;
  const video = `${scale}:out_range=tv:out_color_matrix=bt709,format=yuv420p`;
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

for (const composition of await getCompositions(serveUrl, base)) {
  const [, name, kind] = /^(.+)-(boucle|film)$/.exec(composition.id);
  if (wanted.length && !wanted.includes(name.replace(/-(fr|en)$/, ''))) continue;
  if (sheet) {
    // Une seule langue suffit pour relire le dessin.
    if (name.endsWith('-en')) continue;
    const seconds = kind === 'boucle' ? [0, 1.7, 3.3] : [0.4, 1.4, 3.2, 5, 6.2, 7.6, 9.6, 10.6, 12.4];
    const dir = path.join(TEMP, composition.id);
    await mkdir(dir, { recursive: true });
    await Promise.all(
      seconds.map((s, i) =>
        renderStill({
          ...base,
          composition,
          frame: Math.round(s * 30),
          output: path.join(dir, `${i}.png`),
          scale: 0.4,
          overwrite: true,
        }),
      ),
    );
    await ffmpeg(
      ...['-i', path.join(dir, '%d.png'), '-vf', `tile=3x${seconds.length / 3}:padding=6`],
      ...['-frames:v', '1', `${dir}.jpg`],
    );
    continue;
  }
  const master = path.join(TEMP, `${composition.id}.mp4`);
  await renderMedia({
    ...base,
    composition,
    codec: 'h264',
    crf: 8,
    pixelFormat: 'yuv444p',
    colorSpace: 'bt709',
    imageFormat: 'jpeg',
    jpegQuality: 96,
    muted: true,
    outputLocation: master,
    concurrency: 8,
    scale: kind === 'boucle' ? 0.5 : 1,
  });
  await compress(
    master,
    kind === 'boucle' ? name : `${name}-film`,
    kind === 'boucle'
      ? { width: 640, vp9: '38', h264: '27', poster: 0 }
      : { width: 1280, vp9: '47', h264: '32', poster: FILM_POSTER },
  );
}
await browser.close({ silent: true });
