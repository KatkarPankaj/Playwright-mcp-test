import { test, expect } from '@playwright/test';
import { HomePage } from '../pom/home.page';

test('direct Playwright POM example', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await expect(page).toHaveTitle(/Example Domain/);
  const h = await home.headingText();
  expect(h).toBeTruthy();
});