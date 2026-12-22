/**
 * Rend les illustrations du site.
 *   npm run render                    tout
 *   npm run render -- agent iptv      les vidéos de quelques chaînes
 *   npm run render -- --pages tv rue  quelques décors de page et fonds de chaîne (sans nom : tous)
 *
 * Vidéos : Remotion anime la scène, ffmpeg la compresse deux fois (VP9 en WebM, H.264 en MP4), avec une image
 * d'attente en WebP. Aucun filtre n'est passé sur l'image entière : la matière est posée objet par objet
 * (`Grain` dans src/kit.tsx), et le nom de la chaîne reste hors de la vidéo (titres.mjs).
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

const args = process.argv.slice(2);
const pagesOnly = args.includes('--pages');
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

async function compress(master, name, kind) {
  const loop = kind === 'boucle';
  const target = path.join(PUBLIC, 'films', loop ? name : `${name}-film`);
  const scale = `scale=${loop ? 640 : 1280}:-2:flags=lanczos`;
  const video = `${scale}:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709`;
  const input = ['-i', master, '-an', '-vf', video, ...TV];
  await Promise.all([
    ffmpeg(
      ...input,
      ...['-c:v', 'libvpx-vp9', '-crf', loop ? '40' : '44', '-b:v', '0', '-row-mt', '1'],
      ...['-deadline', 'good', '-cpu-used', '2', '-g', '150', `${target}.webm`],
    ),
    ffmpeg(
      ...input,
      ...['-c:v', 'libx264', '-profile:v', 'main', '-crf', loop ? '29' : '31', '-preset', 'slow'],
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
    const png = path.join(TEMP, `${composition.id}.png`);
    const target = path.join(PUBLIC, kind === 'page' ? 'pages' : 'bandes', `${name}.webp`);
    await renderStill({ ...base, composition, output: png, imageFormat: 'png' });
    jobs.push(
      ffmpeg(
        '-i',
        png,
        '-c:v',
        'libwebp',
        '-quality',
        kind === 'page' ? '80' : '55',
        '-compression_level',
        '6',
        target,
      ).then(async () => {
        console.log(composition.id, await size(target));
        // Sur téléphone, la rue d'À propos est servie deux fois plus petite.
        if (name === 'rue')
          await ffmpeg(
            '-i',
            png,
            '-vf',
            'scale=2280:-1:flags=lanczos',
            '-c:v',
            'libwebp',
            '-quality',
            '72',
            target.replace('rue', 'rue-petite'),
          );
      }),
    );
    continue;
  }
  const [, name, kind] = /^(.+)-(boucle|film)$/.exec(composition.id);
  if (pagesOnly || (wanted.length && !wanted.includes(name))) continue;
  const master = path.join(TEMP, `${composition.id}.mp4`);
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
  jobs.push(compress(master, name, kind));
}
await Promise.all(jobs);
await browser.close({ silent: true });
