import { Locale } from './locale';

export interface ArticleVariant {
  title: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
}

export interface ArticleSummary {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  translations?: Partial<Record<Locale, ArticleVariant>>;
}

export interface ArticleDetail {
  id: string;
  date: string;
  title: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  resolvedLocale: Locale;
  hasEnglish: boolean;
  html: string;
  markdown?: string;
}
