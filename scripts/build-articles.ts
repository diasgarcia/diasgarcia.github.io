import { access, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ALL_PROJECTS } from '../src/app/core/data/portfolio.ts';
import { buildProjectsContent, type ProjectDocIndexItem } from './build-projects.ts';
import {
  extractArticleOgSource,
  resolveArticleOgImages,
  type FrontmatterData,
} from './seo/article-og.ts';

interface ArticleVariant {
  title: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  ogImage?: string;
}

interface ArticleTranslations {
  'pt-BR': ArticleVariant;
  en?: ArticleVariant;
}

interface ArticlePost {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  ogImage?: string;
  translations: ArticleTranslations;
}

interface ParsedMarkdown {
  data: FrontmatterData;
  body: string;
}

const rootDir = process.cwd();
const sourceArticlesDir = path.join(rootDir, 'content', 'artigos');
const publicDir = path.join(rootDir, 'public');
const targetArticlesDir = path.join(publicDir, 'artigos');
const postsJsonPath = path.join(targetArticlesDir, 'posts.json');
const rssFeedEnPath = path.join(publicDir, 'rss.xml');
const rssFeedPtPath = path.join(publicDir, 'pt', 'rss.xml');
const sitemapPath = path.join(publicDir, 'sitemap.xml');
const llmsTxtPath = path.join(publicDir, 'llms.txt');

const SITE_URL = 'https://diasgarcia.com';

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join('/');
}

