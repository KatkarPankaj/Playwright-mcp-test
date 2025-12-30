import { Page } from 'playwright';

export class ToolsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('https://practicesoftwaretesting.com/');
    await this.page.waitForLoadState('networkidle');
  }

  productLocator() {
    // Product links use /product/<id>
    return this.page.locator('a[href*="/product/"]');
  }

  async allProductHrefs(): Promise<string[]> {
    const loc = this.productLocator();
    const count = await loc.count();
    const hrefs: string[] = [];
    for (let i = 0; i < count; i++) {
      const h = await loc.nth(i).getAttribute('href');
      if (h) hrefs.push(h);
    }
    return hrefs;
  }

  async applyCategory(name: string) {
    // Try role-based checkbox first
    const checkbox = this.page.getByRole('checkbox', { name, exact: false });
    if (await checkbox.count()) {
      await checkbox.first().click();
      await this.page.waitForLoadState('networkidle');
      await this.productLocator().first().waitFor({ state: 'visible', timeout: 15000 });
      return;
    }

    // Fallback: click the label text
    const label = this.page.locator(`label:has-text("${name}")`);
    if (await label.count()) {
      await label.first().click();
      await this.page.waitForLoadState('networkidle');
      await this.productLocator().first().waitFor({ state: 'visible', timeout: 15000 });
      return;
    }

    throw new Error(`Category filter '${name}' not found`);
  }

  async applyBrand(name: string) {
    const checkbox = this.page.getByRole('checkbox', { name, exact: false });
    if (await checkbox.count()) {
      await checkbox.first().click();
      await this.page.waitForLoadState('networkidle');
      await this.productLocator().first().waitFor({ state: 'visible', timeout: 15000 });
      return;
    }

    const label = this.page.locator(`label:has-text("${name}")`);
    if (await label.count()) {
      await label.first().click();
      await this.page.waitForLoadState('networkidle');
      await this.productLocator().first().waitFor({ state: 'visible', timeout: 15000 });
      return;
    }

    throw new Error(`Brand filter '${name}' not found`);
  }

  async isFilterChecked(name: string) {
    const checkbox = this.page.getByRole('checkbox', { name, exact: false });
    if (await checkbox.count()) return await checkbox.first().isChecked();
    const input = this.page.locator(`label:has-text("${name}") input[type="checkbox"]`);
    if (await input.count()) return await input.first().isChecked();
    throw new Error(`Filter '${name}' not found`);
  }
}