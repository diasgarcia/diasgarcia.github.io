import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_URL } from '../../../../core/data/portfolio';
import { ProjectDocDetail } from '../../../../core/models/portfolio';
import { LocaleStore } from '../../../../core/services/locale/locale-store';
import { AiTldrMenu } from '../../../../shared/ai-tldr-menu/ai-tldr-menu';
import { Icon } from '../../../../shared/icon/icon';
import { PageBar } from '../../../../shared/page-bar/page-bar';

@Component({
  selector: 'app-project-header',
  imports: [RouterLink, AiTldrMenu, Icon, PageBar],
  templateUrl: './project-header.html',
  styleUrl: './project-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectHeader {
  readonly detail = input.required<ProjectDocDetail>();

  protected readonly localeStore = inject(LocaleStore);

  protected readonly project = computed(() => this.detail().project);
  protected readonly projectName = computed(() => this.localeStore.text(this.project().name));
  protected readonly enRoute = computed(() => `/projects/${this.project().id}`);
  protected readonly ptRoute = computed(() => `/pt/projetos/${this.project().id}`);
  protected readonly projectsRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos'
  );
  protected readonly markdownUrl = computed(() => `${SITE_URL}/projetos/${this.detail().file}`);
}