function stripBom(text: string): string {
  return text.replace(/^\uFEFF/, '');
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function parseFrontmatter(rawContent: string): ParsedMarkdown {
  const normalized = stripBom(rawContent);
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);

  if (!match) {
    return { data: {}, body: normalized };
  }

  const data: FrontmatterData = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separatorIndex = line.indexOf(':');
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    if (!key) continue;

    data[key] = value.replace(/^['"]|['"]$/g, '');
  }

  return { data, body: normalized.slice(match[0].length) };
}

function cleanInlineMarkdown(text: string): string {
  return text
    .replace(/!\[[^\]]*]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[*_~`>#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*---+\s*$/gm, ' ')
    .replace(/\r/g, '')
    .replace(/\t/g, ' ')
    .replace(/[ *_~]/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ ]{2,}/g, ' ')
    .trim();
}

function extractTitle(markdownBody: string, slug: string): string {
  const headingMatch = markdownBody.match(/^#\s+(.+)$/m);
  if (headingMatch) {
    return cleanInlineMarkdown(headingMatch[1]);
  }
  return slug
    .split('-')
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(' ');
}

function extractExcerpt(markdownBody: string, fallbackTitle: string): string {
  const plainText = stripMarkdown(markdownBody);
  const paragraphs = plainText
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const paragraph =
    paragraphs.find((item) => item.length > 80 && item !== fallbackTitle) ||
    paragraphs.find((item) => item !== fallbackTitle) ||
    plainText;

  const normalized = paragraph.replace(/\s+/g, ' ').trim();
  if (normalized.length <= 190) {
    return normalized;
  }
  return `${normalized.slice(0, 187).trimEnd()}...`;
}

function estimateReadingMinutes(markdownBody: string): number {
  const words = stripMarkdown(markdownBody).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRssDate(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).toUTCString();
}

async function collectMarkdownPosts(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownPosts(fullPath)));
      continue;
    }

    if (entry.isFile() && entry.name === 'index.md') {
      const relative = path.relative(sourceArticlesDir, fullPath);
      if (relative.split(path.sep).length === 5) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

async function collectSvgFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectSvgFiles(fullPath)));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.svg')) {
      files.push(fullPath);
    }
  }

  return files;
}

async function rasterizeArticleSvgs(): Promise<number> {
  const svgFiles = await collectSvgFiles(targetArticlesDir);
  await Promise.all(
    svgFiles.map((svgPath) => {
      const pngPath = svgPath.replace(/\.svg$/i, '.png');
      return sharp(svgPath, { density: 96 }).png({ compressionLevel: 9 }).toFile(pngPath);
    })
  );
  return svgFiles.length;
}

async function syncStaticArticles(): Promise<number> {
  await rm(targetArticlesDir, { recursive: true, force: true });
  await mkdir(targetArticlesDir, { recursive: true });

  const entries = await readdir(sourceArticlesDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    await cp(
      path.join(sourceArticlesDir, entry.name),
      path.join(targetArticlesDir, entry.name),
      { recursive: true }
    );
  }

  return rasterizeArticleSvgs();
}

async function buildPosts(): Promise<ArticlePost[]> {
  const markdownFiles = await collectMarkdownPosts(sourceArticlesDir);
  const posts: ArticlePost[] = [];

  for (const filePath of markdownFiles) {
    const rawContent = await readFile(filePath, 'utf8');
    const { data, body } = parseFrontmatter(rawContent);
    const relativeFile = path.relative(sourceArticlesDir, filePath);
    const [year, month, day, slug] = relativeFile.split(path.sep);
    const fallbackDate = `${year}-${month}-${day}`;

    const id = data['id'] || slug;
    const ptTitle = data['title'] || extractTitle(body, slug);
    const ptExcerpt = data['excerpt'] || extractExcerpt(body, ptTitle);
    const date = data['date'] || fallbackDate;
    const ptFilePosix = toPosix(relativeFile);
    const ptOgSource = await extractArticleOgSource(sourceArticlesDir, ptFilePosix, data, body);

    let enParsed: ParsedMarkdown | null = null;
    let enFilePosix: string | null = null;
    let enOgSource: string | null = null;
    const enFilePath = path.join(path.dirname(filePath), 'index.en.md');
    if (await fileExists(enFilePath)) {
      const enRaw = await readFile(enFilePath, 'utf8');
      enParsed = parseFrontmatter(enRaw);
      enFilePosix = toPosix(path.relative(sourceArticlesDir, enFilePath));
      enOgSource = await extractArticleOgSource(
        sourceArticlesDir,
        enFilePosix,
        enParsed.data,
        enParsed.body
      );
    }

    const { ptOgImage, enOgImage } = resolveArticleOgImages(id, ptOgSource, enOgSource);
    const ptVariant: ArticleVariant = {
      title: ptTitle,
      excerpt: ptExcerpt,
      file: ptFilePosix,
      readingMinutes: estimateReadingMinutes(body),
      ...(ptOgImage ? { ogImage: ptOgImage } : {}),
    };

    const translations: ArticleTranslations = { 'pt-BR': ptVariant };
    if (enParsed && enFilePosix) {
      const enTitle = enParsed.data['title'] || extractTitle(enParsed.body, slug);
      const enExcerpt = enParsed.data['excerpt'] || extractExcerpt(enParsed.body, enTitle);
      translations.en = {
        title: enTitle,
        excerpt: enExcerpt,
        file: enFilePosix,
        readingMinutes: estimateReadingMinutes(enParsed.body),
        ...(enOgImage ? { ogImage: enOgImage } : {}),
      };
    }

    posts.push({
      id,
      title: ptVariant.title,
      date,
      excerpt: ptVariant.excerpt,
      file: ptVariant.file,
      readingMinutes: ptVariant.readingMinutes,
      ...(ptVariant.ogImage ? { ogImage: ptVariant.ogImage } : {}),
      translations,
    });
  }

  posts.sort((left, right) => right.date.localeCompare(left.date));

  await writeFile(postsJsonPath, `${JSON.stringify(posts, null, 2)}\n`, 'utf8');
  return posts;
}

async function buildRssFeeds(posts: ArticlePost[]): Promise<void> {
  const enItems = posts
    .map((post) => {
      const variant = post.translations.en ?? post.translations['pt-BR'];
      const postUrl = post.translations.en
        ? `${SITE_URL}/articles/${encodeURIComponent(post.id)}/`
        : `${SITE_URL}/pt/artigos/${encodeURIComponent(post.id)}/`;
      return `    <item>
      <title>${escapeXml(variant.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid>${escapeXml(postUrl)}</guid>
      <pubDate>${escapeXml(toRssDate(post.date))}</pubDate>
      <description>${escapeXml(variant.excerpt)}</description>
    </item>`;
    })
    .join('\n');

  const rssEn = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rafael Dias Garcia</title>
    <link>${SITE_URL}/</link>
    <description>Technical articles on software engineering, test automation, systems, and learnings.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${enItems}
  </channel>
</rss>
`;

  const ptItems = posts
    .map((post) => {
      const variant = post.translations['pt-BR'];
      const postUrl = `${SITE_URL}/pt/artigos/${encodeURIComponent(post.id)}/`;
      return `    <item>
      <title>${escapeXml(variant.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid>${escapeXml(postUrl)}</guid>
      <pubDate>${escapeXml(toRssDate(post.date))}</pubDate>
      <description>${escapeXml(variant.excerpt)}</description>
    </item>`;
    })
    .join('\n');

  const rssPt = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rafael Dias Garcia</title>
    <link>${SITE_URL}/pt/</link>
    <description>Artigos técnicos sobre engenharia de software, testes automatizados, sistemas e aprendizados.</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL}/pt/rss.xml" rel="self" type="application/rss+xml" />
${ptItems}
  </channel>
</rss>
`;

  await mkdir(path.dirname(rssFeedPtPath), { recursive: true });
  await writeFile(rssFeedEnPath, rssEn, 'utf8');
  await writeFile(rssFeedPtPath, rssPt, 'utf8');
}

async function buildSitemap(
  posts: ArticlePost[],
  projects: ProjectDocIndexItem[]
): Promise<void> {
  const latestDate = posts[0]?.date ?? new Date().toISOString().slice(0, 10);
  const pairs = [
    { en: '/', pt: '/pt/', priority: '1.0' },
    { en: '/projects/', pt: '/pt/projetos/', priority: '0.9' },
    { en: '/articles/', pt: '/pt/artigos/', priority: '0.9' },
    { en: '/about/', pt: '/pt/trajetoria/', priority: '0.8' },
  ];

  const localizedUrls = pairs.flatMap((pair) => {
    const alternates = [
      { hreflang: 'en', href: `${SITE_URL}${pair.en}` },
      { hreflang: 'pt-BR', href: `${SITE_URL}${pair.pt}` },
      { hreflang: 'x-default', href: `${SITE_URL}${pair.en}` },
    ];
    return [
      { loc: `${SITE_URL}${pair.en}`, lastmod: latestDate, priority: pair.priority, alternates },
      { loc: `${SITE_URL}${pair.pt}`, lastmod: latestDate, priority: pair.priority, alternates },
    ];
  });

  const articleUrls = posts.flatMap((post) => {
    const slug = encodeURIComponent(post.id);
    if (post.translations.en) {
      const alternates = [
        { hreflang: 'en', href: `${SITE_URL}/articles/${slug}/` },
        { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos/${slug}/` },
        { hreflang: 'x-default', href: `${SITE_URL}/articles/${slug}/` },
      ];
      return [
        { loc: `${SITE_URL}/articles/${slug}/`, lastmod: post.date, priority: '0.8', alternates },
        { loc: `${SITE_URL}/pt/artigos/${slug}/`, lastmod: post.date, priority: '0.8', alternates },
      ];
    }
    return [
      { loc: `${SITE_URL}/pt/artigos/${slug}/`, lastmod: post.date, priority: '0.8', alternates: [] },
    ];
  });

  const projectUrls = projects.flatMap((project) => {
    const slug = encodeURIComponent(project.id);
    const alternates = [
      { hreflang: 'en', href: `${SITE_URL}/projects/${slug}/` },
      { hreflang: 'pt-BR', href: `${SITE_URL}/pt/projetos/${slug}/` },
      { hreflang: 'x-default', href: `${SITE_URL}/projects/${slug}/` },
    ];
    return [
      { loc: `${SITE_URL}/projects/${slug}/`, lastmod: latestDate, priority: '0.85', alternates },
      { loc: `${SITE_URL}/pt/projetos/${slug}/`, lastmod: latestDate, priority: '0.85', alternates },
    ];
  });

  const urls = [...localizedUrls, ...projectUrls, ...articleUrls];

  const entries = urls
    .map((item) => {
      const altTags = item.alternates
        .map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
        )
        .join('\n');
      return `  <url>
    <loc>${escapeXml(item.loc)}</loc>
    <lastmod>${escapeXml(item.lastmod)}</lastmod>
    <priority>${item.priority}</priority>${altTags ? `\n${altTags}` : ''}
  </url>`;
    })
    .join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`;

  await writeFile(sitemapPath, sitemap, 'utf8');
}

async function buildLlmsTxt(
  posts: ArticlePost[],
  projects: ProjectDocIndexItem[]
): Promise<void> {
  const articleLines = posts
    .map((post) => {
      const slug = encodeURIComponent(post.id);
      const en = post.translations.en;
      if (en) {
        return `- [${en.title}](${SITE_URL}/articles/${slug}/) ([PT-BR](${SITE_URL}/pt/artigos/${slug}/)) (${post.date}): ${en.excerpt}`;
      }
      return `- [${post.title}](${SITE_URL}/pt/artigos/${slug}/) (${post.date}): ${post.excerpt}`;
    })
    .join('\n');

  const projectLines = projects
    .map((doc) => {
      const meta = ALL_PROJECTS.find((item) => item.id === doc.id);
      if (!meta) return null;
      const slug = encodeURIComponent(meta.id);
      const enName = typeof meta.name === 'string' ? meta.name : meta.name.en;
      return `- [${enName}](${SITE_URL}/projects/${slug}/) ([PT-BR](${SITE_URL}/pt/projetos/${slug}/)): ${meta.summary.en}`;
    })
    .filter((line): line is string => Boolean(line))
    .join('\n');

  const llms = `# Rafael Dias Garcia (@diasgarcia)

