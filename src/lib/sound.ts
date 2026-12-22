'use client';

import { useSyncExternalStore } from 'react';
import { BAR_SECONDS, createRoom, playBar, type Room } from './music';
import { isOff, subscribePower } from './power';
import { getPrefs, subscribePrefs } from './prefs';

/**
 * Tout le son du site, synthétisé en Web Audio (aucun fichier audio).
 * La musique part avec le bouton « Allumer » ; sur une adresse directe, dès que le navigateur l'autorise.
 */
export type SoundName = 'power' | 'hover' | 'click' | 'open' | 'start' | 'close' | 'sent' | 'error';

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
  // Le tube qui s'allume : un claquement sourd, puis le souffle qui monte.
  power: [
    { f: 130, to: 58, length: 0.16, gain: 0.26 },
    { f: 220, to: 660, at: 0.05, length: 0.7, gain: 0.05 },
    { f: 523.3, at: 0.62, length: 0.9, gain: 0.07 },
    { f: 784, at: 0.74, length: 1.1, gain: 0.06 },
  ],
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

let bar = 0;
let nextBar = 0;
let room: Room | null = null;
function playNextBar() {
  if (!context || !room) return;
  // Le départ se cale sur la mesure précédente : la pulsation reste régulière même si le minuteur traîne.
  const start = Math.max(nextBar, context.currentTime + 0.06);
  playBar(context, room, bar, start);
  bar += 1;
  nextBar = start + BAR_SECONDS;
  musicTimer = setTimeout(playNextBar, (nextBar - context.currentTime - 0.4) * 1000);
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
  const playing = music && !document.hidden && !isOff() && context.state === 'running';
  musicBus.gain.setTargetAtTime(playing ? 1 : 0, now, playing ? 0.6 : 0.15);
  if (playing && musicTimer === undefined) playNextBar();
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
  room = createRoom(context, musicBus);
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
  const unplug = subscribePower(sync);
  return () => {
    clearTimeout(attempt);
    gestures.forEach((gesture) => window.removeEventListener(gesture, unlock, options));
    document.removeEventListener('visibilitychange', sync);
    unsubscribe();
    unplug();
  };
}

export function playSound(name: SoundName) {
  if (!context || !master || !getPrefs().sound) return;
  if (context.state !== 'running' && !touched) return;
  const now = context.currentTime + 0.005;
  for (const note of sounds[name]) playNote(context, master, note, now);
}
