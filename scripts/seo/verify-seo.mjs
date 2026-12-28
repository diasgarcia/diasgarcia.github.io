import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist', 'portfolio', 'browser');
const SITE_URL = 'https://diasgarcia.com';

const errors = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function extractMatch(html, pattern) {
  const match = html.match(pattern);
  return match ? match[1].trim() : null;
}

function extractAlternates(html) {
  const matches = [
    ...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*>/g),
  ];
  return new Map(matches.map((m) => [m[1], m[2]]));
}

async function checkStaticFiles() {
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
  ];

  for (const rel of requiredFiles) {
    const fullPath = path.join(distDir, rel);
    assert(await fileExists(fullPath), `Arquivo obrigatório ausente no build: ${rel}`);
  }

  const manifestRaw = await readFile(path.join(distDir, 'manifest.webmanifest'), 'utf8');
  try {
    const manifest = JSON.parse(manifestRaw);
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

async function checkHtmlPage(spec, seenByLang) {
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
  assert(ogImage === `${SITE_URL}/images/og-card.png`, `${spec.file}: og:image inválido`);
  assert(twitterImage === `${SITE_URL}/images/og-card.png`, `${spec.file}: twitter:image inválido`);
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
  }
  if (jsonLdRaw) {
    try {
      const parsed = JSON.parse(jsonLdRaw);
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

  if (spec.checkUnique) {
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

async function main() {
  await checkStaticFiles();

  const postsRaw = await readFile(path.join(distDir, 'artigos', 'posts.json'), 'utf8');
  const posts = JSON.parse(postsRaw);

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

  const seenByLang = new Map();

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

    await checkHtmlPage(
      {
        file: path.join('pt', 'artigos', post.id, 'index.html'),
        lang: 'pt-BR',
        canonical: `${SITE_URL}/pt/artigos/${slug}/`,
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

    if (hasEn) {
      await checkHtmlPage(
        {
          file: path.join('articles', post.id, 'index.html'),
          lang: 'en',
          canonical: `${SITE_URL}/articles/${slug}/`,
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
    `Auditoria SEO aprovada: ${pairs.length * 2} páginas bilíngues, ${posts.length} artigos, sitemap, RSS, llms.txt e manifest validados.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
