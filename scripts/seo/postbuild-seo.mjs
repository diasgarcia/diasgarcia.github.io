import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist', 'portfolio', 'browser');
const indexHtmlPath = path.join(distDir, 'index.html');
const postsJsonPath = path.join(distDir, 'artigos', 'posts.json');

const SITE_URL = 'https://diasgarcia.com';
const SOCIAL_IMAGE = `${SITE_URL}/images/og-card.png`;

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceTag(html, pattern, replacement) {
  return html.replace(pattern, replacement);
}

function renderAlternates(alternates) {
  return alternates
    .map(
      (alt) =>
        `  <link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}">`
    )
    .join('\n');
}

function buildPersonEntity(description) {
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
      'https://huggingface.co/diasgarcia',
      'https://www.kaggle.com/rafaeldiasgarcia',
    ],
  };
}

function buildPersonAndWebsiteGraph() {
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

function stampHtml(baseHtml, meta) {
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

  return html;
}

async function writeLegacyPostRedirect() {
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
      window.location.replace(id ? '/pt/artigos/' + encodeURIComponent(id) : '/pt/artigos');
    })();
  </script>
</head>
<body></body>
</html>
`;

  await writeFile(path.join(distDir, 'artigos', 'post.html'), redirectHtml, 'utf8');
}

async function main() {
  const baseHtml = await readFile(indexHtmlPath, 'utf8');
  const postsRaw = await readFile(postsJsonPath, 'utf8');
  const posts = JSON.parse(postsRaw);

  const homeAlternates = [
    { hreflang: 'en', href: `${SITE_URL}/` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt` },
    { hreflang: 'x-default', href: `${SITE_URL}/` },
  ];
  const projectsAlternates = [
    { hreflang: 'en', href: `${SITE_URL}/projects` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/projetos` },
    { hreflang: 'x-default', href: `${SITE_URL}/projects` },
  ];
  const articlesAlternates = [
    { hreflang: 'en', href: `${SITE_URL}/articles` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos` },
    { hreflang: 'x-default', href: `${SITE_URL}/articles` },
  ];
  const aboutAlternates = [
    { hreflang: 'en', href: `${SITE_URL}/about` },
    { hreflang: 'pt-BR', href: `${SITE_URL}/pt/trajetoria` },
    { hreflang: 'x-default', href: `${SITE_URL}/about` },
  ];

  await copyFile(indexHtmlPath, path.join(distDir, '404.html'));

  const staticPages = [
    {
      dir: ['pt'],
      lang: 'pt-BR',
      title: 'Rafael Dias Garcia',
      description:
        'Portfólio e artigos técnicos de Rafael Dias Garcia. Desenvolvedor Fullstack na CWI Software, graduando em Engenharia de Software (UNIFIO), pesquisa PIBIC/CNPq e projetos open-source em Angular, Rust e Python.',
      url: `${SITE_URL}/pt`,
      alternates: homeAlternates,
      structuredData: buildPersonAndWebsiteGraph(),
    },
    {
      dir: ['projects'],
      lang: 'en',
      title: 'Projects — Rafael Dias Garcia',
      description:
        'Public projects in Angular, Rust, and Python (Tech Skills Brasil, Audile, Thoth, Beremiz, Partituras MCP, MeVeUm), CWI engineering work (OpenCode, Logos, MCP), and a Galaxy M51 home server.',
      url: `${SITE_URL}/projects`,
      alternates: projectsAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Projects — Rafael Dias Garcia',
        url: `${SITE_URL}/projects`,
        inLanguage: 'en',
      },
    },
    {
      dir: ['pt', 'projetos'],
      lang: 'pt-BR',
      title: 'Projetos — Rafael Dias Garcia',
      description:
        'Projetos públicos em Angular, Rust e Python (Tech Skills Brasil, Audile, Thoth, Beremiz, Partituras MCP, MeVeUm), atuação na CWI (OpenCode, Logos, MCP) e homelab no Galaxy M51.',
      url: `${SITE_URL}/pt/projetos`,
      alternates: projectsAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Projetos — Rafael Dias Garcia',
        url: `${SITE_URL}/pt/projetos`,
        inLanguage: 'pt-BR',
      },
    },
    {
      dir: ['articles'],
      lang: 'en',
      title: 'Articles — Rafael Dias Garcia',
      description:
        'Technical notes and articles by Rafael Dias Garcia on software engineering, fullstack development, financial systems, automated testing, Java, Go, and SQL.',
      url: `${SITE_URL}/articles`,
      alternates: articlesAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Articles — Rafael Dias Garcia',
        url: `${SITE_URL}/articles`,
        inLanguage: 'en',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Rafael Dias Garcia',
          url: `${SITE_URL}/`,
        },
      },
    },
    {
      dir: ['pt', 'artigos'],
      lang: 'pt-BR',
      title: 'Artigos — Rafael Dias Garcia',
      description:
        'Artigos técnicos e notas de estudo de Rafael Dias Garcia sobre engenharia de software, desenvolvimento fullstack, sistemas financeiros, testes automatizados, Java, Go e SQL.',
      url: `${SITE_URL}/pt/artigos`,
      alternates: articlesAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Artigos — Rafael Dias Garcia',
        url: `${SITE_URL}/pt/artigos`,
        inLanguage: 'pt-BR',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Rafael Dias Garcia',
          url: `${SITE_URL}/`,
        },
      },
    },
    {
      dir: ['about'],
      lang: 'en',
      title: 'Background — Rafael Dias Garcia',
      description:
        'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.',
      url: `${SITE_URL}/about`,
      alternates: aboutAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: 'Background — Rafael Dias Garcia',
        description:
          'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.',
        url: `${SITE_URL}/about`,
        inLanguage: 'en',
        mainEntity: buildPersonEntity(
          'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.'
        ),
      },
    },
    {
      dir: ['pt', 'trajetoria'],
      lang: 'pt-BR',
      title: 'Trajetória — Rafael Dias Garcia',
      description:
        'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, graduação em Engenharia de Software, Conservatório de Tatuí e certificados.',
      url: `${SITE_URL}/pt/trajetoria`,
      alternates: aboutAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: 'Trajetória — Rafael Dias Garcia',
        description:
          'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, graduação em Engenharia de Software, Conservatório de Tatuí e certificados.',
        url: `${SITE_URL}/pt/trajetoria`,
        inLanguage: 'pt-BR',
        mainEntity: buildPersonEntity(
          'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, graduação em Engenharia de Software, Conservatório de Tatuí e certificados.'
        ),
      },
    },
  ];

  for (const page of staticPages) {
    const html = stampHtml(baseHtml, { ...page, type: 'website' });
    const targetDir = path.join(distDir, ...page.dir);
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, 'index.html'), html, 'utf8');
  }

  for (const post of posts) {
    const slug = encodeURIComponent(post.id);
    const ptVariant = post.translations?.['pt-BR'] ?? post;
    const enVariant = post.translations?.en;
    const postAlternates = enVariant
      ? [
          { hreflang: 'en', href: `${SITE_URL}/articles/${slug}` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt/artigos/${slug}` },
          { hreflang: 'x-default', href: `${SITE_URL}/articles/${slug}` },
        ]
      : [];

    const ptUrl = `${SITE_URL}/pt/artigos/${slug}`;
    const ptHtml = stampHtml(baseHtml, {
      lang: 'pt-BR',
      title: `${ptVariant.title} — Rafael Dias Garcia`,
      description: ptVariant.excerpt,
      url: ptUrl,
      type: 'article',
      alternates: postAlternates,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: ptVariant.title,
        description: ptVariant.excerpt,
        datePublished: post.date,
        url: ptUrl,
        inLanguage: 'pt-BR',
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Rafael Dias Garcia',
          url: `${SITE_URL}/`,
        },
      },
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
  <meta http-equiv="refresh" content="0; url=/pt/artigos/${slug}">
  <script>window.location.replace('/pt/artigos/${slug}');</script>
</head>
<body></body>
</html>
`;
    await writeFile(path.join(legacySlugDir, 'index.html'), legacyRedirectHtml, 'utf8');

    if (enVariant) {
      const enUrl = `${SITE_URL}/articles/${slug}`;
      const enHtml = stampHtml(baseHtml, {
        lang: 'en',
        title: `${enVariant.title} — Rafael Dias Garcia`,
        description: enVariant.excerpt,
        url: enUrl,
        type: 'article',
        alternates: postAlternates,
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: enVariant.title,
          description: enVariant.excerpt,
          datePublished: post.date,
          url: enUrl,
          inLanguage: 'en',
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Rafael Dias Garcia',
            url: `${SITE_URL}/`,
          },
        },
      });

      const enSlugDir = path.join(distDir, 'articles', post.id);
      await mkdir(enSlugDir, { recursive: true });
      await writeFile(path.join(enSlugDir, 'index.html'), enHtml, 'utf8');
    }
  }

  await writeLegacyPostRedirect();

  console.log(
    `SEO estático bilíngue gerado: / (EN), /pt (PT-BR), abas internas, 404.html e ${posts.length} artigos.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
