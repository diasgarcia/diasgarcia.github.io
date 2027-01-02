import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_URL } from '../../../core/data/portfolio';
import { ArticleDetail } from '../../../core/models/article';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { formatArticleDateLong } from '../../../core/utils/date/date-format';
import { AiTldrMenu } from '../../../shared/ai-tldr-menu/ai-tldr-menu';
import { Icon } from '../../../shared/icon/icon';
import { PageBar } from '../../../shared/page-bar/page-bar';

@Component({
  selector: 'app-article-header',
  imports: [RouterLink, AiTldrMenu, Icon, PageBar],
  templateUrl: './article-header.html',
  styleUrl: './article-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleHeader {
  readonly article = input.required<ArticleDetail>();

  protected readonly localeStore = inject(LocaleStore);

  protected readonly enRoute = computed(() => `/articles/${this.article().id}`);
  protected readonly ptRoute = computed(() => `/pt/artigos/${this.article().id}`);
  protected readonly articlesRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos'
  );
  protected readonly formattedDate = computed(() =>
    formatArticleDateLong(this.article().date, this.localeStore.locale())
  );
  protected readonly markdownUrl = computed(() => `${SITE_URL}/artigos/${this.article().file}`);
}
