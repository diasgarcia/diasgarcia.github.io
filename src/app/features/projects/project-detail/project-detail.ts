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
import { ArticleSummary } from '../../../core/models/article';
import { Locale } from '../../../core/models/locale';
import { ProjectDocDetail } from '../../../core/models/portfolio';
import { ArticlesStore } from '../../../core/services/articles/articles-store';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { ProjectsStore } from '../../../core/services/projects/projects-store';
import { SeoService } from '../../../core/services/seo/seo';
import { AdjacentNav, AdjacentNavLink } from '../../../shared/adjacent-nav/adjacent-nav';
import { Icon } from '../../../shared/icon/icon';
import { MarkdownProse } from '../../../shared/markdown-prose/markdown-prose';
import { PageBar } from '../../../shared/page-bar/page-bar';
import { PageFooter } from '../../../shared/page-footer/page-footer';
import { ArticleRow } from '../../articles/article-row/article-row';
import { ProjectHeader } from './project-header/project-header';

@Component({
  selector: 'app-project-detail',
  imports: [
    RouterLink,
    Icon,
    AdjacentNav,
    MarkdownProse,
    PageBar,
    PageFooter,
    ArticleRow,
    ProjectHeader,
  ],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailPage {
  readonly slug = input.required<string>();

  protected readonly localeStore = inject(LocaleStore);
  private readonly projectsStore = inject(ProjectsStore);
  private readonly articlesStore = inject(ArticlesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly detail = signal<ProjectDocDetail | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly loadError = signal(false);

  protected readonly projectsRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos'
  );
  protected readonly enRoute = computed(() => `/projects/${this.slug()}`);
  protected readonly ptRoute = computed(() => `/pt/projetos/${this.slug()}`);

  protected readonly navLinks = computed<{
    previous: AdjacentNavLink | null;
    next: AdjacentNavLink | null;
  }>(() => {
    const { previous, next } = this.projectsStore.getNeighbors(this.slug());
    const base = this.projectsRoute();
    const toLink = (item: typeof previous): AdjacentNavLink | null =>
      item ? { title: this.localeStore.text(item.name), route: [base, item.id] } : null;
    return { previous: toLink(previous), next: toLink(next) };
  });

  protected readonly relatedArticles = computed<ArticleSummary[]>(() => {
    const current = this.detail();
    if (!current || current.articleSlugs.length === 0) {
      return [];
    }
    const all = this.articlesStore.articles();
    return current.articleSlugs
      .map((articleSlug) => all.find((item) => item.id === articleSlug))
      .filter((item): item is ArticleSummary => Boolean(item));
  });

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeLocale = data['locale'] as Locale | undefined;
      if (routeLocale === 'pt-BR' || routeLocale === 'en') {
        this.localeStore.setLocale(routeLocale);
      }
    });

    void this.articlesStore.loadIndex();

    effect(() => {
      const currentSlug = this.slug();
      const locale = this.localeStore.locale();
      void this.fetchProject(currentSlug, locale);
    });

    effect(() => {
      const current = this.detail();
      const locale = this.localeStore.locale();
      if (!current) {
        return;
      }

      const encodedSlug = encodeURIComponent(current.project.id);
      const name = this.localeStore.text(current.project.name);
      const summary = this.localeStore.text(current.project.summary);
      const canonicalPath =
        locale === 'en' ? `/projects/${encodedSlug}/` : `/pt/projetos/${encodedSlug}/`;
      const imageUrl = current.ogImage
        ? `${SITE_URL}${current.ogImage}`
        : `${SITE_URL}/images/og-card.png`;

      this.seo.update({
        title: `${name} — Rafael Dias Garcia`,
        description: summary,
        path: canonicalPath,
        type: 'website',
        locale: current.resolvedLocale,
        image: imageUrl,
        alternates: [
          { hreflang: 'en', href: `${SITE_URL}/projects/${encodedSlug}/` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt/projetos/${encodedSlug}/` },
          { hreflang: 'x-default', href: `${SITE_URL}/projects/${encodedSlug}/` },
        ],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': current.project.kind === 'homelab' ? 'CreativeWork' : 'SoftwareApplication',
          name,
          description: summary,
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
    void this.fetchProject(this.slug(), this.localeStore.locale());
  }

  private async fetchProject(slug: string, locale: Locale): Promise<void> {
    const cached = this.projectsStore.getCachedProject(slug, locale);
    if (cached) {
      this.detail.set(cached);
      this.loading.set(false);
      this.notFound.set(false);
      this.loadError.set(false);
      return;
    }

    const keepingSameProject = this.detail()?.project.id === slug;
    if (!keepingSameProject) {
      this.loading.set(true);
      this.detail.set(null);
    }
    this.notFound.set(false);
    this.loadError.set(false);

    try {
      const loaded = await this.projectsStore.loadProject(slug, locale);
      if (this.slug() !== slug || this.localeStore.locale() !== locale) {
        return;
      }

      if (!loaded) {
        this.detail.set(null);
        this.notFound.set(true);
        const copy = this.localeStore.copy().projects;
        const missingPath =
          locale === 'en'
            ? `/projects/${encodeURIComponent(slug)}/`
            : `/pt/projetos/${encodeURIComponent(slug)}/`;
        this.seo.update({
          title: `${copy.notFoundTitle} — Rafael Dias Garcia`,
          description: copy.notFoundBody,
          path: missingPath,
          type: 'website',
          locale,
          robots: 'noindex, follow',
        });
        return;
      }

      this.detail.set(loaded);
    } catch {
      if (this.slug() === slug) {
        this.loadError.set(true);
      }
    } finally {
      if (this.slug() === slug && this.localeStore.locale() === locale) {
        this.loading.set(false);
      }
    }
  }
}
