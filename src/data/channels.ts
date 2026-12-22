import { identity, site } from '../config/site.ts';
import type { Localized } from '../i18n/routes.ts';

/** Ajouter un projet = ajouter une entrée dans `channels`. Les cases vides se complètent seules. */
export type SceneId =
  'agent' | 'iptv' | 'studoo' | 'olympus' | 'gunbam' | 'about' | 'skills' | 'lab' | 'site' | 'code';

export type Status = 'live' | 'development' | 'open';

export type StartAction =
  { kind: 'external'; href: string } | { kind: 'contact'; label: Localized } | { kind: 'soon' };

export interface Capture {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption: Localized;
}
/** Dessin original (scenes/Art.tsx), pour un projet sans capture publiable. */
export interface Illustration {
  art: ArtId;
  alt: Localized;
  caption: Localized;
}
export type ArtId = 'agent-sort' | 'agent-approve' | 'aero-remote' | 'gunbam-block' | 'gunbam-arena';

export interface Channel {
  slug: string;
  title: string | Localized;
  subtitle: Localized;
  description: Localized;
  status: Status;
  /** Précision affichée après le statut. */
  statusNote?: Localized;
  stack: string[];
  platforms?: Localized;
  license?: string;
  /** Couleur d'accent de la page (doit rester lisible avec du texte blanc). */
  color: string;
  scene: SceneId;
  /** Bandeau de la page : fond prolongé sur toute la largeur et cadrage propre au dessin (viewBox 16:9). */
  hero: { background: string; view?: string };
  start: StartAction;
  links?: { label: Localized; href: string }[];
  features?: { title: Localized; text: Localized }[];
  captures?: (Capture | Illustration)[];
  /** Rappel pour `npm run placeholders` ; jamais affiché sur le site. */
  missingCaptures?: Localized;
  /** Contenu particulier rendu sous la description. */
  extra?: 'about' | 'skills' | 'lab';
  notice?: Localized;
}

export const statusLabels: Record<Status, Localized> = {
  live: { fr: 'Disponible', en: 'Available' },
  development: { fr: 'En développement', en: 'In development' },
  open: { fr: 'À l’écoute', en: 'Open to work' },
};

const same = (text: string): Localized => ({ fr: text, en: text });

