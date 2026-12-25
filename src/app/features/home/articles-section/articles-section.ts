import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticlesStore } from '../../../core/services/articles/articles-store';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { Icon } from '../../../shared/icon/icon';
import { ArticleRow } from '../../articles/article-row/article-row';

@Component({
  selector: 'app-articles-section',
  imports: [RouterLink, Icon, ArticleRow],
  templateUrl: './articles-section.html',
  styleUrl: './articles-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlesSection {
  protected readonly localeStore = inject(LocaleStore);
  protected readonly articlesStore = inject(ArticlesStore);

  protected readonly articlesRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos'
  );
  protected readonly latestArticles = computed(() => this.articlesStore.articles().slice(0, 5));
}
