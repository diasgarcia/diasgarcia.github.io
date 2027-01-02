import { MOCK_ARTICLE_DATA, MOCK_CONTACT_DATA } from '../data/articles.data';
import { MOCK_PROJECT_DATA } from '../data/projects.data';
import { test } from '../fixtures/frontend.fixture';

test.describe('Portfólio', () => {
  test(
    'deve percorrer jornada em inglês no tema claro por bio, projetos, artigos e artigo inexistente @e2e',
    async ({ homePage, projectsPage, projectDetailPage, articlesPage, articleDetailPage }) => {
      await homePage.goto('/');
      await homePage.expectLoaded();
      await homePage.expectArtLoaded();
      await homePage.expectNoHorizontalOverflow();
      await homePage.bar.expectLocale('en');
      await homePage.bar.expectTheme('dark');
      await homePage.bio.expectMode('short');
      await homePage.bio.expectSubtleLinksVisible();

      await homePage.bar.toggleTheme();
      await homePage.bar.expectTheme('light');
      await homePage.bio.switchToLong();
      await homePage.bio.expectMode('long');

      await homePage.openLastProjectInGroup('cwi');
      await projectsPage.expectLoaded();
      await projectsPage.expectNoHorizontalOverflow();
      await projectsPage.bar.expectLocale('en');
      await projectsPage.bar.expectTheme('light');
      await projectsPage.expectGroupExpanded('cwi');
      await projectsPage.expectAnchoredProjectVisible();
      await projectsPage.expectGroupCollapsed('public');
      await projectsPage.toggleGroup('public');
      await projectsPage.expectGroupExpanded('public');
      await projectsPage.openProjectDetail(MOCK_PROJECT_DATA.primarySlug);
      await projectDetailPage.expectLoaded(MOCK_PROJECT_DATA.primaryName, { withImage: true });
      await projectDetailPage.expectNoHorizontalOverflow();
      await projectDetailPage.openAndCloseLightbox();
      await projectDetailPage.copyFirstCodeBlock('Copied');
      await projectDetailPage.expectRelatedArticlesContain(MOCK_ARTICLE_DATA.primaryTitleEn);
      await projectDetailPage.expectPaginationVisible();
      await projectDetailPage.openNextProject();
      await projectDetailPage.expectLoaded(MOCK_PROJECT_DATA.cwiName);
      await projectDetailPage.expectMetaText(MOCK_PROJECT_DATA.cwiContextEn);
      await projectDetailPage.bar.switchToPortuguese();
      await projectDetailPage.bar.expectLocale('pt-BR');
      await projectDetailPage.expectMetaText(MOCK_PROJECT_DATA.cwiContextPt);
      await projectDetailPage.bar.switchToEnglish();
      await projectDetailPage.bar.expectLocale('en');
      await projectDetailPage.goto(MOCK_PROJECT_DATA.missingSlug, 'en');
      await projectDetailPage.expectNotFound();
      await projectDetailPage.bar.goHome();
      await homePage.expectLoaded();

      await homePage.openAllArticles();
      await articlesPage.expectLoaded();
      await articlesPage.expectNoHorizontalOverflow();
      await articlesPage.openArticle(MOCK_ARTICLE_DATA.primarySlug);
      await articleDetailPage.expectLoaded();
      await articleDetailPage.expectNoHorizontalOverflow();
      await articleDetailPage.expectTitleContains(MOCK_ARTICLE_DATA.primaryTitleEn);
      await articleDetailPage.expectPaginationVisible();
      await articleDetailPage.copyFirstCodeBlock('Copied');

      await articleDetailPage.goto(MOCK_ARTICLE_DATA.missingSlug, 'en');
      await articleDetailPage.expectNotFound();
    }
  );

  test(
    'deve percorrer jornada em português no tema escuro por contato, trajetória, troca de idioma e 404 @e2e',
    async ({ homePage, backgroundPage, articleDetailPage, notFoundPage }) => {
      await homePage.goto('/pt');
      await homePage.expectLoaded();
      await homePage.expectNoHorizontalOverflow();
      await homePage.bar.expectLocale('pt-BR');
      await homePage.bar.expectTheme('dark');

      await homePage.bio.switchToLong();
      await homePage.bio.expectMode('long');
      await homePage.bar.switchToEnglish();
      await homePage.bar.expectLocale('en');
      await homePage.bio.expectMode('long');
      await homePage.bar.switchToPortuguese();
      await homePage.bar.expectLocale('pt-BR');
      await homePage.bio.switchToShort();
      await homePage.bio.expectMode('short');

      await homePage.contact.openForm();
      await homePage.contact.submitMessage(MOCK_CONTACT_DATA.email, MOCK_CONTACT_DATA.message);
      await homePage.contact.expectSuccess();
      await homePage.contact.resetForm();

      await homePage.bio.openBackground();
      await backgroundPage.expectLoaded();
      await backgroundPage.expectNoHorizontalOverflow();
      await backgroundPage.bar.expectLocale('pt-BR');
      await backgroundPage.expectEducationVisible();
      await backgroundPage.expectSectionCollapsed('experience');
      await backgroundPage.toggleSection('experience');
      await backgroundPage.expectSectionExpanded('experience');
      await backgroundPage.expectSectionCollapsed('certificates');
      await backgroundPage.toggleSection('certificates');
      await backgroundPage.expectSectionExpanded('certificates');
      await backgroundPage.bar.goHome();
      await homePage.expectLoaded();

      await homePage.openArticle(MOCK_ARTICLE_DATA.primarySlug);
      await articleDetailPage.expectLoaded();
      await articleDetailPage.expectTitleContains(MOCK_ARTICLE_DATA.primaryTitlePt);
      await articleDetailPage.copyFirstCodeBlock('Copiado');
      await articleDetailPage.bar.switchToEnglish();
      await articleDetailPage.bar.expectLocale('en');
      await articleDetailPage.expectTitleContains(MOCK_ARTICLE_DATA.primaryTitleEn);

      await notFoundPage.goto(MOCK_ARTICLE_DATA.missingRoutePt);
      await notFoundPage.expectLoaded('Página não encontrada');
      await notFoundPage.expectNoIndex();
      await notFoundPage.returnHome();
      await homePage.expectLoaded();
      await homePage.bar.expectLocale('pt-BR');
    }
  );
});
