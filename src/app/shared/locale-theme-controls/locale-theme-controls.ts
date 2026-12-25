import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Locale } from '../../core/models/locale';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { ThemeStore } from '../../core/services/theme/theme-store';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-locale-theme-controls',
  imports: [Icon],
  templateUrl: './locale-theme-controls.html',
  styleUrl: './locale-theme-controls.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocaleThemeControls {
  readonly enRoute = input<string | null>(null);
  readonly ptRoute = input<string | null>(null);

  protected readonly localeStore = inject(LocaleStore);
  protected readonly themeStore = inject(ThemeStore);
  private readonly router = inject(Router);

  protected switchLocale(next: Locale): void {
    if (next === this.localeStore.locale()) {
      return;
    }
    this.localeStore.setLocale(next);
    const target = next === 'en' ? this.enRoute() : this.ptRoute();
    if (target) {
      void this.router.navigate([target]);
    }
  }
}
