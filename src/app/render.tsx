import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { DetailsPage, Grid, LaunchPage, ScreenPage } from '@/components/pages';
import { Shell } from '@/components/Shell';
import { site } from '@/config/site';
import { channels, findChannel, hasPage, localize } from '@/data/channels';
import { getDictionary } from '@/i18n/dictionary';
import { LANGS, parseSegments, SCREENS, toPath, toSegments, type Lang, type Route } from '@/i18n/routes';
import { bootScript } from '@/lib/prefs-boot';

/** À augmenter quand l'icône change : les navigateurs gardent l'ancienne tant que son adresse est la même. */
const ICON_VERSION = 2;

/** Rendu partagé par les deux langues : app/(fr) et app/en n'ajoutent que leur code de langue. */
export const font = localFont({
  src: [
    { path: '../fonts/zen-maru-gothic-latin-500-normal.woff2', weight: '500' },
    { path: '../fonts/zen-maru-gothic-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-rounded',
  display: 'swap',
});

/** Chiffres d'afficheur, pour l'horloge seulement. */
export const digits = localFont({
  src: '../fonts/dseg7-classic-bold.woff2',
  variable: '--font-digits',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#d9dde0',
};

export const allRoutes: Route[] = [
  { kind: 'home' },
  ...channels.map(({ slug }): Route => ({ kind: 'channel', slug })),
  ...channels.filter(hasPage).map(({ slug }): Route => ({ kind: 'details', slug })),
  ...SCREENS.map((id): Route => ({ kind: 'screen', id })),
];

export const staticParams = (lang: Lang) => allRoutes.map((route) => ({ path: toSegments(route, lang) }));

export interface PageProps {
  params: Promise<{ path?: string[] }>;
}

async function resolve({ params }: PageProps, lang: Lang): Promise<Route> {
  const route = parseSegments((await params).path ?? [], lang);
  if (!route || ('slug' in route && !findChannel(route.slug))) notFound();
  return route;
}

export async function metadataFor(props: PageProps, lang: Lang): Promise<Metadata> {
  const route = await resolve(props, lang);
  const t = getDictionary(lang);
  const channel = 'slug' in route ? findChannel(route.slug) : undefined;
  let title = t.meta.title;
  let description = t.meta.description;
  if (channel) {
    const name = localize(channel.title, lang);
    if (route.kind === 'details') {
      title = `${name} ${t.details} | ${site.studio}`;
      description = channel.description[lang].slice(0, 300);
    } else {
      title = `${name} | ${site.studio}`;
      description = `${channel.subtitle[lang]}. ${channel.pitch.map((sentence) => sentence[lang]).join(' ')}`;
    }
  } else if (route.kind === 'screen') {
    const name = route.id === 'settings' || route.id === 'contact' ? t[route.id].title : t.legalNav[route.id];
    title = `${name} | ${site.studio}`;
  }
  const url = toPath(route, lang);
  const image = { url: `/og/${channel?.slug ?? 'accueil'}.jpg`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    authors: [{ name: site.owner, url: site.url }],
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(LANGS.map((l) => [l, toPath(route, l)])),
        'x-default': toPath(route, 'fr'),
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.studio,
      type: 'website',
      locale: lang === 'fr' ? 'fr_FR' : 'en_GB',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
    icons: {
      icon: [
        { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: '48x48' },
        { url: `/favicon.svg?v=${ICON_VERSION}`, type: 'image/svg+xml' },
      ],
      apple: `/apple-touch-icon.png?v=${ICON_VERSION}`,
    },
    manifest: '/site.webmanifest',
  };
}

export async function renderPage(props: PageProps, lang: Lang) {
  const route = await resolve(props, lang);
  if (route.kind === 'home') return null;
  if (route.kind === 'channel') return <LaunchPage slug={route.slug} lang={lang} />;
  if (route.kind === 'details') return <DetailsPage slug={route.slug} lang={lang} />;
  return <ScreenPage id={route.id} lang={lang} />;
}

export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    // L'attribut data-theme est posé par bootScript avant l'hydratation.
    <html lang={lang} className={`${font.variable} ${digits.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <Shell lang={lang} grid={<Grid lang={lang} />}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
