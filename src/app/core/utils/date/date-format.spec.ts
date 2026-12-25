import { describe, expect, it } from 'vitest';
import { formatArticleDate, formatArticleDateLong } from './date-format';

describe('date-format', () => {
  it('deve formatar data curta em pt-BR sem deslocamento de fuso', () => {
    const formatted = formatArticleDate('2026-06-05', 'pt-BR');

    expect(formatted).toContain('05');
    expect(formatted).toContain('2026');
  });

  it('deve formatar data longa em en', () => {
    const formatted = formatArticleDateLong('2026-06-05', 'en');

    expect(formatted).toContain('June');
    expect(formatted).toContain('05');
    expect(formatted).toContain('2026');
  });

  it('deve retornar entrada original quando a data for inválida', () => {
    const shortResult = formatArticleDate('data-invalida', 'pt-BR');
    const longResult = formatArticleDateLong('2026-xx-05', 'en');

    expect(shortResult).toBe('data-invalida');
    expect(longResult).toBe('2026-xx-05');
  });
});
