import { expect, test } from '@playwright/test';
import { channels } from '../../src/data/channels';
import { PREFS_KEY } from '../../src/lib/prefs-boot';
import { opened, paths } from './helpers';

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
      return { top: time.top - (bar.top + (bar.height * 52) / 150), bottom: bar.bottom - date.bottom };
    });
    expect.soft(gap.top, `${width}×${height} : haut`).toBeGreaterThan(1);
    expect.soft(gap.bottom, `${width}×${height} : bas`).toBeGreaterThanOrEqual(0);
  }
});

test('détails : bandeau à 42 % au plus, bouton visible sans défiler, fin de page dégagée', async ({
  page,
}) => {
  for (const { slug, action } of channels) {
    await page.goto(`/chaine/${slug}/details`);
    const box = await page.evaluate(() => {
      const at = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const banner = at('.banner').height / innerHeight;
      document.querySelector('.screen-scroll')!.scrollTo(0, 1e6);
      return { banner, end: at('.channel-body').bottom - 40, bar: at('.actions').top };
    });
    expect.soft(box.banner, slug).toBeLessThan(0.43);
    expect.soft(box.end, slug).toBeLessThanOrEqual(box.bar + 1);
    if (action) await expect(page.locator('.actions .pill-start')).toBeInViewport({ ratio: 1 });
  }
});

test('lancement : la phrase reste au-dessus de la barre, à toutes les tailles', async ({ page }) => {
  await page.goto('/chaine/studoo');
  for (const [width, height] of [
    [1440, 810],
    [1920, 1080],
    [1024, 600],
    [390, 844],
    [320, 568],
  ] as const) {
    await page.setViewportSize({ width, height });
    const gap = await page.evaluate(() => {
      const at = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const text = at('.launch-text');
      return {
        above: at('.actions').top - text.bottom,
        top: text.top,
        left: text.left,
        right: innerWidth - text.right,
      };
    });
    for (const [side, value] of Object.entries(gap))
      expect.soft(value, `${width}×${height} ${side}`).toBeGreaterThanOrEqual(0);
  }
});

test('clavier : tout le parcours, focus toujours visible et jamais sous la barre', async ({ page }) => {
  await page.goto('/contact');
  // Arrivée directe : les flèches font défiler la page tout de suite.
  await expect(page.locator('main.screen-scroll')).toBeFocused();
  for (const path of ['/contact', '/parametres', '/chaine/studoo/details', '/chaine/competences/details']) {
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

test('souris : « Ouvrir Studoo » ne garde pas le contour après le clic', async ({ page, context }) => {
  await context.route(/vercel\.app/, (route) => route.fulfill({ body: 'ok' }));
  await page.goto('/chaine/studoo/details');
  await opened(page);
  const popup = page.waitForEvent('popup');
  const button = page.locator('.actions .pill-start');
  await button.click();
  await (await popup).close();
  await expect(button).not.toBeFocused();
});

test('réglages de départ : musique active, volume 100', async ({ page }) => {
  await page.goto('/parametres');
  await expect(page.getByRole('slider')).toHaveValue('100');
  await expect(page.getByRole('switch', { name: 'Musique d’ambiance' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('anciens réglages : le réglage de départ d’avant est remplacé, un vrai choix est gardé', async ({
  page,
}) => {
  const visit = async (stored: object) => {
    await page.goto('/parametres');
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
      PREFS_KEY,
      JSON.stringify(stored),
    ] as const);
    await page.reload();
  };
  await visit({ theme: 'dark', music: false, volume: 35, mailSeen: true });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('slider')).toHaveValue('100');
  await visit({ theme: 'light', music: false, volume: 60 });
  await expect(page.getByRole('slider')).toHaveValue('60');
  await expect(page.getByRole('switch', { name: 'Musique d’ambiance' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
});
