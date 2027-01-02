import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ProjectDocIndexItem } from '../build-projects.ts';

interface ArticleVariant {
  title: string;
  excerpt: string;
  file: string;
  readingMinutes: number;
  ogImage?: string;
}

interface ArticlePost {
  id: string;
  ogImage?: string;
  translations?: {
    'pt-BR': ArticleVariant;
    en?: ArticleVariant;
  };
}

interface PageCheckSpec {
  file: string;
  lang: 'en' | 'pt-BR';
  canonical: string;
  expectedImage?: string;
  alternates?: Record<string, string>;
  checkUnique?: boolean;
  isArticle?: boolean;
}

interface SeenBucket {
  titles: Set<string>;
  descriptions: Set<string>;
}

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist', 'portfolio', 'browser');
const SITE_URL = 'https://diasgarcia.com';

const errors: string[] = [];

function assert(condition: boolean, message: string): void {
  if (!condition) {
    errors.push(message);
  }
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function extractMatch(html: string, pattern: RegExp): string | null {
  const match = html.match(pattern);
  return match ? match[1].trim() : null;
}

function extractAlternates(html: string): Map<string, string> {
  const matches = [
    ...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*>/g),
  ];
  return new Map(matches.map((m) => [m[1], m[2]]));
}

async function checkStaticFiles(): Promise<void> {
  const requiredFiles = [
    'index.html',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    'rss.xml',
    'pt/rss.xml',
    'llms.txt',
    'manifest.webmanifest',
    'giscus.json',
    '_headers',
    '_redirects',
    'images/og-card.png',
    'images/home-art.webp',
    'artigos/posts.json',
    'artigos/post.html',
    'projetos/projects.json',
  ];

  for (const rel of requiredFiles) {
    const fullPath = path.join(distDir, rel);
    assert(await fileExists(fullPath), `Arquivo obrigatório ausente no build: ${rel}`);
  }

  const manifestRaw = await readFile(path.join(distDir, 'manifest.webmanifest'), 'utf8');
  try {
    const manifest = JSON.parse(manifestRaw) as { name?: string; start_url?: string };
    assert(Boolean(manifest.name && manifest.start_url), 'manifest.webmanifest incompleto');
  } catch {
    errors.push('manifest.webmanifest não é JSON válido');
  }

  const sitemapRaw = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8');
  const locs = [...sitemapRaw.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert(locs.length > 0, 'sitemap.xml sem entradas <loc>');
  for (const loc of locs) {
    assert(loc.endsWith('/'), `sitemap.xml: URL sem barra final "${loc}" (evitar 308 no Cloudflare Pages)`);
  }
  const altHrefs = [...sitemapRaw.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const href of altHrefs) {
    assert(href.endsWith('/'), `sitemap.xml: xhtml:link sem barra final "${href}"`);
  }
}

async function checkHtmlPage(spec: PageCheckSpec, seenByLang: Map<string, SeenBucket>): Promise<void> {
  const filePath = path.join(distDir, spec.file);
  if (!(await fileExists(filePath))) {
    errors.push(`HTML ausente: ${spec.file}`);
    return;
  }

  const html = await readFile(filePath, 'utf8');
  const lang = extractMatch(html, /<html\b[^>]*\blang="([^"]+)"/);
  const title = extractMatch(html, /<title>([\s\S]*?)<\/title>/);
  const description = extractMatch(html, /<meta\s+name="description"\s+content="([^"]+)"\s*>/);
  const canonical = extractMatch(html, /<link\s+rel="canonical"\s+href="([^"]+)"\s*>/);
  const ogImage = extractMatch(html, /<meta\s+property="og:image"\s+content="([^"]+)"\s*>/);
  const twitterImage = extractMatch(html, /<meta\s+name="twitter:image"\s+content="([^"]+)"\s*>/);
  const rssHref = extractMatch(
    html,
    /<link\s+rel="alternate"\s+type="application\/rss\+xml"[^>]*href="([^"]+)"\s*>/
  );
  const expectedRss = spec.lang === 'en' ? '/rss.xml' : '/pt/rss.xml';
  const jsonLdRaw = extractMatch(
    html,
    /<script\s+id="structured-data"\s+type="application\/ld\+json">([\s\S]*?)<\/script>/
  );

  assert(lang === spec.lang, `${spec.file}: esperado lang="${spec.lang}", encontrado "${lang}"`);
  assert(Boolean(title), `${spec.file}: <title> ausente`);
  assert(Boolean(description), `${spec.file}: meta description ausente`);
  assert(
    canonical === spec.canonical,
    `${spec.file}: canonical esperado "${spec.canonical}", encontrado "${canonical}"`
  );

  const expectedImage = spec.expectedImage ?? `${SITE_URL}/images/og-card.png`;
  assert(
    ogImage === expectedImage,
    `${spec.file}: og:image esperado "${expectedImage}", encontrado "${ogImage}"`
  );
  assert(
    twitterImage === expectedImage,
    `${spec.file}: twitter:image esperado "${expectedImage}", encontrado "${twitterImage}"`
  );
  if (expectedImage.startsWith(`${SITE_URL}/`)) {
    const imgRel = expectedImage.slice(`${SITE_URL}/`.length);
    const imgAbs = path.join(distDir, ...imgRel.split('/'));
    if (await fileExists(imgAbs)) {
      const buf = await readFile(imgAbs);
      const isPng =
        buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
      assert(isPng, `${spec.file}: imagem OG "${imgRel}" não é PNG válido`);
      if (isPng) {
        const width = buf.readUInt32BE(16);
        const height = buf.readUInt32BE(20);
        assert(
          width === 1200 && height === 630,
          `${spec.file}: imagem OG "${imgRel}" deve ser 1200x630, encontrada ${width}x${height}`
        );
      }
    } else {
      errors.push(`${spec.file}: arquivo de imagem OG ausente no build: ${imgRel}`);
    }
  }

  assert(
    rssHref === expectedRss,
    `${spec.file}: RSS esperado "${expectedRss}", encontrado "${rssHref}"`
  );

  if (spec.alternates) {
    const foundAlternates = extractAlternates(html);
    for (const [hreflang, href] of Object.entries(spec.alternates)) {
      assert(
        foundAlternates.get(hreflang) === href,
        `${spec.file}: hreflang="${hreflang}" esperado "${href}", encontrado "${foundAlternates.get(hreflang)}"`
      );
    }
  }

  assert(Boolean(jsonLdRaw), `${spec.file}: script JSON-LD ausente`);
  assert(
    /<noscript>[\s\S]*?<main>[\s\S]*?<h1>[\s\S]*?<\/h1>[\s\S]*?<\/main>[\s\S]*?<\/noscript>/.test(
      html
    ),
    `${spec.file}: conteúdo semântico em <noscript><main><h1> ausente`
  );
  if (spec.isArticle) {
    assert(
      /<noscript>[\s\S]*?<article>[\s\S]*?<\/article>[\s\S]*?<\/noscript>/.test(html),
      `${spec.file}: artigo estático em <noscript><article> ausente`
    );
    const articleImgs = [...html.matchAll(/<img\b[^>]*\bsrc="(\/(?:artigos|projetos)\/[^"]+)"/gi)].map(
      (m) => m[1]
    );
    for (const imgPath of articleImgs) {
      const diskPath = path.join(distDir, ...imgPath.replace(/^\//, '').split('/'));
      assert(
        await fileExists(diskPath),
        `${spec.file}: imagem referenciada ausente no build: ${imgPath}`
      );
    }
  }
  if (jsonLdRaw) {
    try {
      const parsed = JSON.parse(jsonLdRaw) as {
        '@type'?: string;
        mainEntity?: { '@type'?: string; name?: string };
      };
      const serialized = JSON.stringify(parsed);
      assert(
        !serialized.includes('"alumniOf":{"@type":"CollegeOrUniversity","name":"UNIFIO'),
        `${spec.file}: UNIFIO não deve estar em alumniOf (graduação em andamento)`
      );
      if (parsed['@type'] === 'ProfilePage') {
        assert(
          Boolean(parsed.mainEntity?.['@type'] === 'Person' && parsed.mainEntity?.name),
          `${spec.file}: ProfilePage deve conter mainEntity do tipo Person com name`
        );
      }
    } catch {
      errors.push(`${spec.file}: JSON-LD inválido`);
    }
  }

  if (spec.checkUnique && title && description) {
    const bucket = seenByLang.get(spec.lang) ?? { titles: new Set(), descriptions: new Set() };
    assert(!bucket.titles.has(title), `${spec.file}: título duplicado em ${spec.lang} ("${title}")`);
    assert(
      !bucket.descriptions.has(description),
      `${spec.file}: description duplicada em ${spec.lang}`
    );
    bucket.titles.add(title);
    bucket.descriptions.add(description);
    seenByLang.set(spec.lang, bucket);
  }
}

