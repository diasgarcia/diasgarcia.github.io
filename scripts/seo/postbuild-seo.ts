import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import { ALL_PROJECTS } from '../../src/app/core/data/portfolio.ts';
import type { ProjectItem } from '../../src/app/core/models/portfolio';
import {
  parseProjectFrontmatter,
  resolveProjectOgSourceAbs,
  type ProjectDocIndexItem,
} from '../build-projects.ts';
import {
  extractArticleOgSource,
  generateArticleOgPng,
  type FrontmatterData,
} from './article-og.ts';

type LangCode = 'en' | 'pt-BR';

interface AlternateLink {
  hreflang: string;
  href: string;
}

interface ArticleVariant {
  title: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  ogImage?: string;
}

interface ArticlePost {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  ogImage?: string;
  translations?: {
    'pt-BR': ArticleVariant;
    en?: ArticleVariant;
  };
}

interface StampMeta {
  lang?: LangCode;
  title: string;
  description: string;
  url: string;
  type: 'website' | 'article';
  image?: string;
  imageAlt?: string;
  alternates?: AlternateLink[];
  structuredData?: Record<string, unknown>;
  noscriptHtml?: string;
}

interface StaticPageSpec {
  dir: string[];
  lang: LangCode;
  title: string;
  description: string;
  url: string;
  alternates: AlternateLink[];
  structuredData: Record<string, unknown>;
  noscriptHtml: string;
}

const rootDir = process.cwd();
const sourceArticlesDir = path.join(rootDir, 'content', 'artigos');
const sourceProjectsDir = path.join(rootDir, 'content', 'projetos');
const distDir = path.join(rootDir, 'dist', 'portfolio', 'browser');
const indexHtmlPath = path.join(distDir, 'index.html');
const postsJsonPath = path.join(distDir, 'artigos', 'posts.json');
const projectsJsonPath = path.join(distDir, 'projetos', 'projects.json');

const SITE_URL = 'https://diasgarcia.com';
const SOCIAL_IMAGE = `${SITE_URL}/images/og-card.png`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceTag(html: string, pattern: RegExp, replacement: string): string {
  return html.replace(pattern, replacement);
}

function parseFrontmatterData(raw: string): { data: FrontmatterData; body: string } {
  const normalized = raw.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: normalized };
  const data: FrontmatterData = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (key) data[key] = value.replace(/^['"]|['"]$/g, '');
  }
  return { data, body: normalized.slice(match[0].length) };
}

function stripFrontmatter(raw: string): string {
  const normalized = raw.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return match ? normalized.slice(match[0].length) : normalized;
}

function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+.+(?:\r?\n){1,2}/, '');
}

