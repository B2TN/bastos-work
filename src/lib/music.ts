/**
 * Musique originale, écrite pour ce site : un salon calme, très aéré, pour rester longtemps sur le menu.
 * 32 mesures à 76 à la noire, soit 101 s avant la reprise. Nappe chaude, lames douces, clochettes rares.
 * Aucun fichier audio : tout est calculé par le navigateur. Rien n'est repris d'une musique existante.
 *
 * Écrite en do puis transposée. Hauteurs en numéros MIDI ; `melody` : [temps de départ, hauteur, durée en temps].
 * Pré-écoute et mesures : `npm run musique`.
 */
export const BEAT = 60 / 76;
export const BAR_SECONDS = BEAT * 4;
const TRANSPOSE = -2;

type Note = readonly [beat: number, midi: number, beats: number];
interface Bar {
  bass: number;
  /** Quatre sons, du grave à l'aigu. */
  chord: readonly [number, number, number, number];
  melody?: readonly Note[];
  /** Clochettes : une ou deux par mesure, jamais plus. */
  bells?: readonly Note[];
}

const F9 = { bass: 41, chord: [57, 60, 64, 67] } as const;
const E7 = { bass: 40, chord: [55, 59, 62, 67] } as const;
const D9 = { bass: 38, chord: [57, 60, 64, 65] } as const;
const C9 = { bass: 36, chord: [55, 59, 62, 64] } as const;
const G6 = { bass: 43, chord: [55, 59, 62, 64] } as const;
const A9 = { bass: 45, chord: [55, 59, 60, 64] } as const;
const GS = { bass: 43, chord: [57, 60, 62, 65] } as const;

export const score: readonly Bar[] = [
  // Le thème : il monte, puis se pose.
  {
    ...F9,
    melody: [
      [0, 76, 1.5],
      [1.5, 79, 0.5],
      [2, 84, 2],
    ],
  },
  {
    ...E7,
    melody: [
      [0.5, 83, 1],
      [1.5, 79, 1],
      [3, 74, 1],
    ],
  },
  {
    ...D9,
    melody: [
      [0, 76, 1],
      [1.5, 77, 0.5],
      [2, 81, 2],
    ],
  },
  { ...C9, melody: [[1, 79, 2.5]], bells: [[3, 91, 1]] },
  {
    ...F9,
    melody: [
      [0, 81, 1.5],
      [1.5, 84, 0.5],
      [2, 88, 1.5],
      [3.5, 86, 0.5],
    ],
  },
  {
    ...G6,
    melody: [
      [0, 83, 1.5],
      [2, 79, 1],
      [3, 74, 1],
    ],
  },
  {
    ...A9,
    melody: [
      [0, 76, 1],
      [1, 71, 1],
      [2, 72, 2],
    ],
  },
  {
    ...A9,
    bass: 43,
    melody: [
      [2, 67, 1],
      [3, 71, 1],
    ],
    bells: [[0.5, 88, 1]],
  },
  // La réponse, plus basse.
  {
    ...D9,
    melody: [
      [0, 77, 0.5],
      [0.5, 76, 0.5],
      [1, 74, 1],
      [2.5, 69, 1.5],
    ],
  },
  {
    ...GS,
    melody: [
      [0, 72, 1],
      [1, 74, 1],
      [2, 76, 2],
    ],
  },
  {
    ...C9,
    melody: [
      [1, 71, 0.5],
      [1.5, 74, 0.5],
      [2, 79, 2],
    ],
    bells: [[3.5, 95, 0.5]],
  },
  {
    ...A9,
    melody: [
      [1, 76, 1],
      [2, 72, 2],
    ],
  },
  {
    ...D9,
    melody: [
      [0, 77, 0.5],
      [0.5, 79, 0.5],
      [1, 81, 1],
      [2.5, 84, 1.5],
    ],
  },
  {
    ...E7,
    melody: [
      [0, 83, 1],
      [1, 79, 1],
      [2, 74, 2],
    ],
  },
  {
    ...F9,
    melody: [
      [0, 72, 1],
      [1.5, 76, 0.5],
      [2, 81, 2],
    ],
  },
  {
    ...GS,
    melody: [
      [1, 79, 1],
      [2, 74, 2],
    ],
    bells: [[0, 86, 1]],
  },
  // Le thème revient aux clochettes, avec des silences.
  {
    ...F9,
    bells: [
      [0, 88, 1.5],
      [2, 96, 2],
    ],
  },
  {
    ...E7,
    melody: [
      [1.5, 79, 1],
      [3, 74, 1],
    ],
  },
  {
    ...D9,
    bells: [
      [0, 88, 1],
      [2, 93, 2],
    ],
  },
  {
    ...C9,
    melody: [
      [1, 79, 1],
      [2, 76, 2],
    ],
  },
  {
    ...F9,
    melody: [
      [0, 81, 1.5],
      [1.5, 84, 0.5],
      [2, 88, 2],
    ],
  },
  { ...G6 },
  {
    ...A9,
    melody: [
      [0, 76, 1],
      [1, 71, 1],
      [2, 72, 2],
    ],
  },
  { ...A9, bass: 43, bells: [[1, 83, 1]] },
  // Respiration : presque rien que la nappe, pour que la boucle ne fatigue pas.
  { ...F9, melody: [[1, 72, 3]] },
  { ...E7, bells: [[2, 91, 1]] },
  { ...D9, melody: [[1, 69, 3]] },
  { ...C9 },
  {
    ...F9,
    melody: [
      [0, 69, 1],
      [1, 72, 1],
      [2, 76, 2],
    ],
  },
  { ...E7, melody: [[0, 74, 3]], bells: [[3, 86, 1]] },
  {
    ...D9,
    melody: [
      [0, 72, 1],
      [1, 69, 1],
      [2, 65, 2],
    ],
  },
  { ...GS, melody: [[1, 67, 2.5]] },
];

