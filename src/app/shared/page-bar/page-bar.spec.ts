import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { PageBar } from './page-bar';

describe('PageBar', () => {
  it('deve exibir EN / PT nessa ordem e navegar para a rota do idioma selecionado', () => {
    TestBed.configureTestingModule({
      imports: [PageBar],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const localeStore = TestBed.inject(LocaleStore);
    const fixture = TestBed.createComponent(PageBar);
    fixture.componentRef.setInput('enRoute', '/projects');
    fixture.componentRef.setInput('ptRoute', '/pt/projetos');
    fixture.detectChanges();

    const langButtons = Array.from(
      fixture.nativeElement.querySelectorAll('.lang-inline button')
    ) as HTMLButtonElement[];
    const labels = langButtons.map((btn) => (btn.textContent ?? '').trim());
    langButtons[1].click();
    fixture.detectChanges();

    expect(labels).toEqual(['EN', 'PT']);
    expect(localeStore.locale()).toBe('pt-BR');
    expect(navigateSpy).toHaveBeenCalledWith(['/pt/projetos']);
  });
});
