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
import { LocaleStore } from '../../core/services/locale/locale-store';
import { Icon } from '../icon/icon';

interface AiSummaryLink {
  id: 'chatgpt' | 'claude' | 'perplexity';
  label: string;
  url: string;
}

@Component({
  selector: 'app-ai-tldr-menu',
  imports: [Icon],
  templateUrl: './ai-tldr-menu.html',
  styleUrl: './ai-tldr-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class AiTldrMenu {
  readonly markdownUrl = input.required<string>();
  readonly promptTemplate = input.required<string>();
  readonly tooltip = input.required<string>();
  readonly markdownText = input<string | undefined>(undefined);
  readonly fallbackTitle = input('');
  readonly testIdPrefix = input('article');

  protected readonly localeStore = inject(LocaleStore);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly menuOpen = signal(false);
  protected readonly copiedMarkdown = signal(false);

  protected readonly aiLinks = computed<AiSummaryLink[]>(() => {
    const prompt = this.promptTemplate().replace('{url}', this.markdownUrl());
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
    const text = this.markdownText() ?? `${this.fallbackTitle()}\n\n${this.markdownUrl()}`;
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
