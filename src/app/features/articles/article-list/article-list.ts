import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { SITE_URL } from '../../../core/data/portfolio';
import { Locale } from '../../../core/models/locale';
import { ArticlesStore } from '../../../core/services/articles/articles-store';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { SeoService } from '../../../core/services/seo/seo';
import { PageBar } from '../../../shared/page-bar/page-bar';
import { PageFooter } from '../../../shared/page-footer/page-footer';
import { ArticleRow } from '../article-row/article-row';

@Component({
  selector: 'app-article-list',
  imports: [PageBar, PageFooter, ArticleRow],
  templateUrl: './article-list.html',
  styleUrl: './article-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleList {
  protected readonly articlesStore = inject(ArticlesStore);
  protected readonly localeStore = inject(LocaleStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeLocale = data['locale'] as Locale | undefined;
      if (routeLocale === 'pt-BR' || routeLocale === 'en') {
        this.localeStore.setLocale(routeLocale);
      }
    });

    void this.articlesStore.loadIndex();

    effect(() => {
      const locale = this.localeStore.locale();
      const copy = this.localeStore.copy();
      const path = locale === 'en' ? '/articles/' : '/pt/artigos/';

      this.seo.update({
        title: copy.seo.articlesTitle,
        description: copy.seo.articlesDescription,
        path,
        type: 'website',
        locale,
        alternates: [
          { hreflang: 'en', href: `${SITE_URL}/articles/` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos/` },
          { hreflang: 'x-default', href: `${SITE_URL}/articles/` },
        ],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: copy.seo.articlesTitle,
          description: copy.seo.articlesDescription,
          url: `${SITE_URL}${path}`,
          inLanguage: locale,
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Rafael Dias Garcia',
            url: `${SITE_URL}/`,
          },
        },
      });
    });
  }
}
