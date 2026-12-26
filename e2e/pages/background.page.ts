import { expect, Locator, Page } from '@playwright/test';
import { PageBarSection } from '../sections/page-bar.section';

export type BackgroundSectionKey = 'experience' | 'education' | 'certificates';

export class BackgroundPage {
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('background-page');
    this.title = page.getByTestId('background-title');
  }

  async goto(path: '/about' | '/pt/trajetoria' = '/about'): Promise<void> {
    await this.page.goto(path);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.title).toBeVisible();
  }

  async expectSectionCollapsed(section: BackgroundSectionKey): Promise<void> {
    const toggle = this.page.getByTestId(`section-background-${section}-toggle`);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }

  async expectSectionExpanded(section: BackgroundSectionKey): Promise<void> {
    const toggle = this.page.getByTestId(`section-background-${section}-toggle`);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }

  async toggleSection(section: BackgroundSectionKey): Promise<void> {
    await this.page.getByTestId(`section-background-${section}-toggle`).click();
  }

  async expectEducationVisible(): Promise<void> {
    await expect(this.page.getByTestId('section-background-education')).toBeVisible();
  }

  async expectNoHorizontalOverflow(): Promise<void> {
    const overflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  }
}
