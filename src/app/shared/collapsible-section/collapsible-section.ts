import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-collapsible-section',
  imports: [Icon],
  templateUrl: './collapsible-section.html',
  styleUrl: './collapsible-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapsibleSection {
  readonly sectionKey = input<string>('');
  readonly headingId = input.required<string>();
  readonly heading = input.required<string>();
  readonly listId = input.required<string>();
  readonly totalCount = input.required<number>();
  readonly hasMore = input(false);
  readonly expanded = input(false);
  readonly compact = input(false);

  readonly toggled = output<void>();

  protected readonly localeStore = inject(LocaleStore);
}
