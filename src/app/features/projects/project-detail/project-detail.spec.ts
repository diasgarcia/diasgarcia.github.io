import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { FETCH_TOKEN, LOCAL_STORAGE_TOKEN } from '../../../core/tokens/browser.tokens';
import { ProjectDetailPage } from './project-detail';

const MOCK_PROJECT_DOCS = [
  {
    id: 'audile',
    articleSlugs: ['audile-leitura-ocr-traducao-no-navegador'],
    translations: {
      'pt-BR': { context: 'PWA client-side', file: 'audile/index.md', ogImage: '/images/og/project-audile.png' },
      en: { context: 'Client-side PWA', file: 'audile/index.en.md', ogImage: '/images/og/project-audile.png' },
    },
  },
  {
    id: 'thoth',
    articleSlugs: ['tinyasr-vs-whisper-large-v3-pt-br', 'thoth-gravador-transcritor-local-obsidian'],
    translations: {
      'pt-BR': {
        context: 'CLI + TUI em Rust',
        file: 'thoth/index.md',
        ogImage: '/images/og/project-thoth.png',
      },
      en: {
        context: 'Rust CLI + TUI',
        file: 'thoth/index.en.md',
        ogImage: '/images/og/project-thoth.png',
      },
    },
  },
  {
    id: 'beremiz',
    articleSlugs: ['beremiz-mentoria-algoritmos-rust-tree-sitter'],
    translations: {
      'pt-BR': {
        context: 'Mentoria de algoritmos · Rust',
        file: 'beremiz/index.md',
        ogImage: '/images/og/project-beremiz-pt.png',
      },
      en: {
        context: 'Algorithm mentoring · Rust',
        file: 'beremiz/index.en.md',
        ogImage: '/images/og/project-beremiz-en.png',
      },
    },
  },
  {
    id: 'opencode-cwi',
    articleSlugs: [],
    translations: {
      'pt-BR': {
        context: 'CWI Software · Mantenedor',
        file: 'opencode-cwi/index.md',
      },
      en: {
        context: 'CWI Software · Maintainer',
        file: 'opencode-cwi/index.en.md',
      },
    },
  },
];

const MOCK_POSTS = [
  {
    id: 'tinyasr-vs-whisper-large-v3-pt-br',
    title: 'TinyASR vs Whisper large-v3',
    date: '2026-12-30',
    excerpt: 'Teste real em PT-BR',
    file: '2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/index.md',
    readingMinutes: 6,
    translations: {
      'pt-BR': {
        title: 'TinyASR vs Whisper large-v3',
        excerpt: 'Teste real em PT-BR',
        file: '2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/index.md',
        readingMinutes: 6,
      },
      en: {
        title: 'TinyASR vs Whisper large-v3 in Portuguese',
        excerpt: 'Real benchmark in PT-BR',
        file: '2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/index.en.md',
        readingMinutes: 6,
      },
    },
  },
  {
    id: 'thoth-gravador-transcritor-local-obsidian',
    title: 'Thoth: gravador dual-track',
    date: '2026-12-18',
    excerpt: 'CLI + TUI em Rust',
    file: '2026/12/18/thoth-gravador-transcritor-local-obsidian/index.md',
    readingMinutes: 8,
    translations: {
      'pt-BR': {
        title: 'Thoth: gravador dual-track',
        excerpt: 'CLI + TUI em Rust',
        file: '2026/12/18/thoth-gravador-transcritor-local-obsidian/index.md',
        readingMinutes: 8,
      },
      en: {
        title: 'Thoth: local-first dual-track recorder',
        excerpt: 'Rust CLI + TUI',
        file: '2026/12/18/thoth-gravador-transcritor-local-obsidian/index.en.md',
        readingMinutes: 8,
      },
    },
  },
];

