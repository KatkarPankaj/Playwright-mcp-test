import { Page } from 'playwright';

export class GooglePage {
  constructor(private page: Page) {}

  async goto() {
    // Use /ncr to reduce locale redirects and increase consistency
    await this.page.goto('https://www.google.com/ncr');
  }

  async acceptConsentIfPresent() {
    const consentBtn = this.page.locator('button:has-text("I agree"), button:has-text("Accept all"), button:has-text("Accept"), button:has-text("Agree")');
    if (await consentBtn.count()) {
      await consentBtn.first().click().catch(() => {});
    }
  }

  async search(query: string) {
    const selectors = [
      'input[name="q"]',
      'input[aria-label="Search"]',
      'input[title="Search"]',
      'textarea[aria-label="Search"]'
    ];
    for (const sel of selectors) {
      const loc = this.page.locator(sel);
      try {
        await loc.first().waitFor({ state: 'visible', timeout: 5000 });
        await loc.first().fill(query);
        await loc.first().press('Enter');
        await this.page.waitForSelector('h3', { timeout: 15000 });
        return;
      } catch {
        // try next selector
      }
    }
    throw new Error('Search input not found');
  }

  async hasResultWithText(text: string) {
    try {
      const locator = this.page.locator(`h3:has-text("${text}")`);
      return await locator.first().isVisible();
    } catch {
      return false;
    }
  }
}
