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

  it('deve abrir o menu TL;DR com IA apontando para o Markdown do artigo e copiar o texto', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const rawMarkdown = '# Post IA\n\nConteúdo completo em Markdown.';
    const posts = [
      {
        id: 'post-ia',
        title: 'Post IA',
        date: '2026-12-27',
        excerpt: 'Resumo IA',
        file: '2026/12/27/post-ia/index.md',
        readingMinutes: 5,
        translations: {
          'pt-BR': {
            title: 'Post IA',
            excerpt: 'Resumo IA',
            file: '2026/12/27/post-ia/index.md',
            readingMinutes: 5,
          },
          en: {
            title: 'AI Post',
            excerpt: 'AI summary',
            file: '2026/12/27/post-ia/index.en.md',
            readingMinutes: 5,
          },
        },
      },
    ];
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(posts), { status: 200 }));
      }
      if (url.endsWith('index.en.md')) {
        return Promise.resolve(new Response('# AI Post\n\nFull English markdown.', { status: 200 }));
      }
      return Promise.resolve(new Response(rawMarkdown, { status: 200 }));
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
    localeStore.setLocale('pt-BR');
    fixture.componentRef.setInput('slug', 'post-ia');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!fixture.nativeElement.querySelector('[data-testid="article-ai-tldr-toggle"]')) {
        throw new Error('pending');
      }
    });

    const toggle = fixture.nativeElement.querySelector(
      '[data-testid="article-ai-tldr-toggle"]'
    ) as HTMLButtonElement;
    expect(toggle.textContent).toContain('Preguiça de ler?');

    toggle.click();
    fixture.detectChanges();

    const chatgpt = fixture.nativeElement.querySelector(
      '[data-testid="article-ai-link-chatgpt"]'
    ) as HTMLAnchorElement;
    const claude = fixture.nativeElement.querySelector(
      '[data-testid="article-ai-link-claude"]'
    ) as HTMLAnchorElement;
    const perplexity = fixture.nativeElement.querySelector(
      '[data-testid="article-ai-link-perplexity"]'
    ) as HTMLAnchorElement;
    const expectedMdUrl = encodeURIComponent(
      'https://diasgarcia.com/artigos/2026/12/27/post-ia/index.md'
    );

    expect(chatgpt.href).toContain('https://chatgpt.com/?q=');
    expect(chatgpt.href).toContain(
      encodeURIComponent('Por favor, abra esta URL com busca na web e leia o artigo completo:')
    );
    expect(chatgpt.href).toContain(
      encodeURIComponent('1) Resuma os 5 pontos mais importantes e a conclusão.')
    );
    expect(chatgpt.href).toContain(expectedMdUrl);
    expect(claude.href).toContain('https://claude.ai/new?q=');
    expect(perplexity.href).toContain('https://www.perplexity.ai/search?q=');

    const copyMd = fixture.nativeElement.querySelector(
      '[data-testid="article-copy-markdown"]'
    ) as HTMLButtonElement;
    copyMd.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!copyMd.classList.contains('is-copied')) {
        throw new Error('pending');
      }
    });
    expect(writeText).toHaveBeenCalledWith(rawMarkdown);
    expect(copyMd.textContent).toContain('Markdown copiado');

    localeStore.setLocale('en');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!(fixture.nativeElement.textContent as string).includes('Full English markdown.')) {
        throw new Error('pending');
      }
    });
    const chatgptEn = fixture.nativeElement.querySelector(
      '[data-testid="article-ai-link-chatgpt"]'
    ) as HTMLAnchorElement;
    expect(toggle.textContent).toContain('Too long?');
    expect(chatgptEn.href).toContain(
      encodeURIComponent('Please open this URL with web search and read the full article:')
    );
    expect(chatgptEn.href).toContain(
      encodeURIComponent('1) Summarize the 5 most important points and the conclusion.')
    );
    expect(chatgptEn.href).toContain(
      encodeURIComponent('https://diasgarcia.com/artigos/2026/12/27/post-ia/index.en.md')
    );

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="article-ai-tldr-menu"]')).toBeNull();
  });

  it('deve abrir lightbox ao clicar em imagem do artigo, fechar com Escape e ignorar imagem dentro de link', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(
          new Response(
            JSON.stringify([
              {
                id: 'post-img',
                title: 'Post com imagem',
                date: '2026-12-30',
                excerpt: 'Resumo',
                file: '2026/12/30/post-img/index.md',
                readingMinutes: 1,
                translations: {
                  'pt-BR': {
                    title: 'Post com imagem',
                    excerpt: 'Resumo',
                    file: '2026/12/30/post-img/index.md',
                    readingMinutes: 1,
                  },
                },
              },
            ]),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(
        new Response(
          '# Post com imagem\n\n<figure><figcaption>Legenda do diagrama</figcaption><img src="assets/diag.svg" alt="Diagrama"></figure>\n\n<a href="#badge"><img src="assets/link.png" alt="Badge"></a>',
          { status: 200 }
        )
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
    fixture.componentRef.setInput('slug', 'post-img');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!fixture.nativeElement.querySelector('.article-prose img[alt="Diagrama"]')) {
        throw new Error('loading');
      }
    });

    const linkedImg = fixture.nativeElement.querySelector(
      '.article-prose a img[alt="Badge"]'
    ) as HTMLImageElement;
    linkedImg.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="article-lightbox"]')).toBeNull();

    const diagramImg = fixture.nativeElement.querySelector(
      '.article-prose img[alt="Diagrama"]'
    ) as HTMLImageElement;
    diagramImg.click();
    fixture.detectChanges();

    const lightboxImg = fixture.nativeElement.querySelector(
      '[data-testid="article-lightbox-img"]'
    ) as HTMLImageElement;
    const caption = fixture.nativeElement.querySelector(
      '[data-testid="article-lightbox-caption"]'
    ) as HTMLElement;
    expect(lightboxImg.getAttribute('src')).toContain('/artigos/2026/12/30/post-img/assets/diag.svg');
    expect(caption.textContent?.trim()).toBe('Legenda do diagrama');
    expect(document.body.style.overflow).toBe('hidden');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="article-lightbox"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('deve aplicar ogImage do artigo nas meta tags sociais e JSON-LD', async () => {
    const posts = [
      {
        id: 'post-og',
        title: 'Post OG',
        date: '2026-12-30',
        excerpt: 'Resumo OG',
        file: '2026/12/30/post-og/index.md',
        readingMinutes: 2,
        ogImage: '/images/og/post-og-pt.png',
        translations: {
          'pt-BR': {
            title: 'Post OG',
            excerpt: 'Resumo OG',
            file: '2026/12/30/post-og/index.md',
            readingMinutes: 2,
            ogImage: '/images/og/post-og-pt.png',
          },
          en: {
            title: 'OG Post',
            excerpt: 'OG Summary',
            file: '2026/12/30/post-og/index.en.md',
            readingMinutes: 2,
            ogImage: '/images/og/post-og-en.png',
          },
        },
      },
    ];
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(posts), { status: 200 }));
      }
      return Promise.resolve(new Response('# Post OG\n\nConteúdo.', { status: 200 }));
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
    fixture.componentRef.setInput('slug', 'post-og');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      const ogImg = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
      if (ogImg !== 'https://diasgarcia.com/images/og/post-og-en.png') {
        throw new Error('waiting og:image');
      }
    });

    expect(document.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe(
      'https://diasgarcia.com/images/og/post-og-en.png'
    );
  });
});
