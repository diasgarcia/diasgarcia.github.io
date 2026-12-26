import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { FETCH_TOKEN, LOCAL_STORAGE_TOKEN } from '../../../core/tokens/browser.tokens';
import { ArticleDetailPage } from './article-detail';

describe('ArticleDetailPage', () => {
  it('deve renderizar artigo existente a partir do slug', async () => {
    const posts = [
      {
        id: 'post-teste',
        title: 'Post de Teste',
        date: '2025-12-15',
        excerpt: 'Resumo teste',
        file: '2025/12/15/post-teste/index.md',
        readingMinutes: 1,
      },
    ];
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(posts), { status: 200 }));
      }
      return Promise.resolve(
        new Response('# Post de Teste\n\nParágrafo de leitura.', { status: 200 })
      );
    });
    TestBed.configureTestingModule({
      imports: [ArticleDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ArticleDetailPage);
    fixture.componentRef.setInput('slug', 'post-teste');

    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!(fixture.nativeElement.textContent as string).includes('Parágrafo de leitura.')) {
        throw new Error('pending');
      }
    });

    const content = fixture.nativeElement.textContent as string;
    expect(content).toContain('Post de Teste');
    expect(content).toContain('Parágrafo de leitura.');
  });

  it('deve manter o elemento do artigo montado sem piscar ao trocar de idioma', async () => {
    const posts = [
      {
        id: 'post-teste',
        title: 'Post de Teste',
        date: '2025-12-15',
        excerpt: 'Resumo teste',
        file: '2025/12/15/post-teste/index.md',
        readingMinutes: 1,
        translations: {
          'pt-BR': {
            title: 'Post de Teste',
            excerpt: 'Resumo teste',
            file: '2025/12/15/post-teste/index.md',
            readingMinutes: 1,
          },
          en: {
            title: 'Test Post',
            excerpt: 'Test summary',
            file: '2025/12/15/post-teste/index.en.md',
            readingMinutes: 1,
          },
        },
      },
    ];
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(posts), { status: 200 }));
      }
      if (url.endsWith('index.en.md')) {
        return Promise.resolve(new Response('# Test Post\n\nEnglish paragraph.', { status: 200 }));
      }
      return Promise.resolve(
        new Response('# Post de Teste\n\nParágrafo em português.', { status: 200 })
      );
    });
    TestBed.configureTestingModule({
      imports: [ArticleDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(ArticleDetailPage);
    const localeStore = TestBed.inject(LocaleStore);
    fixture.componentRef.setInput('slug', 'post-teste');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!(fixture.nativeElement.textContent as string).includes('English paragraph.')) {
        throw new Error('pending');
      }
    });
    const articleNodeBefore = fixture.nativeElement.querySelector(
      'article.article-document'
    ) as HTMLElement;

    localeStore.setLocale('pt-BR');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!(fixture.nativeElement.textContent as string).includes('Parágrafo em português.')) {
        throw new Error('pending');
      }
    });

    const articleNodeAfter = fixture.nativeElement.querySelector(
      'article.article-document'
    ) as HTMLElement;
    expect(articleNodeAfter).toBe(articleNodeBefore);
    expect(fixture.nativeElement.textContent).toContain('Parágrafo em português.');
  });

  it('deve copiar o código do bloco e mostrar feedback visual ao clicar no botão', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const posts = [
      {
        id: 'post-code',
        title: 'Post Code',
        date: '2026-01-10',
        excerpt: 'Code excerpt',
        file: '2026/01/10/post-code/index.md',
        readingMinutes: 1,
      },
    ];
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(posts), { status: 200 }));
      }
      return Promise.resolve(
        new Response('# Post Code\n\n```sql\nSELECT 1;\n```', { status: 200 })
      );
    });
    TestBed.configureTestingModule({
      imports: [ArticleDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(ArticleDetailPage);
    fixture.componentRef.setInput('slug', 'post-code');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!fixture.nativeElement.querySelector('[data-testid="article-code-copy"]')) {
        throw new Error('pending');
      }
    });
    const copyButton = fixture.nativeElement.querySelector(
      '[data-testid="article-code-copy"]'
    ) as HTMLButtonElement;

    copyButton.click();
    await vi.waitFor(() => {
      if (!copyButton.classList.contains('is-copied')) {
        throw new Error('pending');
      }
    });

    expect(writeText).toHaveBeenCalledWith('SELECT 1;');
    expect(copyButton.textContent?.trim()).toBe('Copied');
  });
});
