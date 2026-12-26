import { expect, Locator, Page } from '@playwright/test';

export class BioSection {
  readonly root: Locator;
  readonly shortToggle: Locator;
  readonly longToggle: Locator;
  readonly shortProse: Locator;
  readonly longProse: Locator;
  readonly cwiLink: Locator;
  readonly unifioLink: Locator;
  readonly cnpqLink: Locator;
  readonly techSkillsLink: Locator;
  readonly projectsNavLink: Locator;
  readonly aboutNavLink: Locator;
  readonly articlesNavLink: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('home-bio');
    this.shortToggle = page.getByTestId('bio-toggle-short');
    this.longToggle = page.getByTestId('bio-toggle-long');
    this.shortProse = page.getByTestId('bio-content-short');
    this.longProse = page.getByTestId('bio-content-long');
    this.cwiLink = page.getByTestId('bio-link-cwi');
    this.unifioLink = page.getByTestId('bio-link-unifio');
    this.cnpqLink = page.getByTestId('bio-link-cnpq');
    this.techSkillsLink = page.getByTestId('bio-link-tech-skills');
    this.projectsNavLink = page.getByTestId('bio-nav-projects');
    this.aboutNavLink = page.getByTestId('bio-nav-about');
    this.articlesNavLink = page.getByTestId('bio-nav-articles');
  }

  async switchToLong(): Promise<void> {
    await this.longToggle.click();
  }

  async switchToShort(): Promise<void> {
    await this.shortToggle.click();
  }

  async expectMode(mode: 'short' | 'long'): Promise<void> {
    if (mode === 'long') {
      await expect(this.longToggle).toHaveAttribute('aria-pressed', 'true');
      await expect(this.longProse).toBeVisible();
      return;
    }

    await expect(this.shortToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(this.shortProse).toBeVisible();
  }

  async expectSubtleLinksVisible(): Promise<void> {
    await expect(this.cwiLink).toBeVisible();
    await expect(this.unifioLink).toBeVisible();
    await expect(this.cnpqLink).toBeVisible();
    await expect(this.techSkillsLink).toBeVisible();
  }

  async openBackground(): Promise<void> {
    await this.aboutNavLink.click();
  }

  async openArticles(): Promise<void> {
    await this.articlesNavLink.click();
  }
}
