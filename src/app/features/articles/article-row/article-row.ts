import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleSummary } from '../../../core/models/article';
import { ArticlesStore } from '../../../core/services/articles/articles-store';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { formatArticleDate } from '../../../core/utils/date/date-format';
import { MarqueeTitle } from '../../../shared/marquee-title/marquee-title';

@Component({
  selector: 'app-article-row',
  imports: [RouterLink, MarqueeTitle],
  templateUrl: './article-row.html',
  styleUrl: './article-row.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleRow {
  readonly article = input.required<ArticleSummary>();
  readonly marquee = input(false);
  readonly showBorder = input(true);

  private readonly localeStore = inject(LocaleStore);
  private readonly articlesStore = inject(ArticlesStore);

  protected readonly title = computed(
    () => this.articlesStore.resolveVariant(this.article(), this.localeStore.locale()).title
  );

  protected readonly link = computed(() => [
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos',
    this.article().id,
  ]);

  protected readonly formattedDate = computed(() =>
    formatArticleDate(this.article().date, this.localeStore.locale())
  );
}