async function main(): Promise<void> {
  await checkStaticFiles();

  const postsRaw = await readFile(path.join(distDir, 'artigos', 'posts.json'), 'utf8');
  const posts = JSON.parse(postsRaw) as ArticlePost[];
  const projectsRaw = await readFile(path.join(distDir, 'projetos', 'projects.json'), 'utf8');
  const projectDocs = JSON.parse(projectsRaw) as ProjectDocIndexItem[];

  const pairs = [
    {
      en: { file: 'index.html', url: `${SITE_URL}/` },
      pt: { file: 'pt/index.html', url: `${SITE_URL}/pt/` },
    },
    {
      en: { file: 'projects/index.html', url: `${SITE_URL}/projects/` },
      pt: { file: 'pt/projetos/index.html', url: `${SITE_URL}/pt/projetos/` },
    },
    {
      en: { file: 'articles/index.html', url: `${SITE_URL}/articles/` },
      pt: { file: 'pt/artigos/index.html', url: `${SITE_URL}/pt/artigos/` },
    },
    {
      en: { file: 'about/index.html', url: `${SITE_URL}/about/` },
      pt: { file: 'pt/trajetoria/index.html', url: `${SITE_URL}/pt/trajetoria/` },
    },
  ];

  const seenByLang = new Map<string, SeenBucket>();

  for (const pair of pairs) {
    const alternates = {
      en: pair.en.url,
      'pt-BR': pair.pt.url,
      'x-default': pair.en.url,
    };

    await checkHtmlPage(
      { file: pair.en.file, lang: 'en', canonical: pair.en.url, alternates, checkUnique: true },
      seenByLang
    );
    await checkHtmlPage(
      { file: pair.pt.file, lang: 'pt-BR', canonical: pair.pt.url, alternates, checkUnique: true },
      seenByLang
    );
  }

  for (const doc of projectDocs) {
    const slug = encodeURIComponent(doc.id);
    const alternates = {
      en: `${SITE_URL}/projects/${slug}/`,
      'pt-BR': `${SITE_URL}/pt/projetos/${slug}/`,
      'x-default': `${SITE_URL}/projects/${slug}/`,
    };
    const enVariant = doc.translations.en ?? doc.translations['pt-BR'];
    const ptVariant = doc.translations['pt-BR'];
    const enExpectedImage = enVariant.ogImage
      ? `${SITE_URL}${enVariant.ogImage}`
      : `${SITE_URL}/images/og-card.png`;
    const ptExpectedImage = ptVariant.ogImage
      ? `${SITE_URL}${ptVariant.ogImage}`
      : `${SITE_URL}/images/og-card.png`;

    await checkHtmlPage(
      {
        file: path.join('projects', doc.id, 'index.html'),
        lang: 'en',
        canonical: `${SITE_URL}/projects/${slug}/`,
        expectedImage: enExpectedImage,
        alternates,
        checkUnique: true,
        isArticle: true,
      },
      seenByLang
    );
    await checkHtmlPage(
      {
        file: path.join('pt', 'projetos', doc.id, 'index.html'),
        lang: 'pt-BR',
        canonical: `${SITE_URL}/pt/projetos/${slug}/`,
        expectedImage: ptExpectedImage,
        alternates,
        checkUnique: true,
        isArticle: true,
      },
      seenByLang
    );
  }

  for (const post of posts) {
    const slug = encodeURIComponent(post.id);
    const hasEn = Boolean(post.translations?.en);
    const alternates = hasEn
      ? {
          en: `${SITE_URL}/articles/${slug}/`,
          'pt-BR': `${SITE_URL}/pt/artigos/${slug}/`,
          'x-default': `${SITE_URL}/articles/${slug}/`,
        }
      : undefined;

    const ptVariant = post.translations?.['pt-BR'] ?? post;
    const enVariant = post.translations?.en;
    const ptExpectedImage = ptVariant.ogImage
      ? `${SITE_URL}${ptVariant.ogImage}`
      : `${SITE_URL}/images/og-card.png`;

    await checkHtmlPage(
      {
        file: path.join('pt', 'artigos', post.id, 'index.html'),
        lang: 'pt-BR',
        canonical: `${SITE_URL}/pt/artigos/${slug}/`,
        expectedImage: ptExpectedImage,
        alternates,
        checkUnique: true,
        isArticle: true,
      },
      seenByLang
    );

    assert(
      await fileExists(path.join(distDir, 'artigos', post.id, 'index.html')),
      `Redirect legado ausente: artigos/${post.id}/index.html`
    );

    if (hasEn && enVariant) {
      const enExpectedImage = enVariant.ogImage
        ? `${SITE_URL}${enVariant.ogImage}`
        : `${SITE_URL}/images/og-card.png`;
      await checkHtmlPage(
        {
          file: path.join('articles', post.id, 'index.html'),
          lang: 'en',
          canonical: `${SITE_URL}/articles/${slug}/`,
          expectedImage: enExpectedImage,
          alternates,
          checkUnique: true,
          isArticle: true,
        },
        seenByLang
      );
    }
  }

  if (errors.length > 0) {
    console.error(`Auditoria SEO falhou (${errors.length} erro(s)):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `Auditoria SEO aprovada: ${pairs.length * 2} páginas bilíngues, ${projectDocs.length} projetos em Markdown, ${posts.length} artigos, sitemap, RSS, llms.txt e manifest validados.`
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
