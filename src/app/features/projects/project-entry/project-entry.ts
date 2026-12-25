import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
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
}

@Component({
  selector: 'app-project-entry',
  imports: [Icon],
  templateUrl: './project-entry.html',
  styleUrl: './project-entry.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectEntry {
  readonly project = input.required<ProjectEntryData>();
  readonly showBorder = input(true);

  protected readonly localeStore = inject(LocaleStore);
}