> Fullstack Software Developer at CWI Software, Software Engineering undergraduate at UNIFIO, CNPq research fellow (PIBIC), and open-source builder.

## Pages

- [Home (EN)](${SITE_URL}/): Overview, bio, selected projects, recent articles, and contact links.
- [Home (PT-BR)](${SITE_URL}/pt/): Versão em português da página inicial.
- [Projects (EN)](${SITE_URL}/projects/): Public projects, CWI engineering work summary, and Galaxy M51 home server.
- [Projetos (PT-BR)](${SITE_URL}/pt/projetos/): Lista completa de projetos em português.
- [Background (EN)](${SITE_URL}/about/): Work experience, Software Engineering degree (in progress), Conservatory of Tatuí, and certificates.
- [Trajetória (PT-BR)](${SITE_URL}/pt/trajetoria/): Experiência profissional, formação e certificados.
- [Articles (EN)](${SITE_URL}/articles/): Technical articles index in English.
- [Artigos (PT-BR)](${SITE_URL}/pt/artigos/): Índice completo de artigos técnicos em português.
- [RSS Feed (EN)](${SITE_URL}/rss.xml): English XML feed of published articles.
- [RSS Feed (PT-BR)](${SITE_URL}/pt/rss.xml): Portuguese XML feed of published articles.

