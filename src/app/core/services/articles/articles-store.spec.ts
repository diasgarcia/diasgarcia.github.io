import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_TOKEN } from '../../tokens/browser.tokens';
import { ArticlesStore } from './articles-store';

describe('ArticlesStore', () => {
  it('deve carregar versão em inglês quando existir e calcular vizinhos', async () => {
    const posts = [
      {
        id: 'segundo',
        title: 'Segundo',
        date: '2026-06-05',
        excerpt: 'Resumo 2',
        file: '2026/06/05/segundo/index.md',
        readingMinutes: 3,
        translations: {
          'pt-BR': {
            title: 'Segundo',
            excerpt: 'Resumo 2',
            file: '2026/06/05/segundo/index.md',
            readingMinutes: 3,
          },
          en: {
            title: 'Second',
            excerpt: 'Summary 2',
            file: '2026/06/05/segundo/index.en.md',
            readingMinutes: 3,
          },
        },
      },
      {
        id: 'primeiro',
        title: 'Primeiro',
        date: '2026-01-01',
        excerpt: 'Resumo 1',
        file: '2026/01/01/primeiro/index.md',
        readingMinutes: 2,
        translations: {
          'pt-BR': {
            title: 'Primeiro',
            excerpt: 'Resumo 1',
            file: '2026/01/01/primeiro/index.md',
            readingMinutes: 2,
          },
          en: {
            title: 'First',
            excerpt: 'Summary 1',
            file: '2026/01/01/primeiro/index.en.md',
            readingMinutes: 2,
          },
        },
      },
    ];
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(posts), { status: 200 }));
      }
      if (url.endsWith('index.en.md')) {
        return Promise.resolve(new Response('# First\n\nEnglish body.', { status: 200 }));
      }
      return Promise.resolve(new Response('# Primeiro\n\nConteúdo em português.', { status: 200 }));
    });
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: FETCH_TOKEN, useValue: fetchMock },
      ],
    });
    const store = TestBed.inject(ArticlesStore);

    const enDetail = await store.loadArticle('primeiro', 'en');
    const ptDetail = await store.loadArticle('primeiro', 'pt-BR');
    const neighbors = store.getNeighbors('primeiro');

    expect(enDetail?.title).toBe('First');
    expect(enDetail?.resolvedLocale).toBe('en');
    expect(enDetail?.html).toContain('<p>English body.</p>');
    expect(ptDetail?.title).toBe('Primeiro');
    expect(ptDetail?.resolvedLocale).toBe('pt-BR');
    expect(ptDetail?.html).toContain('<p>Conteúdo em português.</p>');
    expect(neighbors.next?.id).toBe('segundo');
    expect(neighbors.previous).toBeNull();
  });

  it('deve expor estado de erro quando a busca do índice falhar', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('', { status: 500 }));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: FETCH_TOKEN, useValue: fetchMock },
      ],
    });
    const store = TestBed.inject(ArticlesStore);

    const list = await store.loadIndex();

    expect(list).toEqual([]);
    expect(store.error()).toBe('load_failed');
  });
});
