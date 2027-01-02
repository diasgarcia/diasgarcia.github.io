import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import go from 'highlight.js/lib/languages/go';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import plaintext from 'highlight.js/lib/languages/plaintext';
import python from 'highlight.js/lib/languages/python';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import { Marked } from 'marked';
import { Locale } from '../../models/locale';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('css', css);
hljs.registerLanguage('go', go);
hljs.registerLanguage('java', java);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('plaintext', plaintext);
hljs.registerLanguage('text', plaintext);
hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('rust', rust);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('yml', yaml);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function stripFrontmatter(raw: string): string {
  const normalized = raw.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return match ? normalized.slice(match[0].length) : normalized;
}

export function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+.+(?:\r?\n){1,2}/, '');
}

export function resolveArticleAssetUrl(
  url: string,
  articleFile: string,
  assetBase = '/artigos'
): string {
  if (!url) return url;
  if (/^(https?:|mailto:|tel:|#|\/|data:)/i.test(url)) {
    return url;
  }

  const normalized = url.replace(/^\.\//, '').replace(/\.svg$/i, '.png');
  if (/^\d{4}\/\d{2}\/\d{2}\//.test(normalized)) {
    return `${assetBase}/${normalized}`;
  }

  const lastSlash = articleFile.lastIndexOf('/');
  const baseDir = lastSlash === -1 ? '' : articleFile.slice(0, lastSlash + 1);
  return `${assetBase}/${baseDir}${normalized}`;
}

function rewriteInlineHtmlAssetUrls(
  html: string,
  articleFile: string,
  assetBase = '/artigos'
): string {
  return html.replace(/<img\b([^>]*)>/gi, (_match, rawAttrs: string) => {
    let attrs = rawAttrs.replace(
      /(\bsrc=["'])([^"']+)(["'])/i,
      (_srcMatch: string, prefix: string, src: string, suffix: string) =>
        `${prefix}${resolveArticleAssetUrl(src, articleFile, assetBase)}${suffix}`
    );
    if (!/\bloading\s*=/i.test(attrs)) {
      attrs += ' loading="lazy"';
    }
    if (!/\bdecoding\s*=/i.test(attrs)) {
      attrs += ' decoding="async"';
    }
    return `<img${attrs}>`;
  });
}

function addLazyLoadingToIframes(html: string): string {
  return html.replace(/<iframe\b([^>]*)>/gi, (match, attrs: string) => {
    if (/\bloading\s*=/i.test(attrs)) {
      return match;
    }
    return `<iframe loading="lazy"${attrs}>`;
  });
}

function wrapTables(html: string): string {
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (tableHtml) => `<div class="table-wrap">${tableHtml}</div>`);
}

export function renderArticleMarkdown(
  rawMarkdown: string,
  articleFile: string,
  locale: Locale = 'en',
  assetBase = '/artigos'
): string {
  const withoutFrontmatter = stripFrontmatter(rawMarkdown);
  const body = stripLeadingH1(withoutFrontmatter);
  const copyLabel = locale === 'pt-BR' ? 'Copiar' : 'Copy';
  const copyAria = locale === 'pt-BR' ? 'Copiar código' : 'Copy code';

  const parser = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      code({ text, lang }) {
        const language = lang?.trim().toLowerCase() ?? '';
        const highlighted =
          language && hljs.getLanguage(language)
            ? hljs.highlight(text, { language }).value
            : escapeHtml(text);
        const langClass = language ? ` language-${escapeHtml(language)}` : '';
        return `<div class="code-block"><button type="button" class="code-copy-btn" data-testid="article-code-copy" aria-label="${copyAria}">${copyLabel}</button><pre><code class="hljs${langClass}">${highlighted}</code></pre></div>\n`;
      },
      image({ href, title, text }) {
        const resolved = resolveArticleAssetUrl(href, articleFile, assetBase);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(resolved)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async"${titleAttr}>`;
      },
      link({ href, title, tokens }) {
        const label = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        const external = /^https?:\/\//i.test(href);
        const relAttr = external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(href)}"${titleAttr}${relAttr}>${label}</a>`;
      },
    },
  });

  const html = parser.parse(body);
  const rendered = typeof html === 'string' ? html : '';
  return wrapTables(
    addLazyLoadingToIframes(rewriteInlineHtmlAssetUrls(rendered, articleFile, assetBase))
  );
}
