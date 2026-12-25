import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { Icon } from '../icon/icon';
import { LocaleThemeControls } from '../locale-theme-controls/locale-theme-controls';

@Component({
  selector: 'app-page-bar',
  imports: [RouterLink, Icon, LocaleThemeControls],
  templateUrl: './page-bar.html',
  styleUrl: './page-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageBar {
  readonly enRoute = input<string | null>(null);
  readonly ptRoute = input<string | null>(null);

  protected readonly localeStore = inject(LocaleStore);

  protected readonly homeRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/' : '/pt'
  );
}
