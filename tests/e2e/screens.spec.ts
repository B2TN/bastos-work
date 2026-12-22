import { expect, test } from '@playwright/test';
import { opened } from './helpers';

test('paramètres : thème et son sont gardés d’une visite à l’autre', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Paramètres de Bastos' }).click();
  await opened(page);
  await page.getByText('Nuit', { exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const sound = page.getByRole('switch', { name: 'Effets sonores' });
  await sound.click();
  await expect(sound).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('switch', { name: 'Musique d’ambiance' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  await page.screenshot({ path: 'test-results/captures/parametres-nuit.png' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(sound).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: 'Effacer mes préférences' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('langue : la même page s’ouvre dans l’autre langue', async ({ page }) => {
  await page.goto('/parametres');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/en/settings');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1').last()).toHaveText('Settings');
});

test('pages légales : accessibles depuis les paramètres, retour au menu', async ({ page }) => {
  for (const [name, path] of [
    ['Mentions légales', '/mentions-legales'],
    ['Politique de confidentialité', '/confidentialite'],
    ['Conditions d’utilisation', '/conditions'],
    ['Accessibilité', '/accessibilite'],
  ] as const) {
    await page.goto('/parametres');
    await page.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.locator('.prose h1')).toHaveText(name);
    expect((await page.locator('.prose').innerText()).length).toBeGreaterThan(1500);
  }
  await page.getByRole('link', { name: 'Menu', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('contact : le badge disparaît, les erreurs guident, le message part', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.badge')).toBeVisible();
  await page.locator('[data-origin="contact"]').click();
  await expect(page).toHaveURL('/contact');
  await opened(page);
  await expect(page.locator('.badge')).toHaveCount(0);

  const consent = page.getByRole('checkbox');
  await expect(consent).not.toBeChecked();
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(page.locator('.field-error:not(.form-error)')).toHaveCount(4);
  await expect(page.getByLabel('Nom')).toBeFocused();
  await page.screenshot({ path: 'test-results/captures/contact-erreurs.png' });

  await page.getByLabel('Nom').fill('Camille Test');
  await page.getByLabel('Votre e-mail').fill('camille@example.com');
  await page.getByLabel('Message', { exact: true }).fill('Bonjour, ceci est un message de test.');
  // Échap dans un champ ne ferme pas la page.
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/contact');
  await consent.check();
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(page.getByRole('status')).toContainText('Message envoyé');
  await expect(page.getByRole('status')).toBeFocused();
});

test('contact : une panne du serveur garde le message saisi', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({ status: 503, json: {} }));
  await page.goto('/en/contact');
  await page.getByLabel('Name').fill('Camille Test');
  await page.getByLabel('Your email').fill('camille@example.com');
  await page.getByLabel('Message', { exact: true }).fill('Hello, this is a test message.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Send the message' }).click();
  await expect(page.locator('.form-error')).toContainText('not available');
  await expect(page.getByLabel('Name')).toHaveValue('Camille Test');
});

test('son : rien avant le premier geste, musique seulement sur demande, coupure respectée', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const notes = { contexts: 0, started: 0 };
    Object.assign(window, { notes });
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      constructor() {
        super();
        notes.contexts += 1;
      }
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      notes.started += 1;
      start.call(this, when);
    };
  });
  const notes = () =>
    page.evaluate(() => (window as unknown as { notes: { contexts: number; started: number } }).notes);

  await page.goto('/parametres');
  await page.mouse.move(300, 300);
  await expect(page.getByRole('switch', { name: 'Effets sonores' })).toBeVisible();
  expect(await notes()).toEqual({ contexts: 0, started: 0 });

  // Effets coupés : cliquer ne joue plus rien.
  await page.getByRole('switch', { name: 'Effets sonores' }).click();
  const muted = (await notes()).started;
  await page.getByText('Nuit', { exact: true }).click();
  expect(await notes()).toEqual({ contexts: 1, started: muted });

  await page.getByRole('switch', { name: 'Musique d’ambiance' }).click();
  await expect.poll(async () => (await notes()).started).toBeGreaterThan(muted);
});
