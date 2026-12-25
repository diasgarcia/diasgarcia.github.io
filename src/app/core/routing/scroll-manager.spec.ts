import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppScrollManager } from './scroll-manager';

@Component({
  template: '<div id="logos-cwi">Logos</div>',
})
class DummyPage {}

describe('AppScrollManager', () => {
  afterEach(() => {
    document.getElementById('logos-cwi')?.remove();
    vi.restoreAllMocks();
  });

  it('deve centralizar o elemento alvo ao navegar para uma rota com fragmento', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', component: DummyPage, data: { reuseKey: 'home' } },
          { path: 'projects', component: DummyPage, data: { reuseKey: 'projects' } },
        ]),
      ],
    });
    const scrollManager = TestBed.inject(AppScrollManager);
    const router = TestBed.inject(Router);
    const target = document.createElement('div');
    target.id = 'logos-cwi';
    const scrollSpy = vi.fn();
    target.scrollIntoView = scrollSpy;
    document.body.appendChild(target);
    scrollManager.init();

    await router.navigate(['/projects'], { fragment: 'logos-cwi' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'instant', block: 'center' });
  });

  it('deve manter a posição de rolagem ao alternar idioma na mesma página', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', component: DummyPage, data: { reuseKey: 'home' } },
          { path: 'pt', component: DummyPage, data: { reuseKey: 'home' } },
        ]),
      ],
    });
    const scrollManager = TestBed.inject(AppScrollManager);
    const router = TestBed.inject(Router);
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    scrollManager.init();
    await router.navigate(['/']);
    await new Promise((resolve) => setTimeout(resolve, 0));
    scrollToSpy.mockClear();

    await router.navigate(['/pt']);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(scrollToSpy).not.toHaveBeenCalled();
  });
});
