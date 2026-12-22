import { identity, site } from '../config/site.ts';
import type { Lang, Localized } from '../i18n/routes.ts';

/**
 * Ajouter un projet = ajouter une entrée dans `projects`, plus son film dans video/src.
 * « Ce site », « Compétences » et « À propos » restent toujours en dernier ; les cases vides se complètent seules.
 */
/** Nom des fichiers de la chaîne dans public/films (dessinés dans video/src). */
export type FilmId = 'agent' | 'iptv' | 'studoo' | 'olympus' | 'gunbam' | 'lab' | 'site' | 'skills' | 'about';

/** Leur nom est peint dans l'image : il existe donc un film par langue. */
const TRANSLATED: FilmId[] = ['agent', 'site', 'skills', 'about'];
export const filmName = (film: FilmId, lang: Lang) => (TRANSLATED.includes(film) ? `${film}-${lang}` : film);

/** Durée d'une scène de film, en secondes. À garder égale à SCENE dans video/src/kit.tsx. */
export const FILM_SCENE = 4.5;

export type Status = 'live' | 'development' | 'open';

/** Action principale de la page détaillée. `null` : rien à ouvrir pour l'instant. */
export type MainAction =
  | { kind: 'external'; href: string; label: Localized }
  | { kind: 'contact'; label: Localized }
  /** Descend jusqu'au bloc d'installation de la page. */
  | { kind: 'install' };

/**
 * Ce que fait « Démarrer » sur l'écran de lancement.
 * `page` : lance la page de la chaîne, comme un jeu. `soon` : bouton « Bientôt », éteint, et pas de page.
 * `{ href }` : ouvre directement cette adresse, sans page intermédiaire.
 */
export type Start = 'page' | 'soon' | { href: string };

/** Installation depuis la page. Les adresses sont dans public/_redirects et mènent toujours à la dernière version. */
export interface Install {
  files: { label: Localized; note: Localized; href: string }[];
  guides: { title: Localized; steps: Localized[] }[];
  /** À savoir avant d'installer. */
  warning: Localized;
}

export interface Capture {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption: Localized;
}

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
  film: FilmId;
  start: Start;
  /** Une phrase courte par scène du film. */
  pitch: [Localized, Localized, Localized];
  /** Comment l'obtenir ou l'utiliser, étape par étape. */
  access?: Localized[];
  install?: Install;
  action: MainAction | null;
  links?: { label: Localized; href: string }[];
  features?: { title: Localized; text: Localized }[];
  captures?: Capture[];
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

