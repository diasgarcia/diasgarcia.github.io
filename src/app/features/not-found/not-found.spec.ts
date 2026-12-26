import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { NotFoundPage } from './not-found';

describe('NotFoundPage', () => {
  it('deve exibir página 404 minimalista em inglês e marcar robots como noindex', () => {
    TestBed.configureTestingModule({
      imports: [NotFoundPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const localeStore = TestBed.inject(LocaleStore);
    localeStore.setLocale('en');

    const fixture = TestBed.createComponent(NotFoundPage);
    fixture.detectChanges();
    const meta = TestBed.inject(Meta);

    expect(fixture.nativeElement.querySelector('[data-testid="not-found-title"]')?.textContent?.trim()).toBe(
      'Page not found'
    );
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');
  });

  it('deve exibir textos em português quando o idioma ativo for pt-BR', () => {
    TestBed.configureTestingModule({
      imports: [NotFoundPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const localeStore = TestBed.inject(LocaleStore);
    localeStore.setLocale('pt-BR');

    const fixture = TestBed.createComponent(NotFoundPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="not-found-title"]')?.textContent?.trim()).toBe(
      'Página não encontrada'
    );
    expect(
      fixture.nativeElement.querySelector('[data-testid="not-found-home"]')?.getAttribute('href')
    ).toBe('/pt');
  });
});
