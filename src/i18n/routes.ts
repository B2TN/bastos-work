export const LANGS = ['fr', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export type Localized = Record<Lang, string>;

export const SCREENS = ['settings', 'contact', 'legal', 'privacy', 'terms', 'accessibility'] as const;
export type ScreenId = (typeof SCREENS)[number];

const segments: Record<ScreenId, Localized> = {
  settings: { fr: 'parametres', en: 'settings' },
  contact: { fr: 'contact', en: 'contact' },
  legal: { fr: 'mentions-legales', en: 'legal-notice' },
  privacy: { fr: 'confidentialite', en: 'privacy' },
  terms: { fr: 'conditions', en: 'terms' },
  accessibility: { fr: 'accessibilite', en: 'accessibility' },
};
const channelSegment: Localized = { fr: 'chaine', en: 'channel' };
/** Page détaillée d'une chaîne, derrière « Démarrer ». Même mot dans les deux langues. */
const DETAILS = 'details';
const prefix: Localized = { fr: '', en: '/en' };

export type Route =
  | { kind: 'home' }
  | { kind: 'channel'; slug: string }
  | { kind: 'details'; slug: string }
  | { kind: 'screen'; id: ScreenId };

/** Segments d'URL après le préfixe de langue. */
export function toSegments(route: Route, lang: Lang): string[] {
  switch (route.kind) {
    case 'home':
      return [];
    case 'channel':
      return [channelSegment[lang], route.slug];
    case 'details':
      return [channelSegment[lang], route.slug, DETAILS];
    case 'screen':
      return [segments[route.id][lang]];
  }
}

export function toPath(route: Route, lang: Lang): string {
  const tail = toSegments(route, lang).join('/');
  return `${prefix[lang]}${tail ? `/${tail}` : ''}` || '/';
}

export function parseSegments(parts: string[], lang: Lang): Route | null {
  const [first, second, third, ...rest] = parts;
  if (rest.length > 0) return null;
  if (first === undefined) return { kind: 'home' };
  if (first === channelSegment[lang] && second !== undefined) {
    if (third === undefined) return { kind: 'channel', slug: second };
    return third === DETAILS ? { kind: 'details', slug: second } : null;
  }
  if (second !== undefined) return null;
  const id = SCREENS.find((screen) => segments[screen][lang] === first);
  return id ? { kind: 'screen', id } : null;
}

export const home = (lang: Lang) => toPath({ kind: 'home' }, lang);
export const channelPath = (slug: string, lang: Lang) => toPath({ kind: 'channel', slug }, lang);
export const detailsPath = (slug: string, lang: Lang) => toPath({ kind: 'details', slug }, lang);
export const screenPath = (id: ScreenId, lang: Lang) => toPath({ kind: 'screen', id }, lang);

/** Même page dans l'autre langue. */
export function translatePath(pathname: string, from: Lang, to: Lang): string {
  const parts = pathname.replace(prefix[from], '').split('/').filter(Boolean);
  return toPath(parseSegments(parts, from) ?? { kind: 'home' }, to);
}
