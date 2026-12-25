import { Locale } from '../../models/locale';

export function formatArticleDate(isoDate: string, locale: Locale): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((value) => Number.isNaN(value))) {
    return isoDate;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatArticleDateLong(isoDate: string, locale: Locale): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((value) => Number.isNaN(value))) {
    return isoDate;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}
