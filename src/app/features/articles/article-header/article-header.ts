import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_URL } from '../../../core/data/portfolio';
import { ArticleDetail } from '../../../core/models/article';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { formatArticleDateLong } from '../../../core/utils/date/date-format';
import { Icon } from '../../../shared/icon/icon';
import { PageBar } from '../../../shared/page-bar/page-bar';

interface AiSummaryLink {
  id: 'chatgpt' | 'claude' | 'perplexity';
  label: string;
  url: string;
}

@Component({
  selector: 'app-article-header',
  imports: [RouterLink, Icon, PageBar],
  templateUrl: './article-header.html',
  styleUrl: './article-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class ArticleHeader {
  readonly article = input.required<ArticleDetail>();

  protected readonly localeStore = inject(LocaleStore);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly menuOpen = signal(false);
  protected readonly copiedMarkdown = signal(false);

  protected readonly enRoute = computed(() => `/articles/${this.article().id}`);
  protected readonly ptRoute = computed(() => `/pt/artigos/${this.article().id}`);
  protected readonly articlesRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos'
  );
  protected readonly formattedDate = computed(() =>
    formatArticleDateLong(this.article().date, this.localeStore.locale())
  );

  protected readonly markdownUrl = computed(() => `${SITE_URL}/artigos/${this.article().file}`);

  protected readonly aiLinks = computed<AiSummaryLink[]>(() => {
    const prompt = this.localeStore
      .copy()
      .writing.aiSummaryPrompt.replace('{url}', this.markdownUrl());
    const query = encodeURIComponent(prompt);
    return [
      { id: 'chatgpt', label: 'ChatGPT', url: `https://chatgpt.com/?q=${query}` },
      { id: 'claude', label: 'Claude', url: `https://claude.ai/new?q=${query}` },
      {
        id: 'perplexity',
        label: 'Perplexity',
        url: `https://www.perplexity.ai/search?q=${query}`,
      },
    ];
  });

  private copyResetTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copyResetTimer) {
        clearTimeout(this.copyResetTimer);
      }
    });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.menuOpen()) {
      return;
    }
    const target = event.target as Node | null;
    const container = this.elementRef.nativeElement.querySelector('.ai-tldr');
    if (container && target && !container.contains(target)) {
      this.menuOpen.set(false);
    }
  }

  protected async copyMarkdown(): Promise<void> {
    const text = this.article().markdown ?? `${this.article().title}\n\n${this.markdownUrl()}`;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      return;
    }

    this.copiedMarkdown.set(true);
    if (this.copyResetTimer) {
      clearTimeout(this.copyResetTimer);
    }
    this.copyResetTimer = setTimeout(() => {
      this.copiedMarkdown.set(false);
      this.copyResetTimer = null;
    }, 1800);
  }
}
