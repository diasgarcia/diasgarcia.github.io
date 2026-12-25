import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_TOKEN, LOCAL_STORAGE_TOKEN } from '../../../core/tokens/browser.tokens';
import { ArticleList } from './article-list';

describe('ArticleList', () => {
  it('deve listar artigos carregados a partir do índice', async () => {
    const posts = [
      {
        id: 'post-teste',
        title: 'Post de Teste',
        date: '2025-12-15',
        excerpt: 'Lorem ipsum dolor sit amet.',
        file: '2025/12/15/post-teste/index.md',
        readingMinutes: 1,
      },
    ];
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(posts), { status: 200 }));
    TestBed.configureTestingModule({
      imports: [ArticleList],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ArticleList);

    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (fixture.nativeElement.querySelectorAll('.article-row').length === 0) {
        throw new Error('pending');
      }
    });

    const rows = fixture.nativeElement.querySelectorAll('.article-row');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Post de Teste');
  });
});
