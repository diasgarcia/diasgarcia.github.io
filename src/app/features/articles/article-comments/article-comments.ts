import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { SITE_URL } from '../../../core/data/portfolio';
import { Locale } from '../../../core/models/locale';
import { Theme } from '../../../core/models/theme';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { ThemeStore } from '../../../core/services/theme/theme-store';

const GISCUS_ORIGIN = 'https://giscus.app';
const GISCUS_LIGHT_THEME = `${SITE_URL}/giscus-light.css`;
const GISCUS_CONFIG = {
  repo: 'diasgarcia/diasgarcia.github.io',
  repoId: 'R_kgDOPrMwJw',
  category: 'Announcements',
  categoryId: 'DIC_kwDOPrMwJ84DOUOc',
};

@Component({
  selector: 'app-article-comments',
  templateUrl: './article-comments.html',
  styleUrl: './article-comments.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleComments {
  readonly slug = input.required<string>();

  protected readonly localeStore = inject(LocaleStore);
  private readonly themeStore = inject(ThemeStore);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostRef = viewChild<ElementRef<HTMLElement>>('giscusHost');

  private iframeReady = false;
  private latestConfig: { term: string; theme: string; lang: string } | null = null;

  constructor() {
    const win = this.document.defaultView;
    const onMessage = (event: MessageEvent): void => {
      if (event.origin !== GISCUS_ORIGIN || !event.data || typeof event.data !== 'object') {
        return;
      }
      if (!('giscus' in event.data)) {
        return;
      }
      const wasReady = this.iframeReady;
      this.iframeReady = true;
      if (!wasReady && this.latestConfig) {
        this.postConfig(this.latestConfig);
      }
    };

    win?.addEventListener('message', onMessage);
    this.destroyRef.onDestroy(() => win?.removeEventListener('message', onMessage));

    effect(() => {
      const container = this.hostRef()?.nativeElement;
      const slug = this.slug();
      const theme = this.themeStore.theme();
      const locale = this.localeStore.locale();

      if (!container || !slug) {
        return;
      }

      const config = {
        term: `article:${slug}`,
        theme: this.resolveTheme(theme),
        lang: this.resolveLang(locale),
      };
      this.latestConfig = config;

      if (this.iframeReady && this.postConfig(config)) {
        return;
      }

      this.iframeReady = false;
      this.mountScript(container, config.term, config.theme, config.lang);
    });
  }

  private postConfig(config: { term: string; theme: string; lang: string }): boolean {
    const container = this.hostRef()?.nativeElement;
    const iframe = container?.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
    if (!iframe?.contentWindow) {
      return false;
    }

    iframe.contentWindow.postMessage({ giscus: { setConfig: config } }, GISCUS_ORIGIN);
    return true;
  }

  private resolveTheme(theme: Theme): string {
    return theme === 'dark' ? 'transparent_dark' : GISCUS_LIGHT_THEME;
  }

  private resolveLang(locale: Locale): string {
    return locale === 'pt-BR' ? 'pt' : 'en';
  }

  private mountScript(container: HTMLElement, term: string, theme: string, lang: string): void {
    container.replaceChildren();

    const script = this.document.createElement('script');
    script.src = `${GISCUS_ORIGIN}/client.js`;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', GISCUS_CONFIG.repo);
    script.setAttribute('data-repo-id', GISCUS_CONFIG.repoId);
    script.setAttribute('data-category', GISCUS_CONFIG.category);
    script.setAttribute('data-category-id', GISCUS_CONFIG.categoryId);
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-term', term);
    script.setAttribute('data-strict', '1');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', theme);
    script.setAttribute('data-lang', lang);
    script.setAttribute('data-loading', 'lazy');

    container.appendChild(script);
  }
}
