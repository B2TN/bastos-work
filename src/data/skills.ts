import type { Localized } from '@/i18n/routes';

export type SkillIcon = 'web' | 'agent' | 'tv' | 'game' | 'windows';

export const skills: { icon: SkillIcon; title: Localized; text: Localized; channel: string }[] = [
  {
    icon: 'web',
    title: { fr: 'Web', en: 'Web' },
    text: {
      fr: 'Sites et API, de la maquette à la mise en ligne : JavaScript, TypeScript, Python, FastAPI.',
      en: 'Sites and APIs, from mock-up to launch: JavaScript, TypeScript, Python, FastAPI.',
    },
    channel: 'studoo',
  },
  {
    icon: 'agent',
    title: { fr: 'IA et agents', en: 'AI and agents' },
    text: {
      fr: 'Transcription, génération de contenus et agents reliés à des outils, avec des garde-fous.',
      en: 'Transcription, content generation and agents connected to tools, with guardrails.',
    },
    channel: 'ia-agent',
  },
  {
    icon: 'tv',
    title: { fr: 'Applications TV', en: 'TV apps' },
    text: {
      fr: 'Des interfaces à la télécommande, fluides même sur un petit boîtier : Flutter et Dart.',
      en: 'Remote-driven interfaces that stay smooth on small devices: Flutter and Dart.',
    },
    channel: 'aero-iptv',
  },
  {
    icon: 'game',
    title: { fr: 'Jeux', en: 'Games' },
    text: {
      fr: 'Règles de jeu, modes, bots et interface sur Roblox, en Luau.',
      en: 'Game rules, modes, bots and interface on Roblox, in Luau.',
    },
    channel: 'gunbam-evolution',
  },
  {
    icon: 'windows',
    title: { fr: 'Outils Windows', en: 'Windows tools' },
    text: {
      fr: 'Des programmes légers qui se lancent d’un clic, en Python.',
      en: 'Light programs that start in one click, in Python.',
    },
    channel: 'olympus-overlay',
  },
];
