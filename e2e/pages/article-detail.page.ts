import { expect, Locator, Page } from '@playwright/test';
import { PageBarSection } from '../sections/page-bar.section';

export class ArticleDetailPage {
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly document: Locator;
  readonly title: Locator;
  readonly prose: Locator;
  readonly backToList: Locator;
  readonly pagination: Locator;
  readonly comments: Locator;
  readonly notFoundBlock: Locator;
  readonly firstCopyButton: Locator;

  constructor(private readonly page: Page) {
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('article-detail-page');
    this.document = page.getByTestId('article-document');
    this.title = page.getByTestId('article-title');
    this.prose = page.getByTestId('article-prose');
    this.backToList = page.getByTestId('article-back-to-list');
    this.pagination = page.getByTestId('article-pagination');
    this.comments = page.getByTestId('article-comments');
    this.notFoundBlock = page.getByTestId('article-not-found');
    this.firstCopyButton = page.getByTestId('article-code-copy').first();
  }

  async goto(slug: string, locale: 'en' | 'pt-BR' = 'en'): Promise<void> {
    const prefix = locale === 'en' ? '/articles' : '/pt/artigos';
    await this.page.goto(`${prefix}/${slug}`);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.document).toBeVisible();
    await expect(this.title).toBeVisible();
    await expect(this.prose).toBeVisible();
    await expect(this.comments).toBeVisible();
  }

  async expectTitleContains(text: string): Promise<void> {
    await expect(this.title).toContainText(text);
  }

  async copyFirstCodeBlock(expectedCopiedLabel: string): Promise<void> {
    await expect(this.firstCopyButton).toBeVisible();
    await this.firstCopyButton.click();
    await expect(this.firstCopyButton).toHaveText(expectedCopiedLabel);
  }

  async expectPaginationVisible(): Promise<void> {
    await expect(this.pagination).toBeVisible();
  }

  async expectNotFound(): Promise<void> {
    await expect(this.notFoundBlock).toBeVisible();
  }

  async expectNoHorizontalOverflow(): Promise<void> {
    const overflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  }
}
