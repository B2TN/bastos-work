import { expect, test } from '@playwright/test';
import { channels, hasPage } from '../../src/data/channels';
import { opened, ready, tile, watch } from './helpers';

test('la grille compte 12 cases et tient sans défiler', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.grid-page > li')).toHaveCount(12);
  await expect(page.locator('.tile-empty')).toHaveCount(12 - channels.length);
  const overflow = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.locator('.clock-time')).toHaveText(/^\d\d:\d\d$/);
  await page.screenshot({ path: 'test-results/captures/menu.png' });
});

test('tuiles : aucun titre affiché sans survol ni focus, rien en haut du menu', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(2, 2);
  const label = tile(page, 'studoo').locator('.tile-label');
  await expect(page.locator('.tile-label')).toHaveCount(channels.length);
  for (const hidden of await page.locator('.tile-label').all())
    await expect(hidden).toHaveCSS('opacity', '0');
  await tile(page, 'studoo').hover();
  await expect(label).toHaveCSS('opacity', '1');
  await page.mouse.move(2, 2);
  await expect(label).toHaveCSS('opacity', '0');
  await page.keyboard.press('ArrowRight');
  await expect(tile(page, 'ia-agent').locator('.tile-label')).toHaveCSS('opacity', '1');
  // Le titre de la page existe toujours, mais seulement pour les lecteurs d'écran et les moteurs.
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toContainText('Emmanuel Bastos');
  expect((await heading.boundingBox())!.width).toBeLessThanOrEqual(1);
});

test('tuiles : les boucles tournent en muet, s’arrêtent derrière un écran', async ({ page }) => {
  await page.goto('/');
  const videos = page.locator('.menu .loop video');
  await expect(videos).toHaveCount(channels.length);
  const count = () =>
    videos.evaluateAll(
      (all) => (all as HTMLVideoElement[]).filter((v) => !v.paused && v.muted && v.loop).length,
    );
  await expect.poll(count).toBe(channels.length);
  await tile(page, 'studoo').click();
  await opened(page);
  await expect.poll(count).toBe(0);
});

test('flèches : visibles des deux côtés, éteintes quand il n’y a qu’une page', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Page de chaînes précédente', 'Page de chaînes suivante']) {
    const arrow = page.getByRole('button', { name });
    await expect(arrow).toBeVisible();
    await expect(arrow).toBeDisabled();
  }
});

for (const channel of channels) {
  test(`chaîne ${channel.slug} : film, bouton de droite, page, retour`, async ({ page, context }) => {
    const problems = watch(page);
    await page.goto('/');
    await tile(page, channel.slug).click();
    await expect(page).toHaveURL(`/chaine/${channel.slug}`);
    await opened(page);
    // Écran de lancement : film muet, une phrase à la fois, deux boutons.
    const film = page.locator('.launch-film video');
    await expect
      .poll(() => film.evaluate((video: HTMLVideoElement) => video.currentTime))
      .toBeGreaterThan(0.3);
    expect(await film.evaluate((video: HTMLVideoElement) => video.muted)).toBe(true);
    await expect(page.locator('.pitch li')).toHaveText(channel.pitch.map((sentence) => sentence.fr));
    await expect(page.locator('.pitch li[data-on]')).toHaveCount(1);
    await page.screenshot({ path: `test-results/captures/chaine-${channel.slug}.png` });
    const { start } = channel;

    if (start === 'soon') {
      // « Bientôt » est éteint et ne mène nulle part ; « Menu » ramène à la grille.
      await expect(page.getByRole('button', { name: 'Bientôt' })).toBeDisabled();
      await expect(page.locator('.screen a')).toHaveText(['Menu']);
      await page.getByText('Bientôt').click({ force: true });
      await expect(page).toHaveURL(`/chaine/${channel.slug}`);
    } else if (start !== 'page') {
      // Le projet s'ouvre directement, sans page intermédiaire.
      const button = page.getByRole('link', { name: 'Démarrer' });
      await expect(button).toHaveAttribute('href', start.href);
      await expect(button).toHaveAttribute('rel', /noopener/);
      await context.route(/vercel\.app/, (route) => route.fulfill({ body: 'ok' }));
      const popup = page.waitForEvent('popup');
      await button.click();
      expect((await popup).url()).toContain(new URL(start.href).host);
      await expect(button).not.toBeFocused();
    } else {
      await page.getByRole('link', { name: 'Démarrer' }).click();
      // Écran de démarrage : le titre en grand, puis la page.
      await expect(page.locator('.boot-title')).toHaveText(
        typeof channel.title === 'string' ? channel.title : channel.title.fr,
      );
      await expect(page).toHaveURL(`/chaine/${channel.slug}/details`);
      await expect(page.locator('.boot')).toHaveCount(0);
      await expect(page.locator('.banner h1')).toBeVisible();
      await expect(page.locator('.banner h1')).toBeFocused();
      await expect(page.locator('.access li')).toHaveCount(channel.access?.length ?? 0);
      await expect(page.locator('.install-files a')).toHaveCount(channel.install?.files.length ?? 0);
      await page.screenshot({ path: `test-results/captures/detail-${channel.slug}.png` });
      await page.getByRole('link', { name: /^Home/ }).click();
    }
    if (start !== 'page') await page.getByRole('link', { name: 'Menu', exact: true }).click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('.screen')).toHaveCount(0);
    await expect(tile(page, channel.slug)).toBeFocused();
    expect(problems).toEqual([]);
  });
}

