import { localize } from '@/data/channels';
import type { Localized } from '@/i18n/routes';
import { site } from '@/config/site';
import { KitBoard } from './KitBoard';
import { Art, End, Out, type WorldProps } from './parts';

/** Composants de la carte. `x`, `y` : repère sur public/pages/console.webp, en pour cent. */
const PARTS: { ref: string; x: number; y: number; name: Localized; text: Localized }[] = [
  {
    ref: 'A',
    x: 47,
    y: 46.5,
    name: { fr: 'Le processeur : Next.js', en: 'The processor: Next.js' },
    text: {
      fr: 'Chaque chaîne est une page écrite en React et TypeScript, produite à l’avance. Le navigateur reçoit un fichier prêt, pas un programme à attendre.',
      en: 'Every channel is a page written in React and TypeScript, produced ahead of time. The browser gets a finished file, not a program to wait for.',
    },
  },
  {
    ref: 'B',
    x: 30.5,
    y: 43,
    name: { fr: 'Le ventilateur : Cloudflare Pages', en: 'The fan: Cloudflare Pages' },
    text: {
      fr: 'Les fichiers partent du serveur le plus proche. Chaque version envoyée sur GitHub est construite et mise en ligne toute seule.',
      en: 'Files are sent from the nearest server. Each version pushed to GitHub is built and put online by itself.',
    },
  },
  {
    ref: 'C',
    x: 69,
    y: 40,
    name: { fr: 'La puce courrier : une fonction et Brevo', en: 'The mail chip: one function and Brevo' },
    text: {
      fr: 'Le formulaire de contact est la seule partie qui parle à un serveur. Une fonction Cloudflare vérifie le message, puis Brevo le livre. Aucun mot de passe n’est dans le code.',
      en: 'The contact form is the only part that talks to a server. A Cloudflare function checks the message, then Brevo delivers it. No password is in the code.',
    },
  },
  {
    ref: 'D',
    x: 42.5,
    y: 36,
    name: { fr: 'La puce vidéo : Remotion', en: 'The video chip: Remotion' },
    text: {
      fr: 'Les miniatures et les films sont dessinés dans du code, puis repeints coup de pinceau par coup de pinceau par un programme. Les noms des chaînes restent hors de la vidéo, en tracés fixes.',
      en: 'Thumbnails and films are drawn in code, then repainted brushstroke by brushstroke by a program. Channel names stay out of the video, as fixed outlines.',
    },
  },
  {
    ref: 'E',
    x: 33.5,
    y: 66,
    name: { fr: 'Les condensateurs son : Web Audio', en: 'The sound capacitors: Web Audio' },
    text: {
      fr: 'La musique est une partition originale de trente-deux mesures, jouée en direct par le navigateur. Aucun fichier audio n’est téléchargé pour elle.',
      en: 'The music is an original thirty-two-bar score, played live by the browser. No audio file is downloaded for it.',
    },
  },
  {
    ref: 'F',
    x: 56,
    y: 72.5,
    name: { fr: 'La nappe : clavier, souris, doigt', en: 'The ribbon: keyboard, mouse, finger' },
    text: {
      fr: 'Tout marche aux flèches, à la souris et au toucher. Le curseur main, l’effet télévision et les animations se coupent dans les paramètres.',
      en: 'Everything works with arrows, mouse and touch. The hand cursor, the TV effect and the motion can be switched off in the settings.',
    },
  },
];

const STEPS: { name: Localized; text: Localized }[] = [
  {
    name: { fr: 'Dessiner', en: 'Draw' },
    text: {
      fr: 'Le menu, le curseur et les décors sont des dessins originaux. Aucune image ni aucun son ne vient d’une vraie console.',
      en: 'The menu, the cursor and the scenery are original drawings. No image and no sound comes from a real console.',
    },
  },
  {
    name: { fr: 'Assembler avec un agent', en: 'Assemble with an agent' },
    text: {
      fr: 'Le code est écrit avec Claude Code, guidé par des « skills » de design, d’animation et de son : des fiches de méthode que l’agent lit avant de travailler. Je décide, je relis, je fais refaire.',
      en: 'The code is written with Claude Code, guided by design, animation and sound “skills”: method sheets the agent reads before working. I decide, review and send things back.',
    },
  },
  {
    name: { fr: 'Contrôler', en: 'Check' },
    text: {
      fr: 'Avant chaque mise en ligne, un navigateur automatique ouvre toutes les pages, au clavier, sur téléphone et en animations réduites, et cherche les défauts d’accessibilité.',
      en: 'Before each release, an automated browser opens every page, by keyboard, on a phone and with reduced motion, and looks for accessibility problems.',
    },
  },
];

