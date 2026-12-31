import { Injectable, inject, signal } from '@angular/core';
import { ArticleDetail, ArticleSummary, ArticleVariant } from '../../models/article';
import { Locale } from '../../models/locale';
import { FETCH_TOKEN } from '../../tokens/browser.tokens';
import { renderArticleMarkdown } from '../../utils/markdown/markdown-renderer';

@Injectable({ providedIn: 'root' })
export class ArticlesStore {
  private readonly fetchFn = inject(FETCH_TOKEN);

  readonly articles = signal<ArticleSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private indexLoaded = false;
  private readonly detailCache = new Map<string, ArticleDetail>();
  private readonly pendingDetails = new Map<string, Promise<ArticleDetail | null>>();

  async loadIndex(force = false): Promise<ArticleSummary[]> {
    if (this.indexLoaded && !force) {
      return this.articles();
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const response = await this.fetchFn('/artigos/posts.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const list = (await response.json()) as ArticleSummary[];
      this.articles.set(list);
      this.indexLoaded = true;
      return list;
    } catch {
      this.error.set('load_failed');
      return [];
    } finally {
      this.loading.set(false);
    }
  }

  resolveVariant(summary: ArticleSummary, locale: Locale): ArticleVariant & { resolvedLocale: Locale } {
    const requested = summary.translations?.[locale];
    if (requested) {
      return { ...requested, resolvedLocale: locale };
    }
    const ptFallback = summary.translations?.['pt-BR'];
    if (ptFallback) {
      return { ...ptFallback, resolvedLocale: 'pt-BR' };
    }
    return {
      title: summary.title,
      excerpt: summary.excerpt,
      file: summary.file,
      readingMinutes: summary.readingMinutes,
      ogImage: summary.ogImage,
      resolvedLocale: 'pt-BR',
    };
  }

  getCachedArticle(slug: string, locale: Locale = 'en'): ArticleDetail | null {
    return this.detailCache.get(`${locale}:${slug}`) ?? null;
  }

  preloadArticle(slug: string, locale: Locale): void {
    const cacheKey = `${locale}:${slug}`;
    if (this.detailCache.has(cacheKey) || this.pendingDetails.has(cacheKey)) {
      return;
    }
    void this.loadArticle(slug, locale).catch(() => undefined);
  }

  async loadArticle(slug: string, locale: Locale = 'en'): Promise<ArticleDetail | null> {
    const cacheKey = `${locale}:${slug}`;
    const cached = this.detailCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const pending = this.pendingDetails.get(cacheKey);
    if (pending) {
      return pending;
    }

    const request = this.fetchArticleDetail(slug, locale, cacheKey).finally(() => {
      this.pendingDetails.delete(cacheKey);
    });
    this.pendingDetails.set(cacheKey, request);
    return request;
  }

  private async fetchArticleDetail(
    slug: string,
    locale: Locale,
    cacheKey: string
  ): Promise<ArticleDetail | null> {
    const index = await this.loadIndex();
    const summary = index.find((item) => item.id === slug);
    if (!summary) {
      return null;
    }

    const variant = this.resolveVariant(summary, locale);
    const response = await this.fetchFn(`/artigos/${variant.file}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const markdown = await response.text();
    const detail: ArticleDetail = {
      id: summary.id,
      date: summary.date,
      title: variant.title,
      excerpt: variant.excerpt,
      file: variant.file,
      readingMinutes: variant.readingMinutes,
      ogImage: variant.ogImage,
      resolvedLocale: variant.resolvedLocale,
      hasEnglish: Boolean(summary.translations?.en),
      html: renderArticleMarkdown(markdown, variant.file, locale),
      markdown,
    };

    this.detailCache.set(cacheKey, detail);
    return detail;
  }

  getNeighbors(slug: string): { previous: ArticleSummary | null; next: ArticleSummary | null } {
    const list = this.articles();
    const currentIndex = list.findIndex((item) => item.id === slug);
    if (currentIndex === -1) {
      return { previous: null, next: null };
    }

    return {
      next: currentIndex > 0 ? list[currentIndex - 1] : null,
      previous: currentIndex < list.length - 1 ? list[currentIndex + 1] : null,
    };
  }
}
