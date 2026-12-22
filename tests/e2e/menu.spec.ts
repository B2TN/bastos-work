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
  test(`chaîne ${channel.slug} : film, Démarrer, détail, retour`, async ({ page }) => {
    const problems = watch(page);
    await page.goto('/');
    await tile(page, channel.slug).click();
    await expect(page).toHaveURL(`/chaine/${channel.slug}`);
    await opened(page);
    // Écran de lancement : film muet, une phrase à la fois, deux boutons et aucun lien vers le projet.
    const film = page.locator('.launch-film video');
    await expect
      .poll(() => film.evaluate((video: HTMLVideoElement) => video.currentTime))
      .toBeGreaterThan(0.3);
    expect(await film.evaluate((video: HTMLVideoElement) => video.muted)).toBe(true);
    await expect(page.locator('.pitch li')).toHaveText(channel.pitch.map((sentence) => sentence.fr));
    await expect(page.locator('.pitch li[data-on]')).toHaveCount(1);
    await expect(page.locator('.screen a')).toHaveText(['Menu', 'Démarrer']);
    await page.screenshot({ path: `test-results/captures/chaine-${channel.slug}.png` });

    await page.getByRole('link', { name: 'Démarrer' }).click();
    await expect(page).toHaveURL(`/chaine/${channel.slug}/details`);
    await expect(page.locator('.banner h1')).toBeVisible();
    await expect(page.locator('.access li')).toHaveCount(channel.access.length);
    const { action } = channel;
    // La même action est proposée dans la page et dans la barre.
    const buttons = page.locator('.pill-start');
    await expect(buttons).toHaveCount(action ? 2 : 0);
    for (const button of await buttons.all()) {
      await expect(button).toContainText(action!.label.fr);
      await expect(button).toHaveAttribute('href', action!.kind === 'external' ? action!.href : '/contact');
      if (action!.kind === 'external') {
        await expect(button).toHaveAttribute('target', '_blank');
        await expect(button).toHaveAttribute('rel', /noopener/);
      }
    }
    await page.screenshot({ path: `test-results/captures/detail-${channel.slug}.png` });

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
  await expect(page.locator('.launch h1')).toHaveText('Studoo');
  await page.getByRole('link', { name: 'Démarrer' }).click();
  await expect(page).toHaveURL('/chaine/studoo/details');
  await page.goBack();
  await expect(page).toHaveURL('/chaine/studoo');
  await expect(page.locator('.launch h1')).toBeVisible();
});

test('clavier : flèches, Entrée, Échap', async ({ page }) => {
  await page.goto('/');
  // L'heure s'affiche avant l'application ; la main, elle, arrive quand le clavier répond.
  await expect(page.locator('.hand')).toBeAttached();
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

test('curseur main : présent à la souris, retiré sur demande', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hand')).toBeAttached();
  await page.mouse.move(400, 200);
  await page.mouse.move(420, 210);
  await expect(page.locator('.hand[data-visible]')).toBeAttached();
  // Une seule main : la flèche du système a disparu partout, et le bout de l'index est au point de clic.
  const { left, top, arrows } = await page.evaluate(() => {
    const finger = document.querySelector('.hand-finger')!.getBoundingClientRect();
    const all = [...document.querySelectorAll('body *:not(source)')];
    return {
      left: finger.left,
      top: finger.top,
      arrows: all.filter((element) => getComputedStyle(element).cursor !== 'none').length,
    };
  });
  expect(arrows).toBe(0);
  expect(Math.abs(top - 210)).toBeLessThan(3);
  expect(Math.abs(left - 420)).toBeLessThan(8);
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
    // Une image fixe et les trois phrases ensemble ; aucune vidéo ne part.
    for (const sentence of await page.locator('.pitch li').all())
      await expect(sentence).toHaveCSS('opacity', '1');
    await page.waitForTimeout(1200);
    expect(
      await page
        .locator('video')
        .evaluateAll((all) => (all as HTMLVideoElement[]).every((video) => video.paused)),
    ).toBe(true);
  });
});
