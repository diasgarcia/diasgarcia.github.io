import { test as base } from '@playwright/test';
import { MOCK_ARTICLE_MARKDOWN, MOCK_ARTICLES_INDEX } from '../data/articles.data';
import {
  MOCK_PROJECT_MARKDOWN,
  MOCK_PROJECT_PREVIEW_PNG,
  MOCK_PROJECTS_INDEX,
} from '../data/projects.data';
import { ArticleDetailPage } from '../pages/article-detail.page';
import { ArticlesPage } from '../pages/articles.page';
import { BackgroundPage } from '../pages/background.page';
import { HomePage } from '../pages/home.page';
import { NotFoundPage } from '../pages/not-found.page';
import { ProjectDetailPage } from '../pages/project-detail.page';
import { ProjectsPage } from '../pages/projects.page';

interface FrontendFixtures {
  homePage: HomePage;
  projectsPage: ProjectsPage;
  projectDetailPage: ProjectDetailPage;
  backgroundPage: BackgroundPage;
  articlesPage: ArticlesPage;
  articleDetailPage: ArticleDetailPage;
  notFoundPage: NotFoundPage;
}

export const test = base.extend<FrontendFixtures>({
  page: async ({ page }, use) => {
    await page.route('**/artigos/posts.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify(MOCK_ARTICLES_INDEX),
      });
    });

    await page.route('**/artigos/e2e/**', async (route) => {
      const urlPath = new URL(route.request().url()).pathname;
      const key = urlPath.replace(/^\/artigos\//, '');
      const markdown = MOCK_ARTICLE_MARKDOWN[key];
      if (!markdown) {
        await route.fulfill({ status: 404, body: 'Not Found' });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'text/markdown; charset=utf-8',
        body: markdown,
      });
    });

    await page.route('**/projetos/projects.json', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify(MOCK_PROJECTS_INDEX),
      });
    });

    await page.route('**/projetos/e2e/**', async (route) => {
      const urlPath = new URL(route.request().url()).pathname;
      if (urlPath.endsWith('.png')) {
        await route.fulfill({
          status: 200,
          contentType: 'image/png',
          body: MOCK_PROJECT_PREVIEW_PNG,
        });
        return;
      }
      const key = urlPath.replace(/^\/projetos\//, '');
      const markdown = MOCK_PROJECT_MARKDOWN[key];
      if (!markdown) {
        await route.fulfill({ status: 404, body: 'Not Found' });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'text/markdown; charset=utf-8',
        body: markdown,
      });
    });

    await page.route('https://formspree.io/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.route('https://static.cloudflareinsights.com/**', (route) => route.abort());
    await page.route('https://cloudflareinsights.com/**', (route) => route.abort());
    await page.route('https://giscus.app/**', (route) => route.abort());

    await use(page);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  projectsPage: async ({ page }, use) => {
    await use(new ProjectsPage(page));
  },

  projectDetailPage: async ({ page }, use) => {
    await use(new ProjectDetailPage(page));
  },

  backgroundPage: async ({ page }, use) => {
    await use(new BackgroundPage(page));
  },

  articlesPage: async ({ page }, use) => {
    await use(new ArticlesPage(page));
  },

  articleDetailPage: async ({ page }, use) => {
    await use(new ArticleDetailPage(page));
  },

  notFoundPage: async ({ page }, use) => {
    await use(new NotFoundPage(page));
  },
});

export { expect } from '@playwright/test';
