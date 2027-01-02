import { expect, Locator, Page } from '@playwright/test';
import { PageBarSection } from '../sections/page-bar.section';

export class ProjectDetailPage {
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly document: Locator;
  readonly title: Locator;
  readonly meta: Locator;
  readonly prose: Locator;
  readonly showcaseImg: Locator;
  readonly lightbox: Locator;
  readonly relatedArticles: Locator;
  readonly pagination: Locator;
  readonly nextLink: Locator;
  readonly notFound: Locator;
  readonly firstCopyButton: Locator;

  constructor(private readonly page: Page) {
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('project-detail-page');
    this.document = page.getByTestId('project-document');
    this.title = page.getByTestId('project-detail-title');
    this.meta = page.getByTestId('project-detail-meta');
    this.prose = page.getByTestId('project-prose');
    this.showcaseImg = page.locator('[data-testid="project-prose"] img').first();
    this.lightbox = page.getByTestId('project-lightbox');
    this.relatedArticles = page.getByTestId('project-related-articles');
    this.pagination = page.getByTestId('project-pagination');
    this.nextLink = page.getByTestId('project-pagination-next');
    this.notFound = page.getByTestId('project-not-found');
    this.firstCopyButton = page.getByTestId('article-code-copy').first();
  }

  async goto(slug: string, locale: 'en' | 'pt-BR' = 'en'): Promise<void> {
    const prefix = locale === 'en' ? '/projects' : '/pt/projetos';
    await this.page.goto(`${prefix}/${slug}`);
  }

  async expectLoaded(expectedName: string, options: { withImage?: boolean } = {}): Promise<void> {
    await expect(this.document).toBeVisible();
    await expect(this.title).toContainText(expectedName);
    await expect(this.prose).toBeVisible();
    if (options.withImage) {
      await expect(this.showcaseImg).toBeVisible();
      await expect
        .poll(() =>
          this.showcaseImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
        )
        .toBe(true);
    }
  }

  async expectMetaText(expectedText: string): Promise<void> {
    await expect(this.meta).toHaveText(expectedText);
  }

  async expectRelatedArticlesContain(expectedTitle: string): Promise<void> {
    await expect(this.relatedArticles).toBeVisible();
    await expect(this.relatedArticles).toContainText(expectedTitle);
  }

  async expectPaginationVisible(): Promise<void> {
    await expect(this.pagination).toBeVisible();
  }

  async openNextProject(): Promise<void> {
    await expect(this.nextLink).toBeVisible();
    await this.nextLink.click();
  }

  async copyFirstCodeBlock(expectedCopiedLabel: string): Promise<void> {
    await expect(this.firstCopyButton).toBeVisible();
    await this.firstCopyButton.click();
    await expect(this.firstCopyButton).toHaveText(expectedCopiedLabel);
  }

  async openAndCloseLightbox(): Promise<void> {
    await this.showcaseImg.click();
    await expect(this.lightbox).toBeVisible();
    await this.page.keyboard.press('Escape');
    await expect(this.lightbox).toBeHidden();
  }

  async expectNotFound(): Promise<void> {
    await expect(this.notFound).toBeVisible();
  }

  async expectNoHorizontalOverflow(): Promise<void> {
    const overflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  }
}