test('installation : chaque fichier est servi depuis ce site, vers la dernière version', async ({
  request,
}) => {
  const files = channels.flatMap(({ install }) => install?.files ?? []);
  expect(files.length).toBeGreaterThan(3);
  for (const href of [...files.map((file) => file.href), '/tv']) {
    const response = await request.get(href, { maxRedirects: 0 });
    expect(response.status(), href).toBe(302);
    expect(response.headers().location, href).toMatch(
      /^https:\/\/github\.com\/b2tn\/[\w-]+\/releases\/latest\/download\/[\w.-]+\.(exe|zip|apk)$/,
    );
  }
});

test('anciennes pages : celles des chaînes sans page renvoient à la chaîne', async ({ request }) => {
  for (const { slug } of channels.filter((channel) => !hasPage(channel))) {
    for (const base of ['/chaine', '/en/channel']) {
      const response = await request.get(`${base}/${slug}/details`, { maxRedirects: 0 });
      expect(response.status(), slug).toBe(301);
      expect(response.headers().location, slug).toBe(`${base}/${slug}`);
    }
  }
});

test('lancement : Échap pendant l’écran de démarrage ne bloque rien', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'lab').click();
  await opened(page);
  await page.getByRole('link', { name: 'Démarrer' }).click();
  await expect(page.locator('.boot')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.boot')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.screen')).toHaveCount(0);
  await expect(page).toHaveURL('/');
});

test('le bouton retour du navigateur ferme puis rouvre la chaîne', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'aero-iptv').click();
  await opened(page);
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('.screen')).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL('/chaine/aero-iptv');
  await expect(page.locator('.launch h1')).toHaveText('Aero IPTV');
  await page.getByRole('link', { name: 'Démarrer' }).click();
  await expect(page).toHaveURL('/chaine/aero-iptv/details');
  await page.goBack();
  await expect(page).toHaveURL('/chaine/aero-iptv');
  await expect(page.locator('.launch h1')).toBeVisible();
});

test('clavier : flèches, Entrée, Échap', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.keyboard.press('ArrowRight');
  await expect(tile(page, 'ia-agent')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tile(page, 'aero-iptv')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tile(page, 'lab')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/chaine/lab');
  await opened(page);
  await expect(page.locator('.launch h1')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(tile(page, 'lab')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tile(page, 'a-propos')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.bar a:focus')).toHaveCount(1);
});

test('ouverture : l’image de la case grandit jusqu’à la place du film, sans éclair blanc', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => {
    // Au ralenti, pour mesurer en route.
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args);
      animation.playbackRate = 0.15;
      return animation;
    };
  });
  const from = (await tile(page, 'studoo').boundingBox())!;
  await tile(page, 'studoo').click();
  const zoom = page.locator('.screen-zoom');
  await expect(zoom).toBeVisible();
  const start = (await zoom.boundingBox())!;
  expect(start.width).toBeLessThan(from.width * 2.5);
  await opened(page);
  const end = (await zoom.boundingBox())!;
  const film = (await page.locator('.launch-film').boundingBox())!;
  expect(Math.abs(end.width - film.width)).toBeLessThan(2);
  expect(Math.abs(end.y - film.y)).toBeLessThan(2);
  await expect(page.locator('.veil')).toHaveCount(0);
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

test('curseur main : la main est le curseur du système, partout, jamais la flèche', async ({ page }) => {
  const others = () =>
    page.evaluate(() => {
      const all = [document.documentElement, ...document.querySelectorAll('body *:not(source)')];
      return all
        .map((element) => getComputedStyle(element).cursor)
        .filter((cursor) => !cursor.includes('/curseur/main') || !cursor.endsWith('none'));
    });
  for (const path of ['/', '/contact', '/chaine/ia-agent', '/chaine/aero-iptv/details']) {
    await page.goto(path, { waitUntil: 'commit' });
    // Dès le premier affichage, avant même que l'application réponde.
    await expect(page.locator('html[data-cursor="hand"]')).toBeAttached();
    await ready(page);
    expect(await others(), path).toEqual([]);
  }
  for (const name of ['main', 'main-appui', 'petite', 'petite-appui'])
    expect((await page.request.get(`/curseur/${name}.png`)).status()).toBe(200);
  // Aucune deuxième main dessinée dans la page.
  await expect(page.locator('.hand')).toHaveCount(0);
  await page.goto('/parametres');
  await page.getByRole('switch', { name: 'Curseur main' }).click();
  await expect(page.locator('html[data-cursor="arrow"]')).toBeAttached();
  await expect(page.locator('.pill').first()).toHaveCSS('cursor', 'pointer');
});

test.describe('mouvement réduit demandé par le système', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('aucune animation, aucun écran de démarrage, navigation intacte', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html[data-motion="reduced"]')).toBeAttached();
    const running = await page.evaluate(
      () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
    );
    expect(running).toBe(0);
    await tile(page, 'olympus-overlay').click();
    await opened(page);
    // Une image fixe et les trois phrases ensemble ; aucune vidéo ne part.
    for (const sentence of await page.locator('.pitch li').all())
      await expect(sentence).toHaveCSS('opacity', '1');
    await page.waitForTimeout(1200);
    expect(
      await page
        .locator('video')
        .evaluateAll((all) => (all as HTMLVideoElement[]).every((video) => video.paused)),
    ).toBe(true);
    await page.getByRole('link', { name: 'Démarrer' }).click();
    await expect(page).toHaveURL('/chaine/olympus-overlay/details');
    await expect(page.locator('.boot')).toHaveCount(0);
  });
});
