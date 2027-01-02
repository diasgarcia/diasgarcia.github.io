import { Injectable, inject, signal } from '@angular/core';
import { getProjectById } from '../../data/portfolio';
import { Locale } from '../../models/locale';
import {
  ProjectDocDetail,
  ProjectDocSummary,
  ProjectDocVariant,
  ProjectItem,
} from '../../models/portfolio';
import { FETCH_TOKEN } from '../../tokens/browser.tokens';
import { renderArticleMarkdown } from '../../utils/markdown/markdown-renderer';

@Injectable({ providedIn: 'root' })
export class ProjectsStore {
  private readonly fetchFn = inject(FETCH_TOKEN);

  readonly docs = signal<ProjectDocSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private indexLoaded = false;
  private readonly detailCache = new Map<string, ProjectDocDetail>();
  private readonly pendingDetails = new Map<string, Promise<ProjectDocDetail | null>>();

  async loadIndex(force = false): Promise<ProjectDocSummary[]> {
    if (this.indexLoaded && !force) {
      return this.docs();
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const response = await this.fetchFn('/projetos/projects.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const list = (await response.json()) as ProjectDocSummary[];
      this.docs.set(list);
      this.indexLoaded = true;
      return list;
    } catch {
      this.error.set('load_failed');
      return [];
    } finally {
      this.loading.set(false);
    }
  }

  hasPage(id: string): boolean {
    return this.docs().some((item) => item.id === id);
  }

  getCachedProject(slug: string, locale: Locale = 'en'): ProjectDocDetail | null {
    return this.detailCache.get(`${locale}:${slug}`) ?? null;
  }

  resolveVariant(
    summary: ProjectDocSummary,
    locale: Locale
  ): ProjectDocVariant & { resolvedLocale: Locale } {
    const requested = summary.translations[locale];
    if (requested) {
      return { ...requested, resolvedLocale: locale };
    }
    return { ...summary.translations['pt-BR'], resolvedLocale: 'pt-BR' };
  }

  async loadProject(slug: string, locale: Locale = 'en'): Promise<ProjectDocDetail | null> {
    const cacheKey = `${locale}:${slug}`;
    const cached = this.detailCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const pending = this.pendingDetails.get(cacheKey);
    if (pending) {
      return pending;
    }

    const request = this.fetchProjectDetail(slug, locale, cacheKey).finally(() => {
      this.pendingDetails.delete(cacheKey);
    });
    this.pendingDetails.set(cacheKey, request);
    return request;
  }

  getNeighbors(slug: string): { previous: ProjectItem | null; next: ProjectItem | null } {
    const list = this.docs();
    const index = list.findIndex((item) => item.id === slug);
    if (index === -1) {
      return { previous: null, next: null };
    }
    return {
      previous: index > 0 ? getProjectById(list[index - 1].id) : null,
      next: index < list.length - 1 ? getProjectById(list[index + 1].id) : null,
    };
  }

  private async fetchProjectDetail(
    slug: string,
    locale: Locale,
    cacheKey: string
  ): Promise<ProjectDocDetail | null> {
    const index = await this.loadIndex();
    const summary = index.find((item) => item.id === slug);
    const project = getProjectById(slug);
    if (!summary || !project) {
      return null;
    }

    const variant = this.resolveVariant(summary, locale);
    const response = await this.fetchFn(`/projetos/${variant.file}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const markdown = await response.text();
    const detail: ProjectDocDetail = {
      project,
      context: variant.context,
      file: variant.file,
      ogImage: variant.ogImage,
      articleSlugs: summary.articleSlugs,
      resolvedLocale: variant.resolvedLocale,
      hasEnglish: Boolean(summary.translations.en),
      html: renderArticleMarkdown(markdown, variant.file, locale, '/projetos'),
      markdown,
    };

    this.detailCache.set(cacheKey, detail);
    return detail;
  }
}