export const channels: Channel[] = [
  {
    slug: 'ia-agent',
    title: { fr: 'IA Agent', en: 'AI Agent' },
    subtitle: { fr: 'Agents IA et automatisation', en: 'AI agents and automation' },
    description: {
      fr: 'Des agents qui exécutent une tâche du début à la fin : lire une demande, choisir le bon outil, agir, puis rendre compte. La règle de départ est simple : l’agent propose, une personne valide tout ce qui ne se rattrape pas.',
      en: 'Agents that carry a task from start to finish: read a request, pick the right tool, act, then report back. The starting rule is simple: the agent proposes, and a person approves anything that cannot be undone.',
    },
    status: 'development',
    statusNote: { fr: 'pas encore de dépôt public', en: 'no public repository yet' },
    stack: ['Python', 'TypeScript', 'API de modèles de langage', 'MCP'],
    color: '#0b7a70',
    scene: 'agent',
    hero: { background: 'linear-gradient(#e4fff7, #8fe5d6 55%, #2faea4)' },
    start: { kind: 'soon' },
    features: [
      {
        title: { fr: 'Trier et répondre', en: 'Sort and reply' },
        text: {
          fr: 'Classer des messages entrants, préparer un brouillon de réponse, laisser l’envoi à une personne.',
          en: 'Sort incoming messages, draft a reply, and leave the sending to a person.',
        },
      },
      {
        title: { fr: 'Transformer des documents', en: 'Transform documents' },
        text: {
          fr: 'Passer d’un cours, d’un PDF ou d’une photo à un contenu structuré. C’est l’approche déjà utilisée dans Studoo.',
          en: 'Turn a lesson, a PDF or a photo into structured content. Studoo already works this way.',
        },
      },
      {
        title: { fr: 'Relier des outils', en: 'Connect tools' },
        text: {
          fr: 'Donner à un agent un accès limité à des outils précis, avec un journal de ce qu’il a fait.',
          en: 'Give an agent limited access to specific tools, with a log of what it did.',
        },
      },
    ],
    captures: [
      {
        art: 'agent-sort',
        alt: {
          fr: 'Dessin : des messages arrivent à un agent, qui les range dans trois bacs',
          en: 'Drawing: messages reach an agent, which sorts them into three trays',
        },
        caption: {
          fr: 'L’agent lit, puis range (illustration)',
          en: 'The agent reads, then sorts (illustration)',
        },
      },
      {
        art: 'agent-approve',
        alt: {
          fr: 'Dessin : un brouillon attend une validation, à côté du journal des actions',
          en: 'Drawing: a draft waiting for approval, next to a log of actions',
        },
        caption: {
          fr: 'Une personne valide avant l’envoi (illustration)',
          en: 'A person approves before sending (illustration)',
        },
      },
    ],
    missingCaptures: { fr: 'démo ou captures des agents', en: 'agent demo or screenshots' },
  },
  {
    slug: 'aero-iptv',
    title: 'Aero IPTV',
    subtitle: { fr: 'Lecteur IPTV pour la TV et le PC', en: 'IPTV player for TV and PC' },
    description: {
      fr: 'Un lecteur IPTV pensé d’abord pour la télécommande, dans une interface Frutiger Aero de verre et de lumière. Il lit votre propre liste M3U ou votre compte Xtream Codes, et ne fournit aucune chaîne ni aucun contenu.',
      en: 'An IPTV player designed first for the remote, with a Frutiger Aero look made of glass and light. It plays your own M3U playlist or Xtream Codes account, and provides no channels and no content.',
    },
    status: 'live',
    stack: ['Flutter', 'Dart', 'media_kit (libmpv)', 'Drift'],
    platforms: same('Android TV, Fire TV, Windows'),
    license: 'GPL-3.0',
    color: '#0a5fb4',
    scene: 'iptv',
    hero: { background: 'linear-gradient(#031c56, #0a56b8 55%, #17a3e6)' },
    start: { kind: 'external', href: 'https://github.com/b2tn/aero-iptv' },
    links: [
      {
        label: { fr: 'Télécharger la dernière version', en: 'Download the latest version' },
        href: 'https://github.com/b2tn/aero-iptv/releases/latest',
      },
    ],
    features: [
      {
        title: { fr: 'Fait pour le canapé', en: 'Made for the couch' },
        text: {
          fr: 'Chaque écran se pilote à la croix directionnelle ; souris et clavier sous Windows.',
          en: 'Every screen works with the D-pad, plus mouse and keyboard on Windows.',
        },
      },
      {
        title: { fr: 'Reprise de lecture', en: 'Picks up where you left off' },
        text: {
          fr: 'Films et épisodes reprennent au bon endroit, même en changeant de version ou de langue.',
          en: 'Movies and episodes resume at the right point, even in another version or language.',
        },
      },
      {
        title: { fr: 'Mode Performance', en: 'Performance mode' },
        text: {
          fr: 'Les mêmes écrans sans flou ni animation, pour les petits appareils comme le Fire TV Stick.',
          en: 'The same screens without blur or animation, for small devices such as the Fire TV Stick.',
        },
      },
      {
        title: { fr: 'Sans compte ni publicité', en: 'No account, no ads' },
        text: {
          fr: 'Aucune mesure d’audience. Les identifiants restent sur l’appareil, chiffrés par le système.',
          en: 'No analytics. Login details stay on the device, encrypted by the system.',
        },
      },
    ],
    captures: [
      {
        src: '/captures/aero-reglages.webp',
        caption: { fr: 'Les réglages, à la télécommande', en: 'Settings, made for a remote' },
        width: 1280,
        height: 720,
        alt: {
          fr: 'Réglages d’Aero IPTV, rangés par catégories sur un fond bleu lumineux',
          en: 'Aero IPTV settings, sorted into categories on a glowing blue background',
        },
      },
      {
        art: 'aero-remote',
        alt: {
          fr: 'Dessin : une télévision affiche une grille de programmes, une télécommande au premier plan',
          en: 'Drawing: a TV showing a programme grid, with a remote in front',
        },
        caption: {
          fr: 'Tout se parcourt à la croix directionnelle (illustration)',
          en: 'Everything works with the D-pad (illustration)',
        },
      },
    ],
  },
  {
    slug: 'studoo',
    title: 'Studoo',
    subtitle: { fr: 'Tes cours, au propre', en: 'Your lessons, neatly done' },
    description: {
      fr: 'Un site de révision gratuit pour lycéens et étudiants. Il transcrit les cours, numérise les feuilles, puis fabrique des fiches, des podcasts, des vidéos et des exercices, uniquement à partir des cours de l’élève. Tout est rangé dans son Google Drive.',
      en: 'A free study site for high-school and university students. It transcribes lessons, scans sheets, then makes revision notes, podcasts, videos and exercises, only from the student’s own lessons. Everything is stored in their Google Drive.',
    },
    status: 'live',
    stack: ['Python', 'FastAPI', 'JavaScript', 'Vite', 'Postgres', 'Google Drive', 'Azure AI'],
    platforms: { fr: 'Navigateur, ordinateur et téléphone', en: 'Browser, computer and phone' },
    license: 'GPL-3.0',
    color: '#b02a6b',
    scene: 'studoo',
    hero: { background: '#fffaf0', view: '12 0 306 172' },
    start: { kind: 'external', href: 'https://studoo-app.vercel.app' },
    links: [
      {
        label: { fr: 'Code source sur GitHub', en: 'Source code on GitHub' },
        href: 'https://github.com/b2tn/studoo',
      },
    ],
    features: [
      {
        title: { fr: 'Transcrire un cours', en: 'Transcribe a lesson' },
        text: {
          fr: 'La transcription indique qui parle, puis l’audio est effacé.',
          en: 'The transcript shows who is speaking, then the audio is deleted.',
        },
      },
      {
        title: { fr: 'Numériser une feuille', en: 'Scan a sheet' },
        text: {
          fr: 'La photo est redressée et nettoyée dans le navigateur, puis devient un PDF.',
          en: 'The photo is straightened and cleaned in the browser, then becomes a PDF.',
        },
      },
      {
        title: { fr: 'Réviser autrement', en: 'Study another way' },
        text: {
          fr: 'Fiches, podcasts à deux voix, vidéos sous-titrées, exercices et correction de copie en photo.',
          en: 'Notes, two-voice podcasts, subtitled videos, exercises and marking from a photo.',
        },
      },
      {
        title: { fr: 'Aucun cours sur nos serveurs', en: 'No lessons on our servers' },
        text: {
          fr: 'Les fichiers vont dans le Drive de l’élève, et Studoo ne voit que ceux qu’il a créés.',
          en: 'Files go to the student’s Drive, and Studoo only sees the ones it created.',
        },
      },
    ],
    captures: [
      {
        src: '/captures/studoo-accueil.webp',
        caption: { fr: 'La page d’accueil', en: 'Home page' },
        width: 1280,
        height: 860,
        alt: {
          fr: 'Accueil de Studoo : page de cahier quadrillé, post-it et surligneur',
          en: 'Studoo home page: squared notebook paper, sticky notes and highlighter',
        },
      },
      {
        src: '/captures/studoo-fiche.webp',
        caption: { fr: 'Une fiche générée à partir d’un cours', en: 'Notes generated from a lesson' },
        width: 800,
        height: 538,
        alt: {
          fr: 'Fiche de révision générée par Studoo sur les suites géométriques',
          en: 'Revision notes on geometric sequences generated by Studoo',
        },
      },
      {
        src: '/captures/studoo-tableau.webp',
        caption: { fr: 'Le tableau de bord et ses outils', en: 'The dashboard and its tools' },
        width: 1280,
        height: 562,
        alt: {
          fr: 'Tableau de bord de Studoo : les outils en post-it de couleur',
          en: 'Studoo dashboard: tools shown as coloured sticky notes',
        },
      },
    ],
  },
  {
    slug: 'olympus-overlay',
    title: 'Olympus Overlay',
    subtitle: { fr: 'Overlay League of Legends léger', en: 'Lightweight League of Legends overlay' },
    description: {
      fr: 'Un overlay pour Windows qui accompagne la partie, du salon à la fin du match : stats des joueurs, builds et runes de la méta du moment, liste d’objets qui s’adapte et écart d’or en direct. Sans compte ni clé d’API.',
      en: 'A Windows overlay that follows you from the lobby to the end of the game: player stats, current meta builds and runes, an item list that adapts, and a live gold difference. No account and no API key.',
    },
    status: 'live',
    stack: ['Python'],
    platforms: same('Windows'),
    license: 'MIT',
    color: '#7d5a12',
    scene: 'olympus',
    hero: { background: 'linear-gradient(#0b1a33, #15305a 70%, #27507f)' },
    start: { kind: 'external', href: 'https://github.com/b2tn/OlympusOverlay' },
    links: [
      {
        label: { fr: 'Télécharger pour Windows', en: 'Download for Windows' },
        href: 'https://github.com/b2tn/OlympusOverlay/releases/latest',
      },
    ],
    features: [
      {
        title: { fr: 'Sélection des champions', en: 'Champion select' },
        text: {
          fr: 'Un ban, un pick, trois contre-picks et la meilleure page de runes, exportée en un clic.',
          en: 'A ban, a pick, three counter-picks and the best rune page, exported in one click.',
        },
      },
      {
        title: { fr: 'Des builds qui suivent la partie', en: 'Builds that follow the game' },
        text: {
          fr: 'Quand un adversaire prend l’avantage, les objets dépassés sont barrés et remplacés.',
          en: 'When an enemy gets ahead, outdated items are struck through and replaced.',
        },
      },
      {
        title: { fr: 'Toujours sur le bon patch', en: 'Always on the current patch' },
        text: {
          fr: 'Les données du patch sont récupérées au lancement. Rien ne sort de la machine pendant la partie.',
          en: 'Patch data is fetched at launch. Nothing leaves your machine during a game.',
        },
      },
    ],
    captures: [
      {
        src: '/captures/olympus-selection.webp',
        caption: { fr: 'Fin de la sélection des champions', en: 'End of champion select' },
        width: 1280,
        height: 496,
        alt: {
          fr: 'Fin de la sélection des champions, avec la page de runes proposée par l’overlay',
          en: 'End of champion select, with the rune page suggested by the overlay',
        },
      },
      {
        src: '/captures/olympus-chargement.webp',
        caption: { fr: 'Les stats de chaque joueur au chargement', en: 'Player stats on the loading screen' },
        width: 1280,
        height: 454,
        alt: {
          fr: 'Écran de chargement : une fiche de stats sous chaque joueur',
          en: 'Loading screen: a stats card under each player',
        },
      },
      {
        src: '/captures/olympus-partie.webp',
        caption: { fr: 'Objets et écart d’or pendant la partie', en: 'Items and gold difference in game' },
        width: 1000,
        height: 330,
        alt: {
          fr: 'En partie : liste d’objets, minicarte et écart d’or',
          en: 'In game: item list, minimap and gold difference',
        },
      },
    ],
    notice: {
      fr: 'Olympus Overlay n’est ni approuvé ni sponsorisé par Riot Games. League of Legends est une marque de Riot Games, Inc.',
      en: 'Olympus Overlay is not endorsed or sponsored by Riot Games. League of Legends is a trademark of Riot Games, Inc.',
    },
  },
  {
    slug: 'gunbam-evolution',
    title: 'Gunbam Evolution',
    subtitle: { fr: 'Jeu Roblox en équipe', en: 'Team game on Roblox' },
    description: {
      fr: 'Un jeu de tir en équipe sur Roblox, où chacun pilote un Mobile Block avec ses propres capacités. Le jeu est jouable en interne ; les unités, les cartes et l’interface sont en cours de refonte visuelle.',
      en: 'A team shooter on Roblox where each player pilots a Mobile Block with its own abilities. The game is playable internally; units, maps and interface are being redrawn.',
    },
    status: 'development',
    statusNote: { fr: 'refonte en cours', en: 'being reworked' },
    stack: ['Roblox Studio', 'Luau', 'Blender'],
    platforms: same('Roblox'),
    color: '#b3421a',
    scene: 'gunbam',
    hero: { background: 'linear-gradient(#4a2a7b, #e8605a 50%, #ffc46b)' },
    start: identity.gunbamUrl ? { kind: 'external', href: identity.gunbamUrl } : { kind: 'soon' },
    features: [
      {
        title: { fr: 'Fait', en: 'Done' },
        text: {
          fr: 'Les règles, les capacités des unités, les modes de jeu et les bots.',
          en: 'The rules, unit abilities, game modes and bots.',
        },
      },
      {
        title: { fr: 'En cours', en: 'In progress' },
        text: {
          fr: 'Les modèles des unités et des cartes, l’interface, les animations et le son.',
          en: 'Unit and map models, interface, animation and sound.',
        },
      },
      {
        title: { fr: 'Ensuite', en: 'Next' },
        text: {
          fr: 'Ouvrir le jeu au public une fois la refonte terminée. Aucune date n’est annoncée.',
          en: 'Open the game to the public once the rework is done. No date is announced.',
        },
      },
    ],
    captures: [
      {
        art: 'gunbam-block',
        alt: {
          fr: 'Dessin : un robot fait de blocs, ses pièces écartées comme sur un plan de montage',
          en: 'Drawing: a robot made of blocks, its parts spread out like an assembly plan',
        },
        caption: {
          fr: 'Un Mobile Block, pièce par pièce (illustration)',
          en: 'A Mobile Block, part by part (illustration)',
        },
      },
      {
        art: 'gunbam-arena',
        alt: {
          fr: 'Dessin : une arène en blocs vue de haut, avec une base orange et une base turquoise',
          en: 'Drawing: a block arena seen from above, with an orange base and a teal base',
        },
        caption: { fr: 'Deux équipes, une arène (illustration)', en: 'Two teams, one arena (illustration)' },
      },
    ],
    missingCaptures: { fr: 'captures de Gunbam Evolution', en: 'Gunbam Evolution screenshots' },
  },
  {
    slug: 'a-propos',
    title: { fr: 'À propos', en: 'About' },
    subtitle: { fr: 'Emmanuel Bastos, Bastos Dev', en: 'Emmanuel Bastos, Bastos Dev' },
    description: {
      fr: 'Je m’appelle Emmanuel Bastos et je développe sous le nom de Bastos Dev. Je construis des applications que j’ai envie d’utiliser moi-même : un lecteur pour la télé, un site pour réviser, un overlay de jeu. Le code de mes projets publiés est ouvert.',
      en: 'My name is Emmanuel Bastos and I develop under the name Bastos Dev. I build apps that I want to use myself: a player for the TV, a study site, a game overlay. The code of my published projects is open.',
    },
    status: 'open',
    stack: [],
    color: '#0b6c92',
    scene: 'about',
    hero: { background: 'linear-gradient(#d8f1fc, #9fd4ee 81%, #e9f0f3 81%, #c3d2da)' },
    start: { kind: 'contact', label: { fr: 'Me contacter', en: 'Contact me' } },
    links: [{ label: { fr: 'Profil GitHub', en: 'GitHub profile' }, href: site.github }],
    extra: 'about',
  },
  {
    slug: 'competences',
    title: { fr: 'Compétences', en: 'Skills' },
    subtitle: { fr: 'Cinq terrains, un projet pour chacun', en: 'Five fields, one project for each' },
    description: {
      fr: 'Pas de jauges ni de pourcentages : chaque compétence renvoie au projet où elle a servi.',
      en: 'No gauges and no percentages: each skill links to the project where it was used.',
    },
    status: 'open',
    stack: [],
    color: '#0b6c92',
    scene: 'skills',
    hero: { background: 'linear-gradient(#ffffff, #dff3fb 60%, #aedff2)' },
    start: { kind: 'contact', label: { fr: 'Proposer un projet', en: 'Suggest a project' } },
    extra: 'skills',
  },
  {
    slug: 'lab',
    title: 'Lab',
    subtitle: { fr: 'Expérimentations et prototypes', en: 'Experiments and prototypes' },
    description: {
      fr: 'Les petits essais qui n’ont pas encore de chaîne à eux. Les premiers viennent de ce site.',
      en: 'Small trials that do not have their own channel yet. The first ones come from this site.',
    },
    status: 'open',
    stack: [],
    color: '#5b3fa8',
    scene: 'lab',
    hero: { background: 'linear-gradient(#efe6ff, #b9a2ee)' },
    start: { kind: 'external', href: site.github },
    extra: 'lab',
  },
  {
    slug: 'ce-site',
    title: { fr: 'Ce site', en: 'This site' },
    subtitle: { fr: 'Comment ce menu est fabriqué', en: 'How this menu is made' },
    description: {
      fr: 'Ce portfolio se présente comme un menu de console, entièrement redessiné et recodé. Chaque chaîne est une vraie page, avec son adresse, qui s’ouvre par-dessus le menu puis s’y referme.',
      en: 'This portfolio looks like a console menu, entirely redrawn and recoded. Every channel is a real page with its own address, which opens over the menu and closes back into it.',
    },
    status: 'live',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Motion', 'Cloudflare Pages'],
    platforms: { fr: 'Navigateur, ordinateur et téléphone', en: 'Browser, computer and phone' },
    color: '#345c94',
    scene: 'site',
    hero: { background: 'linear-gradient(#f4fbff, #cfeafa 60%, #9fd2ee)' },
    start: { kind: 'external', href: site.repository },
    features: [
      {
        title: { fr: 'Dessiné en code', en: 'Drawn in code' },
        text: {
          fr: 'Les chaînes, le curseur et les icônes sont des dessins vectoriels ; les sons sont calculés en direct.',
          en: 'Channels, cursor and icons are vector drawings; sounds are computed live.',
        },
      },
      {
        title: { fr: 'Au clavier aussi', en: 'Keyboard friendly' },
        text: {
          fr: 'Flèches pour choisir, Entrée pour ouvrir, Échap pour revenir à la chaîne de départ.',
          en: 'Arrows to choose, Enter to open, Escape to return to the channel you left.',
        },
      },
      {
        title: { fr: 'Des pages prêtes d’avance', en: 'Pages ready in advance' },
        text: {
          fr: 'Tout est généré à la compilation. Seul le formulaire de contact passe par une fonction serveur.',
          en: 'Everything is generated at build time. Only the contact form uses a server function.',
        },
      },
      {
        title: { fr: 'Aucun traceur', en: 'No trackers' },
        text: {
          fr: 'Pas de mesure d’audience ni de publicité. Les réglages restent dans votre navigateur.',
          en: 'No analytics and no advertising. Settings stay in your browser.',
        },
      },
    ],
    notice: {
      fr: 'Interface inspirée des menus de console des années 2000. Projet non affilié à Nintendo.',
      en: 'Interface inspired by console menus of the 2000s. This project is not affiliated with Nintendo.',
    },
  },
  {
    slug: 'code-ouvert',
    title: { fr: 'Code ouvert', en: 'Open source' },
    subtitle: { fr: 'Trois projets à lire et à réutiliser', en: 'Three projects to read and reuse' },
    description: {
      fr: 'Le code des trois projets publiés est sur GitHub. Chacun peut le lire, signaler un problème ou s’en servir, dans le cadre de sa licence.',
      en: 'The code of the three published projects is on GitHub. Anyone can read it, report a problem or use it, within the terms of its license.',
    },
    status: 'live',
    stack: ['Dart', 'Python', 'JavaScript'],
    color: '#1b6b52',
    scene: 'code',
    hero: { background: 'linear-gradient(#0c2f35, #14595a 60%, #2a8f7a)' },
    start: { kind: 'external', href: site.github },
    links: [
      { label: same('aero-iptv'), href: 'https://github.com/b2tn/aero-iptv' },
      { label: same('studoo'), href: 'https://github.com/b2tn/studoo' },
      { label: same('OlympusOverlay'), href: 'https://github.com/b2tn/OlympusOverlay' },
    ],
    features: [
      {
        title: same('Aero IPTV'),
        text: {
          fr: 'Lecteur pour la TV et le PC, en Dart. Licence GPL-3.0.',
          en: 'Player for TV and PC, in Dart. GPL-3.0 license.',
        },
      },
      {
        title: same('Studoo'),
        text: {
          fr: 'Site de révision, en Python et JavaScript. Licence GPL-3.0.',
          en: 'Study site, in Python and JavaScript. GPL-3.0 license.',
        },
      },
      {
        title: same('Olympus Overlay'),
        text: {
          fr: 'Overlay pour Windows, en Python. Licence MIT.',
          en: 'Windows overlay, in Python. MIT license.',
        },
      },
    ],
  },
];

export const CHANNELS_PER_PAGE = 12;

/** Découpe en pages de 12 et complète la dernière avec des cases vides (`null`). */
export function paginate<T>(items: T[], size = CHANNELS_PER_PAGE): (T | null)[][] {
  const pages: (T | null)[][] = [];
  for (let i = 0; i < Math.max(items.length, 1); i += size) {
    const page: (T | null)[] = items.slice(i, i + size);
    while (page.length < size) page.push(null);
    pages.push(page);
  }
  return pages;
}

export const findChannel = (slug: string) => channels.find((channel) => channel.slug === slug);
export const localize = (value: string | Localized, lang: 'fr' | 'en') =>
  typeof value === 'string' ? value : value[lang];
