import { expect, test } from '@playwright/test';
import { opened, paths, tile } from './helpers';

test('aucune page ne déborde en largeur', async ({ page }) => {
  for (const width of [320, 412]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of paths('fr')) {
      await page.goto(path);
      const wide = await page.evaluate(() =>
        [document.documentElement, document.querySelector('.screen-scroll')].some(
          (element) => element && element.scrollWidth > element.clientWidth,
        ),
      );
      expect.soft(wide, `${path} à ${width} px`).toBe(false);
    }
  }
});

test('barre : le témoin de la musique ne touche ni l’horloge ni les boutons', async ({ page }) => {
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/');
    const [round, music, time, date] = await Promise.all(
      ['.round-brand', '.music', '.clock-time', '.clock-date'].map((selector) =>
        page.locator(selector).first().boundingBox(),
      ),
    );
    expect.soft(music!.x, `${width} bouton`).toBeGreaterThanOrEqual(round!.x + round!.width);
    expect.soft(music!.x + music!.width, `${width} heure`).toBeLessThanOrEqual(time!.x);
    const besideDate = music!.x + music!.width <= date!.x || music!.y + music!.height <= date!.y;
    expect.soft(besideDate, `${width} date`).toBe(true);
  }
});

test('deux colonnes, barre toujours visible, position gardée au retour', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 640 });
  await page.goto('/');
  const columns = await page
    .locator('.grid-page')
    .first()
    .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(2);
  await expect(page.locator('.bar a').first()).toHaveCSS('cursor', 'pointer');
  await page.evaluate(() => scrollTo(0, 60));
  const before = await page.evaluate(() => scrollY);
  expect(before).toBe(60);
  await expect(page.locator('.bar')).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: 'test-results/captures/menu-mobile.png' });
  // Premier appui : le nom seulement. Deuxième appui : la chaîne s'ouvre.
  const gunbam = tile(page, 'gunbam-evolution');
  await gunbam.tap();
  await expect(gunbam.locator('.tile-label')).toHaveCSS('opacity', '1');
  await expect(page).toHaveURL('/');
  // Playwright fait défiler la page s'il touche une case encore en mouvement : on attend la fin du rebond.
  await page.waitForTimeout(600);
  await gunbam.tap();
  await opened(page);
  await page.screenshot({ path: 'test-results/captures/chaine-mobile.png' });
  await page.getByRole('link', { name: 'Menu', exact: true }).tap();
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => scrollY)).toBe(before);
});
