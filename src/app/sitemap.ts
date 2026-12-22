import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { LANGS, toPath } from '@/i18n/routes';
import { allRoutes } from './render';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const absolute = (path: string) => `${site.url}${path === '/' ? '' : path}`;
  return allRoutes
    .filter((route) => !(route.kind === 'screen' && route.id === 'settings'))
    .flatMap((route) =>
      LANGS.map((lang) => ({
        url: absolute(toPath(route, lang)),
        alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, absolute(toPath(route, l))])) },
      })),
    );
}