## Selected Projects

${projectLines}
- [Partituras MCP](https://github.com/diasgarcia/partituras-mcp): University sheet music repertoire project with MCP servers in Python and TypeScript, integrated and tested with OpenCode.

## Articles

${articleLines}

## Profiles

- GitHub: https://github.com/diasgarcia
- LinkedIn: https://www.linkedin.com/in/diasgarcia/
- X: https://x.com/odiasgarcia
- Hugging Face: https://huggingface.co/diasgarcia
- Kaggle: https://www.kaggle.com/rafaeldiasgarcia
- ORCID: https://orcid.org/0009-0002-1248-0585
- Lattes: https://busca-cv-lattes.cnpq.br/curriculo/4518266904151848
`;

  await writeFile(llmsTxtPath, llms, 'utf8');
}

async function main(): Promise<void> {
  const rasterizedSvgs = await syncStaticArticles();
  const projects = await buildProjectsContent();
  const posts = await buildPosts();
  await buildRssFeeds(posts);
  await buildSitemap(posts, projects);
  await buildLlmsTxt(posts, projects);
  const enCount = posts.filter((p) => Boolean(p.translations.en)).length;
  console.log(
    `Conteúdo preparado: ${posts.length} artigos (${enCount} em inglês), ${projects.length} projetos em Markdown, ${rasterizedSvgs} diagramas SVG->PNG, RSS bilíngue, sitemap e llms.txt gerados.`
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
