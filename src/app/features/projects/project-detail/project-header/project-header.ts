import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectItem } from '../../../../core/models/portfolio';
import { LocaleStore } from '../../../../core/services/locale/locale-store';
import { Icon } from '../../../../shared/icon/icon';
import { PageBar } from '../../../../shared/page-bar/page-bar';

@Component({
  selector: 'app-project-header',
  imports: [RouterLink, Icon, PageBar],
  templateUrl: './project-header.html',
  styleUrl: './project-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectHeader {
  readonly project = input.required<ProjectItem>();
  readonly context = input('');

  protected readonly localeStore = inject(LocaleStore);

  protected readonly enRoute = computed(() => `/projects/${this.project().id}`);
  protected readonly ptRoute = computed(() => `/pt/projetos/${this.project().id}`);
  protected readonly projectsRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos'
  );
}
