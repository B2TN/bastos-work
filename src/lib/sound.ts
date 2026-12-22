'use client';

import { useSyncExternalStore } from 'react';
import { getPrefs, subscribePrefs } from './prefs';

/**
 * Tout le son du site, synthétisé en Web Audio (aucun fichier audio).
 * La musique essaie de partir dès l'arrivée ; si le navigateur l'interdit, elle part au premier geste.
 */
export type SoundName = 'hover' | 'click' | 'open' | 'start' | 'close' | 'sent' | 'error';

interface Note {
  /** Fréquence en Hz. */
  f: number;
  /** Départ en secondes. */
  at?: number;
  length?: number;
  gain?: number;
  type?: OscillatorType;
  /** Fréquence d'arrivée, pour un glissando. */
  to?: number;
}

const sounds: Record<SoundName, Note[]> = {
  hover: [{ f: 1480, to: 1560, length: 0.05, gain: 0.05 }],
  click: [
    { f: 740, to: 988, length: 0.07, gain: 0.14 },
    { f: 1976, length: 0.05, gain: 0.04 },
  ],
  open: [
    { f: 392, length: 0.4, gain: 0.12 },
    { f: 587.3, at: 0.07, length: 0.42, gain: 0.12 },
    { f: 880, at: 0.14, length: 0.6, gain: 0.1 },
    { f: 1760, at: 0.14, length: 0.5, gain: 0.025 },
  ],
  start: [
    { f: 523.3, length: 0.3, gain: 0.11 },
    { f: 659.3, at: 0.06, length: 0.3, gain: 0.1 },
    { f: 784, at: 0.12, length: 0.34, gain: 0.1 },
    { f: 1046.5, at: 0.2, length: 0.7, gain: 0.1 },
    { f: 2093, at: 0.2, length: 0.5, gain: 0.02 },
  ],
  close: [
    { f: 784, length: 0.22, gain: 0.1 },
    { f: 523.3, at: 0.07, length: 0.34, gain: 0.1 },
  ],
  sent: [
    { f: 659.3, length: 0.25, gain: 0.1 },
    { f: 987.8, at: 0.09, length: 0.3, gain: 0.1 },
    { f: 1318.5, at: 0.18, length: 0.6, gain: 0.09 },
  ],
  error: [
    { f: 311, length: 0.16, gain: 0.12, type: 'triangle' },
    { f: 261.6, at: 0.12, length: 0.26, gain: 0.12, type: 'triangle' },
  ],
};

let context: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let musicTimer: ReturnType<typeof setTimeout> | undefined;
let bar = 0;
/** Le visiteur a déjà cliqué, touché ou tapé : le navigateur accepte le son. */
let touched = false;

function playNote(ctx: AudioContext, out: AudioNode, note: Note, start: number, attack = 0.006) {
  const { f, to, length = 0.2, gain = 0.1, type = 'sine' } = note;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  const at = start + (note.at ?? 0);
  osc.type = type;
  osc.frequency.setValueAtTime(f, at);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + length);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

/**
 * Musique originale, écrite pour ce site : huit mesures de salon tranquille en sol majeur, piano électrique,
 * basse et balai. Hauteurs en numéros MIDI ; `melody` : [croche de départ, hauteur, durée en croches].
 */
const BEAT = 60 / 96;
const BAR_SECONDS = BEAT * 4;
const score: { bass: number; chord: number[]; melody: [number, number, number][] }[] = [
  {
    bass: 43,
    chord: [59, 62, 66],
    melody: [
      [0, 74, 1],
      [1, 71, 2],
      [3, 74, 1],
      [4, 76, 2],
      [6, 78, 2],
    ],
  },
  {
    bass: 40,
    chord: [59, 62, 67],
    melody: [
      [0, 79, 4],
      [4, 76, 1],
      [5, 74, 1],
      [6, 71, 2],
    ],
  },
  {
    bass: 45,
    chord: [60, 64, 67],
    melody: [
      [0, 72, 2],
      [2, 76, 1],
      [3, 79, 2],
      [5, 76, 1],
      [6, 74, 2],
    ],
  },
  {
    bass: 38,
    chord: [60, 64, 66],
    melody: [
      [0, 78, 4],
      [5, 76, 1],
      [6, 74, 1],
      [7, 72, 1],
    ],
  },
  {
    bass: 48,
    chord: [59, 64, 67],
    melody: [
      [0, 76, 1],
      [1, 79, 2],
      [3, 83, 2],
      [5, 81, 1],
      [6, 79, 2],
    ],
  },
  {
    bass: 47,
    chord: [57, 62, 66],
    melody: [
      [0, 78, 2],
      [2, 74, 1],
      [3, 71, 2],
      [5, 74, 1],
      [6, 78, 2],
    ],
  },
  {
    bass: 45,
    chord: [60, 64, 67],
    melody: [
      [0, 76, 1],
      [1, 72, 2],
      [3, 76, 1],
      [4, 79, 2],
      [6, 81, 2],
    ],
  },
  { bass: 38, chord: [60, 64, 66], melody: [[0, 78, 6]] },
];
const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Piano électrique : une sinusoïde, son octave et un tintement bref. */
function playKey(ctx: AudioContext, out: AudioNode, midi: number, at: number, length: number, gain: number) {
  const f = hertz(midi);
  playNote(ctx, out, { f, length: length + 0.5, gain, type: 'triangle' }, at, 0.012);
  playNote(ctx, out, { f: f * 2, length: length + 0.2, gain: gain * 0.35 }, at, 0.008);
  playNote(ctx, out, { f: f * 5, length: 0.09, gain: gain * 0.12 }, at, 0.003);
}

