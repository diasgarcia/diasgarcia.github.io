import { expect, Locator, Page } from '@playwright/test';

export class PageBarSection {
  readonly homeLink: Locator;
  readonly enButton: Locator;
  readonly ptButton: Locator;
  readonly themeToggle: Locator;

  constructor(private readonly page: Page) {
    this.homeLink = page.getByTestId('page-bar-home');
    this.enButton = page.getByTestId('locale-switch-en');
    this.ptButton = page.getByTestId('locale-switch-pt');
    this.themeToggle = page.getByTestId('theme-toggle');
  }

  async goHome(): Promise<void> {
    await this.homeLink.click();
  }

  async switchToEnglish(): Promise<void> {
    await this.enButton.click();
  }

  async switchToPortuguese(): Promise<void> {
    await this.ptButton.click();
  }

  async toggleTheme(): Promise<void> {
    await this.themeToggle.click();
  }

  async expectLocale(locale: 'en' | 'pt-BR'): Promise<void> {
    await expect(this.page.locator('html')).toHaveAttribute('lang', locale);
    const activeButton = locale === 'en' ? this.enButton : this.ptButton;
    await expect(activeButton).toHaveAttribute('aria-pressed', 'true');
  }

  async expectTheme(theme: 'dark' | 'light'): Promise<void> {
    await expect(this.page.locator('html')).toHaveAttribute('data-theme', theme);
  }
}
