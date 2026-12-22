import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ChannelPage, Grid, ScreenPage } from '@/components/pages';
import { Shell } from '@/components/Shell';
import { site } from '@/config/site';
import { channels, findChannel, localize } from '@/data/channels';
import { getDictionary } from '@/i18n/dictionary';
import { LANGS, parseSegments, SCREENS, toPath, toSegments, type Lang, type Route } from '@/i18n/routes';
import { bootScript } from '@/lib/prefs-boot';

/** Rendu partagé par les deux langues : app/(fr) et app/en n'ajoutent que leur code de langue. */
export const font = localFont({
  src: [
    { path: '../fonts/m-plus-rounded-1c-latin-300-normal.woff2', weight: '300' },
    { path: '../fonts/m-plus-rounded-1c-latin-500-normal.woff2', weight: '500' },
    { path: '../fonts/m-plus-rounded-1c-latin-700-normal.woff2', weight: '700' },
    { path: '../fonts/m-plus-rounded-1c-latin-800-normal.woff2', weight: '800' },
  ],
  variable: '--font-rounded',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#eef1f3',
};

export const allRoutes: Route[] = [
  { kind: 'home' },
  ...channels.map(({ slug }): Route => ({ kind: 'channel', slug })),
  ...SCREENS.map((id): Route => ({ kind: 'screen', id })),
];

export const staticParams = (lang: Lang) => allRoutes.map((route) => ({ path: toSegments(route, lang) }));

export interface PageProps {
  params: Promise<{ path?: string[] }>;
}

async function resolve({ params }: PageProps, lang: Lang): Promise<Route> {
  const route = parseSegments((await params).path ?? [], lang);
  if (!route || (route.kind === 'channel' && !findChannel(route.slug))) notFound();
  return route;
}

export async function metadataFor(props: PageProps, lang: Lang): Promise<Metadata> {
  const route = await resolve(props, lang);
  const t = getDictionary(lang);
  const channel = route.kind === 'channel' ? findChannel(route.slug) : undefined;
  let title = t.meta.title;
  let description = t.meta.description;
  if (channel) {
    title = `${localize(channel.title, lang)} | ${site.studio}`;
    description = `${channel.subtitle[lang]}. ${channel.description[lang]}`.slice(0, 300);
  } else if (route.kind === 'screen') {
    const name = route.id === 'settings' || route.id === 'contact' ? t[route.id].title : t.legalNav[route.id];
    title = `${name} | ${site.studio}`;
  }
  const url = toPath(route, lang);
  const image = { url: `/og/${channel?.slug ?? 'accueil'}.png`, width: 1200, height: 630, alt: title };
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
    icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  };
}

export async function renderPage(props: PageProps, lang: Lang) {
  const route = await resolve(props, lang);
  if (route.kind === 'home') return null;
  if (route.kind === 'channel') return <ChannelPage slug={route.slug} lang={lang} />;
  return <ScreenPage id={route.id} lang={lang} />;
}

export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    // L'attribut data-theme est posé par bootScript avant l'hydratation.
    <html lang={lang} className={font.variable} suppressHydrationWarning>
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
