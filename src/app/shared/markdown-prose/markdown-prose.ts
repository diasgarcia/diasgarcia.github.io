import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { ImageLightbox, LightboxImage } from '../image-lightbox/image-lightbox';

@Component({
  selector: 'app-markdown-prose',
  imports: [ImageLightbox],
  templateUrl: './markdown-prose.html',
  styleUrl: './markdown-prose.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkdownProse {
  readonly html = input.required<string>();
  readonly proseTestId = input('markdown-prose');
  readonly lightboxTestIdPrefix = input('image-lightbox');

  private readonly localeStore = inject(LocaleStore);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly lightboxImage = signal<LightboxImage | null>(null);
  protected readonly safeHtml = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(this.html())
  );

  private readonly copyResetTimers = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.copyResetTimers.forEach((timer) => clearTimeout(timer));
      this.copyResetTimers.clear();
    });
  }

  protected onProseClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const button = target?.closest<HTMLButtonElement>('button.code-copy-btn');
    if (button) {
      const codeText = button.closest('.code-block')?.querySelector('code')?.textContent ?? '';
      if (codeText) {
        void this.copyToClipboard(codeText, button);
      }
      return;
    }

    const img = target?.closest<HTMLImageElement>('img');
    if (!img || img.closest('a')) {
      return;
    }

    const src = img.currentSrc || img.getAttribute('src') || '';
    if (!src) {
      return;
    }

    const alt = img.alt?.trim() ?? '';
    const caption = img.closest('figure')?.querySelector('figcaption')?.textContent?.trim() || alt;
    this.lightboxImage.set({ src, alt, caption });
  }

  protected closeLightbox(): void {
    this.lightboxImage.set(null);
  }

  private async copyToClipboard(text: string, button: HTMLButtonElement): Promise<void> {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      return;
    }

    const copy = this.localeStore.copy().writing;
    button.textContent = copy.copiedCode;
    button.classList.add('is-copied');

    const previous = this.copyResetTimers.get(button);
    if (previous) {
      clearTimeout(previous);
    }
    const timer = setTimeout(() => {
      button.textContent = copy.copyCode;
      button.classList.remove('is-copied');
      this.copyResetTimers.delete(button);
    }, 1800);
    this.copyResetTimers.set(button, timer);
  }
}
