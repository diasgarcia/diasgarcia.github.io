import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CWI_WORK, PUBLIC_PROJECTS } from '../../../core/data/portfolio';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-projects-section',
  imports: [RouterLink, Icon],
  templateUrl: './projects-section.html',
  styleUrl: './projects-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsSection {
  protected readonly localeStore = inject(LocaleStore);

  protected readonly projectsRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos'
  );

  protected readonly projectGroups: {
    id: 'public' | 'cwi' | 'homelab';
    labelKey: 'filterPublic' | 'filterCwi' | 'filterHomelab';
    items: { id: string; name: string | { 'pt-BR': string; en: string } }[];
  }[] = [
    {
      id: 'public',
      labelKey: 'filterPublic',
      items: PUBLIC_PROJECTS.filter(
        (item) =>
          item.kind === 'public' &&
          item.id !== 'partituras-mcp' &&
          item.id !== 'meveum' &&
          item.id !== 'realworld-automation'
      ).map((item) => ({
        id: item.id,
        name: item.name,
      })),
    },
    {
      id: 'cwi',
      labelKey: 'filterCwi',
      items: [
        { id: 'opencode-cwi', name: CWI_WORK[0].name },
        { id: 'logos-cwi', name: 'Logos' },
        { id: 'cwi-platform', name: 'Rocket' },
      ],
    },
    {
      id: 'homelab',
      labelKey: 'filterHomelab',
      items: PUBLIC_PROJECTS.filter((item) => item.kind === 'homelab').map((item) => ({
        id: item.id,
        name: item.name,
      })),
    },
  ];
}
