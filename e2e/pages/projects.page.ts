import { expect, Locator, Page } from '@playwright/test';
import { PageBarSection } from '../sections/page-bar.section';

export type ProjectGroupId = 'public' | 'cwi' | 'homelab';

export class ProjectsPage {
  readonly bar: PageBarSection;
  readonly root: Locator;
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.bar = new PageBarSection(page);
    this.root = page.getByTestId('projects-page');
    this.title = page.getByTestId('projects-title');
  }

  async goto(path: '/projects' | '/pt/projetos' = '/projects'): Promise<void> {
    await this.page.goto(path);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.title).toBeVisible();
  }

  async expectGroupExpanded(groupId: ProjectGroupId): Promise<void> {
    const toggle = this.page.getByTestId(`section-projects-${groupId}-toggle`);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }

  async expectGroupCollapsed(groupId: ProjectGroupId): Promise<void> {
    const toggle = this.page.getByTestId(`section-projects-${groupId}-toggle`);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }

  async toggleGroup(groupId: ProjectGroupId): Promise<void> {
    await this.page.getByTestId(`section-projects-${groupId}-toggle`).click();
  }

  async openProjectDetail(id: string): Promise<void> {
    await this.page.getByTestId(`project-detail-trigger-${id}`).click();
  }

  async expectAnchoredProjectVisible(): Promise<void> {
    const projectId = await this.page.evaluate(() => window.location.hash.replace(/^#/, ''));
    expect(projectId).not.toBe('');
    await expect(this.page.getByTestId(`project-entry-${projectId}`)).toBeVisible();
  }

  async expectNoHorizontalOverflow(): Promise<void> {
    const overflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  }
}
