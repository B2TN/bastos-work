import { channels } from '../../src/data/channels';
import { expect, opened, paths, ready, test, tile } from './helpers';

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
  // Un seul appui : le nom est déjà dans l'image.
  await tile(page, 'gunbam-evolution').tap();
  await opened(page);
  await page.screenshot({ path: 'test-results/captures/chaine-mobile.png' });
  await page.getByRole('link', { name: 'Menu', exact: true }).tap();
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test('lancement : film vertical plein écran, logo entier, zapping au doigt', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const { slug, film } of channels) {
    await page.goto(`/chaine/${slug}`);
    const video = page.locator('.launch-film video');
    await expect
      .poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime), { message: slug })
      .toBeGreaterThan(0);
    const [name, ratio] = await video.evaluate((element: HTMLVideoElement) => [
      element.currentSrc,
      element.videoWidth / element.videoHeight,
    ]);
    expect(name).toContain(`/films/${film}-haut.`);
    expect(ratio).toBeCloseTo(9 / 16, 1);
    const box = (await page.locator('.launch-film').boundingBox())!;
    expect(box.x, slug).toBeLessThanOrEqual(0);
    expect(box.width, slug).toBeGreaterThanOrEqual(390);
    expect(box.y + box.height, slug).toBeGreaterThan(740);
    // Au repos, aucune lettre ne sort de l'écran.
    const logo = (await page.locator('.logo').boundingBox())!;
    expect(logo.x, slug).toBeGreaterThanOrEqual(0);
    expect(logo.x + logo.width, slug).toBeLessThanOrEqual(390);
  }
  await ready(page);
  await page.evaluate(() => {
    const target = document.querySelector('.launch')!;
    const send = (type: string, clientX: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          isPrimary: true,
          pointerId: 7,
          pointerType: 'touch',
          clientX,
          clientY: 400,
        }),
      );
    // Un doigt simulé n'est pas « actif » : on ne peut pas le capturer.
    Element.prototype.setPointerCapture = () => {};
    send('pointerdown', 300);
    for (const x of [270, 220, 160]) send('pointermove', x);
    send('pointerup', 160);
  });
  await expect(page).toHaveURL(`/chaine/${channels[0]!.slug}`);
});
