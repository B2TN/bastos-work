import { test as base, type Page } from '@playwright/test';
import { channels, hasPage } from '../../src/data/channels';
import { POWER_KEY } from '../../src/lib/prefs-boot';
import { SCREENS, toPath, type Lang, type Route } from '../../src/i18n/routes';

/** Visite d'une télévision déjà allumée. L'écran « Allumer » a ses propres tests, dans allumage.spec.ts. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript((key) => sessionStorage.setItem(key, '1'), POWER_KEY);
    await provide(page);
  },
});
export const { expect } = test;

export const routes: Route[] = [
  { kind: 'home' },
  ...channels.map(({ slug }): Route => ({ kind: 'channel', slug })),
  ...channels.filter(hasPage).map(({ slug }): Route => ({ kind: 'details', slug })),
  ...SCREENS.map((id): Route => ({ kind: 'screen', id })),
];
export const paths = (lang: Lang) => routes.map((route) => toPath(route, lang));
export const tile = (page: Page, slug: string) => page.locator(`[data-origin="channel:${slug}"]`);

/** L'écran a fini de s'ouvrir quand le menu est recouvert. */
export const opened = (page: Page) => expect(page.locator('html[data-covered]')).toBeAttached();

/** La page répond au clavier et à la souris. */
export const ready = (page: Page) => expect(page.locator('html[data-ready]')).toBeAttached();

/** Relève erreurs de page, erreurs de console (CSP comprise) et requêtes vers un autre site. */
export function watch(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`page : ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console : ${message.text()}`);
  });
  page.on('request', (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol.startsWith('http') && hostname !== '127.0.0.1') problems.push(`tiers : ${request.url()}`);
  });
  return problems;
}
