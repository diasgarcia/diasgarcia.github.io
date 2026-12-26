import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injectable,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

const SPEED_PX_PER_SEC = 45;
const HOVER_START_PAUSE_MS = 350;
const AUTO_START_PAUSE_MS = 700;
const END_PAUSE_MS = 1400;
const RESET_PAUSE_MS = 350;
const ENTRY_FOCAL_RATIO = 0.75;

interface TouchMarqueeTarget {
  element: HTMLElement;
  hasOverflow: () => boolean;
  activate: (onCycleComplete: () => void, immediate?: boolean) => void;
  deactivate: () => void;
}

@Injectable({ providedIn: 'root' })
export class TouchMarqueeCoordinator {
  private readonly document = inject(DOCUMENT);
  private readonly targets = new Set<TouchMarqueeTarget>();
  private activeTarget: TouchMarqueeTarget | null = null;
  private rafId: number | null = null;
  private listening = false;
  private touchActivated = false;

  private readonly onViewportChange = (): void => {
    this.scheduleEvaluate();
  };

  register(target: TouchMarqueeTarget): void {
    this.targets.add(target);
    if (!this.isTouchEnvironment()) {
      return;
    }

    this.attachListeners();
    this.scheduleEvaluate();
  }

  unregister(target: TouchMarqueeTarget): void {
    if (!this.targets.delete(target)) {
      return;
    }

    if (this.activeTarget === target) {
      this.activeTarget.deactivate();
      this.activeTarget = null;
    }

    if (this.targets.size === 0) {
      this.detachListeners();
      return;
    }

    this.scheduleEvaluate();
  }

  focus(target: TouchMarqueeTarget): void {
    if (this.prefersReducedMotion() || !this.targets.has(target) || !target.hasOverflow()) {
      return;
    }

    this.touchActivated = true;
    this.attachListeners();

    if (this.activeTarget === target) {
      return;
    }

    this.activeTarget?.deactivate();
    this.activeTarget = target;
    this.activeTarget.activate(() => this.advanceFrom(target), true);
  }

  isTouchMode(): boolean {
    return this.touchActivated || this.isTouchEnvironment();
  }

  scheduleEvaluate(): void {
    if (!this.listening) {
      return;
    }

    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (typeof requestAnimationFrame !== 'function') {
      this.evaluate();
      return;
    }

    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.evaluate();
    });
  }

  private evaluate(): void {
    const visible = this.getVisibleOverflowingTargets();
    if (visible.length === 0) {
      this.setActive(null);
      return;
    }

    if (this.activeTarget && visible.includes(this.activeTarget)) {
      return;
    }

    const viewportHeight = this.document.defaultView?.innerHeight ?? 0;
    const focalY = viewportHeight * ENTRY_FOCAL_RATIO;
    let bestTarget = visible[0];
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const target of visible) {
      const rect = target.element.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const distance = Math.abs(center - focalY);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestTarget = target;
      }
    }

    this.setActive(bestTarget);
  }

  private advanceFrom(finished: TouchMarqueeTarget): void {
    if (this.activeTarget !== finished) {
      return;
    }

    const visible = this.getVisibleOverflowingTargets();
    if (visible.length === 0) {
      this.setActive(null);
      return;
    }

    const currentIndex = visible.indexOf(finished);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % visible.length;
    const nextTarget = visible[nextIndex];

    this.activeTarget.deactivate();
    this.activeTarget = nextTarget;
    this.activeTarget.activate(() => this.advanceFrom(nextTarget));
  }

  private setActive(next: TouchMarqueeTarget | null): void {
    if (next === this.activeTarget) {
      return;
    }

    this.activeTarget?.deactivate();
    this.activeTarget = next;
    this.activeTarget?.activate(() => {
      if (next) {
        this.advanceFrom(next);
      }
    });
  }

  private getVisibleOverflowingTargets(): TouchMarqueeTarget[] {
    const viewportHeight = this.document.defaultView?.innerHeight ?? 0;
    if (viewportHeight <= 0) {
      return [];
    }

    const visible: TouchMarqueeTarget[] = [];
    for (const target of this.targets) {
      if (!target.hasOverflow()) {
        continue;
      }
      const rect = target.element.getBoundingClientRect();
      if (rect.height <= 0 || rect.top < 0 || rect.bottom > viewportHeight) {
        continue;
      }
      visible.push(target);
    }
    return visible;
  }

  private isTouchEnvironment(): boolean {
    if (this.prefersReducedMotion()) {
      return false;
    }
    return Boolean(
      globalThis.matchMedia?.('(hover: none)').matches ||
        globalThis.matchMedia?.('(pointer: coarse)').matches
    );
  }

  private prefersReducedMotion(): boolean {
    return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }

  private attachListeners(): void {
    if (this.listening) {
      return;
    }
    const win = this.document.defaultView;
    if (!win) {
      return;
    }
    win.addEventListener('scroll', this.onViewportChange, { passive: true });
    win.addEventListener('resize', this.onViewportChange, { passive: true });
    this.listening = true;
  }

  private detachListeners(): void {
    if (!this.listening) {
      return;
    }
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    const win = this.document.defaultView;
    win?.removeEventListener('scroll', this.onViewportChange);
    win?.removeEventListener('resize', this.onViewportChange);
    this.listening = false;
  }
}

