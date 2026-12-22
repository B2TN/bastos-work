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

test('deux colonnes, barre toujours visible, position gardée au retour', async ({ page }) => {
  await page.goto('/');
  const columns = await page
    .locator('.grid-page')
    .first()
    .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(2);
  await expect(page.locator('.hand')).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, 200));
  const before = await page.evaluate(() => scrollY);
  await expect(page.locator('.bar')).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: 'test-results/captures/menu-mobile.png' });
  await tile(page, 'gunbam-evolution').tap();
  await opened(page);
  await page.screenshot({ path: 'test-results/captures/chaine-mobile.png' });
  await page.getByRole('link', { name: 'Menu', exact: true }).tap();
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => scrollY)).toBe(before);
});