function resolveArticleAssetUrl(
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

function rewriteAssetUrlsInHtml(
  html: string,
  articleFile: string,
  assetBase = '/artigos'
): string {
  return html.replace(
    /(<(?:img|source)\b[^>]*?\bsrc=["'])([^"']+)(["'])/gi,
    (_m: string, p: string, src: string, s: string) => {
      return `${p}${resolveArticleAssetUrl(src, articleFile, assetBase)}${s}`;
    }
  );
}

function renderNav(lang: LangCode, alternatePath: string | null): string {
  const isEn = lang === 'en';
  const links = isEn
    ? [
        { href: '/', label: 'Home' },
        { href: '/projects/', label: 'Projects' },
        { href: '/articles/', label: 'Articles' },
        { href: '/about/', label: 'Background' },
        ...(alternatePath ? [{ href: alternatePath, label: 'Versão em português' }] : []),
      ]
    : [
        { href: '/pt/', label: 'Início' },
        { href: '/pt/projetos/', label: 'Projetos' },
        { href: '/pt/artigos/', label: 'Artigos' },
        { href: '/pt/trajetoria/', label: 'Trajetória' },
        ...(alternatePath ? [{ href: alternatePath, label: 'English version' }] : []),
      ];

  return `<nav aria-label="${isEn ? 'Primary navigation' : 'Navegação principal'}"><ul>${links
    .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join('')}</ul></nav>`;
}

function renderHomeNoscript(lang: LangCode, posts: ArticlePost[]): string {
  const isEn = lang === 'en';
  const recentPosts = posts.slice(0, 6);
  const postItems = recentPosts
    .map((post) => {
      const slug = encodeURIComponent(post.id);
      const pt = post.translations?.['pt-BR'] ?? post;
      const variant = isEn ? (post.translations?.en ?? pt) : pt;
      const href = isEn && post.translations?.en ? `/articles/${slug}/` : `/pt/artigos/${slug}/`;
      return `<li><a href="${href}">${escapeHtml(variant.title)}</a> (<time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>) — ${escapeHtml(variant.excerpt)}</li>`;
    })
    .join('\n      ');

  if (isEn) {
    return `${renderNav('en', '/pt/')}
    <h1>Rafael Dias Garcia (@diasgarcia)</h1>
    <p>Fullstack Software Developer at CWI Software, Software Engineering undergraduate at UNIFIO, PIBIC/CNPq research fellow, and open-source builder in Angular, Rust, TypeScript, and Python.</p>
    <section>
      <h2>Selected Projects</h2>
      <ul>
        <li><a href="https://techskillsbr.diasgarcia.com/">Tech Skills Brasil</a> — Open observatory analyzing Brazilian tech job postings (PIBIC/CNPq research).</li>
        <li><a href="https://audile.diasgarcia.com/">Audile</a> — 100% client-side Angular 22 PWA for TTS, local OCR, and offline translation.</li>
        <li><a href="https://thoth.diasgarcia.com/">Thoth</a> — Local-first Rust CLI + TUI for dual-track meeting recording, GPU transcription, and Obsidian notes.</li>
        <li><a href="https://beremiz.diasgarcia.com/">Beremiz</a> — Agent-guided algorithm mentoring with a deterministic Rust and tree-sitter engine.</li>
        <li>OpenCode · CWI — Maintainer of CWI’s internal OpenCode distribution.</li>
      </ul>
    </section>
    <section>
      <h2>Recent Articles</h2>
      <ul>
      ${postItems}
      </ul>
      <p><a href="/articles/">View all ${posts.length} articles</a></p>
    </section>`;
  }

  return `${renderNav('pt-BR', '/')}
    <h1>Rafael Dias Garcia (@diasgarcia)</h1>
    <p>Desenvolvedor Fullstack na CWI Software, graduando em Engenharia de Software na UNIFIO, pesquisador bolsista PIBIC/CNPq e criador de projetos open-source em Angular, Rust, TypeScript e Python.</p>
    <section>
      <h2>Projetos em destaque</h2>
      <ul>
        <li><a href="https://techskillsbr.diasgarcia.com/">Tech Skills Brasil</a> — Observatório aberto de competências técnicas em vagas de tecnologia no Brasil (pesquisa PIBIC/CNPq).</li>
        <li><a href="https://audile.diasgarcia.com/">Audile</a> — PWA Angular 22 100% client-side para TTS, OCR local e tradução offline.</li>
        <li><a href="https://thoth.diasgarcia.com/">Thoth</a> — CLI + TUI local-first em Rust para gravação em duas faixas, transcrição em GPU e notas no Obsidian.</li>
        <li><a href="https://beremiz.diasgarcia.com/">Beremiz</a> — Mentoria de algoritmos guiada por agentes com motor determinístico em Rust e tree-sitter.</li>
        <li>OpenCode · CWI — Mantenedor da distribuição corporativa do OpenCode na CWI.</li>
      </ul>
    </section>
    <section>
      <h2>Artigos recentes</h2>
      <ul>
      ${postItems}
      </ul>
      <p><a href="/pt/artigos/">Ver todos os ${posts.length} artigos</a></p>
    </section>`;
}

function renderProjectsNoscript(lang: LangCode): string {
  if (lang === 'en') {
    return `${renderNav('en', '/pt/projetos/')}
    <h1>Projects — Rafael Dias Garcia</h1>
    <p>Public open-source software, enterprise engineering at CWI Software, and a 24/7 ARM64 home server.</p>
    <section>
      <h2>Public Projects</h2>
      <ul>
        <li><a href="/projects/tech-skills-brasil/">Tech Skills Brasil</a> — Open observatory of Brazilian tech job market skills (Angular, Python, SQLite, PIBIC/CNPq).</li>
        <li><a href="/projects/audile/">Audile</a> — 100% client-side Angular 22 PWA for neural TTS, local OCR, and offline translation.</li>
        <li><a href="/projects/thoth/">Thoth</a> — Local-first Rust CLI + TUI for meeting recording, Whisper/GPU transcription, and Obsidian notes.</li>
        <li><a href="/projects/beremiz/">Beremiz</a> — Agent-guided algorithm mentoring with a Rust and tree-sitter engine (npm: @diasgarcia/beremiz).</li>
        <li><a href="https://github.com/diasgarcia/partituras-mcp">Partituras MCP</a> — University sheet music repertoire project with MCP servers in Python and TypeScript, integrated and tested with OpenCode.</li>
      </ul>
    </section>
    <section>
      <h2>CWI Software</h2>
      <ul>
        <li><a href="/projects/opencode-cwi/">OpenCode · CWI</a> — Maintainer of CWI’s internal OpenCode distribution (TypeScript, Bun, MSAL).</li>
        <li><a href="/projects/cwi-platform/">Rocket — Fullstack, Quality &amp; AppSec</a> — Fullstack features, RBAC, web security hardening, Playwright E2E/API suites, and k6 load testing.</li>
        <li><a href="/projects/logos-cwi/">Logos</a> — Internal platform for curating and distributing agent skills and docs over MCP.</li>
        <li><a href="/projects/mcp-tooling-cwi/">Internal MCP Servers &amp; Tooling</a> — TypeScript and Node.js MCP servers, skills, and workflow automations.</li>
      </ul>
    </section>
    <section>
      <h2>Homelab</h2>
      <ul>
        <li><a href="/projects/galaxy-m51-homelab/">Galaxy M51 Home Server</a> — 24/7 Debian ARM64 server hosting personal ai-memory and daily Tech Skills Brasil jobs.</li>
      </ul>
    </section>`;
  }

  return `${renderNav('pt-BR', '/projects/')}
    <h1>Projetos — Rafael Dias Garcia</h1>
    <p>Projetos públicos open-source, atuação em engenharia na CWI Software e servidor residencial ARM64 24/7.</p>
    <section>
      <h2>Projetos públicos</h2>
      <ul>
        <li><a href="/pt/projetos/tech-skills-brasil/">Tech Skills Brasil</a> — Observatório aberto de competências técnicas do mercado brasileiro de tecnologia (Angular, Python, SQLite, PIBIC/CNPq).</li>
        <li><a href="/pt/projetos/audile/">Audile</a> — PWA Angular 22 100% client-side para TTS neural, OCR local e tradução offline.</li>
        <li><a href="/pt/projetos/thoth/">Thoth</a> — CLI + TUI local-first em Rust para gravação de reuniões, transcrição em GPU e notas no Obsidian.</li>
        <li><a href="/pt/projetos/beremiz/">Beremiz</a> — Mentoria de algoritmos guiada por agentes com motor em Rust e tree-sitter (npm: @diasgarcia/beremiz).</li>
        <li><a href="https://github.com/diasgarcia/partituras-mcp">Partituras MCP</a> — Projeto da faculdade para gestão de repertório musical com servidor MCP em Python e TypeScript, integrado e testado com o OpenCode.</li>
      </ul>
    </section>
    <section>
      <h2>CWI Software</h2>
      <ul>
        <li><a href="/pt/projetos/opencode-cwi/">OpenCode · CWI</a> — Mantenedor da distribuição corporativa do OpenCode na CWI (TypeScript, Bun, MSAL).</li>
        <li><a href="/pt/projetos/cwi-platform/">Rocket — Fullstack, Qualidade &amp; AppSec</a> — Funcionalidades fullstack, RBAC, segurança web, suítes Playwright E2E/API e testes de carga com k6.</li>
        <li><a href="/pt/projetos/logos-cwi/">Logos</a> — Plataforma interna de curadoria e distribuição de skills e documentação para agentes via MCP.</li>
        <li><a href="/pt/projetos/mcp-tooling-cwi/">Servidores MCP &amp; Ferramentas Internas</a> — Servidores MCP, skills e automações em TypeScript e Node.js.</li>
      </ul>
    </section>
    <section>
      <h2>Homelab</h2>
      <ul>
        <li><a href="/pt/projetos/galaxy-m51-homelab/">Servidor residencial Galaxy M51</a> — Debian ARM64 rodando 24/7 com ai-memory pessoal e jobs diários do Tech Skills Brasil.</li>
      </ul>
    </section>`;
}

function renderArticlesListNoscript(lang: LangCode, posts: ArticlePost[]): string {
  const isEn = lang === 'en';
  const items = posts
    .map((post) => {
      const slug = encodeURIComponent(post.id);
      const pt = post.translations?.['pt-BR'] ?? post;
      const variant = isEn ? (post.translations?.en ?? pt) : pt;
      const href = isEn && post.translations?.en ? `/articles/${slug}/` : `/pt/artigos/${slug}/`;
      return `<li><article><h2><a href="${href}">${escapeHtml(variant.title)}</a></h2><p><time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time> · ${variant.readingMinutes} min</p><p>${escapeHtml(variant.excerpt)}</p></article></li>`;
    })
    .join('\n      ');

  return `${renderNav(lang, isEn ? '/pt/artigos/' : '/articles/')}
    <h1>${isEn ? 'Articles — Rafael Dias Garcia' : 'Artigos — Rafael Dias Garcia'}</h1>
    <p>${
      isEn
        ? 'Technical notes and articles on software engineering, fullstack development, automated testing, Rust, Angular, Java, Go, and SQL.'
        : 'Artigos técnicos e notas de estudo sobre engenharia de software, desenvolvimento fullstack, testes automatizados, Rust, Angular, Java, Go e SQL.'
    }</p>
    <ol>
      ${items}
    </ol>`;
}

function renderAboutNoscript(lang: LangCode): string {
  if (lang === 'en') {
    return `${renderNav('en', '/pt/trajetoria/')}
    <h1>Background — Rafael Dias Garcia</h1>
    <p>Fullstack Software Developer at CWI Software, Software Engineering undergraduate at UNIFIO, PIBIC/CNPq researcher, and classical music graduate from Conservatório de Tatuí.</p>
    <section>
      <h2>Experience</h2>
      <ul>
        <li><strong>CWI Software</strong> — Fullstack Software Developer &amp; QA (TypeScript, React/Next.js, Node.js, FastAPI, PostgreSQL, Playwright, k6, AppSec, internal OpenCode maintainer).</li>
        <li><strong>UNIFIO / CNPq (PIBIC)</strong> — Undergraduate researcher building Tech Skills Brasil, an open observatory of Brazilian tech job postings.</li>
      </ul>
    </section>
    <section>
      <h2>Education</h2>
      <ul>
        <li><strong>UNIFIO — Centro Universitário das Faculdades Integradas de Ourinhos</strong> — B.Sc. in Software Engineering (in progress).</li>
        <li><strong>Conservatório Dramático e Musical Dr. Carlos de Campos (Tatuí)</strong> — Classical music training.</li>
      </ul>
    </section>
    <section>
      <h2>Profiles</h2>
      <ul>
        <li><a href="https://github.com/diasgarcia">GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/diasgarcia/">LinkedIn</a></li>
        <li><a href="https://x.com/odiasgarcia">X</a></li>
        <li><a href="https://huggingface.co/diasgarcia">Hugging Face</a></li>
        <li><a href="https://www.kaggle.com/rafaeldiasgarcia">Kaggle</a></li>
        <li><a href="https://orcid.org/0009-0002-1248-0585">ORCID</a></li>
        <li><a href="https://busca-cv-lattes.cnpq.br/curriculo/4518266904151848">Lattes</a></li>
      </ul>
    </section>`;
  }

  return `${renderNav('pt-BR', '/about/')}
    <h1>Trajetória — Rafael Dias Garcia</h1>
    <p>Desenvolvedor Fullstack na CWI Software, graduando em Engenharia de Software na UNIFIO, pesquisador PIBIC/CNPq e formado pelo Conservatório de Tatuí.</p>
    <section>
      <h2>Experiência</h2>
      <ul>
        <li><strong>CWI Software</strong> — Desenvolvedor Fullstack &amp; QA (TypeScript, React/Next.js, Node.js, FastAPI, PostgreSQL, Playwright, k6, AppSec e mantenedor do OpenCode corporativo).</li>
        <li><strong>UNIFIO / CNPq (PIBIC)</strong> — Pesquisador de iniciação científica responsável pelo Tech Skills Brasil, observatório aberto do mercado brasileiro de tecnologia.</li>
      </ul>
    </section>
    <section>
      <h2>Formação</h2>
      <ul>
        <li><strong>UNIFIO — Centro Universitário das Faculdades Integradas de Ourinhos</strong> — Bacharelado em Engenharia de Software (em andamento).</li>
        <li><strong>Conservatório Dramático e Musical Dr. Carlos de Campos (Tatuí)</strong> — Formação musical erudita.</li>
      </ul>
    </section>
    <section>
      <h2>Perfis</h2>
      <ul>
        <li><a href="https://github.com/diasgarcia">GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/diasgarcia/">LinkedIn</a></li>
        <li><a href="https://x.com/odiasgarcia">X</a></li>
        <li><a href="https://huggingface.co/diasgarcia">Hugging Face</a></li>
        <li><a href="https://www.kaggle.com/rafaeldiasgarcia">Kaggle</a></li>
        <li><a href="https://orcid.org/0009-0002-1248-0585">ORCID</a></li>
        <li><a href="https://busca-cv-lattes.cnpq.br/curriculo/4518266904151848">Lattes</a></li>
      </ul>
    </section>`;
}

function resolveLocalizedText(
  value: string | { 'pt-BR': string; en: string },
  lang: LangCode
): string {
  return typeof value === 'string' ? value : value[lang];
}

async function renderProjectDetailNoscript(
  lang: LangCode,
  project: ProjectItem,
  doc: ProjectDocIndexItem,
  posts: ArticlePost[]
): Promise<string> {
  const isEn = lang === 'en';
  const slug = encodeURIComponent(project.id);
  const name = resolveLocalizedText(project.name, lang);
  const summary = project.summary[lang];
  const variant = isEn ? (doc.translations.en ?? doc.translations['pt-BR']) : doc.translations['pt-BR'];
  const mdPath = path.join(distDir, 'projetos', ...variant.file.split('/'));
  const rawMd = await readFile(mdPath, 'utf8');
  const cleanMd = stripLeadingH1(stripFrontmatter(rawMd));
  const rendered = await marked.parse(cleanMd, { gfm: true, breaks: false });
  const bodyHtml = rewriteAssetUrlsInHtml(
    typeof rendered === 'string' ? rendered : '',
    variant.file,
    '/projetos'
  );

  const linksHtml =
    project.links.length > 0
      ? `<ul>${project.links
          .map(
            (link) =>
              `<li><a href="${escapeHtml(link.url)}">${escapeHtml(link.label[lang])}</a></li>`
          )
          .join('')}</ul>`
      : '';
  const relatedPosts = doc.articleSlugs
    .map((articleSlug) => posts.find((post) => post.id === articleSlug))
    .filter((post): post is ArticlePost => Boolean(post));
  const relatedHtml =
    relatedPosts.length > 0
      ? `<section><h2>${isEn ? 'Articles about this project' : 'Artigos sobre este projeto'}</h2><ul>${relatedPosts
          .map((post) => {
            const artSlug = encodeURIComponent(post.id);
            const pt = post.translations?.['pt-BR'] ?? post;
            const postVariant = isEn ? (post.translations?.en ?? pt) : pt;
            const href =
              isEn && post.translations?.en ? `/articles/${artSlug}/` : `/pt/artigos/${artSlug}/`;
            return `<li><a href="${href}">${escapeHtml(postVariant.title)}</a> (<time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>)</li>`;
          })
          .join('')}</ul></section>`
      : '';

  const metaLine = [project.year, variant.context].filter(Boolean).join(' · ');

  return `${renderNav(lang, isEn ? `/pt/projetos/${slug}/` : `/projects/${slug}/`)}
    <article>
      <header>
        <h1>${escapeHtml(name)}</h1>
        <p>${escapeHtml(metaLine)}</p>
        <p>${escapeHtml(summary)}</p>
        ${linksHtml}
      </header>
      ${bodyHtml}
      <section>
        <h2>Stack</h2>
        <p>${escapeHtml(project.stack.join(' · '))}</p>
      </section>
      ${relatedHtml}
    </article>`;
}

async function renderArticleNoscript(
  lang: LangCode,
  post: ArticlePost,
  variant: ArticleVariant,
  alternatePath: string | null
): Promise<string> {
  const mdPath = path.join(distDir, 'artigos', ...variant.file.split('/'));
  const rawMd = await readFile(mdPath, 'utf8');
  const cleanMd = stripLeadingH1(stripFrontmatter(rawMd));
  const rendered = await marked.parse(cleanMd, { gfm: true, breaks: false });
  const bodyHtml = rewriteAssetUrlsInHtml(typeof rendered === 'string' ? rendered : '', variant.file);

  return `${renderNav(lang, alternatePath)}
    <article>
      <header>
        <h1>${escapeHtml(variant.title)}</h1>
        <p><time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time> · ${variant.readingMinutes} min</p>
      </header>
      ${bodyHtml}
    </article>`;
}

function renderAlternates(alternates: AlternateLink[]): string {
  return alternates
    .map(
      (alt) =>
        `  <link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}">`
    )
    .join('\n');
}

function buildPersonEntity(description?: string): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: 'Rafael Dias Garcia',
    alternateName: '@diasgarcia',
    identifier: 'diasgarcia',
    url: `${SITE_URL}/`,
    image: SOCIAL_IMAGE,
    ...(description ? { description } : {}),
    jobTitle: 'Fullstack Software Developer',
    worksFor: { '@type': 'Organization', name: 'CWI Software' },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'UNIFIO — Centro Universitário das Faculdades Integradas de Ourinhos',
    },
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Conservatório Dramático e Musical Dr. Carlos de Campos (Tatuí)',
    },
    sameAs: [
      'https://github.com/diasgarcia',
      'https://www.linkedin.com/in/diasgarcia/',
      'https://x.com/odiasgarcia',
      'https://huggingface.co/diasgarcia',
      'https://www.kaggle.com/rafaeldiasgarcia',
      'https://orcid.org/0009-0002-1248-0585',
      'https://busca-cv-lattes.cnpq.br/curriculo/4518266904151848',
    ],
  };
}

