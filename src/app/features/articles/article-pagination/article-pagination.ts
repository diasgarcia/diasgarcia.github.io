import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleSummary } from '../../../core/models/article';
import { ArticlesStore } from '../../../core/services/articles/articles-store';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-article-pagination',
  imports: [RouterLink, Icon],
  templateUrl: './article-pagination.html',
  styleUrl: './article-pagination.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlePagination {
  readonly previous = input<ArticleSummary | null>(null);
  readonly next = input<ArticleSummary | null>(null);

  protected readonly localeStore = inject(LocaleStore);
  private readonly articlesStore = inject(ArticlesStore);

  protected titleOf(post: ArticleSummary): string {
    return this.articlesStore.resolveVariant(post, this.localeStore.locale()).title;
  }

  protected linkOf(id: string): string[] {
    return [this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos', id];
  }
}
