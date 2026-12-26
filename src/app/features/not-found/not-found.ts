import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { SeoService } from '../../core/services/seo/seo';
import { Icon } from '../../shared/icon/icon';
import { PageBar } from '../../shared/page-bar/page-bar';
import { PageFooter } from '../../shared/page-footer/page-footer';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, Icon, PageBar, PageFooter],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  protected readonly localeStore = inject(LocaleStore);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  protected readonly homeRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/' : '/pt'
  );
  protected readonly projectsRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos'
  );
  protected readonly articlesRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos'
  );

  constructor() {
    const url = this.router.url || '/';
    if (url === '/pt' || url.startsWith('/pt/')) {
      this.localeStore.setLocale('pt-BR');
    }

    effect(() => {
      const locale = this.localeStore.locale();
      const copy = this.localeStore.copy();

      this.seo.update({
        title: copy.notFound.seoTitle,
        description: copy.notFound.body,
        path: this.router.url || '/404',
        type: 'website',
        locale,
        robots: 'noindex, follow',
      });
    });
  }
}
