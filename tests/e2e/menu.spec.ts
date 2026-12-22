import { expect, test } from '@playwright/test';
import { channels } from '../../src/data/channels';
import { opened, tile, watch } from './helpers';

test('la grille compte 12 cases et tient sans défiler', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.grid-page > li')).toHaveCount(12);
  await expect(page.locator('.tile-empty')).toHaveCount(12 - channels.length);
  const overflow = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.locator('.clock-time')).toHaveText(/^\d\d:\d\d$/);
  await page.screenshot({ path: 'test-results/captures/menu.png' });
});

for (const channel of channels) {
  test(`chaîne ${channel.slug} : ouverture, bouton Démarrer, retour`, async ({ page }) => {
    const problems = watch(page);
    await page.goto('/');
    await tile(page, channel.slug).click();
    await expect(page).toHaveURL(`/chaine/${channel.slug}`);
    await opened(page);
    await expect(page.locator('.banner h1')).toBeVisible();

    const { start } = channel;
    if (start.kind === 'soon') {
      await expect(page.getByRole('button', { name: 'Bientôt' })).toBeDisabled();
    } else if (start.kind === 'external') {
      const button = page.getByRole('link', { name: /Démarrer/ });
      await expect(button).toHaveAttribute('href', start.href);
      await expect(button).toHaveAttribute('target', '_blank');
      await expect(button).toHaveAttribute('rel', /noopener/);
    } else {
      await expect(page.getByRole('link', { name: start.label.fr })).toHaveAttribute('href', '/contact');
    }
    await page.screenshot({ path: `test-results/captures/chaine-${channel.slug}.png` });

    await page.getByRole('link', { name: 'Menu', exact: true }).click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('.screen')).toHaveCount(0);
    await expect(tile(page, channel.slug)).toBeFocused();
    expect(problems).toEqual([]);
  });
}

test('le bouton retour du navigateur ferme puis rouvre la chaîne', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'studoo').click();
  await opened(page);
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('.screen')).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL('/chaine/studoo');
  await expect(page.locator('.banner h1')).toHaveText('Studoo');
});

test('clavier : flèches, Entrée, Échap', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.clock-time')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(tile(page, 'ia-agent')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tile(page, 'aero-iptv')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tile(page, 'a-propos')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/chaine/a-propos');
  await opened(page);
  await expect(page.locator('.banner h1')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(tile(page, 'a-propos')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tile(page, 'code-ouvert')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.bar a:focus')).toHaveCount(1);
});

test('Échap pendant l’ouverture ne bloque rien', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'lab').click();
  await expect(page).toHaveURL('/chaine/lab');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(page.locator('.screen')).toHaveCount(0);
  await expect(tile(page, 'lab')).toBeVisible();
});

test('curseur main : présent à la souris, retiré sur demande', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hand')).toBeAttached();
  await page.mouse.move(400, 200);
  await page.mouse.move(420, 210);
  await expect(page.locator('.hand[data-visible]')).toBeAttached();
  await page.mouse.down();
  await expect(page.locator('.hand[data-pressed]')).toBeAttached();
  await page.goto('/parametres');
  await page.getByRole('switch', { name: 'Curseur main' }).click();
  await expect(page.locator('.hand')).toHaveCount(0);
  await expect(page.locator('html[data-hand]')).toHaveCount(0);
});

test.describe('mouvement réduit demandé par le système', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('aucune animation, aucun curseur main, navigation intacte', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html[data-motion="reduced"]')).toBeAttached();
    const running = await page.evaluate(
      () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
    );
    expect(running).toBe(0);
    await tile(page, 'olympus-overlay').click();
    await opened(page);
    await expect(page.locator('.hand')).toHaveCount(0);
  });
});
