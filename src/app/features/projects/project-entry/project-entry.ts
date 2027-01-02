import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocalizedText } from '../../../core/models/locale';
import { ProjectLink } from '../../../core/models/portfolio';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { Icon } from '../../../shared/icon/icon';

export interface ProjectEntryData {
  id: string;
  name: string | LocalizedText;
  icon?: string;
  meta: LocalizedText;
  summary: LocalizedText;
  stack: string[];
  links: ProjectLink[];
  hasDetailPage?: boolean;
}

@Component({
  selector: 'app-project-entry',
  imports: [RouterLink, Icon],
  templateUrl: './project-entry.html',
  styleUrl: './project-entry.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectEntry {
  readonly project = input.required<ProjectEntryData>();
  readonly showBorder = input(true);

  protected readonly localeStore = inject(LocaleStore);
  protected readonly detailRoute = computed(() => [
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos',
    this.project().id,
  ]);
}
