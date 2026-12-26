import { expect, Locator, Page } from '@playwright/test';
import { PageBarSection } from '../sections/page-bar.section';

export class NotFoundPage {
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly title: Locator;
  readonly body: Locator;
  readonly homeLink: Locator;
  readonly projectsLink: Locator;
  readonly articlesLink: Locator;

  constructor(private readonly page: Page) {
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('not-found-page');
    this.title = page.getByTestId('not-found-title');
    this.body = page.getByTestId('not-found-body');
    this.homeLink = page.getByTestId('not-found-home');
    this.projectsLink = page.getByTestId('not-found-projects');
    this.articlesLink = page.getByTestId('not-found-articles');
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async expectLoaded(expectedTitle: string): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.title).toHaveText(expectedTitle);
    await expect(this.body).toBeVisible();
    await expect(this.homeLink).toBeVisible();
    await expect(this.projectsLink).toBeVisible();
    await expect(this.articlesLink).toBeVisible();
  }

  async expectNoIndex(): Promise<void> {
    await expect(this.page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, follow'
    );
  }

  async returnHome(): Promise<void> {
    await this.homeLink.click();
  }
}
