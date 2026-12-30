import { expect, test } from '@playwright/test';

// The token only goes to wrapper-api's /remotes/manifest. Run with the dev
// server on that URL and EXPECT_MANIFEST_TOKEN=1 to exercise the token paths;
// otherwise only the public-list rendering is checked.
const withToken = Boolean(process.env.EXPECT_MANIFEST_TOKEN);
// anchored: a looser pattern also catches Vite serving src/remotes/manifest.ts
const MANIFEST = /\/remotes(\.manifest(\.\w+)?|\/manifest)$/;

const entry = (id: string, title: string) => ({
  id,
  name: `${id.replace('-', '_')}_remote`,
  type: 'module',
  entry: 'https://example.invalid/remoteEntry.js',
  module: 'Default',
  nav: { title, icon: 'ToggleRight', group: 'labs' },
});
const publicManifest = { version: 1, remotes: [entry('feature-flag', 'Feature flags')] };
const userManifest = { version: 1, remotes: [...publicManifest.remotes, entry('chat', 'Chat')] };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('wrapper-session', JSON.stringify({ token: 't', permissions: [] }));
      sessionStorage.setItem('seeded', '1');
    }
  });
  await page.route('**/ingredients', (route) => route.fulfill({ json: { data: [] } }));
});

test('token expirado cai na lista pública de remotes', async ({ page }) => {
  let rejected = 0;
  await page.route(MANIFEST, (route) => {
    if (!route.request().headers().authorization) return route.fulfill({ json: publicManifest });
    rejected += 1;
    return route.fulfill({ status: 401, json: { error: 'invalid token' } });
  });

  await page.goto('/card');
  const nav = page.getByRole('navigation');
  await expect(nav.locator('a[href="/modules/feature-flag"]').first()).toBeVisible();
  if (withToken) expect(rejected).toBeGreaterThan(0);
});

test('logout recarrega o manifest sem reload', async ({ page }) => {
  test.skip(!withToken, 'precisa do manifest da wrapper-api (EXPECT_MANIFEST_TOKEN=1)');
  await page.route(MANIFEST, (route) =>
    route.fulfill({
      json: route.request().headers().authorization ? userManifest : publicManifest,
    }),
  );

  await page.goto('/card');
  const chat = page.getByRole('navigation').locator('a[href="/modules/chat"]');
  await expect(chat.first()).toBeVisible();

  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(chat).toHaveCount(0);
});