const hertz = (midi: number) => 440 * 2 ** ((midi + TRANSPOSE - 69) / 12);
/** Hasard reproductible : même rendu à chaque pré-écoute. */
const vary = (n: number) => {
  const s = Math.sin(n * 91.7) * 43758.5;
  return s - Math.floor(s);
};

interface Tone {
  at: number;
  f: number;
  /** Montée, puis durée totale. */
  attack: number;
  length: number;
  gain: number;
  type?: OscillatorType;
}
/** Une oscillation et son enveloppe. Le nœud se libère seul après `stop`. */
function tone(ctx: BaseAudioContext, out: AudioNode, { at, f, attack, length, gain, type = 'sine' }: Tone) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = f;
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.03);
}

/** Lame douce, entre le vibraphone et le piano électrique. */
function mallet(
  ctx: BaseAudioContext,
  out: AudioNode,
  midi: number,
  at: number,
  beats: number,
  gain: number,
) {
  const f = hertz(midi);
  const length = beats * BEAT + 1.1;
  tone(ctx, out, { at, f, attack: 0.018, length, gain });
  tone(ctx, out, { at, f: f * 2.003, attack: 0.012, length: length * 0.55, gain: gain * 0.2 });
  tone(ctx, out, { at, f: f * 4, attack: 0.006, length: 0.16, gain: gain * 0.07 });
}
function bell(ctx: BaseAudioContext, out: AudioNode, midi: number, at: number, gain: number) {
  const f = hertz(midi);
  tone(ctx, out, { at, f, attack: 0.008, length: 2.6, gain });
  tone(ctx, out, { at, f: f * 2.76, attack: 0.004, length: 0.7, gain: gain * 0.16 });
}

/** Les deux entrées de la musique : son direct, et pièce qui résonne. */
export interface Room {
  dry: AudioNode;
  wet: AudioNode;
}
/** Réverbération calculée : 2,8 s de bruit qui s'éteint, sans fichier. */
export function createRoom(ctx: BaseAudioContext, out: AudioNode): Room {
  const dry = ctx.createBiquadFilter();
  dry.type = 'lowpass';
  dry.frequency.value = 3600;
  dry.Q.value = 0.3;
  const wet = ctx.createGain();
  const hall = ctx.createConvolver();
  const size = Math.round(ctx.sampleRate * 2.8);
  const impulse = ctx.createBuffer(2, size, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = impulse.getChannelData(side);
    let last = 0;
    for (let i = 0; i < size; i++) {
      // Bruit adouci : une pièce tapissée, pas une salle de bain.
      last += 0.32 * (Math.random() * 2 - 1 - last);
      data[i] = last * (1 - i / size) ** 2.8;
    }
  }
  hall.buffer = impulse;
  wet.gain.value = 0.5;
  dry.connect(out);
  wet.connect(hall).connect(out);
  return { dry, wet };
}

/** Programme une mesure entière à l'instant `start`. `count` augmente sans fin ; la partition boucle. */
export function playBar(ctx: BaseAudioContext, room: Room, count: number, start: number) {
  const part = score[count % score.length]!;
  const time = (beat: number) => start + beat * BEAT;

  // Nappe : elle déborde sur la mesure suivante, on n'entend jamais de couture.
  const pad = ctx.createBiquadFilter();
  pad.type = 'lowpass';
  pad.frequency.value = 900;
  pad.connect(room.dry);
  pad.connect(room.wet);
  part.chord.forEach((midi, i) => {
    for (const detune of [-0.0016, 0.0016])
      tone(ctx, pad, {
        at: start,
        f: hertz(midi) * (1 + detune),
        attack: BAR_SECONDS * 0.42,
        length: BAR_SECONDS * 1.35,
        gain: 0.03 - i * 0.003,
        type: 'triangle',
      });
  });

  // Basse ronde : le premier temps, puis un appui discret.
  tone(ctx, room.dry, { at: start, f: hertz(part.bass), attack: 0.04, length: BEAT * 2.6, gain: 0.17 });
  tone(ctx, room.dry, {
    at: time(2.5),
    f: hertz(part.bass + 7),
    attack: 0.04,
    length: BEAT * 1.6,
    gain: 0.08,
  });

  // Balancement : l'accord égrené, jamais deux fois pareil.
  [0.5, 1.5, 2.5, 3.5].forEach((beat, i) => {
    const pick = part.chord[(i * 2 + count) % 4]!;
    const gain = 0.03 + vary(count * 4 + i) * 0.018;
    mallet(ctx, room.dry, pick + 12, time(beat) + vary(count + i * 7) * 0.012, 0.6, gain);
  });

  for (const [beat, midi, beats] of part.melody ?? []) {
    const at = time(beat) + vary(midi + beat) * 0.014;
    mallet(ctx, room.dry, midi, at, beats, 0.12);
    mallet(ctx, room.wet, midi, at, beats, 0.1);
  }
  for (const [beat, midi] of part.bells ?? []) {
    bell(ctx, room.dry, midi, time(beat), 0.022);
    bell(ctx, room.wet, midi, time(beat), 0.05);
  }
}
