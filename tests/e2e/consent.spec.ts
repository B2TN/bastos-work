import { expect, test } from '@playwright/test';

const demo = Boolean(process.env.TEST_OUT);
const tracker = 'html[data-demo-tracker]';

test('sans traceur : aucun bandeau, aucun cookie', async ({ page, context }) => {
  test.skip(demo, 'version sans traceur');
  await page.goto('/');
  await expect(page.locator('.clock-time')).toBeVisible();
  await expect(page.locator('.consent-banner')).toHaveCount(0);
  expect(await context.cookies()).toEqual([]);
});

test.describe('version de démonstration', () => {
  test.skip(!demo, 'demande la version compilée avec NEXT_PUBLIC_CONSENT_DEMO=1 et NEXT_PUBLIC_DEMO_PAGES=1');

  test('deux pages : les flèches tournent la page et s’éteignent au bout', async ({ page }) => {
    await page.goto('/');
    await page.locator('.consent-banner').getByRole('button').first().click();
    const [left, right] = [
      page.getByRole('button', { name: 'Page de chaînes précédente' }),
      page.getByRole('button', { name: 'Page de chaînes suivante' }),
    ];
    await expect(left).toBeDisabled();
    await right.click();
    await expect(right).toBeDisabled();
    await expect(left).toBeEnabled();
    await expect(page.locator('.grid-page').nth(1).locator('a').first()).toBeFocused();
    await expect(page.locator('.grid-page').nth(0)).toHaveAttribute('inert', '');
    await expect(page.locator('.grid-page').nth(1).locator('a').first()).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: 'test-results/captures/page-2.png' });
    await left.click();
    await expect(left).toBeDisabled();
    await expect(page.locator('.grid-page').nth(0).locator('a').first()).toBeInViewport({ ratio: 1 });
  });

  test('rien n’est chargé avant l’accord, le refus est gardé', async ({ page }) => {
    await page.goto('/');
    const banner = page.locator('.consent-banner');
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('checkbox')).not.toBeChecked();
    await expect(page.locator(tracker)).toHaveCount(0);
    // Refuser et accepter ont le même poids visuel.
    const [refuse, accept] = await Promise.all(
      [0, 1].map((index) =>
        banner
          .getByRole('button')
          .nth(index)
          .evaluate((button) => {
            const { backgroundColor, color, fontSize, fontWeight } = getComputedStyle(button);
            return { backgroundColor, color, fontSize, fontWeight };
          }),
      ),
    );
    expect(refuse).toEqual(accept);
    await page.screenshot({ path: 'test-results/captures/consentement.png' });
    await banner.getByRole('button').first().click();
    await expect(banner).toHaveCount(0);
    await page.reload();
    await expect(page.locator('.clock-time')).toBeVisible();
    await expect(banner).toHaveCount(0);
    await expect(page.locator(tracker)).toHaveCount(0);
  });

  test('l’accord charge le traceur, le retrait se fait dans les paramètres', async ({ page }) => {
    await page.goto('/');
    await page.locator('.consent-banner').getByRole('button').nth(1).click();
    await expect(page.locator(tracker)).toHaveCount(1);
    await page.goto('/parametres');
    await page.locator('#cookies').getByRole('button').first().click();
    await page.reload();
    await expect(page.locator('#cookies')).toBeVisible();
    await expect(page.locator(tracker)).toHaveCount(0);
  });
});
