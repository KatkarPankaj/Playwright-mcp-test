import { Page } from 'playwright';

export class HomePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('https://example.com');
  }

  async title() {
    return await this.page.title();
  }

  async headingText() {
    return await this.page.textContent('h1');
  }
}