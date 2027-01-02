import { MOCK_ARTICLE_DATA } from './articles.data';

export const MOCK_PROJECT_DATA = {
  primarySlug: 'beremiz',
  primaryName: 'Beremiz',
  cwiSlug: 'opencode-cwi',
  cwiName: 'OpenCode · CWI',
  cwiContextEn: 'CWI Software · Maintainer',
  cwiContextPt: 'CWI Software · Mantenedor',
  missingSlug: 'e2e-non-existent-project',
} as const;

export const MOCK_PROJECT_PREVIEW_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

export const MOCK_PROJECTS_INDEX = [
  {
    id: MOCK_PROJECT_DATA.primarySlug,
    articleSlugs: [MOCK_ARTICLE_DATA.primarySlug],
    translations: {
      'pt-BR': {
        context: 'Projeto Sintético E2E · Rust',
        file: 'e2e/beremiz/index.md',
      },
      en: {
        context: 'Synthetic E2E Project · Rust',
        file: 'e2e/beremiz/index.en.md',
      },
    },
  },
  {
    id: MOCK_PROJECT_DATA.cwiSlug,
    articleSlugs: [],
    translations: {
      'pt-BR': {
        context: MOCK_PROJECT_DATA.cwiContextPt,
        file: 'e2e/opencode-cwi/index.md',
      },
      en: {
        context: MOCK_PROJECT_DATA.cwiContextEn,
        file: 'e2e/opencode-cwi/index.en.md',
      },
    },
  },
] as const;

export const MOCK_PROJECT_MARKDOWN: Record<string, string> = {
  'e2e/beremiz/index.en.md': [
    '---',
    'context: "Synthetic E2E Project · Rust"',
    '---',
    '',
    '<figure>',
    '  <img src="assets/e2e-preview.png" alt="Synthetic E2E project preview" width="320" height="180">',
    '  <figcaption>Synthetic E2E preview image.</figcaption>',
    '</figure>',
    '',
    '## Overview',
    '',
    'Synthetic English project body rendered exclusively for E2E verification.',
    '',
    '```bash',
    'npx @diasgarcia/beremiz new',
    '```',
  ].join('\n'),
  'e2e/beremiz/index.md': [
    '---',
    'context: "Projeto Sintético E2E · Rust"',
    '---',
    '',
    '<figure>',
    '  <img src="assets/e2e-preview.png" alt="Prévia sintética do projeto E2E" width="320" height="180">',
    '  <figcaption>Imagem sintética para o teste E2E.</figcaption>',
    '</figure>',
    '',
    '## Visão geral',
    '',
    'Corpo sintético em português renderizado exclusivamente para o teste E2E.',
    '',
    '```bash',
    'npx @diasgarcia/beremiz new',
    '```',
  ].join('\n'),
  'e2e/opencode-cwi/index.en.md': [
    '---',
    `context: "${MOCK_PROJECT_DATA.cwiContextEn}"`,
    '---',
    '',
    '## Context',
    '',
    'Synthetic corporate project page in English for E2E verification.',
  ].join('\n'),
  'e2e/opencode-cwi/index.md': [
    '---',
    `context: "${MOCK_PROJECT_DATA.cwiContextPt}"`,
    '---',
    '',
    '## Contexto',
    '',
    'Página sintética de projeto corporativo em português para o teste E2E.',
  ].join('\n'),
};