let brush: AudioBuffer | null = null;
function playBrush(ctx: AudioContext, out: AudioNode, at: number, gain: number) {
  if (!brush) {
    brush = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.09), ctx.sampleRate);
    const data = brush.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const level = ctx.createGain();
  source.buffer = brush;
  filter.type = 'highpass';
  filter.frequency.value = 3200;
  level.gain.value = gain;
  source.connect(filter).connect(level).connect(out);
  source.start(at);
}

let nextBar = 0;
function playBar() {
  if (!context || !musicBus) return;
  // Le départ se cale sur la mesure précédente : la pulsation reste régulière même si le minuteur traîne.
  const start = Math.max(nextBar, context.currentTime + 0.05);
  const part = score[bar % score.length]!;
  const eighth = BEAT / 2;
  for (const [step, midi, length] of part.melody)
    playKey(context, musicBus, midi, start + step * eighth, length * eighth, 0.17);
  for (const [step, length] of [
    [0, 2.5],
    [3, 1.5],
    [6, 1.6],
  ] as const)
    for (const midi of part.chord)
      playKey(context, musicBus, midi, start + step * eighth, length * eighth, 0.055);
  for (const [step, up] of [
    [0, 0],
    [3, 7],
    [4, 0],
    [7, 7],
  ] as const)
    playNote(
      context,
      musicBus,
      { f: hertz(part.bass + up), length: 0.62, gain: 0.2, type: 'triangle' },
      start + step * eighth,
      0.014,
    );
  for (let step = 0; step < 8; step++)
    playBrush(context, musicBus, start + step * eighth, step % 4 === 2 ? 0.09 : 0.035);
  bar += 1;
  nextBar = start + BAR_SECONDS;
  musicTimer = setTimeout(playBar, (nextBar - context.currentTime - 0.25) * 1000);
}

/** La musique s'entend-elle en ce moment ? Le témoin de la barre suit cette valeur. */
let audible = false;
const watchers = new Set<() => void>();
const isMusicPlaying = () => audible;
export function useMusicPlaying() {
  return useSyncExternalStore(
    (watcher) => {
      watchers.add(watcher);
      return () => void watchers.delete(watcher);
    },
    isMusicPlaying,
    () => false,
  );
}

function sync() {
  if (!context || !master || !musicBus) return;
  const { volume, music } = getPrefs();
  const now = context.currentTime;
  // Courbe quadratique : le bas du curseur reste réglable finement.
  master.gain.setTargetAtTime((volume / 100) ** 2 * 1.6, now, 0.03);
  // Un contexte suspendu garde ses notes en attente : on n'en programme aucune avant le départ.
  const playing = music && !document.hidden && context.state === 'running';
  musicBus.gain.setTargetAtTime(playing ? 1 : 0, now, playing ? 0.05 : 0.15);
  if (playing && musicTimer === undefined) playBar();
  if (!playing) {
    clearTimeout(musicTimer);
    musicTimer = undefined;
    nextBar = 0;
  }
  if (audible !== playing) {
    audible = playing;
    watchers.forEach((watcher) => watcher());
  }
}

function start() {
  if (context || typeof AudioContext === 'undefined') return;
  context = new AudioContext();
  context.addEventListener('statechange', sync);
  master = context.createGain();
  master.gain.value = (getPrefs().volume / 100) ** 2 * 1.6;
  const soften = context.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = 5200;
  // À plein volume, musique et effets s'ajoutent : le compresseur évite la saturation.
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -8;
  limiter.ratio.value = 12;
  master.connect(soften).connect(limiter).connect(context.destination);
  musicBus = context.createGain();
  musicBus.gain.value = 0;
  musicBus.connect(master);
  sync();
}

/** La musique jouait-elle avant le geste en cours ? Ce geste peut lui-même la lancer. */
let heardBefore = false;
let pressing = false;
export const wasMusicPlaying = () => heardBefore;

function unlock({ type }: Event) {
  const press = type === 'pointerdown' || type === 'keydown';
  // Un lecteur d'écran envoie un clic seul, sans appui avant.
  if (press || (type === 'click' && !pressing)) heardBefore = audible;
  if (type !== 'pointerup') pressing = press;
  touched = true;
  start();
  if (context?.state === 'suspended') void context.resume().catch(() => {});
}

/** À appeler une fois, côté navigateur. */
export function initSound() {
  const options = { capture: true, passive: true } as const;
  // Au doigt, seul le relâchement compte comme un geste pour le navigateur.
  const gestures = ['pointerdown', 'pointerup', 'click', 'keydown'] as const;
  gestures.forEach((gesture) => window.addEventListener(gesture, unlock, options));
  // Une seconde après l'arrivée, pour ne pas retarder le premier affichage.
  const attempt = setTimeout(() => {
    // Ouvrir le moteur audio fige un téléphone lent : on ne le fait que si le navigateur accepte déjà le son.
    if (getPrefs().music) new Audio('/silence.wav').play().then(start, () => {});
  }, 1000);
  document.addEventListener('visibilitychange', sync);
  const unsubscribe = subscribePrefs(sync);
  return () => {
    clearTimeout(attempt);
    gestures.forEach((gesture) => window.removeEventListener(gesture, unlock, options));
    document.removeEventListener('visibilitychange', sync);
    unsubscribe();
  };
}

export function playSound(name: SoundName) {
  if (!context || !master || !getPrefs().sound) return;
  if (context.state !== 'running' && !touched) return;
  const now = context.currentTime + 0.005;
  for (const note of sounds[name]) playNote(context, master, note, now);
}
