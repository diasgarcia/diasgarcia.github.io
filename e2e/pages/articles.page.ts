import { expect, Locator, Page } from '@playwright/test';
import { PageBarSection } from '../sections/page-bar.section';

export class ArticlesPage {
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly title: Locator;
  readonly list: Locator;

  constructor(private readonly page: Page) {
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('articles-page');
    this.title = page.getByTestId('articles-title');
    this.list = page.getByTestId('articles-list');
  }

  async goto(path: '/articles' | '/pt/artigos' = '/articles'): Promise<void> {
    await this.page.goto(path);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.title).toBeVisible();
    await expect(this.list).toBeVisible();
  }

  async openArticle(slug: string): Promise<void> {
    await this.page.getByTestId(`article-row-${slug}`).click();
  }

  async expectNoHorizontalOverflow(): Promise<void> {
    const overflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  }
}
