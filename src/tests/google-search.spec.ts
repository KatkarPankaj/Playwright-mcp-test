import { test, expect } from '@playwright/test';
import { GooglePage } from '../pom/google.page';

// Increase timeout for occasional slow page loads/consent flows
test.setTimeout(60000);

test('navigate to google.com and search for Pankaj Katkar (POM)', async ({ page }) => {
  const google = new GooglePage(page);
  await google.goto();
  await google.acceptConsentIfPresent();
  await google.search('Pankaj Katkar');
  const found = await google.hasResultWithText('Pankaj');
  expect(found).toBeTruthy();
});
