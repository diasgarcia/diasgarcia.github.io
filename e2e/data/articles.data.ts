export const MOCK_CONTACT_DATA = {
  email: 'e2e@example.com',
  message: 'Synthetic end-to-end contact submission.',
} as const;

export const MOCK_ARTICLE_DATA = {
  primarySlug: 'e2e-primary-article',
  primaryTitleEn: 'Synthetic E2E Primary Article',
  primaryTitlePt: 'Artigo Sintético Principal E2E',
  missingSlug: 'e2e-non-existent-article',
  missingRoutePt: '/pt/rota-e2e-inexistente',
} as const;

export const MOCK_ARTICLES_INDEX = [
  {
    id: MOCK_ARTICLE_DATA.primarySlug,
    title: MOCK_ARTICLE_DATA.primaryTitlePt,
    date: '2026-05-10',
    excerpt: 'Resumo sintético em português para o teste E2E.',
    file: 'e2e/primary/index.md',
    readingMinutes: 2,
    translations: {
      'pt-BR': {
        title: MOCK_ARTICLE_DATA.primaryTitlePt,
        excerpt: 'Resumo sintético em português para o teste E2E.',
        file: 'e2e/primary/index.md',
        readingMinutes: 2,
      },
      en: {
        title: MOCK_ARTICLE_DATA.primaryTitleEn,
        excerpt: 'Synthetic English excerpt for the E2E suite.',
        file: 'e2e/primary/index.en.md',
        readingMinutes: 2,
      },
    },
  },
  {
    id: 'e2e-secondary-article',
    title: 'Artigo Sintético Secundário E2E',
    date: '2026-04-01',
    excerpt: 'Segundo artigo sintético para validar paginação.',
    file: 'e2e/secondary/index.md',
    readingMinutes: 1,
    translations: {
      'pt-BR': {
        title: 'Artigo Sintético Secundário E2E',
        excerpt: 'Segundo artigo sintético para validar paginação.',
        file: 'e2e/secondary/index.md',
        readingMinutes: 1,
      },
      en: {
        title: 'Synthetic E2E Secondary Article',
        excerpt: 'Second synthetic article to validate pagination.',
        file: 'e2e/secondary/index.en.md',
        readingMinutes: 1,
      },
    },
  },
] as const;

export const MOCK_ARTICLE_MARKDOWN: Record<string, string> = {
  'e2e/primary/index.en.md': [
    `# ${MOCK_ARTICLE_DATA.primaryTitleEn}`,
    '',
    'Synthetic English article body rendered exclusively for E2E verification.',
    '',
    '```sql',
    "SELECT 'e2e-ok' AS status;",
    '```',
  ].join('\n'),
  'e2e/primary/index.md': [
    `# ${MOCK_ARTICLE_DATA.primaryTitlePt}`,
    '',
    'Corpo sintético em português renderizado exclusivamente para o teste E2E.',
    '',
    '```sql',
    "SELECT 'e2e-ok' AS status;",
    '```',
  ].join('\n'),
  'e2e/secondary/index.en.md': '# Synthetic E2E Secondary Article\n\nSecondary English body.',
  'e2e/secondary/index.md': '# Artigo Sintético Secundário E2E\n\nCorpo secundário em português.',
};
