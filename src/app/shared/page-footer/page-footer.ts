import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PORTFOLIO_REPO_URL } from '../../core/data/portfolio';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { Icon } from '../icon/icon';

const COPYRIGHT_START_YEAR = 2025;

export function getCopyrightYears(currentYear = new Date().getFullYear()): string {
  return currentYear > COPYRIGHT_START_YEAR
    ? `${COPYRIGHT_START_YEAR}–${currentYear}`
    : `${COPYRIGHT_START_YEAR}`;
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
  protected readonly copyrightYears = getCopyrightYears();
  protected readonly rssUrl = computed(() =>
    this.localeStore.locale() === 'pt-BR' ? '/pt/rss.xml' : '/rss.xml'
  );
}