describe('ProjectDetailPage', () => {
  it('deve carregar markdown do projeto, abrir lightbox, copiar código, listar artigos relacionados e SEO/OG', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/projetos/projects.json') {
        return Promise.resolve(new Response(JSON.stringify(MOCK_PROJECT_DOCS), { status: 200 }));
      }
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response(JSON.stringify(MOCK_POSTS), { status: 200 }));
      }
      if (url === '/projetos/thoth/index.en.md') {
        return Promise.resolve(
          new Response(
            [
              '---',
              'context: "Rust CLI + TUI"',
              '---',
              '',
              '<figure><img src="/artigos/thoth/tui.webp" alt="Thoth TUI"><figcaption>Control Center</figcaption></figure>',
              '',
              '## How it works',
              '',
              '```bash',
              'npx @diasgarcia/thoth',
              '```',
            ].join('\n'),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(
        new Response(
          [
            '---',
            'context: "CLI + TUI em Rust"',
            '---',
            '',
            '## Como funciona',
            '',
            'Descrição em português.',
          ].join('\n'),
          { status: 200 }
        )
      );
    });

    TestBed.configureTestingModule({
      imports: [ProjectDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ProjectDetailPage);
    const localeStore = TestBed.inject(LocaleStore);
    fixture.componentRef.setInput('slug', 'thoth');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!fixture.nativeElement.querySelector('[data-testid="project-related-articles"]')) {
        throw new Error('loading');
      }
    });

    const title = fixture.nativeElement.querySelector(
      '[data-testid="project-detail-title"]'
    ) as HTMLElement;
    const related = fixture.nativeElement.querySelector(
      '[data-testid="project-related-articles"]'
    ) as HTMLElement;
    const prev = fixture.nativeElement.querySelector(
      '[data-testid="project-pagination-prev"]'
    ) as HTMLAnchorElement;
    const next = fixture.nativeElement.querySelector(
      '[data-testid="project-pagination-next"]'
    ) as HTMLAnchorElement;

    expect(title.textContent).toContain('Thoth');
    expect(related.textContent).toContain('TinyASR vs Whisper large-v3 in Portuguese');
    expect(related.textContent).toContain('Thoth: local-first dual-track recorder');
    expect(prev.textContent).toContain('Audile');
    expect(next.textContent).toContain('Beremiz');
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      'https://diasgarcia.com/images/og/project-thoth.png'
    );

    const copyBtn = fixture.nativeElement.querySelector('button.code-copy-btn') as HTMLButtonElement;
    copyBtn.click();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith('npx @diasgarcia/thoth');

    const proseImg = fixture.nativeElement.querySelector(
      '[data-testid="project-prose"] img'
    ) as HTMLImageElement;
    proseImg.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="project-lightbox"]')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="project-lightbox"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');

    localeStore.setLocale('pt-BR');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!(fixture.nativeElement.textContent as string).includes('Descrição em português.')) {
        throw new Error('switching locale');
      }
    });
    expect(related.textContent).toContain('Artigos sobre este projeto');
  });

  it('deve exibir estado de não encontrado com noindex para slug sem página Markdown', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/projetos/projects.json') {
        return Promise.resolve(new Response(JSON.stringify(MOCK_PROJECT_DOCS), { status: 200 }));
      }
      return Promise.resolve(new Response('[]', { status: 200 }));
    });
    TestBed.configureTestingModule({
      imports: [ProjectDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ProjectDetailPage);
    fixture.componentRef.setInput('slug', 'partituras-mcp');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!fixture.nativeElement.querySelector('[data-testid="project-not-found"]')) {
        throw new Error('loading');
      }
    });

    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow'
    );
  });

  it('deve renderizar projeto corporativo CWI sem ano usando contexto e og-card padrão', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/projetos/projects.json') {
        return Promise.resolve(new Response(JSON.stringify(MOCK_PROJECT_DOCS), { status: 200 }));
      }
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response('[]', { status: 200 }));
      }
      return Promise.resolve(new Response('## Overview\n\nInternal CLI fork.', { status: 200 }));
    });

    TestBed.configureTestingModule({
      imports: [ProjectDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ProjectDetailPage);
    fixture.componentRef.setInput('slug', 'opencode-cwi');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      if (!fixture.nativeElement.querySelector('[data-testid="project-detail-meta"]')) {
        throw new Error('loading');
      }
    });

    const meta = fixture.nativeElement.querySelector(
      '[data-testid="project-detail-meta"]'
    ) as HTMLElement;
    expect(meta.textContent?.trim()).toBe('CWI Software · Maintainer');
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      'https://diasgarcia.com/images/og-card.png'
    );

    const toggle = fixture.nativeElement.querySelector(
      '[data-testid="project-ai-tldr-toggle"]'
    ) as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();

    const chatgpt = fixture.nativeElement.querySelector(
      '[data-testid="project-ai-link-chatgpt"]'
    ) as HTMLAnchorElement;
    expect(chatgpt.href).toContain('https://chatgpt.com/?q=');
    expect(chatgpt.href).toContain(
      encodeURIComponent('https://diasgarcia.com/projetos/opencode-cwi/index.en.md')
    );
    expect(chatgpt.href).toContain(
      encodeURIComponent(
        '1) Summarize the core technologies used, the architecture, and the most interesting problem solved.'
      )
    );
  });

  it('deve atualizar imagem OG localizada em PT-BR e EN ao alternar idioma', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === '/projetos/projects.json') {
        return Promise.resolve(new Response(JSON.stringify(MOCK_PROJECT_DOCS), { status: 200 }));
      }
      if (url === '/artigos/posts.json') {
        return Promise.resolve(new Response('[]', { status: 200 }));
      }
      if (url === '/projetos/beremiz/index.en.md') {
        return Promise.resolve(new Response('## Architecture\n\nEnglish.', { status: 200 }));
      }
      return Promise.resolve(new Response('## Arquitetura\n\nPortuguês.', { status: 200 }));
    });

    TestBed.configureTestingModule({
      imports: [ProjectDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ProjectDetailPage);
    const localeStore = TestBed.inject(LocaleStore);
    fixture.componentRef.setInput('slug', 'beremiz');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      if (
        document.querySelector('meta[property="og:image"]')?.getAttribute('content') !==
        'https://diasgarcia.com/images/og/project-beremiz-en.png'
      ) {
        throw new Error('waiting en og');
      }
    });

    localeStore.setLocale('pt-BR');
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      if (
        document.querySelector('meta[property="og:image"]')?.getAttribute('content') !==
        'https://diasgarcia.com/images/og/project-beremiz-pt.png'
      ) {
        throw new Error('waiting pt og');
      }
    });
  });
});
