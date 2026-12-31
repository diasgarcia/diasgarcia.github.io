import { describe, expect, it } from 'vitest';
import {
  renderArticleMarkdown,
  resolveArticleAssetUrl,
  stripFrontmatter,
  stripLeadingH1,
} from './markdown-renderer';

describe('markdown-renderer', () => {
  it('deve remover frontmatter inicial com BOM', () => {
    const raw = '\uFEFF---\ntitle: Teste\ndate: 2026-01-01\n---\nCorpo do artigo';

    const result = stripFrontmatter(raw);

    expect(result).toBe('Corpo do artigo');
  });

  it('deve remover apenas o primeiro H1 do markdown', () => {
    const raw = '# Título\n\nParágrafo inicial\n\n## Subtítulo';

    const result = stripLeadingH1(raw);

    expect(result).toBe('Parágrafo inicial\n\n## Subtítulo');
  });

  it('deve resolver caminhos relativos e datados de assets de artigos', () => {
    const articleFile = '2026/06/05/sistema-financeiro-na-pratica-cwi/index.md';

    const datedAsset = resolveArticleAssetUrl(
      '2026/06/05/sistema-financeiro-na-pratica-cwi/assets/camadas-sfn.svg',
      articleFile
    );
    const relativeAsset = resolveArticleAssetUrl('./assets/diagrama.png', articleFile);
    const externalUrl = resolveArticleAssetUrl('https://example.com/img.svg', articleFile);

    expect(datedAsset).toBe(
      '/artigos/2026/06/05/sistema-financeiro-na-pratica-cwi/assets/camadas-sfn.png'
    );
    expect(relativeAsset).toBe(
      '/artigos/2026/06/05/sistema-financeiro-na-pratica-cwi/assets/diagrama.png'
    );
    expect(externalUrl).toBe('https://example.com/img.svg');
  });

  it('deve destacar código, reescrever imagens HTML e abrir links externos em nova aba', () => {
    const markdown = [
      '# Título Duplicado',
      '',
      'Veja [Google](https://google.com).',
      '',
      '```ts',
      'const x: number = 42;',
      '```',
      '',
      '<figure><img src="2026/06/05/sfn/assets/camadas.svg" alt="SFN"></figure>',
    ].join('\n');

    const html = renderArticleMarkdown(markdown, '2026/06/05/sfn/index.md');

    expect(html).not.toContain('<h1>');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).toContain('class="hljs language-ts"');
    expect(html).toContain('data-testid="article-code-copy"');
    expect(html).toContain('src="/artigos/2026/06/05/sfn/assets/camadas.png"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
  });

  it('deve adicionar loading="lazy" em iframes embutidos sem sobrescrever atributo existente', () => {
    const markdown = [
      '<iframe src="https://www.youtube.com/embed/abc" title="Video"></iframe>',
      '<iframe src="https://example.com" title="Custom" loading="eager"></iframe>',
    ].join('\n');

    const html = renderArticleMarkdown(markdown, '2026/01/04/test/index.md');

    expect(html).toContain('<iframe loading="lazy" src="https://www.youtube.com/embed/abc" title="Video">');
    expect(html).toContain('<iframe src="https://example.com" title="Custom" loading="eager">');
  });

  it('deve envolver tabelas markdown em um wrapper rolável .table-wrap', () => {
    const markdown = ['| Camada | Local |', '| --- | --- |', '| Pages | pages/ |'].join('\n');

    const html = renderArticleMarkdown(markdown, '2026/04/10/test/index.md');

    expect(html).toContain('<div class="table-wrap"><table>');
    expect(html).toContain('</table></div>');
  });
});