function buildPersonAndWebsiteGraph(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonEntity(),
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Rafael Dias Garcia',
        url: `${SITE_URL}/`,
        inLanguage: ['en', 'pt-BR'],
        author: { '@id': `${SITE_URL}/#person` },
      },
    ],
  };
}

function stampHtml(baseHtml: string, meta: StampMeta): string {
  let html = baseHtml;
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeUrl = escapeHtml(meta.url);
  const safeType = escapeHtml(meta.type);
  const safeLang = escapeHtml(meta.lang ?? 'en');
  const safeImage = escapeHtml(meta.image ?? SOCIAL_IMAGE);
  const ogLocale = safeLang === 'en' ? 'en_US' : 'pt_BR';
  const ogAlternate = safeLang === 'en' ? 'pt_BR' : 'en_US';
  const rssHref = safeLang === 'en' ? '/rss.xml' : '/pt/rss.xml';
  const rssTitle =
    safeLang === 'en' ? 'Rafael Dias Garcia — Articles RSS' : 'Rafael Dias Garcia — Artigos RSS';

  html = replaceTag(html, /(<html\b[^>]*\blang=")[^"]*(")/, `$1${safeLang}$2`);
  html = replaceTag(
    html,
    /<link\s+rel="alternate"\s+type="application\/rss\+xml"[^>]*>/,
    `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(rssTitle)}" href="${rssHref}">`
  );
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = replaceTag(
    html,
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*>/,
    `<meta name="description" content="${safeDesc}">`
  );
  html = replaceTag(
    html,
    /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*>/,
    `<link rel="canonical" href="${safeUrl}">`
  );
  html = html.replace(
    /^[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*>\r?\n?/gm,
    ''
  );

  if (meta.alternates && meta.alternates.length > 0) {
    html = replaceTag(
      html,
      /(<link\s+rel="canonical"\s+href="[\s\S]*?"\s*>)/,
      `$1\n${renderAlternates(meta.alternates)}`
    );
  }

  html = replaceTag(
    html,
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:type" content="${safeType}">`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:locale"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:locale" content="${ogLocale}">`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:locale:alternate"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:locale:alternate" content="${ogAlternate}">`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:title" content="${safeTitle}">`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:description" content="${safeDesc}">`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:url" content="${safeUrl}">`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*>/,
    `<meta property="og:image" content="${safeImage}">`
  );
  if (meta.imageAlt) {
    html = replaceTag(
      html,
      /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*>/,
      `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}">`
    );
  }
  html = replaceTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*>/,
    `<meta name="twitter:title" content="${safeTitle}">`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*>/,
    `<meta name="twitter:description" content="${safeDesc}">`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*>/,
    `<meta name="twitter:image" content="${safeImage}">`
  );

  if (meta.structuredData) {
    const jsonLd = JSON.stringify(meta.structuredData, null, 2);
    html = replaceTag(
      html,
      /<script\s+id="structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="structured-data" type="application/ld+json">\n${jsonLd}\n  </script>`
    );
  }

  if (meta.noscriptHtml) {
    html = html.replace(
      /<app-root><\/app-root>/,
      `<app-root></app-root>\n  <noscript>\n  <main>\n    ${meta.noscriptHtml}\n  </main>\n  </noscript>`
    );
  }

  return html;
}

async function writeLegacyPostRedirect(): Promise<void> {
  const redirectHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Redirecionando — Rafael Dias Garcia</title>
  <meta name="robots" content="noindex">
  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      var id = params.get('id');
      window.location.replace(id ? '/pt/artigos/' + encodeURIComponent(id) + '/' : '/pt/artigos/');
    })();
  </script>
</head>
<body></body>
</html>
`;

  await writeFile(path.join(distDir, 'artigos', 'post.html'), redirectHtml, 'utf8');
}

async function main(): Promise<void> {
  const baseHtml = await readFile(indexHtmlPath, 'utf8');
  const postsRaw = await readFile(postsJsonPath, 'utf8');
  const posts = JSON.parse(postsRaw) as ArticlePost[];
  const projectsRaw = await readFile(projectsJsonPath, 'utf8');
  const projectDocs = JSON.parse(projectsRaw) as ProjectDocIndexItem[];

  const homeAlternates: AlternateLink[] = [
    { hreflang: 'en', href: `${SITE_URL}/` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/` },
    { hreflang: 'x-default', href: `${SITE_URL}/` },
  ];
  const projectsAlternates: AlternateLink[] = [
    { hreflang: 'en', href: `${SITE_URL}/projects/` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/projetos/` },
    { hreflang: 'x-default', href: `${SITE_URL}/projects/` },
  ];
  const articlesAlternates: AlternateLink[] = [
    { hreflang: 'en', href: `${SITE_URL}/articles/` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos/` },
    { hreflang: 'x-default', href: `${SITE_URL}/articles/` },
  ];
  const aboutAlternates: AlternateLink[] = [
    { hreflang: 'en', href: `${SITE_URL}/about/` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/trajetoria/` },
    { hreflang: 'x-default', href: `${SITE_URL}/about/` },
  ];

  await copyFile(indexHtmlPath, path.join(distDir, '404.html'));

  const homeEnHtml = stampHtml(baseHtml, {
    lang: 'en',
    title: 'Rafael Dias Garcia',
    description:
      'Portfolio and technical writing by Rafael Dias Garcia. Fullstack Developer at CWI Software, Software Engineering undergraduate (UNIFIO), PIBIC/CNPq researcher, and open-source builder in Angular, Rust, and Python.',
    url: `${SITE_URL}/`,
    type: 'website',
    alternates: homeAlternates,
    structuredData: buildPersonAndWebsiteGraph(),
    noscriptHtml: renderHomeNoscript('en', posts),
  });
  await writeFile(indexHtmlPath, homeEnHtml, 'utf8');

  const staticPages: StaticPageSpec[] = [
    {
      dir: ['pt'],
      lang: 'pt-BR',
      title: 'Rafael Dias Garcia',
      description:
        'Portfólio e artigos técnicos de Rafael Dias Garcia. Desenvolvedor Fullstack na CWI Software, graduando em Engenharia de Software (UNIFIO), pesquisa PIBIC/CNPq e projetos open-source em Angular, Rust e Python.',
      url: `${SITE_URL}/pt/`,
      alternates: homeAlternates,
      structuredData: buildPersonAndWebsiteGraph(),
      noscriptHtml: renderHomeNoscript('pt-BR', posts),
    },
    {
      dir: ['projects'],
      lang: 'en',
      title: 'Projects — Rafael Dias Garcia',
      description:
        'Public projects in Angular, Rust, and Python (Tech Skills Brasil, Audile, Thoth, Beremiz, Partituras MCP), CWI engineering work (OpenCode, Logos, MCP), and a Galaxy M51 home server.',
      url: `${SITE_URL}/projects/`,
      alternates: projectsAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Projects — Rafael Dias Garcia',
        url: `${SITE_URL}/projects/`,
        inLanguage: 'en',
      },
      noscriptHtml: renderProjectsNoscript('en'),
    },
    {
      dir: ['pt', 'projetos'],
      lang: 'pt-BR',
      title: 'Projetos — Rafael Dias Garcia',
      description:
        'Projetos públicos em Angular, Rust e Python (Tech Skills Brasil, Audile, Thoth, Beremiz, Partituras MCP), atuação na CWI (OpenCode, Logos, MCP) e homelab no Galaxy M51.',
      url: `${SITE_URL}/pt/projetos/`,
      alternates: projectsAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Projetos — Rafael Dias Garcia',
        url: `${SITE_URL}/pt/projetos/`,
        inLanguage: 'pt-BR',
      },
      noscriptHtml: renderProjectsNoscript('pt-BR'),
    },
    {
      dir: ['articles'],
      lang: 'en',
      title: 'Articles — Rafael Dias Garcia',
      description:
        'Technical notes and articles by Rafael Dias Garcia on software engineering, fullstack development, financial systems, automated testing, Java, Go, and SQL.',
      url: `${SITE_URL}/articles/`,
      alternates: articlesAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Articles — Rafael Dias Garcia',
        url: `${SITE_URL}/articles/`,
        inLanguage: 'en',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Rafael Dias Garcia',
          url: `${SITE_URL}/`,
        },
      },
      noscriptHtml: renderArticlesListNoscript('en', posts),
    },
    {
      dir: ['pt', 'artigos'],
      lang: 'pt-BR',
      title: 'Artigos — Rafael Dias Garcia',
      description:
        'Artigos técnicos e notas de estudo de Rafael Dias Garcia sobre engenharia de software, desenvolvimento fullstack, sistemas financeiros, testes automatizados, Java, Go e SQL.',
      url: `${SITE_URL}/pt/artigos/`,
      alternates: articlesAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Artigos — Rafael Dias Garcia',
        url: `${SITE_URL}/pt/artigos/`,
        inLanguage: 'pt-BR',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Rafael Dias Garcia',
          url: `${SITE_URL}/`,
        },
      },
      noscriptHtml: renderArticlesListNoscript('pt-BR', posts),
    },
    {
      dir: ['about'],
      lang: 'en',
      title: 'Background — Rafael Dias Garcia',
      description:
        'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.',
      url: `${SITE_URL}/about/`,
      alternates: aboutAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: 'Background — Rafael Dias Garcia',
        description:
          'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.',
        url: `${SITE_URL}/about/`,
        inLanguage: 'en',
        mainEntity: buildPersonEntity(
          'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.'
        ),
      },
      noscriptHtml: renderAboutNoscript('en'),
    },
    {
      dir: ['pt', 'trajetoria'],
      lang: 'pt-BR',
      title: 'Trajetória — Rafael Dias Garcia',
      description:
        'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, graduação em Engenharia de Software, Conservatório de Tatuí e certificados.',
      url: `${SITE_URL}/pt/trajetoria/`,
      alternates: aboutAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: 'Trajetória — Rafael Dias Garcia',
        description:
          'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, graduação em Engenharia de Software, Conservatório de Tatuí e certificados.',
        url: `${SITE_URL}/pt/trajetoria/`,
        inLanguage: 'pt-BR',
        mainEntity: buildPersonEntity(
          'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, graduação em Engenharia de Software, Conservatório de Tatuí e certificados.'
        ),
      },
      noscriptHtml: renderAboutNoscript('pt-BR'),
    },
  ];

  for (const page of staticPages) {
    const html = stampHtml(baseHtml, { ...page, type: 'website' });
    const targetDir = path.join(distDir, ...page.dir);
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, 'index.html'), html, 'utf8');
  }

  const generatedOgPaths = new Set<string>();

  async function ensureVariantOgImage(variant: ArticleVariant | undefined): Promise<string> {
    if (!variant?.ogImage) return SOCIAL_IMAGE;
    const outRel = variant.ogImage.replace(/^\//, '');
    const outAbs = path.join(distDir, ...outRel.split('/'));
    if (!generatedOgPaths.has(outAbs)) {
      const mdPath = path.join(sourceArticlesDir, ...variant.file.split('/'));
      const raw = await readFile(mdPath, 'utf8');
      const { data, body } = parseFrontmatterData(raw);
      const sourceRel = await extractArticleOgSource(sourceArticlesDir, variant.file, data, body);
      if (!sourceRel) return SOCIAL_IMAGE;
      const sourceAbs = path.join(sourceArticlesDir, ...sourceRel.split('/'));
      await generateArticleOgPng(sourceAbs, outAbs);
      generatedOgPaths.add(outAbs);
    }
    return `${SITE_URL}${variant.ogImage}`;
  }

  async function ensureProjectOgImage(
    doc: ProjectDocIndexItem,
    lang: LangCode
  ): Promise<string> {
    const variant =
      lang === 'en' ? (doc.translations.en ?? doc.translations['pt-BR']) : doc.translations['pt-BR'];
    if (!variant?.ogImage) return SOCIAL_IMAGE;
    const outRel = variant.ogImage.replace(/^\//, '');
    const outAbs = path.join(distDir, ...outRel.split('/'));
    if (!generatedOgPaths.has(outAbs)) {
      const mdPath = path.join(sourceProjectsDir, ...variant.file.split('/'));
      const raw = await readFile(mdPath, 'utf8');
      const { data, body } = parseProjectFrontmatter(raw);
      const sourceAbs = await resolveProjectOgSourceAbs(variant.file, data, body);
      if (!sourceAbs) return SOCIAL_IMAGE;
      await generateArticleOgPng(sourceAbs, outAbs);
      generatedOgPaths.add(outAbs);
    }
    return `${SITE_URL}${variant.ogImage}`;
  }

  for (const doc of projectDocs) {
    const project = ALL_PROJECTS.find((item) => item.id === doc.id);
    if (!project) continue;
    const slug = encodeURIComponent(project.id);
    const alternates: AlternateLink[] = [
      { hreflang: 'en', href: `${SITE_URL}/projects/${slug}/` },
      { hreflang: 'pt-BR', href: `${SITE_URL}/pt/projetos/${slug}/` },
      { hreflang: 'x-default', href: `${SITE_URL}/projects/${slug}/` },
    ];

    for (const lang of ['en', 'pt-BR'] as const) {
      const isEn = lang === 'en';
      const name = resolveLocalizedText(project.name, lang);
      const summary = project.summary[lang];
      const url = isEn ? `${SITE_URL}/projects/${slug}/` : `${SITE_URL}/pt/projetos/${slug}/`;
      const image = await ensureProjectOgImage(doc, lang);
      const noscriptHtml = await renderProjectDetailNoscript(lang, project, doc, posts);
      const html = stampHtml(baseHtml, {
        lang,
        title: `${name} — Rafael Dias Garcia`,
        description: summary,
        url,
        type: 'website',
        image,
        imageAlt: name,
        alternates,
        structuredData: {
          '@context': 'https://schema.org',
          '@type': project.kind === 'homelab' ? 'CreativeWork' : 'SoftwareApplication',
          name,
          description: summary,
          url,
          image,
          inLanguage: lang,
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Rafael Dias Garcia',
            url: `${SITE_URL}/`,
          },
        },
        noscriptHtml,
      });

      const targetDir = isEn
        ? path.join(distDir, 'projects', project.id)
        : path.join(distDir, 'pt', 'projetos', project.id);
      await mkdir(targetDir, { recursive: true });
      await writeFile(path.join(targetDir, 'index.html'), html, 'utf8');
    }
  }

  for (const post of posts) {
    const slug = encodeURIComponent(post.id);
    const ptVariant = post.translations?.['pt-BR'] ?? post;
    const enVariant = post.translations?.en;
    const postAlternates: AlternateLink[] = enVariant
      ? [
          { hreflang: 'en', href: `${SITE_URL}/articles/${slug}/` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos/${slug}/` },
          { hreflang: 'x-default', href: `${SITE_URL}/articles/${slug}/` },
        ]
      : [];

    const ptUrl = `${SITE_URL}/pt/artigos/${slug}/`;
    const ptImage = await ensureVariantOgImage(ptVariant);
    const ptNoscript = await renderArticleNoscript(
      'pt-BR',
      post,
      ptVariant,
      enVariant ? `/articles/${slug}/` : null
    );
    const ptHtml = stampHtml(baseHtml, {
      lang: 'pt-BR',
      title: `${ptVariant.title} — Rafael Dias Garcia`,
      description: ptVariant.excerpt,
      url: ptUrl,
      type: 'article',
      image: ptImage,
      imageAlt: ptVariant.title,
      alternates: postAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: ptVariant.title,
        description: ptVariant.excerpt,
        datePublished: post.date,
        url: ptUrl,
        image: ptImage,
        inLanguage: 'pt-BR',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Rafael Dias Garcia',
          url: `${SITE_URL}/`,
        },
      },
      noscriptHtml: ptNoscript,
    });

    const ptSlugDir = path.join(distDir, 'pt', 'artigos', post.id);
    await mkdir(ptSlugDir, { recursive: true });
    await writeFile(path.join(ptSlugDir, 'index.html'), ptHtml, 'utf8');

    const legacySlugDir = path.join(distDir, 'artigos', post.id);
    await mkdir(legacySlugDir, { recursive: true });
    const legacyRedirectHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Redirecionando — Rafael Dias Garcia</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${escapeHtml(ptUrl)}">
  <meta http-equiv="refresh" content="0; url=/pt/artigos/${slug}/">
  <script>window.location.replace('/pt/artigos/${slug}/');</script>
