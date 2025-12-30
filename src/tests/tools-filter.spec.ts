import { test, expect } from '@playwright/test';
import { ToolsPage } from '../pom/tools.page';

// Make a bit more time available for network/slow responses
test.setTimeout(60000);

test('filter tools by category (Hand Tools)', async ({ page }) => {
  const tools = new ToolsPage(page);
  await tools.goto();

  const before = await tools.allProductHrefs();
  expect(before.length).toBeGreaterThan(0);

  // Apply a category filter — common visible label is 'Hand Tools'
  await tools.applyCategory('Hand Tools');
  const after = await tools.allProductHrefs();

  // There should be at least one product and not more than before
  expect(after.length).toBeGreaterThan(0);
  expect(after.length).toBeLessThanOrEqual(before.length);

  // Verify the filter shows as checked
  expect(await tools.isFilterChecked('Hand Tools')).toBeTruthy();
});

test('filter tools by brand (ForgeFlex Tools)', async ({ page }) => {
  const tools = new ToolsPage(page);
  await tools.goto();

  const before = await tools.allProductHrefs();
  expect(before.length).toBeGreaterThan(0);

  // Apply a brand filter. Example brand present in product pages: 'ForgeFlex Tools'
  await tools.applyBrand('ForgeFlex Tools');
  const after = await tools.allProductHrefs();

  expect(after.length).toBeGreaterThan(0);
  expect(after.length).toBeLessThanOrEqual(before.length);

  // Verify the filter shows as checked
  expect(await tools.isFilterChecked('ForgeFlex Tools')).toBeTruthy();
});