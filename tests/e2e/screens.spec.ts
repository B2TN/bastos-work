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
    'true',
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

test('effet télévision : réglable, éteint sur demande, gardé d’une visite à l’autre', async ({ page }) => {
  await page.goto('/parametres');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-crt', 'medium');
  await expect(page.locator('.tube')).toBeVisible();
  await expect(page.locator('.tube')).toHaveCSS('pointer-events', 'none');
  await page.getByText('Éteint', { exact: true }).click();
  await expect(page.locator('.tube')).toBeHidden();
  await page.reload();
  await expect(html).toHaveAttribute('data-crt', 'off');
  await page.getByText('Fort', { exact: true }).click();
  await expect(html).toHaveAttribute('data-crt', 'high');
  await expect(page.locator('.tube')).toBeVisible();
});

test('paramètres et contact : tout tient sur un écran, au-dessus de la barre', async ({ page }) => {
  for (const [path, last] of [
    ['/parametres', '.settings'],
    ['/contact', '.letter'],
  ] as const) {
    for (const [width, height] of [
      [1440, 810],
      [1920, 1080],
      [1366, 768],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const gap = await page.evaluate((selector) => {
        const bottom = document.querySelector(selector)!.getBoundingClientRect().bottom;
        return document.querySelector('.actions')!.getBoundingClientRect().top - bottom;
      }, last);
      expect.soft(gap, `${path} ${width}×${height}`).toBeGreaterThanOrEqual(0);
    }
  }
});

test('musique : vraiment audible au premier clic, et le témoin le montre', async ({ page }) => {
  await page.addInitScript(() => {
    // Comme la plupart des navigateurs : pas de son sans geste (celui des tests le laisse partir seul).
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      return this instanceof HTMLAudioElement
        ? Promise.reject(new DOMException('', 'NotAllowedError'))
        : play.call(this);
    };
    // Une oreille posée juste avant les haut-parleurs.
    const connect = AudioNode.prototype.connect as (this: AudioNode, to: AudioNode) => AudioNode;
    AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode) {
      if (to instanceof AudioDestinationNode) {
        const ear = this.context.createAnalyser();
        ear.fftSize = 32768;
        connect.call(this, ear);
        Object.assign(window, { ear });
      }
      return connect.call(this, to);
    } as typeof AudioNode.prototype.connect;
  });
  await page.goto('/');
  await expect(page.locator('.hand')).toBeAttached();
  const sign = page.locator('.music');
  await page.waitForTimeout(1500);
  await expect(sign).toHaveAttribute('data-state', 'waiting');
  // Le premier clic, même sur le témoin, lance la musique au lieu de la couper.
  await sign.click();
  await expect(sign).toHaveAttribute('data-state', 'on');
  await expect(sign).toHaveAttribute('aria-pressed', 'true');
  const level = () =>
    page.evaluate(() => {
      const samples = new Float32Array(32768);
      (window as unknown as { ear: AnalyserNode }).ear.getFloatTimeDomainData(samples);
      return 10 * Math.log10(samples.reduce((sum, value) => sum + value * value, 1e-9) / samples.length);
    });
  // -28 dB : nettement au-dessus du souffle, là où l'ancienne nappe se perdait.
  await expect.poll(level).toBeGreaterThan(-28);
  await sign.click();
  await expect(sign).toHaveAttribute('data-state', 'off');
  await expect.poll(level).toBeLessThan(-60);
});

test('musique : part seule ou au premier geste, et reste coupée une fois coupée', async ({ page }) => {
  await page.addInitScript(() => {
    const notes = { started: 0 };
    Object.assign(window, { notes });
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      notes.started += 1;
      start.call(this, when);
    };
  });
  const started = () =>
    page.evaluate(() => (window as unknown as { notes: { started: number } }).notes.started);

  await page.goto('/');
  await page.waitForTimeout(1500);
  await page.mouse.click(3, 3);
  await expect.poll(started).toBeGreaterThan(3);

  await page.goto('/parametres');
  await page.getByRole('switch', { name: 'Musique d’ambiance' }).click();
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Musique d’ambiance' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  await page.waitForTimeout(1500);
  await page.mouse.click(3, 3);
  await page.waitForTimeout(500);
  expect(await started()).toBe(0);

  // Effets coupés : cliquer ne joue plus rien.
  await page.getByRole('switch', { name: 'Effets sonores' }).click();
  const muted = await started();
  await page.getByText('Nuit', { exact: true }).click();
  expect(await started()).toBe(muted);
});
