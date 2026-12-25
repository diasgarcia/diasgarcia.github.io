import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, Injector, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  NavigationStart,
  Router,
} from '@angular/router';

interface RouteContext {
  reuseKey: string | null;
  slug: string | null;
}

@Injectable({ providedIn: 'root' })
export class AppScrollManager {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  private readonly savedPositions = new Map<number, { x: number; y: number }>();
  private currentNavigationId = 0;
  private lastTrigger: 'imperative' | 'popstate' | 'hashchange' = 'imperative';
  private restoredNavigationId: number | null = null;
  private previousContext: RouteContext = { reuseKey: null, slug: null };
  private initialized = false;

  init(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.captureBeforeNavigation(event);
        return;
      }

      if (event instanceof NavigationEnd) {
        this.applyAfterNavigation(event);
      }
    });
  }

  private captureBeforeNavigation(event: NavigationStart): void {
    const win = this.document.defaultView;
    if (win && this.currentNavigationId > 0) {
      this.savedPositions.set(this.currentNavigationId, {
        x: win.scrollX,
        y: win.scrollY,
      });
    }

    this.previousContext = this.readActiveContext();
    this.lastTrigger = event.navigationTrigger ?? 'imperative';
    this.restoredNavigationId = event.restoredState?.navigationId ?? null;
  }

  private applyAfterNavigation(event: NavigationEnd): void {
    const nextContext = this.readActiveContext();
    const fragment = this.router.routerState.snapshot.root.fragment;
    const isSamePage =
      Boolean(this.previousContext.reuseKey) &&
      this.previousContext.reuseKey === nextContext.reuseKey &&
      this.previousContext.slug === nextContext.slug;
    const popstatePosition =
      this.lastTrigger === 'popstate' && this.restoredNavigationId !== null
        ? (this.savedPositions.get(this.restoredNavigationId) ?? null)
        : null;

    this.currentNavigationId = event.id;

    afterNextRender(
      () => {
        const win = this.document.defaultView;
        if (popstatePosition && win) {
          win.scrollTo({
            left: popstatePosition.x,
            top: popstatePosition.y,
            behavior: 'instant',
          });
          return;
        }

        if (fragment) {
          const target = this.document.getElementById(fragment);
          if (typeof target?.scrollIntoView === 'function') {
            target.scrollIntoView({ behavior: 'instant', block: 'center' });
          }
          return;
        }

        if (isSamePage) {
          return;
        }

        win?.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      },
      { injector: this.injector }
    );
  }

  private readActiveContext(): RouteContext {
    let snapshot: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (snapshot?.firstChild) {
      snapshot = snapshot.firstChild;
    }

    const reuseKey = (snapshot?.routeConfig?.data?.['reuseKey'] as string | undefined) ?? null;
    const slug = snapshot?.paramMap.get('slug') ?? null;
    return { reuseKey, slug };
  }
}