/** Cinq pistes, dessinées par logos/planche.mjs. La dernière, « Bonjour », est le logo du site. */
const LOGOS: { file: string; width: number; name: Localized; idea: Localized }[] = [
  {
    file: 'a-main',
    width: 1703,
    name: { fr: 'La main', en: 'The hand' },
    idea: {
      fr: 'Le curseur du site, l’index levé : le doigt fait la hampe du b, la paume fait sa panse.',
      en: 'The site’s cursor, finger up: the finger is the stem of the b, the palm is its bowl.',
    },
  },
  {
    file: 'b-quatre-cases',
    width: 1352,
    name: { fr: 'Quatre cases', en: 'Four tiles' },
    idea: {
      fr: 'Quatre cases du menu forment un B. Une seule est allumée : celle que l’on vient de choisir.',
      en: 'Four menu tiles make a B. Only one is lit: the one just chosen.',
    },
  },
  {
    file: 'c-manette',
    width: 1429,
    name: { fr: 'La manette', en: 'The gamepad' },
    idea: {
      fr: 'Les deux trous du B deviennent une croix et deux boutons : la lettre tient dans les mains.',
      en: 'The two holes of the B become a cross and two buttons: a letter you can hold.',
    },
  },
  {
    file: 'd-as-de-baton',
    width: 1648,
    name: { fr: 'L’as de bâton', en: 'The ace of clubs' },
    idea: {
      fr: 'Dans les cartes espagnoles, « bastos » veut dire « bâtons ». Un bâton et une pièce d’or écrivent le b.',
      en: 'In Spanish playing cards, “bastos” is the suit of clubs. A club and a gold coin write the b.',
    },
  },
  {
    file: 'e-bonjour',
    width: 1703,
    name: { fr: 'Bonjour', en: 'Hello' },
    idea: {
      fr: 'Un petit personnage lève le bras pour saluer, et son corps est un b.',
      en: 'A little character raises an arm to say hello, and its body is a b.',
    },
  },
];

/** Coulisses de la console ouverte : une planche technique, ses repères, puis la fabrication. */
export function Site({ channel, lang }: WorldProps) {
  const fr = lang === 'fr';
  return (
    <div className="kit">
      <header>
        <h1 tabIndex={-1}>{localize(channel.title, lang)}</h1>
        <p>{channel.description[lang]}</p>
      </header>
      <KitBoard parts={PARTS.map(({ ref, x, y, name }) => ({ ref, x, y, name: name[lang] }))}>
        <Art
          name="console"
          width={1400}
          height={788}
          eager
          alt={
            fr
              ? 'La console du site, capot retiré : carte mère verte, ventilateur, puces et nappe'
              : 'The site’s console with its cover off: green motherboard, fan, chips and ribbon cable'
          }
        />
      </KitBoard>
      <section aria-labelledby="parts-title">
        <h2 id="parts-title">{fr ? 'Nomenclature' : 'Parts list'}</h2>
        <dl className="kit-parts">
          {PARTS.map((part) => (
            <div key={part.ref}>
              <dt>
                <span aria-hidden="true">{part.ref}</span>
                {part.name[lang]}
              </dt>
              <dd>{part.text[lang]}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="making-title" className="kit-making">
        <h2 id="making-title">{fr ? 'Fabrication' : 'Making of'}</h2>
        <ol>
          {STEPS.map((step) => (
            <li key={step.name.fr}>
              <h3>{step.name[lang]}</h3>
              <p>{step.text[lang]}</p>
            </li>
          ))}
        </ol>
        <p>
          <Out href={site.repository}>{fr ? 'Lire le code du site' : 'Read the site’s code'}</Out>
        </p>
      </section>
      <section aria-labelledby="logos-title" className="kit-logos">
        <h2 id="logos-title">{fr ? 'Le logo, choisi parmi cinq' : 'The logo, picked from five'}</h2>
        <p>
          {fr
            ? 'Cinq dessins, une seule contrainte : que l’on y lise un b, même en tout petit.'
            : 'Five drawings, one constraint: you must read a b, even at a tiny size.'}
        </p>
        <ol>
          {LOGOS.map(({ file, width, name, idea }, index) => (
            <li key={file}>
              {/* eslint-disable @next/next/no-img-element */}
              <div className="kit-mark">
                <img src={`/logos/${file}-couleur.svg`} width={256} height={256} alt="" loading="lazy" />
              </div>
              <div className="kit-sizes" aria-hidden="true">
                {[48, 32, 16].map((size) => (
                  <img
                    key={size}
                    src={`/logos/${file}-couleur.svg`}
                    width={size}
                    height={size}
                    alt=""
                    loading="lazy"
                  />
                ))}
                <img src={`/logos/${file}-nom.svg`} width={width} height={256} alt="" loading="lazy" />
              </div>
              {/* eslint-enable @next/next/no-img-element */}
              <h3>
                {'ABCDE'[index]}. {name[lang]}
                {file === 'e-bonjour' ? <em>{fr ? 'choisi' : 'chosen'}</em> : null}
              </h3>
              <p>{idea[lang]}</p>
            </li>
          ))}
        </ol>
        <p>
          {fr
            ? '« Bonjour » vous salue maintenant dans l’onglet du navigateur, sur les cases vides du menu et au démarrage des chaînes.'
            : '“Hello” now greets you in the browser tab, on the empty menu tiles and when a channel starts.'}
        </p>
      </section>
      <End channel={channel} lang={lang} />
    </div>
  );
}
