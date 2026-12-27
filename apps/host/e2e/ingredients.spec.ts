import { expect, test } from '@playwright/test';

const session = { token: 'fake-token', permissions: [] };

test('esconde do nav o ingredient desabilitado', async ({ page }) => {
  await page.addInitScript((value) => {
    localStorage.setItem('wrapper-session', JSON.stringify(value));
  }, session);
  await page.route('**/ingredients', (route) =>
    route.fulfill({
      json: {
        success: true,
        count: 2,
        data: [
          { id: 'page-card', slug: 'card', url: '/card', is_enabled: false },
          { id: 'page-stage', slug: 'stage', url: '/Stage', is_enabled: true },
        ],
      },
    }),
  );

  await page.goto('/Stage');
  const nav = page.getByRole('navigation');
  await expect(nav.locator('a[href="/Stage"]').first()).toBeVisible();
  await expect(nav.locator('a[href="/card"]')).toHaveCount(0);
});
