import { channels } from '../../src/data/channels';
import { coursework } from '../../src/data/lab';
import { skills } from '../../src/data/skills';
import { expect, ready, test } from './helpers';

test('Lab : le tableau montre les vrais textes du projet choisi, et lui seul', async ({ page, request }) => {
  await page.goto('/chaine/lab/details');
  await ready(page);
  for (const project of coursework) {
    await page.locator(`[aria-controls="${project.id}"]`).click();
    const board = page.locator('.lab-board article:visible');
    await expect(board).toHaveCount(1);
    for (const text of [project.title, project.term, project.brief, project.mine, project.result])
      await expect(board).toContainText(text.fr);
  }
  const html = await (await request.get('/chaine/lab/details')).text();
  expect(html).toContain('Aidan Supama');
  expect(html).not.toMatch(/Aydan|1\.06/);
});

test('Compétences : chaque langage a sa tenue', async ({ page }) => {
  await page.goto('/chaine/competences/details');
  await ready(page);
  for (const [index, skill] of skills.entries()) {
    await page.getByRole('tab', { name: skill.title.fr, exact: true }).click();
    await expect(page.locator('.rpg-swap > img')).toHaveAttribute('src', `/pages/heros-${index}.webp`);
  }
});

test('À propos : le promeneur se tire, se pilote au clavier et à ses deux flèches', async ({ page }) => {
  await page.goto('/chaine/a-propos/details');
  await ready(page);
  const walker = page.getByRole('slider');
  const at = (name: string) => expect(walker).toHaveAttribute('aria-valuetext', name);
  await at('La maison');
  const box = (await walker.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 280, y, { steps: 12 });
  // Il reste sous la main pendant qu'on le tire.
  await expect
    .poll(async () => Math.abs((await walker.boundingBox())!.x + box.width / 2 - x - 280))
    .toBeLessThan(6);
  await page.mouse.up();
  await at('L’école');
  await expect(page.locator('.town-sign:visible')).toContainText('BUT informatique');
  await walker.press('End');
  await at('La boîte aux lettres');
  await walker.press('ArrowLeft');
  await at('L’atelier');
  await page.getByRole('button', { name: 'Aller à : L’école' }).click();
  await at('L’école');
  // Au clavier, sans avoir à viser le personnage.
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press('ArrowLeft');
  await at('La maison');
  await expect(page.getByRole('button', { name: 'Bout de la rue' })).toBeDisabled();
  await page.mouse.move(700, 300);
  // Un cran de molette, un lieu.
  await page.mouse.wheel(0, 100);
  await at('L’école');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('À propos : les quatre lieux se lisent l’un sous l’autre', async ({ page }) => {
    await page.goto('/chaine/a-propos/details');
    await expect(page.locator('.town-sign:visible')).toHaveCount(4);
  });
});

test('Aero : toutes les captures du dépôt, et une télé que l’on zappe', async ({ page }) => {
  await page.goto('/chaine/aero-iptv/details');
  await ready(page);
  const shots = channels.find(({ slug }) => slug === 'aero-iptv')!.captures!;
  expect(shots).toHaveLength(15);
  await expect(page.locator('.aero-windows img')).toHaveCount(15);
  for (const { src } of shots) expect((await page.request.get(src)).status(), src).toBe(200);
  // La télé zappe seule : on l'arrête, puis on avance et on recule d'une chaîne.
  await page.getByRole('button', { name: 'Rester sur cette chaîne' }).click();
  const screen = page.locator('.aero-screen img');
  const current = await screen.getAttribute('src');
  const now = shots.findIndex(({ src }) => src === current);
  await page.getByRole('button', { name: 'Chaîne suivante' }).click();
  await expect(screen).toHaveAttribute('src', shots[(now + 1) % 7]!.src);
  await page.getByRole('button', { name: 'Chaîne précédente' }).click();
  await expect(screen).toHaveAttribute('src', shots[now]!.src);
});

test('Ce site : cinq pistes de logo, une idée chacune, une seule choisie', async ({ page }) => {
  await page.goto('/chaine/ce-site/details');
  await expect(page.locator('.kit-logos li')).toHaveCount(5);
  await expect(page.locator('.kit-logos em')).toHaveText(['choisi']);
  for (const image of await page.locator('.kit-logos img').all())
    expect((await page.request.get((await image.getAttribute('src'))!)).status()).toBe(200);
  await page.getByRole('button', { name: /^B\./ }).click();
  await expect(page.locator('.kit-board figcaption')).toHaveText(/ventilateur/);
});
