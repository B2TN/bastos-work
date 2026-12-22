/**
 * Rend les miniatures et les films vers ../public/films.
 *   npm run render                    tout
 *   npm run render -- agent iptv      quelques chaînes
 *   npm run render -- --planche agent planche-contact d'images fixes dans video/out, pour relire sans tout rendre
 *
 * Chaque animation est rendue une fois en très haute qualité, puis compressée deux fois par ffmpeg
 * (VP9 en WebM, H.264 en MP4 pour les navigateurs sans VP9), avec une image d'attente en WebP.
 */
import { execFile } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const run = promisify(execFile);
const here = import.meta.dirname;
const OUT = path.join(here, '..', 'public', 'films');
const TEMP = path.join(here, 'out');
const ALL = ['agent', 'iptv', 'studoo', 'olympus', 'gunbam', 'lab', 'site', 'skills', 'about'];
/** Image d'attente du film, en secondes : une scène complète, lisible sans mouvement. */
const FILM_POSTER = 2.9;

const args = process.argv.slice(2);
const sheet = args.includes('--planche');
const names = args.filter((arg) => !arg.startsWith('--'));
const ids = names.length ? names : ALL;

await mkdir(OUT, { recursive: true });
await mkdir(TEMP, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts') });
const browser = await openBrowser('chrome');
const base = { serveUrl, puppeteerInstance: browser, logLevel: 'error' };
const ffmpeg = (...options) => run('ffmpeg', ['-v', 'error', '-y', ...options]);
const size = async (file) => `${Math.round((await stat(file)).size / 1024)} Ko`;

async function compress(master, name, { width, vp9, h264, poster }) {
  const target = path.join(OUT, name);
  const scale = `scale=${width}:-2:flags=lanczos`;
  await Promise.all([
    ffmpeg(
      '-i',
      master,
      '-an',
      '-vf',
      scale,
      '-c:v',
      'libvpx-vp9',
      '-crf',
      vp9,
      '-b:v',
      '0',
      '-pix_fmt',
      'yuv420p',
      '-row-mt',
      '1',
      '-deadline',
      'good',
      '-cpu-used',
      '2',
      '-g',
      '300',
      `${target}.webm`,
    ),
    ffmpeg(
      '-i',
      master,
      '-an',
      '-vf',
      scale,
      '-c:v',
      'libx264',
      '-crf',
      h264,
      '-preset',
      'slow',
      '-tune',
      'animation',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      `${target}.mp4`,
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
      '72',
      `${target}.webp`,
    ),
  ]);
  console.log(name, await size(`${target}.webm`), await size(`${target}.mp4`), await size(`${target}.webp`));
}

for (const id of ids) {
  const inputProps = { id };
  for (const kind of ['boucle', 'film']) {
    const composition = await selectComposition({ ...base, id: `${id}-${kind}`, inputProps });
    if (sheet) {
      const seconds =
        kind === 'boucle' ? [0, 1, 2, 3, 4] : [0.7, 1.7, 2.7, 3.7, 5.2, 6.2, 7.2, 8.2, 9.7, 10.7, 11.7, 12.7];
      const dir = path.join(TEMP, `${id}-${kind}`);
      await mkdir(dir, { recursive: true });
      await Promise.all(
        seconds.map((s, i) =>
          renderStill({
            ...base,
            composition,
            inputProps,
            frame: Math.round(s * 30),
            output: path.join(dir, `${i}.png`),
            scale: 0.375,
            overwrite: true,
          }),
        ),
      );
      const [columns, rows] = kind === 'boucle' ? [5, 1] : [4, 3];
      await ffmpeg(
        '-i',
        path.join(dir, '%d.png'),
        '-vf',
        `tile=${columns}x${rows}:padding=6`,
        '-frames:v',
        '1',
        `${dir}.jpg`,
      );
    } else {
      const master = path.join(TEMP, `${id}-${kind}.mp4`);
      await renderMedia({
        ...base,
        composition,
        inputProps,
        codec: 'h264',
        crf: 6,
        pixelFormat: 'yuv444p',
        imageFormat: 'jpeg',
        jpegQuality: 98,
        muted: true,
        outputLocation: master,
        concurrency: 8,
        scale: kind === 'boucle' ? 0.5 : 1,
      });
      await compress(
        master,
        kind === 'boucle' ? id : `${id}-film`,
        kind === 'boucle'
          ? { width: 640, vp9: '38', h264: '28', poster: 0 }
          : { width: 1280, vp9: '38', h264: '27', poster: FILM_POSTER },
      );
    }
  }
}
await browser.close({ silent: true });
