import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PREFS_KEY } from '../../src/lib/prefs-boot';
import { paths, watch } from './helpers';

for (const lang of ['fr', 'en'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    for (const path of paths(lang)) {
      test(`${path} (${lang}, ${theme}) : accessibilité, console, requêtes`, async ({ page }) => {
        await page.addInitScript(
          ([key, value]) => localStorage.setItem(key, value),
          // Animations figées et effet télévision éteint : axe ne mesure pas un contraste à travers un calque.
          [PREFS_KEY, JSON.stringify({ theme, reduced: true, crt: 'off' })] as const,
        );
        const problems = watch(page);
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        const report = violations.map(
          ({ id, nodes }) => `${id} : ${nodes.map((node) => node.target).join(' | ')}`,
        );
        expect(report).toEqual([]);
        expect(problems).toEqual([]);
      });
    }
  }
}

test('référencement : titre, description, canonique, langues et image propres à chaque page', async ({
  request,
}) => {
  const titles = new Set<string>();
  const images = new Set<string>();
  for (const path of [...paths('fr'), ...paths('en')]) {
    const html = await (await request.get(path)).text();
    const title = /<title>([^<]+)</.exec(html)?.[1] ?? '';
    expect(title, path).not.toBe('');
    titles.add(`${path.startsWith('/en') ? 'en' : 'fr'} ${title}`);
    for (const marker of ['name="description"', 'rel="canonical"', 'hrefLang="en"', 'property="og:image"']) {
      expect(html, `${path} ${marker}`).toContain(marker);
    }
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';
    images.add(new URL(image).pathname);
  }
  for (const image of images) expect((await request.get(image)).status(), image).toBe(200);
  expect(titles.size).toBe(paths('fr').length * 2);
});

test('page inconnue : vraie 404 avec un retour au menu', async ({ page }) => {
  const response = await page.goto('/chaine/inconnue');
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'Menu', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('sécurité : en-têtes et CSP sans script intégré libre', async ({ request }) => {
  const response = await request.get('/');
  const headers = response.headers();
  expect(headers['strict-transport-security']).toContain('max-age=31536000');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  const meta =
    /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(await response.text())?.[1] ?? '';
  expect(meta).toContain("'sha256-");
  expect(meta).not.toContain('unsafe-inline');
});

test('films : adresse liée au contenu, pour ne jamais resservir une ancienne vidéo', async ({ page }) => {
  await page.goto('/chaine/studoo');
  const urls = await page
    .locator('video, .loop img, source')
    .evaluateAll((all) =>
      all.map((element) => element.getAttribute('poster') ?? element.getAttribute('src')),
    );
  const films = urls.filter((url) => url?.includes('/films/'));
  expect(films.length).toBeGreaterThan(2);
  for (const url of films) expect(url).toMatch(/\?v=[0-9a-f]{10}$/);
});
