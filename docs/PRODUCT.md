# PRODUCT.md — Portfólio Rafael Dias Garcia (`diasgarcia.com`)

## Propósito
Portfólio pessoal, registro de engenharia e caderno de artigos técnicos de **Rafael Dias Garcia** — graduando em Engenharia de Software (UNIFIO), bolsista de iniciação científica (PIBIC/CNPq) e desenvolvedor fullstack com forte base em qualidade (QA/automação) e segurança web (AppSec) na CWI Software.

## Público
- **Engenheiros e lideranças técnicas:** avaliam projetos reais, decisões de arquitetura, código público e atuação de manutenção sem texto promocional genérico.
- **Leitores de artigos técnicos:** chegam via busca orgânica, RSS ou compartilhamento direto para ler sínteses autorais em inglês ou português.
- **Comunidade acadêmica e de dados:** acessam pesquisa PIBIC/CNPq, datasets públicos (Hugging Face e Kaggle) e relatórios do Tech Skills Brasil.

## Arquitetura técnica
- **Runtime:** Angular 22 (`standalone`, zoneless, signals, `OnPush`) servido 100% estaticamente no **Cloudflare Pages** (`https://diasgarcia.com/`).
- **Estrutura modular:**
  - `src/app/core/`: dados do portfólio e i18n, modelos, roteamento (`SameComponentReuseStrategy` e `AppScrollManager`), stores (`LocaleStore`, `ThemeStore`, `ArticlesStore`), `SeoService`, tokens de navegador e utilitários (`date-format`, `markdown-renderer`).
  - `src/app/shared/`: `CollapsibleSection`, `Icon`, `LocaleThemeControls`, `MarqueeTitle`, `PageBar` e `PageFooter`.
  - `src/app/features/`: `home` (`BioSection`, `ProjectsSection`, `ArticlesSection`, `ContactSection`), `projects` (`ProjectEntry`), `background` (`TimelineEntry`, `CertificateRow`) e `articles` (`ArticleList`, `ArticleDetailPage`, `ArticleRow`, `ArticleHeader`, `ArticlePagination`, `ArticleComments`).
- **Qualidade:** testes unitários com Vitest 5 (`npm run test:ci`) em padrão AAA estrito (sem comentários de seção) e `data-testid` padronizados para cobertura E2E com Playwright.

## Rotas e internacionalização
- **Idiomas suportados:** Inglês (`en`, principal na raiz) e Português do Brasil (`pt-BR`, sob `/pt/`).
- **Mapa de rotas:**
  - EN: `/`, `/projects`, `/about`, `/articles`, `/articles/:slug`, `/rss.xml`
  - PT-BR: `/pt`, `/pt/projetos`, `/pt/trajetoria`, `/pt/artigos`, `/pt/artigos/:slug`, `/pt/rss.xml`
- **Compatibilidade legada:** redirecionamentos client-side e estáticos preservam URLs antigas (`/artigos/:slug`, `/artigos/post.html?id=...`, `/en/*`, `/projetos`, `/artigos`, `/trajetoria`).

## Artigos bilíngues e comentários
- Os artigos vivem em `content/artigos/YYYY/MM/DD/<slug>/` no padrão de arquivos irmãos: `index.md` (pt-BR) e `index.en.md` (en) compartilham a mesma pasta `assets/`.
- Todos os 8 artigos originais (incluindo `post-teste`) e os 6 certificados em `public/certificates/` são preservados.
- `scripts/build-articles.mjs` copia assets, gera `public/artigos/posts.json`, cria feeds RSS bilíngues (`/rss.xml` e `/pt/rss.xml`), `sitemap.xml` e `llms.txt`.
- Comentários funcionam via **Giscus** (GitHub Discussions em `diasgarcia/diasgarcia.github.io`, categoria `Announcements`), mapeados por termo fixo `article:<slug>` (`data-strict="1"`) para unificar a discussão entre EN e PT.

## SEO estático, analytics e deploy
- `scripts/seo/postbuild-seo.mjs` gera HTML estático dedicado para todas as rotas bilíngues, artigos e `404.html`, injetando `<html lang>`, `<title>`, `description`, `canonical`, `hreflang`, `<link rel="alternate" type="application/rss+xml">` por idioma, Open Graph (`/images/og-card.png`) e JSON-LD (`@graph` `Person` + `WebSite` ou `BlogPosting`).
- `scripts/seo/verify-seo.mjs` executa auditoria pós-build em Node.js puro validando todas as páginas, `sitemap.xml`, feeds RSS, `llms.txt` e `manifest.webmanifest`.
- Métricas privacy-first via **Cloudflare Web Analytics** (sem cookies) e formulário de contato discreto via Formspree na Home.
- Deploy automatizado pelo workflow `.github/workflows/deploy.yml` (Node 24 LTS → `npm run test:ci` → `npm run build` → Playwright E2E Desktop/Mobile → upload e deploy no Cloudflare Pages, com `public/_headers` de segurança/cache e `public/_redirects`).

## Restrições de conteúdo
- Projetos corporativos da CWI (`OpenCode · CWI`, `Rocket`, `Logos`, servidores MCP) são descritos apenas em alto nível como mantenedor/contribuidor, sem expor código, dados ou detalhes internos.
- O homelab (`Galaxy M51 Home Server`) descreve o servidor Debian ARM64 na Tailscale que hospeda o `ai-memory` pessoal e cron jobs diários do Tech Skills Brasil.
