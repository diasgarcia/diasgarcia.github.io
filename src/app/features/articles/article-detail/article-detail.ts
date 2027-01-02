import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SITE_URL } from '../../../core/data/portfolio';
import { ArticleDetail } from '../../../core/models/article';
import { Locale } from '../../../core/models/locale';
import { ArticlesStore } from '../../../core/services/articles/articles-store';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { SeoService } from '../../../core/services/seo/seo';
import { AdjacentNav, AdjacentNavLink } from '../../../shared/adjacent-nav/adjacent-nav';
import { Icon } from '../../../shared/icon/icon';
import { MarkdownProse } from '../../../shared/markdown-prose/markdown-prose';
import { PageBar } from '../../../shared/page-bar/page-bar';
import { PageFooter } from '../../../shared/page-footer/page-footer';
import { ArticleComments } from '../article-comments/article-comments';
import { ArticleHeader } from '../article-header/article-header';

@Component({
  selector: 'app-article-detail',
  imports: [
    RouterLink,
    Icon,
    AdjacentNav,
    MarkdownProse,
    PageBar,
    PageFooter,
    ArticleHeader,
    ArticleComments,
  ],
  templateUrl: './article-detail.html',
  styleUrl: './article-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleDetailPage {
  readonly slug = input.required<string>();

  protected readonly localeStore = inject(LocaleStore);
  private readonly articlesStore = inject(ArticlesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly article = signal<ArticleDetail | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly loadError = signal(false);

  protected readonly articlesRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos'
  );
  protected readonly enArticleRoute = computed(() => `/articles/${this.slug()}`);
  protected readonly ptArticleRoute = computed(() => `/pt/artigos/${this.slug()}`);

  protected readonly navLinks = computed<{
    previous: AdjacentNavLink | null;
    next: AdjacentNavLink | null;
  }>(() => {
    const { previous, next } = this.articlesStore.getNeighbors(this.slug());
    const locale = this.localeStore.locale();
    const base = this.articlesRoute();
    const toLink = (item: typeof previous): AdjacentNavLink | null =>
      item
        ? {
            title: this.articlesStore.resolveVariant(item, locale).title,
            route: [base, item.id],
          }
        : null;
    return { previous: toLink(previous), next: toLink(next) };
  });

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeLocale = data['locale'] as Locale | undefined;
      if (routeLocale === 'pt-BR' || routeLocale === 'en') {
        this.localeStore.setLocale(routeLocale);
      }
    });

    effect(() => {
      const currentSlug = this.slug();
      const locale = this.localeStore.locale();
      void this.fetchArticle(currentSlug, locale);
    });

    effect(() => {
      const current = this.article();
      const locale = this.localeStore.locale();
      if (!current) {
        return;
      }

      const encodedId = encodeURIComponent(current.id);
      const isEnglish = locale === 'en' && current.hasEnglish;
      const canonicalPath = isEnglish ? `/articles/${encodedId}/` : `/pt/artigos/${encodedId}/`;
      const alternates = current.hasEnglish
        ? [
            { hreflang: 'en', href: `${SITE_URL}/articles/${encodedId}/` },
            { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos/${encodedId}/` },
            { hreflang: 'x-default', href: `${SITE_URL}/articles/${encodedId}/` },
          ]
        : [];
      const imageUrl = current.ogImage
        ? `${SITE_URL}${current.ogImage}`
        : `${SITE_URL}/images/og-card.png`;

      this.seo.update({
        title: `${current.title} — Rafael Dias Garcia`,
        description: current.excerpt,
        path: canonicalPath,
        type: 'article',
        locale: current.resolvedLocale,
        image: imageUrl,
        publishedTime: current.date,
        alternates,
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: current.title,
          description: current.excerpt,
          datePublished: current.date,
          url: `${SITE_URL}${canonicalPath}`,
          image: imageUrl,
          inLanguage: current.resolvedLocale,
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

  protected reload(): void {
    void this.fetchArticle(this.slug(), this.localeStore.locale());
  }

  private async fetchArticle(slug: string, locale: Locale): Promise<void> {
    const cached = this.articlesStore.getCachedArticle(slug, locale);
    if (cached) {
      this.article.set(cached);
      this.loading.set(false);
      this.notFound.set(false);
      this.loadError.set(false);
      this.preloadAlternate(cached, locale);
      return;
    }

    const isSameArticle = this.article()?.id === slug;
    if (!isSameArticle) {
      this.loading.set(true);
    }
    this.notFound.set(false);
    this.loadError.set(false);

    try {
      const detail = await this.articlesStore.loadArticle(slug, locale);
      if (slug !== this.slug() || locale !== this.localeStore.locale()) {
        return;
      }

      if (!detail) {
        this.article.set(null);
        this.notFound.set(true);
        return;
      }

      this.article.set(detail);
      this.preloadAlternate(detail, locale);
    } catch {
      if (slug !== this.slug() || locale !== this.localeStore.locale()) {
        return;
      }
      if (!isSameArticle) {
        this.article.set(null);
        this.loadError.set(true);
      }
    } finally {
      if (slug === this.slug() && locale === this.localeStore.locale()) {
        this.loading.set(false);
      }
    }
  }

  private preloadAlternate(detail: ArticleDetail, currentLocale: Locale): void {
    if (!detail.hasEnglish) {
      return;
    }
    const alternate: Locale = currentLocale === 'en' ? 'pt-BR' : 'en';
    this.articlesStore.preloadArticle(detail.id, alternate);
  }
}
