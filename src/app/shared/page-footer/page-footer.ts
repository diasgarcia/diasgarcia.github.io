import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PORTFOLIO_REPO_URL } from '../../core/data/portfolio';
import { LocaleStore } from '../../core/services/locale/locale-store';

@Component({
  selector: 'app-page-footer',
  templateUrl: './page-footer.html',
  styleUrl: './page-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageFooter {
  protected readonly localeStore = inject(LocaleStore);
  protected readonly repoUrl = PORTFOLIO_REPO_URL;
}
