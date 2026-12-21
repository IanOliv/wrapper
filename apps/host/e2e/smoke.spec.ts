import { expect, test } from '@playwright/test';

test('abre /card e renderiza o shell', async ({ page }) => {
  await page.goto('/card');
  await expect(page.locator('main')).toBeVisible();
});