</head>
<body></body>
</html>
`;
    await writeFile(path.join(legacySlugDir, 'index.html'), legacyRedirectHtml, 'utf8');

    if (enVariant) {
      const enUrl = `${SITE_URL}/articles/${slug}/`;
      const enImage = await ensureVariantOgImage(enVariant);
      const enNoscript = await renderArticleNoscript('en', post, enVariant, `/pt/artigos/${slug}/`);
      const enHtml = stampHtml(baseHtml, {
        lang: 'en',
        title: `${enVariant.title} — Rafael Dias Garcia`,
        description: enVariant.excerpt,
        url: enUrl,
        type: 'article',
        image: enImage,
        imageAlt: enVariant.title,
        alternates: postAlternates,
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: enVariant.title,
          description: enVariant.excerpt,
          datePublished: post.date,
          url: enUrl,
          image: enImage,
          inLanguage: 'en',
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Rafael Dias Garcia',
            url: `${SITE_URL}/`,
          },
        },
        noscriptHtml: enNoscript,
      });

      const enSlugDir = path.join(distDir, 'articles', post.id);
      await mkdir(enSlugDir, { recursive: true });
      await writeFile(path.join(enSlugDir, 'index.html'), enHtml, 'utf8');
    }
  }

  await writeLegacyPostRedirect();

  console.log(
    `SEO estático bilíngue gerado: / (EN), /pt/ (PT-BR), abas internas, ${projectDocs.length} projetos em Markdown, 404.html, ${posts.length} artigos com HTML semântico e ${generatedOgPaths.size} cards OG.`
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
