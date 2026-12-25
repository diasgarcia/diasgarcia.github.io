import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ThemeStore } from '../../../core/services/theme/theme-store';
import { LOCAL_STORAGE_TOKEN } from '../../../core/tokens/browser.tokens';
import { ArticleComments } from './article-comments';

describe('ArticleComments', () => {
  it('deve montar o script do Giscus mapeado pelo slug único do artigo', () => {
    TestBed.configureTestingModule({
      imports: [ArticleComments],
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(ArticleComments);
    fixture.componentRef.setInput('slug', 'sistema-financeiro-na-pratica-cwi');
    fixture.detectChanges();

    const script = fixture.nativeElement.querySelector(
      'script[src="https://giscus.app/client.js"]'
    ) as HTMLScriptElement | null;

    expect(script).not.toBeNull();
    expect(script?.getAttribute('data-repo')).toBe('diasgarcia/diasgarcia.github.io');
    expect(script?.getAttribute('data-repo-id')).toBe('R_kgDOPrMwJw');
    expect(script?.getAttribute('data-category')).toBe('Announcements');
    expect(script?.getAttribute('data-category-id')).toBe('DIC_kwDOPrMwJ84DOUOc');
    expect(script?.getAttribute('data-mapping')).toBe('specific');
    expect(script?.getAttribute('data-term')).toBe('article:sistema-financeiro-na-pratica-cwi');
    expect(script?.getAttribute('data-strict')).toBe('1');
  });

  it('deve atualizar o tema do Giscus quando o usuário alternar claro/escuro antes do iframe carregar', () => {
    TestBed.configureTestingModule({
      imports: [ArticleComments],
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const themeStore = TestBed.inject(ThemeStore);
    themeStore.setTheme('light');
    const fixture = TestBed.createComponent(ArticleComments);
    fixture.componentRef.setInput('slug', 'post-teste');
    fixture.detectChanges();

    themeStore.setTheme('dark');
    fixture.detectChanges();
    const darkScript = fixture.nativeElement.querySelector(
      'script[src="https://giscus.app/client.js"]'
    ) as HTMLScriptElement | null;
    themeStore.setTheme('light');
    fixture.detectChanges();
    const lightScript = fixture.nativeElement.querySelector(
      'script[src="https://giscus.app/client.js"]'
    ) as HTMLScriptElement | null;

    expect(darkScript?.getAttribute('data-theme')).toBe('transparent_dark');
    expect(lightScript?.getAttribute('data-theme')).toBe(
      'https://diasgarcia.github.io/giscus-light.css'
    );
  });
});
