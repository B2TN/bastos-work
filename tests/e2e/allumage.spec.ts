import { expect, test } from '@playwright/test';
import { channels } from '../../src/data/channels';
import { PREFS_KEY } from '../../src/lib/prefs-boot';
import { ready, watch } from './helpers';

/** Télévision éteinte à la première visite : ici, rien n'est contourné. */
const off = 'html[data-power="off"]';

test('allumage : au clavier, la musique part et le menu répond', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/');
  await ready(page);
  await expect(page.locator(off)).toBeAttached();
  const button = page.getByRole('button', { name: 'Allumer' });
  await expect(button).toBeFocused();
  await expect(page.locator('.menu .loop video')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/captures/eteint.png' });
  await page.keyboard.press('Enter');
  await expect(page.locator('.power')).toBeHidden();
  await expect(page.locator('.music')).toHaveAttribute('data-state', 'on');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-origin="channel:ia-agent"]')).toBeFocused();
  // Une seule fois par visite.
  await page.reload();
  await ready(page);
  await expect(page.locator('.power')).toBeHidden();
  expect(problems).toEqual([]);
});

test('allumage : un lien direct ouvre sa page sans passer par le bouton', async ({ page }) => {
  for (const path of ['/chaine/studoo', '/chaine/lab/details', '/contact', '/en/channel/aero-iptv']) {
    await page.goto(path);
    await ready(page);
    await expect(page.locator('.power'), path).toBeHidden();
    await expect(page.locator('.screen h1').first(), path).toBeAttached();
  }
});

test('allumage : le menu et ses liens sont dans la page, pour les moteurs', async ({ request }) => {
  const html = await (await request.get('/')).text();
  for (const { slug } of channels) expect(html).toContain(`href="/chaine/${slug}"`);
  expect(html).not.toContain('data-power="off"');
});

test('allumage : se coupe dans les paramètres', async ({ page }) => {
  await page.goto('/parametres');
  await page.getByRole('switch', { name: /Écran éteint/ }).click();
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/');
  await ready(page);
  await expect(page.locator('.power')).toBeHidden();
  expect(await page.evaluate((key) => localStorage.getItem(key), PREFS_KEY)).toContain('"power":false');
});

test.describe('animations réduites', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('allumage : un simple fondu, sans éclair', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.getByRole('button', { name: 'Allumer' }).click();
    const names = await page.evaluate(() =>
      document.getAnimations().map((animation) => (animation as CSSAnimation).animationName),
    );
    expect(names.filter((name) => /line|image|up|down/.test(name ?? ''))).toEqual([]);
    await expect(page.locator('.power')).toBeHidden();
  });
});