@Component({
  selector: 'app-marquee-title',
  templateUrl: './marquee-title.html',
  styleUrl: './marquee-title.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut()',
  },
})
export class MarqueeTitle {
  readonly text = input.required<string>();

  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly coordinator = inject(TouchMarqueeCoordinator);
  private readonly destroyRef = inject(DestroyRef);
  private readonly trackRef = viewChild<ElementRef<HTMLElement>>('track');
  private readonly innerRef = viewChild<ElementRef<HTMLElement>>('inner');

  protected readonly scrolling = signal(false);
  private animation: Animation | null = null;
  private autoFinishCallback: (() => void) | null = null;
  private rowElement: HTMLElement | null = null;

  private readonly onRowMouseEnter = (): void => {
    this.onPointerHoverStart();
  };

  private readonly onRowMouseLeave = (): void => {
    this.onPointerHoverEnd();
  };

  private readonly onRowTouchStart = (): void => {
    this.coordinator.focus(this.touchTarget);
  };

  private readonly onRowPointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') {
      this.coordinator.focus(this.touchTarget);
    }
  };

  private readonly touchTarget: TouchMarqueeTarget = {
    element: this.hostRef.nativeElement,
    hasOverflow: () => this.measureOverflow() > 0,
    activate: (onCycleComplete, immediate = false) => {
      this.autoFinishCallback = onCycleComplete;
      this.startScroll(true, onCycleComplete, immediate);
    },
    deactivate: () => {
      this.autoFinishCallback = null;
      this.stopScroll();
    },
  };

  constructor() {
    afterNextRender(() => {
      const host = this.hostRef.nativeElement;
      const interactive = host.closest('a') ?? host;
      this.rowElement = interactive;
      interactive.addEventListener('mouseenter', this.onRowMouseEnter);
      interactive.addEventListener('mouseleave', this.onRowMouseLeave);
      interactive.addEventListener('touchstart', this.onRowTouchStart, { passive: true });
      interactive.addEventListener('pointerdown', this.onRowPointerDown, { passive: true });
      this.coordinator.register(this.touchTarget);
    });

    effect(() => {
      this.text();
      if (this.autoFinishCallback) {
        this.startScroll(true, this.autoFinishCallback);
      }
      this.coordinator.scheduleEvaluate();
    });

    this.destroyRef.onDestroy(() => {
      this.rowElement?.removeEventListener('mouseenter', this.onRowMouseEnter);
      this.rowElement?.removeEventListener('mouseleave', this.onRowMouseLeave);
      this.rowElement?.removeEventListener('touchstart', this.onRowTouchStart);
      this.rowElement?.removeEventListener('pointerdown', this.onRowPointerDown);
      this.rowElement = null;
      this.coordinator.unregister(this.touchTarget);
      this.cancelAnimation();
    });
  }

  protected onPointerHoverStart(): void {
    if (this.coordinator.isTouchMode()) {
      return;
    }
    this.startScroll();
  }

  protected onPointerHoverEnd(): void {
    if (this.coordinator.isTouchMode()) {
      return;
    }
    this.stopScroll();
  }

  protected onFocusIn(): void {
    if (this.coordinator.isTouchMode()) {
      this.coordinator.focus(this.touchTarget);
      return;
    }
    this.startScroll();
  }

  protected onFocusOut(): void {
    if (this.coordinator.isTouchMode()) {
      return;
    }
    this.stopScroll();
  }

  protected startScroll(auto = false, onCycleComplete?: () => void, immediate = false): void {
    const inner = this.innerRef()?.nativeElement;
    const overflow = this.measureOverflow();
    if (!inner || overflow <= 0) {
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

    const startPauseMs = !auto || immediate ? HOVER_START_PAUSE_MS : AUTO_START_PAUSE_MS;
    const scrollMs = (overflow / SPEED_PX_PER_SEC) * 1000;
    const totalMs = startPauseMs + scrollMs + END_PAUSE_MS + RESET_PAUSE_MS;
    const startOffset = startPauseMs / totalMs;
    const endScrollOffset = (startPauseMs + scrollMs) / totalMs;
    const endHoldOffset = (startPauseMs + scrollMs + END_PAUSE_MS) / totalMs;
    const resetOffset = Math.min(0.9999, endHoldOffset + 0.0001);

    const anim = inner.animate(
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
        iterations: auto ? 1 : Infinity,
        easing: 'linear',
      }
    );

    if (auto && onCycleComplete) {
      anim.onfinish = () => {
        if (this.animation === anim) {
          onCycleComplete();
        }
      };
    }

    this.animation = anim;
  }

  protected stopScroll(): void {
    this.cancelAnimation();
    this.scrolling.set(false);
  }

  private measureOverflow(): number {
    const track = this.trackRef()?.nativeElement;
    if (!track) {
      return 0;
    }
    const inner = this.innerRef()?.nativeElement;
    const trackRectWidth = track.getBoundingClientRect?.().width ?? 0;
    const innerRectWidth = inner?.getBoundingClientRect?.().width ?? 0;
    const subpixelOverflow =
      trackRectWidth > 0 && innerRectWidth > 0 ? innerRectWidth - trackRectWidth : 0;
    const integerOverflow = track.scrollWidth - track.clientWidth;
    const rawOverflow = Math.max(subpixelOverflow, integerOverflow);
    return rawOverflow > 0.5 ? Math.ceil(rawOverflow) + 2 : 0;
  }

  private cancelAnimation(): void {
    if (this.animation) {
      this.animation.onfinish = null;
      this.animation.cancel();
      this.animation = null;
    }
  }
}
