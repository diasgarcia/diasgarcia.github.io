import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { Icon } from '../icon/icon';

export interface LightboxImage {
  src: string;
  alt: string;
  caption: string;
}

@Component({
  selector: 'app-image-lightbox',
  imports: [Icon],
  templateUrl: './image-lightbox.html',
  styleUrl: './image-lightbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class ImageLightbox {
  readonly image = input<LightboxImage | null>(null);
  readonly testIdPrefix = input('image-lightbox');
  readonly closed = output<void>();

  protected readonly localeStore = inject(LocaleStore);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    effect(() => {
      this.document.body.style.overflow = this.image() ? 'hidden' : '';
    });

    this.destroyRef.onDestroy(() => {
      this.document.body.style.overflow = '';
    });
  }

  protected close(): void {
    if (!this.image()) {
      return;
    }
    this.closed.emit();
  }
}
