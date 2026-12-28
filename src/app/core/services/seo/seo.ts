import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SITE_URL, SOCIAL_LINKS } from '../../data/portfolio';
import { Locale } from '../../models/locale';

export function buildPersonStructuredData(description?: string): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: 'Rafael Dias Garcia',
    alternateName: '@diasgarcia',
    identifier: 'diasgarcia',
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/images/og-card.png`,
    ...(description ? { description } : {}),
    jobTitle: 'Fullstack Software Developer',
    worksFor: {
      '@type': 'Organization',
      name: 'CWI Software',
    },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'UNIFIO — Centro Universitário das Faculdades Integradas de Ourinhos',
    },
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Conservatório Dramático e Musical Dr. Carlos de Campos (Tatuí)',
    },
    sameAs: SOCIAL_LINKS.filter((link) => link.external).map((link) => link.url),
  };
}

export interface SeoAlternate {
  hreflang: string;
  href: string;
}

export interface SeoPayload {
  title: string;
  description: string;
  path: string;
  type: 'website' | 'article';
  locale: Locale;
  image?: string;
  publishedTime?: string;
  robots?: string;
  alternates?: SeoAlternate[];
  structuredData?: Record<string, unknown>;
}

export function normalizeCanonicalPath(path: string): string {
  const clean = path.split(/[?#]/)[0] || '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  if (withLeading === '/' || withLeading.endsWith('/')) {
    return withLeading;
  }
  const lastSegment = withLeading.slice(withLeading.lastIndexOf('/') + 1);
  if (lastSegment.includes('.')) {
    return withLeading;
  }
  return `${withLeading}/`;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(payload: SeoPayload): void {
    const normalizedPath = normalizeCanonicalPath(payload.path);
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const imageUrl = payload.image ?? `${SITE_URL}/images/og-card.png`;
    const ogLocale = payload.locale === 'en' ? 'en_US' : 'pt_BR';
    const ogAlternate = payload.locale === 'en' ? 'pt_BR' : 'en_US';

    this.title.setTitle(payload.title);
    this.meta.updateTag({ name: 'description', content: payload.description });
    this.meta.updateTag({ name: 'robots', content: payload.robots ?? 'index, follow' });
    this.meta.updateTag({ property: 'og:type', content: payload.type });
    this.meta.updateTag({ property: 'og:title', content: payload.title });
    this.meta.updateTag({ property: 'og:description', content: payload.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({ property: 'og:locale', content: ogLocale });
    this.meta.updateTag({ property: 'og:locale:alternate', content: ogAlternate });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: payload.title });
    this.meta.updateTag({ name: 'twitter:description', content: payload.description });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });

    if (payload.publishedTime) {
      this.meta.updateTag({ property: 'article:published_time', content: payload.publishedTime });
    } else {
      this.meta.removeTag('property="article:published_time"');
    }

    this.updateCanonical(canonicalUrl);
    this.updateAlternates(payload.alternates ?? []);
    this.updateRssFeed(payload.locale);

    if (payload.structuredData) {
      this.updateStructuredData(payload.structuredData);
    }
  }

  private updateCanonical(href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private updateAlternates(alternates: SeoAlternate[]): void {
    this.document
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((node) => node.remove());

    for (const alternate of alternates) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', alternate.hreflang);
      link.setAttribute('href', alternate.href);
      this.document.head.appendChild(link);
    }
  }

  private updateRssFeed(locale: Locale): void {
    const rssLink = this.document.querySelector<HTMLLinkElement>(
      'link[rel="alternate"][type="application/rss+xml"]'
    );
    if (!rssLink) {
      return;
    }
    rssLink.setAttribute('href', locale === 'en' ? '/rss.xml' : '/pt/rss.xml');
    rssLink.setAttribute(
      'title',
      locale === 'en' ? 'Rafael Dias Garcia — Articles RSS' : 'Rafael Dias Garcia — Artigos RSS'
    );
  }

  private updateStructuredData(data: Record<string, unknown>): void {
    let script = this.document.querySelector<HTMLScriptElement>('script#structured-data');
    if (!script) {
      script = this.document.createElement('script');
      script.id = 'structured-data';
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }
}
