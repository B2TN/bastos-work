import { expect, test } from '@playwright/test';
import { channels } from '../../src/data/channels';
import { opened, paths, tile } from './helpers';

test('aucun texte provisoire n’est visible', async ({ request }) => {
  for (const path of [...paths('fr'), ...paths('en')]) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toMatch(/COMPL[ÉE]TER|A_REMPLACER|\[LIEN|TODO|lorem/i);
  }
});

test('l’heure est écrite avant le chargement de l’application, sous le trait bleu', async ({ page }) => {
  // Sans aucun fichier JavaScript, seul le script intégré à la page peut l'écrire.
  await page.route('**/_next/static/chunks/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('.clock-time')).toHaveText(/^\d\d:\d\d$/);
  await expect(page.locator('.clock-date')).toHaveText(/\d/);
  for (const [width, height] of [
    [1440, 810],
    [1920, 1080],
    [1280, 640],
    [390, 844],
    [320, 568],
  ] as const) {
    await page.setViewportSize({ width, height });
    const gap = await page.evaluate(() => {
      const bar = document.querySelector('.bar')!.getBoundingClientRect();
      const time = document.querySelector('.clock-time')!.getBoundingClientRect();
      const date = document.querySelector('.clock-date')!.getBoundingClientRect();
      return { top: time.top - (bar.top + (bar.height * 34) / 150), bottom: bar.bottom - date.bottom };
    });
    expect.soft(gap.top, `${width}×${height} : haut`).toBeGreaterThan(1);
    expect.soft(gap.bottom, `${width}×${height} : bas`).toBeGreaterThanOrEqual(0);
  }
});

test('accueil : nom affiché, sous-titres lisibles sans survol, deux cases libres au plus', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Emmanuel Bastos' })).toBeInViewport();
  for (const subtitle of await page.locator('.tile-subtitle').all()) {
    expect((await subtitle.boundingBox())!.height).toBeGreaterThan(10);
  }
  expect(await page.locator('.tile-empty').count()).toBeLessThanOrEqual(2);
});

test('fiches : bandeau à 40 %, carte alignée sur le texte, fin de page dégagée', async ({ page }) => {
  for (const { slug } of channels) {
    await page.goto(`/chaine/${slug}`);
    const box = await page.evaluate(() => {
      const at = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const scroller = document.querySelector('.screen-scroll')!;
      const top = { banner: at('.banner').height / innerHeight, card: at('.banner-title').left };
      const text = at('.lead').left;
      scroller.scrollTo(0, 1e6);
      return { ...top, text, end: at('.channel-body').bottom - 40, bar: at('.actions').top };
    });
    expect.soft(box.banner, slug).toBeLessThan(0.42);
    expect.soft(Math.abs(box.card - box.text), slug).toBeLessThan(1.5);
    expect.soft(box.end, slug).toBeLessThanOrEqual(box.bar + 1);
  }
});

test('clavier : tout le parcours, focus toujours visible et jamais sous la barre', async ({ page }) => {
  await page.goto('/contact');
  // Arrivée directe : les flèches font défiler la page tout de suite.
  await expect(page.locator('main.screen-scroll')).toBeFocused();
  for (const path of ['/contact', '/parametres', '/chaine/studoo', '/chaine/competences']) {
    await page.goto(path);
    await expect(page.locator('main.screen-scroll')).toBeFocused();
    const seen = new Set<string>();
    for (let step = 0; step < 30; step++) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        if (!element || element === document.body) return null;
        const radio = element.matches('.segments input') ? element.nextElementSibling! : element;
        const box = radio.getBoundingClientRect();
        const bar = document.querySelector('.actions')!;
        return {
          name: element.outerHTML.slice(0, 120),
          ring: getComputedStyle(radio).outlineStyle !== 'none',
          covered: !bar.contains(element) && box.bottom > bar.getBoundingClientRect().top,
        };
      });
      if (!state || seen.has(state.name)) break;
      seen.add(state.name);
      expect.soft(state.ring, `contour : ${path} ${state.name}`).toBe(true);
      expect.soft(state.covered, `masqué : ${path} ${state.name}`).toBe(false);
    }
    expect(seen.size, path).toBeGreaterThan(2);
  }
});

test('clavier : Échap depuis le volume revient au menu, au bon endroit', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-origin="settings"]').focus();
  await page.keyboard.press('Enter');
  await opened(page);
  await page.getByRole('slider').focus();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(page.locator('[data-origin="settings"]')).toBeFocused();
});

test('souris : « Démarrer » ne garde pas le contour après le clic', async ({ page, context }) => {
  await context.route(/vercel\.app/, (route) => route.fulfill({ body: 'ok' }));
  await page.goto('/');
  await tile(page, 'studoo').click();
  await opened(page);
  const popup = page.waitForEvent('popup');
  await page.getByRole('link', { name: /Démarrer/ }).click();
  await (await popup).close();
  await expect(page.locator('.pill-start')).not.toBeFocused();
});

test('réglages de départ : volume modéré, musique coupée, cartes alignées', async ({ page }) => {
  await page.goto('/parametres');
  await expect(page.getByRole('slider')).toHaveValue('35');
  await expect(page.getByRole('switch', { name: 'Musique d’ambiance' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  const heights = await page
    .locator('.settings > .panel')
    .evaluateAll((panels) => panels.map((panel) => Math.round(panel.getBoundingClientRect().height)));
  expect(heights[0]).toBe(heights[1]);
  expect(heights[2]).toBe(heights[3]);
});