const projects: Channel[] = [
  {
    slug: 'ia-agent',
    start: 'soon',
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
    film: 'agent',
    pitch: [
      { fr: 'Un agent lit votre demande.', en: 'An agent reads your request.' },
      { fr: 'Il choisit le bon outil, puis agit.', en: 'It picks the right tool, then acts.' },
      { fr: 'Vous validez avant tout envoi.', en: 'You approve before anything is sent.' },
    ],
    access: [
      {
        fr: 'Rien à télécharger pour l’instant : il n’y a pas encore de dépôt public.',
        en: 'Nothing to download for now: there is no public repository yet.',
      },
      {
        fr: 'Une tâche répétitive à confier à un agent ? Décrivez-la dans le formulaire de contact.',
        en: 'Got a repetitive task for an agent? Describe it in the contact form.',
      },
    ],
    action: { kind: 'contact', label: { fr: 'En parler', en: 'Talk about it' } },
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
    missingCaptures: { fr: 'démo ou captures des agents', en: 'agent demo or screenshots' },
  },
  {
    slug: 'aero-iptv',
    start: 'page',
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
    film: 'iptv',
    pitch: [
      { fr: 'Votre liste IPTV, sur la télé ou le PC.', en: 'Your IPTV playlist, on the TV or the PC.' },
      { fr: 'Tout se pilote à la télécommande.', en: 'Everything works with the remote.' },
      { fr: 'La lecture reprend où vous l’aviez laissée.', en: 'Playback resumes where you left it.' },
    ],
    install: {
      files: [
        {
          label: { fr: 'Windows', en: 'Windows' },
          note: { fr: 'Installeur pour Windows 10 ou 11', en: 'Installer for Windows 10 or 11' },
          href: '/installer/aero-iptv-windows',
        },
        {
          label: { fr: 'Fire TV et Android TV', en: 'Fire TV and Android TV' },
          note: { fr: 'Fichier APK, le même pour toutes', en: 'APK file, the same for all' },
          href: '/installer/aero-iptv-tv',
        },
        {
          label: { fr: 'Windows, sans installation', en: 'Windows, no installation' },
          note: { fr: 'Archive ZIP à décompresser', en: 'ZIP archive to extract' },
          href: '/installer/aero-iptv-zip',
        },
      ],
      guides: [
        {
          title: { fr: 'Sur un PC', en: 'On a PC' },
          steps: [
            {
              fr: 'Ouvrez le fichier téléchargé. Aucun droit d’administrateur n’est demandé.',
              en: 'Open the downloaded file. No administrator rights are needed.',
            },
            { fr: 'Lancez Aero IPTV depuis le menu Démarrer.', en: 'Start Aero IPTV from the Start menu.' },
            {
              fr: 'Ajoutez votre liste M3U ou votre compte Xtream Codes.',
              en: 'Add your M3U playlist or Xtream Codes account.',
            },
          ],
        },
        {
          title: { fr: 'Sur la télé', en: 'On the TV' },
          steps: [
            {
              fr: 'Installez l’application gratuite Downloader, puis autorisez-la à installer des applications inconnues dans les options pour développeurs.',
              en: 'Install the free Downloader app, then allow it to install unknown apps in the developer options.',
            },
            { fr: 'Dans Downloader, tapez bastos.work/tv.', en: 'In Downloader, type bastos.work/tv.' },
            {
              fr: 'Ouvrez le fichier reçu, puis ajoutez votre liste à la télécommande.',
              en: 'Open the file you get, then add your playlist with the remote.',
            },
          ],
        },
      ],
      warning: {
        fr: 'Windows peut afficher « Windows a protégé votre ordinateur » : l’application n’a pas de signature payante. Choisissez « Informations complémentaires », puis « Exécuter quand même ». Aero IPTV ne fournit aucune chaîne ni aucun contenu.',
        en: 'Windows may show “Windows protected your PC”, because the app has no paid signature. Choose “More info”, then “Run anyway”. Aero IPTV provides no channels and no content.',
      },
    },
    action: { kind: 'install' },
    links: [
      {
        label: { fr: 'Code source sur GitHub', en: 'Source code on GitHub' },
        href: 'https://github.com/b2tn/aero-iptv',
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
        src: '/captures/aero-commandes.webp',
        width: 1200,
        height: 120,
        alt: {
          fr: 'Bas du lecteur d’Aero IPTV : barre de progression, pause, volume, version, sous-titres',
          en: 'Bottom of the Aero IPTV player: progress bar, pause, volume, version, subtitles',
        },
        caption: {
          fr: 'Les commandes du lecteur (capture recadrée)',
          en: 'The player controls (cropped screenshot)',
        },
      },
    ],
  },
  {
    slug: 'studoo',
    start: { href: 'https://studoo-app.vercel.app' },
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
    film: 'studoo',
    pitch: [
      { fr: 'Enregistrez un cours : Studoo l’écrit.', en: 'Record a lesson: Studoo writes it down.' },
      {
        fr: 'Il en fait des fiches, podcasts, vidéos et exercices.',
        en: 'It makes notes, podcasts, videos and exercises.',
      },
      { fr: 'Et vous révisez pour de vrai.', en: 'And you really get to study.' },
    ],
    access: [
      {
        fr: 'Ouvrez Studoo dans votre navigateur. C’est gratuit, il n’y a rien à installer.',
        en: 'Open Studoo in your browser. It is free, with nothing to install.',
      },
      {
        fr: 'Reliez votre Google Drive : c’est là que vos cours sont rangés.',
        en: 'Connect your Google Drive: that is where your lessons are stored.',
      },
      {
        fr: 'Ajoutez un enregistrement ou la photo d’une feuille, puis choisissez quoi en faire.',
        en: 'Add a recording or a photo of a sheet, then choose what to make from it.',
      },
    ],
    action: {
      kind: 'external',
      href: 'https://studoo-app.vercel.app',
      label: { fr: 'Ouvrir Studoo', en: 'Open Studoo' },
    },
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
    start: 'page',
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
    film: 'olympus',
    pitch: [
      { fr: 'Un compagnon léger pour League of Legends.', en: 'A light companion for League of Legends.' },
      { fr: 'Runes et objets s’adaptent à la partie.', en: 'Runes and items adapt to the game.' },
      { fr: 'L’écart d’or se lit en direct.', en: 'See the gold difference live.' },
    ],
    install: {
      files: [
        {
          label: { fr: 'Windows', en: 'Windows' },
          note: { fr: 'Un seul fichier, pour Windows 10 ou 11', en: 'A single file, for Windows 10 or 11' },
          href: '/installer/olympus-overlay',
        },
      ],
      guides: [
        {
          title: { fr: 'Première partie', en: 'First game' },
          steps: [
            {
              fr: 'Dans League of Legends, passez l’affichage en mode sans bordure.',
              en: 'In League of Legends, set the display to borderless mode.',
            },
            {
              fr: 'Ouvrez le client du jeu, puis OlympusOverlay.exe.',
              en: 'Open the game client, then OlympusOverlay.exe.',
            },
            {
              fr: 'L’overlay vous suit tout seul, du salon à la fin de la partie.',
              en: 'The overlay follows you on its own, from the lobby to the end of the game.',
            },
          ],
        },
      ],
      warning: {
        fr: 'Windows peut signaler un éditeur inconnu : le fichier n’a pas de signature payante. Choisissez « Informations complémentaires », puis « Exécuter quand même ».',
        en: 'Windows may warn about an unknown publisher, because the file has no paid signature. Choose “More info”, then “Run anyway”.',
      },
    },
    action: { kind: 'install' },
    links: [
      {
        label: { fr: 'Code source sur GitHub', en: 'Source code on GitHub' },
        href: 'https://github.com/b2tn/OlympusOverlay',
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
    start: 'soon',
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
    film: 'gunbam',
    pitch: [
      { fr: 'Pilotez votre Mobile Block.', en: 'Pilot your own Mobile Block.' },
      { fr: 'Deux équipes, une arène, sur Roblox.', en: 'Two teams, one arena, on Roblox.' },
      { fr: 'Le jeu fait peau neuve en ce moment.', en: 'The game is getting a new look right now.' },
    ],
    access: [
      {
        fr: 'Le jeu n’est pas encore ouvert au public : il tourne en interne pendant sa refonte.',
        en: 'The game is not open to the public yet: it runs internally while it is reworked.',
      },
      {
        fr: 'Le lien Roblox apparaîtra ici à l’ouverture. Aucune date n’est annoncée.',
        en: 'The Roblox link will appear here once it opens. No date is announced.',
      },
    ],
    action: identity.gunbamUrl
      ? {
          kind: 'external',
          href: identity.gunbamUrl,
          label: { fr: 'Jouer sur Roblox', en: 'Play on Roblox' },
        }
      : null,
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
    missingCaptures: { fr: 'captures de Gunbam Evolution', en: 'Gunbam Evolution screenshots' },
  },
  {
    slug: 'lab',
    start: 'page',
    title: 'Lab',
    subtitle: { fr: 'Mes projets de BUT informatique', en: 'My computer science degree projects' },
    description: {
      fr: 'Je suis étudiant en BUT informatique. Cette chaîne rassemble les projets réalisés pendant la formation, et les essais faits à côté.',
      en: 'I am studying for a BUT, a French university degree in computer science. This channel gathers the projects made during the course, and the experiments made alongside.',
    },
    status: 'open',
    stack: [],
    color: '#5b3fa8',
    film: 'lab',
    pitch: [
      { fr: 'Mes projets de BUT informatique.', en: 'My computer science projects.' },
      { fr: 'Et des essais, pour apprendre.', en: 'And experiments, to learn.' },
      { fr: 'Un bon essai peut devenir une chaîne.', en: 'A good one can become a channel.' },
    ],
    action: { kind: 'external', href: site.repository, label: { fr: 'Voir le code', en: 'See the code' } },
    extra: 'lab',
  },
];

/** Toujours à la fin du menu, dans cet ordre, quels que soient les projets ajoutés avant. */
const pinned: Channel[] = [
  {
    slug: 'ce-site',
    start: 'page',
    title: { fr: 'Ce site', en: 'This site' },
    subtitle: { fr: 'Comment ce menu est fabriqué', en: 'How this menu is made' },
    description: {
      fr: 'Ce portfolio se présente comme un menu de console, entièrement redessiné et recodé. Chaque chaîne est une vraie page, avec son adresse, qui s’ouvre par-dessus le menu puis s’y referme.',
      en: 'This portfolio looks like a console menu, entirely redrawn and recoded. Every channel is a real page with its own address, which opens over the menu and closes back into it.',
    },
    status: 'live',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Remotion', 'Cloudflare Pages'],
    platforms: { fr: 'Navigateur, ordinateur et téléphone', en: 'Browser, computer and phone' },
    color: '#345c94',
    film: 'site',
    pitch: [
      { fr: 'Un menu de console, dans le navigateur.', en: 'A console menu, in the browser.' },
      { fr: 'Entièrement dessiné et codé pour ce site.', en: 'Drawn and coded from scratch for this site.' },
      { fr: 'Au clavier, à la souris ou au doigt.', en: 'By keyboard, mouse or touch.' },
    ],
    access: [
      { fr: 'Vous y êtes : rien à installer.', en: 'You are on it: nothing to install.' },
      {
        fr: 'Le code est public sur GitHub, films des chaînes compris.',
        en: 'The code is public on GitHub, channel films included.',
      },
    ],
    action: { kind: 'external', href: site.repository, label: { fr: 'Voir le code', en: 'See the code' } },
    features: [
      {
        title: { fr: 'Dessiné en code', en: 'Drawn in code' },
        text: {
          fr: 'Miniatures et films des chaînes sont dessinés et animés en React, avec Remotion ; les sons sont calculés en direct.',
          en: 'Channel thumbnails and films are drawn and animated in React with Remotion; sounds are computed live.',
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
    slug: 'competences',
    start: 'page',
    title: { fr: 'Compétences', en: 'Skills' },
    subtitle: { fr: 'Cinq terrains, un projet pour chacun', en: 'Five fields, one project for each' },
    description: {
      fr: 'Pas de jauges ni de pourcentages : chaque compétence renvoie au projet où elle a servi.',
      en: 'No gauges and no percentages: each skill links to the project where it was used.',
    },
    status: 'open',
    stack: [],
    color: '#0b6c92',
    film: 'skills',
    pitch: [
      { fr: 'Cinq terrains de jeu.', en: 'Five fields to play in.' },
      { fr: 'Un vrai projet pour chacun.', en: 'A real project for each one.' },
      { fr: 'Sans jauge ni pourcentage.', en: 'No gauges, no percentages.' },
    ],
    access: [
      {
        fr: 'Ouvrez la chaîne liée à une compétence pour voir où elle a servi.',
        en: 'Open the channel linked to a skill to see where it was used.',
      },
      {
        fr: 'Un besoin précis ? Passez par le formulaire de contact.',
        en: 'Something specific in mind? Use the contact form.',
      },
    ],
    action: { kind: 'contact', label: { fr: 'Proposer un projet', en: 'Suggest a project' } },
    extra: 'skills',
  },
  {
    slug: 'a-propos',
    start: 'page',
    title: { fr: 'À propos', en: 'About' },
    subtitle: { fr: 'Emmanuel Bastos, Bastos Dev', en: 'Emmanuel Bastos, Bastos Dev' },
    description: {
      fr: 'Je m’appelle Emmanuel Bastos et je développe sous le nom de Bastos Dev. Je construis des applications que j’ai envie d’utiliser moi-même : un lecteur pour la télé, un site pour réviser, un overlay de jeu. Le code de mes projets publiés est ouvert.',
      en: 'My name is Emmanuel Bastos and I develop under the name Bastos Dev. I build apps that I want to use myself: a player for the TV, a study site, a game overlay. The code of my published projects is open.',
    },
    status: 'open',
    stack: [],
    color: '#0b6c92',
    film: 'about',
    pitch: [
      { fr: 'Bonjour, ici Bastos Dev.', en: 'Hello, this is Bastos Dev.' },
      { fr: 'Des applications que j’ai envie d’utiliser.', en: 'Apps I want to use myself.' },
      { fr: 'Un projet en tête ? Écrivez-moi.', en: 'Got a project in mind? Write to me.' },
    ],
    access: [
      {
        fr: 'Le formulaire de contact arrive directement dans ma boîte.',
        en: 'The contact form lands straight in my inbox.',
      },
      {
        fr: 'Le code de mes projets publiés est sur GitHub.',
        en: 'The code of my published projects is on GitHub.',
      },
    ],
    action: { kind: 'contact', label: { fr: 'Me contacter', en: 'Contact me' } },
    links: [{ label: { fr: 'Profil GitHub', en: 'GitHub profile' }, href: site.github }],
    extra: 'about',
  },
];

export const channels: Channel[] = [...projects, ...pinned];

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

/** Chaînes qui ont une page à lancer. */
export const hasPage = (channel: Channel) => channel.start === 'page';
export const findChannel = (slug: string) => channels.find((channel) => channel.slug === slug);
export const localize = (value: string | Localized, lang: 'fr' | 'en') =>
  typeof value === 'string' ? value : value[lang];

/** Adresse d'un fichier de film, par exemple `filmUrl('studoo', '-film.webp')`. */
export const filmUrl = (name: string, suffix: string) =>
  `/films/${name}${suffix}?v=${process.env.FILMS_VERSION}`;

/** Fond peint d'une chaîne, pour le bandeau de sa page et l'écran de démarrage (video/bandes.py). */
export const bandUrl = (film: FilmId) => `/bandes/${film}.webp`;
