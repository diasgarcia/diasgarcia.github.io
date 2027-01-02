import { expect, Locator, Page } from '@playwright/test';
import { BioSection } from '../sections/bio.section';
import { ContactSection } from '../sections/contact.section';
import { PageBarSection } from '../sections/page-bar.section';

export class HomePage {
  readonly bio: BioSection;
  readonly contact: ContactSection;
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly title: Locator;
  readonly artImage: Locator;
  readonly allProjectsLink: Locator;
  readonly allArticlesLink: Locator;
  readonly footerCopyright: Locator;
  readonly footerSource: Locator;

  constructor(private readonly page: Page) {
    this.bio = new BioSection(page);
    this.contact = new ContactSection(page);
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('home-page');
    this.title = page.getByTestId('home-title');
    this.artImage = page.getByTestId('home-art-image');
    this.allProjectsLink = page.getByTestId('home-projects-view-all');
    this.allArticlesLink = page.getByTestId('home-articles-view-all');
    this.footerCopyright = page.getByTestId('page-footer-copyright');
    this.footerSource = page.getByTestId('page-footer-source');
  }

  async goto(path: '/' | '/pt' = '/'): Promise<void> {
    await this.page.goto(path);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.title).toHaveText('diasgarcia.com');
    await expect(this.footerCopyright).toContainText(`© ${new Date().getFullYear()} Rafael Dias Garcia`);
    await expect(this.footerSource).toBeVisible();
  }

  async expectArtLoaded(): Promise<void> {
    await expect(this.artImage).toBeVisible();
    await expect
      .poll(() =>
        this.artImage.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
      )
      .toBe(true);
  }

  async expectNoHorizontalOverflow(): Promise<void> {
    const overflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  }

  async openLastProjectInGroup(groupId: 'public' | 'cwi' | 'homelab'): Promise<void> {
    await this.page.getByTestId(`home-projects-group-${groupId}`).locator('a').last().click();
  }

  async openArticle(slug: string): Promise<void> {
    await this.page.getByTestId(`article-row-${slug}`).click();
  }

  async openAllProjects(): Promise<void> {
    await this.allProjectsLink.click();
  }

  async openAllArticles(): Promise<void> {
    await this.allArticlesLink.click();
  }
}
