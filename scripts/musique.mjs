/**
 * Pré-écoute de la musique du menu : la calcule hors ligne avec le même code que le site,
 * écrit un WAV et mesure niveau, crêtes, brillance et raccord de boucle.
 *
 *   npm run musique -- <fichier.wav>
 */
import { writeFile, readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { chromium } from '@playwright/test';

const target = process.argv[2] ?? 'revue/musique.wav';
const source = stripTypeScriptTypes(await readFile(new URL('../src/lib/music.ts', import.meta.url), 'utf8'), {
  mode: 'transform',
});
const browser = await chromium.launch();
const page = await browser.newPage();
const result = await page.evaluate(async (code) => {
  const music = await import(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
  const rate = 32000;
  // Une boucle entière, puis deux mesures de reprise pour écouter le raccord.
  const bars = music.score.length + 2;
  const ctx = new OfflineAudioContext(2, Math.ceil((bars * music.BAR_SECONDS + 3) * rate), rate);
  // Volume 50, comme à l'arrivée sur le site.
  const master = ctx.createGain();
  master.gain.value = 0.5 ** 2 * 1.6;
  const limiter = ctx.createDynamicsCompressor();
  master.connect(limiter).connect(ctx.destination);
  const room = music.createRoom(ctx, master);
  for (let i = 0; i < bars; i++) music.playBar(ctx, room, i, i * music.BAR_SECONDS + 0.05);
  const out = await ctx.startRendering();
  const [l, r] = [out.getChannelData(0), out.getChannelData(1)];
  const pcm = new Int16Array(l.length * 2);
  let peak = 0;
  let clicks = 0;
  const levels = [];
  const barSize = Math.round(music.BAR_SECONDS * rate);
  let energy = 0;
  for (let i = 0; i < l.length; i++) {
    peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    const step = i ? Math.abs(l[i] - l[i - 1]) : 0;
    if (step > 0.05) clicks++;
    energy += l[i] ** 2;
    if (i % barSize === barSize - 1) {
      levels.push(+(10 * Math.log10(energy / barSize)).toFixed(1));
      energy = 0;
    }
    pcm[i * 2] = l[i] * 32767;
    pcm[i * 2 + 1] = r[i] * 32767;
  }
  let binary = '';
  const bytes = new Uint8Array(pcm.buffer);
  for (let i = 0; i < bytes.length; i += 32768)
    binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { rate, seconds: music.score.length * music.BAR_SECONDS, peak, clicks, levels, data: btoa(binary) };
}, source);
await browser.close();

const pcm = Buffer.from(result.data, 'base64');
const head = Buffer.alloc(44);
head.write('RIFF', 0);
head.writeUInt32LE(36 + pcm.length, 4);
head.write('WAVEfmt ', 8);
head.writeUInt32LE(16, 16);
head.writeUInt16LE(1, 20);
head.writeUInt16LE(2, 22);
head.writeUInt32LE(result.rate, 24);
head.writeUInt32LE(result.rate * 4, 28);
head.writeUInt16LE(4, 32);
head.writeUInt16LE(16, 34);
head.write('data', 36);
head.writeUInt32LE(pcm.length, 40);
await writeFile(target, Buffer.concat([head, pcm]));
console.log(
  `${target} : boucle de ${result.seconds.toFixed(0)} s, crête ${result.peak.toFixed(3)}, ${result.clicks} saut(s)`,
);
console.log('Niveau par mesure (dBFS) :', result.levels.join(' '));
