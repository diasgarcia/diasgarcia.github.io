import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { SeoService } from './seo';

describe('SeoService', () => {
  it('deve atualizar título, meta tags, canonical e JSON-LD para artigo', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const seo = TestBed.inject(SeoService);
    const title = TestBed.inject(Title);
    const meta = TestBed.inject(Meta);

    seo.update({
      title: 'Artigo Teste — Rafael Dias Garcia',
      description: 'Descrição do artigo',
      path: '/artigos/teste',
      type: 'article',
      locale: 'pt-BR',
      publishedTime: '2026-06-05',
      alternates: [
        { hreflang: 'pt-BR', href: 'https://diasgarcia.com/pt/' },
        { hreflang: 'en', href: 'https://diasgarcia.com/' },
      ],
      structuredData: { '@type': 'BlogPosting', headline: 'Artigo Teste' },
    });

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const alternates = document.querySelectorAll('link[rel="alternate"][hreflang]');
    const script = document.querySelector<HTMLScriptElement>('script#structured-data');
    expect(title.getTitle()).toBe('Artigo Teste — Rafael Dias Garcia');
    expect(meta.getTag('property="og:type"')?.content).toBe('article');
    expect(meta.getTag('property="article:published_time"')?.content).toBe('2026-06-05');
    expect(canonical?.getAttribute('href')).toBe('https://diasgarcia.com/artigos/teste/');
    expect(meta.getTag('property="og:url"')?.content).toBe('https://diasgarcia.com/artigos/teste/');
    expect(alternates.length).toBe(2);
    expect(script?.textContent).toContain('"BlogPosting"');
  });
});
