import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CWI_WORK, PUBLIC_PROJECTS, SITE_URL } from '../../core/data/portfolio';
import { Locale } from '../../core/models/locale';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { ProjectsStore } from '../../core/services/projects/projects-store';
import { SeoService } from '../../core/services/seo/seo';
import { CollapsibleSection } from '../../shared/collapsible-section/collapsible-section';
import { PageBar } from '../../shared/page-bar/page-bar';
import { PageFooter } from '../../shared/page-footer/page-footer';
import { ProjectEntry, ProjectEntryData } from './project-entry/project-entry';

type ProjectGroupId = 'cwi' | 'public' | 'homelab';
type ProjectGroupLabelKey = 'filterCwi' | 'filterPublic' | 'filterHomelab';

interface ProjectGroup {
  id: ProjectGroupId;
  labelKey: ProjectGroupLabelKey;
  items: ProjectEntryData[];
}

@Component({
  selector: 'app-projects',
  imports: [CollapsibleSection, PageBar, PageFooter, ProjectEntry],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsPage {
  protected readonly localeStore = inject(LocaleStore);
  private readonly projectsStore = inject(ProjectsStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly visibleCount = 2;

  protected readonly groups = computed<ProjectGroup[]>(() => {
    const docIds = new Set(this.projectsStore.docs().map((item) => item.id));
    return [
      {
        id: 'public',
        labelKey: 'filterPublic',
        items: PUBLIC_PROJECTS.filter((item) => item.kind === 'public').map((item) => ({
          id: item.id,
          name: item.name,
          icon: item.icon,
          meta: { 'pt-BR': item.year ?? '', en: item.year ?? '' },
          summary: item.summary,
          stack: item.stack,
          links: item.links,
          hasDetailPage: docIds.has(item.id),
        })),
      },
      {
        id: 'cwi',
        labelKey: 'filterCwi',
        items: CWI_WORK.map((item) => ({
          id: item.id,
          name: item.name,
          meta: item.role,
          summary: item.summary,
          stack: item.stack,
          links: [],
          hasDetailPage: docIds.has(item.id),
        })),
      },
      {
        id: 'homelab',
        labelKey: 'filterHomelab',
        items: PUBLIC_PROJECTS.filter((item) => item.kind === 'homelab').map((item) => ({
          id: item.id,
          name: item.name,
          meta: { 'pt-BR': item.year ?? '', en: item.year ?? '' },
          summary: item.summary,
          stack: item.stack,
          links: item.links,
          hasDetailPage: docIds.has(item.id),
        })),
      },
    ];
  });

  protected readonly expandedGroups = signal<Record<ProjectGroupId, boolean>>(
    this.createInitialExpandedState()
  );

  protected toggleGroup(id: ProjectGroupId): void {
    this.expandedGroups.update((state) => ({ ...state, [id]: !state[id] }));
  }

  constructor() {
    void this.projectsStore.loadIndex();

    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeLocale = data['locale'] as Locale | undefined;
      if (routeLocale === 'pt-BR' || routeLocale === 'en') {
        this.localeStore.setLocale(routeLocale);
      }
    });

    this.route.fragment.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fragment) => {
      const targetGroup = this.findGroupForFragment(fragment);
      if (!targetGroup) {
        return;
      }

      this.expandedGroups.update((state) => ({ ...state, [targetGroup.id]: true }));
    });

    effect(() => {
      const locale = this.localeStore.locale();
      const copy = this.localeStore.copy();
      const path = locale === 'en' ? '/projects/' : '/pt/projetos/';

      this.seo.update({
        title: copy.seo.projectsTitle,
        description: copy.seo.projectsDescription,
        path,
        type: 'website',
        locale,
        alternates: [
          { hreflang: 'en', href: `${SITE_URL}/projects/` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt/projetos/` },
          { hreflang: 'x-default', href: `${SITE_URL}/projects/` },
        ],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: copy.seo.projectsTitle,
          description: copy.seo.projectsDescription,
          url: `${SITE_URL}${path}`,
          inLanguage: locale,
        },
      });
    });
  }

  private createInitialExpandedState(): Record<ProjectGroupId, boolean> {
    const state: Record<ProjectGroupId, boolean> = {
      public: false,
      cwi: false,
      homelab: false,
    };
    const targetGroup = this.findGroupForFragment(this.route.snapshot?.fragment ?? null);
    if (targetGroup) {
      state[targetGroup.id] = true;
    }
    return state;
  }

  private findGroupForFragment(fragment: string | null): ProjectGroup | undefined {
    if (!fragment) {
      return undefined;
    }
    return this.groups().find((group) => group.items.some((item) => item.id === fragment));
  }
}
