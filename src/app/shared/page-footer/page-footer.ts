import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PORTFOLIO_REPO_URL } from '../../core/data/portfolio';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { Icon } from '../icon/icon';

export function getCopyrightYear(currentYear = new Date().getFullYear()): string {
  return String(currentYear);
}

@Component({
  selector: 'app-page-footer',
  imports: [Icon],
  templateUrl: './page-footer.html',
  styleUrl: './page-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageFooter {
  protected readonly localeStore = inject(LocaleStore);
  protected readonly repoUrl = PORTFOLIO_REPO_URL;
  protected readonly copyrightYears = getCopyrightYear();
  protected readonly rssUrl = computed(() =>
    this.localeStore.locale() === 'pt-BR' ? '/pt/rss.xml' : '/rss.xml'
  );
}
