/** Relecture rapide : quelques images fixes par composition, sans vidéo. node stills.mjs dossier id:seconde … */
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { getCompositions, openBrowser, renderStill } from '@remotion/renderer';
const [out, ...jobs] = process.argv.slice(2);
const here = import.meta.dirname;
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
const all = await getCompositions(serveUrl, { puppeteerInstance: browser });
await Promise.all(
  jobs.map(async (job) => {
    const [id, second = '1'] = job.split(':');
    const composition = all.find((item) => item.id === id);
    await renderStill({
      serveUrl,
      composition,
      puppeteerInstance: browser,
      frame: Math.round(Number(second) * composition.fps),
      output: path.join(out, `${id}-${second}.png`),
      scale: 0.6,
      logLevel: 'error',
    });
  }),
);
await browser.close({ silent: true });
