/**
 * Fichier de configuration unique du site.
 * - Le domaine vient de NEXT_PUBLIC_SITE_URL (repli : bastos.work).
 * - Les infos personnelles manquantes valent `null` : la ligne ou la section concernée ne s'affiche pas.
 *   Remplis-les ici, nulle part ailleurs. `npm run placeholders` liste ce qui reste.
 */
export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://bastos.work').replace(/\/$/, ''),
  brand: 'Bastos',
  studio: 'Bastos Dev',
  owner: 'Emmanuel Bastos',
  github: 'https://github.com/b2tn',
  repository: 'https://github.com/b2tn/bastos-work',
  /** Date de dernière révision des textes légaux (AAAA-MM-JJ). */
  legalUpdated: '2026-12-22',
} as const;

interface Identity {
  email: string | null;
  instagram: string | null;
  legalStatus: string | null;
  siret: string | null;
  address: string | null;
  phone: string | null;
  vat: string | null;
  photo: string | null;
  cv: string | null;
  background: { fr: string; en: string } | null;
  gunbamUrl: string | null;
}

export const identity: Identity = {
  email: null, // 'contact@bastos.work'
  instagram: null, // 'bastos.dev' (sans @)
  legalStatus: null, // 'Entrepreneur individuel (micro-entreprise)'
  siret: null, // '000 000 000 00000'
  address: null, // adresse ou domiciliation
  phone: null, // exigé par la LCEN pour un éditeur professionnel
  vat: null, // n° de TVA, ou 'TVA non applicable, art. 293 B du CGI'
  photo: null, // '/photo.webp' (déposer le fichier dans public/)
  cv: null, // '/cv-emmanuel-bastos.pdf' (déposer le fichier dans public/)
  background: null, // { fr: 'Mon parcours…', en: 'My background…' }
  gunbamUrl: null, // lien public Roblox
};
