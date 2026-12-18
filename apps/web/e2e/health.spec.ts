import { expect, test } from '@playwright/test';

test('system overview renders both service cards', async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.endsWith('/api/v1/health')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'UP',
          service: url.includes('/ai-api/') ? 'ai-runtime' : 'business-api',
          version: url.includes('/ai-api/') ? '0.1.0' : '0.1.0-SNAPSHOT',
          timestamp: '2026-12-18T00:00:00Z',
        }),
      });
    }
    return route.continue();
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sentinel AI Service' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '工程底座状态' })).toBeVisible();
  await expect(page.getByText('business-api', { exact: true })).toBeVisible();
  await expect(page.getByText('ai-runtime', { exact: true })).toBeVisible();
});
