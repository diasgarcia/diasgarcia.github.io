import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

const SPEED_PX_PER_SEC = 45;
const START_PAUSE_MS = 350;
const END_PAUSE_MS = 1400;
const RESET_PAUSE_MS = 350;

@Component({
  selector: 'app-marquee-title',
  templateUrl: './marquee-title.html',
  styleUrl: './marquee-title.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(mouseenter)': 'startScroll()',
    '(mouseleave)': 'stopScroll()',
    '(focusin)': 'startScroll()',
    '(focusout)': 'stopScroll()',
  },
})
export class MarqueeTitle {
  readonly text = input.required<string>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly trackRef = viewChild<ElementRef<HTMLElement>>('track');
  private readonly innerRef = viewChild<ElementRef<HTMLElement>>('inner');

  protected readonly scrolling = signal(false);
  private animation: Animation | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelAnimation());
  }

  protected startScroll(): void {
    const track = this.trackRef()?.nativeElement;
    const inner = this.innerRef()?.nativeElement;
    if (!track || !inner) {
      return;
    }

    const overflow = Math.ceil(track.scrollWidth - track.clientWidth);
    if (overflow <= 2) {
      this.stopScroll();
      return;
    }

    this.cancelAnimation();
    this.scrolling.set(true);

    if (
      typeof inner.animate !== 'function' ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const scrollMs = (overflow / SPEED_PX_PER_SEC) * 1000;
    const totalMs = START_PAUSE_MS + scrollMs + END_PAUSE_MS + RESET_PAUSE_MS;
    const startOffset = START_PAUSE_MS / totalMs;
    const endScrollOffset = (START_PAUSE_MS + scrollMs) / totalMs;
    const endHoldOffset = (START_PAUSE_MS + scrollMs + END_PAUSE_MS) / totalMs;
    const resetOffset = Math.min(0.9999, endHoldOffset + 0.0001);

    this.animation = inner.animate(
      [
        { transform: 'translateX(0)', offset: 0 },
        { transform: 'translateX(0)', offset: startOffset },
        { transform: `translateX(-${overflow}px)`, offset: endScrollOffset },
        { transform: `translateX(-${overflow}px)`, offset: endHoldOffset },
        { transform: 'translateX(0)', offset: resetOffset },
        { transform: 'translateX(0)', offset: 1 },
      ],
      {
        duration: totalMs,
        iterations: Infinity,
        easing: 'linear',
      }
    );
  }

  protected stopScroll(): void {
    this.cancelAnimation();
    this.scrolling.set(false);
  }

  private cancelAnimation(): void {
    this.animation?.cancel();
    this.animation = null;
  }
}
