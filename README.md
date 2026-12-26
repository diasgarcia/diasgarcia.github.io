<div align="center">
  <p>
    <img src="public/favicon.svg" alt="diasgarcia" height="44" align="absmiddle" />
    &nbsp;
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/wordmark-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="docs/assets/wordmark-light.svg" />
      <img src="docs/assets/wordmark-dark.svg" alt="@diasgarcia" height="46" align="absmiddle" />
    </picture>
  </p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/code-AGPL--3.0-8957e5?style=flat-square&labelColor=242428" alt="code AGPL-3.0" /></a>
    <a href="LICENSE-CONTENT"><img src="https://img.shields.io/badge/content-CC%20BY--NC--ND%204.0-c9973b?style=flat-square&labelColor=242428" alt="content CC BY-NC-ND 4.0" /></a>
    <a href="package.json"><img src="https://img.shields.io/badge/angular-22-dd0031?style=flat-square&labelColor=242428" alt="angular 22" /></a>
    <a href="https://diasgarcia.github.io/"><img src="https://img.shields.io/badge/host-GitHub%20Pages-3fb950?style=flat-square&labelColor=242428" alt="GitHub Pages" /></a>
    <a href="docs/PRODUCT.md"><img src="https://img.shields.io/badge/i18n-EN%20%7C%20PT--BR-0078d4?style=flat-square&labelColor=242428" alt="i18n EN | PT-BR" /></a>
  </p>

  <p>
    Portfólio pessoal, projetos de engenharia e artigos técnicos<br />
    em Angular 22, servido estaticamente no GitHub Pages.
  </p>

  <p>
    <a href="https://diasgarcia.github.io/">Abrir site</a> ·
    <a href="docs/PRODUCT.md">Produto</a> ·
    <a href="docs/DESIGN.md">Design</a> ·
    <a href="https://diasgarcia.github.io/rss.xml">RSS (EN)</a> ·
    <a href="https://diasgarcia.github.io/pt/rss.xml">RSS (PT)</a>
  </p>
</div>

<br />

Código-fonte do meu site pessoal em [diasgarcia.github.io](https://diasgarcia.github.io/), reunindo bio, projetos públicos, atuação em engenharia, trajetória acadêmica/profissional e artigos técnicos bilíngues — sem backend, com SEO estático por rota, feeds RSS separados por idioma e comentários via GitHub Discussions.

## O que tem por aqui

- **Home editorial em duas colunas:** coluna rolável com bio (`Default | Long`), projetos agrupados (`Public`, `CWI`, `Homelab`), artigos recentes com rolagem horizontal constante no hover/touch e contato discreto via Formspree; pintura vertical fixa à direita no desktop e filete atmosférico dissolvido no topo no mobile.
- **Bilíngue de ponta a ponta (`EN` e `PT-BR`):** Inglês como idioma principal na raiz (`/`) e Português em `/pt/`, com reuso de componentes na troca de idioma sem recarregar imagem ou desmontar a leitura.
- **Artigos em Markdown com tradução em arquivos irmãos:** cada artigo em `content/artigos/YYYY/MM/DD/<slug>/` mantém `index.md` e `index.en.md` compartilhando `assets/`, destaque de sintaxe (`highlight.js`) e comentários unificados via **Giscus**.
- **SEO estático e auditoria automática:** geração pós-build de HTML dedicado por rota (`canonical`, `hreflang`, Open Graph, JSON-LD `@graph`), `sitemap.xml`, `llms.txt` e feeds RSS bilíngues validados pelo `verify-seo.mjs` no build.
- **Qualidade e manutenção:** Angular 22 (`standalone`, zoneless, signals, `OnPush`), suíte unitária em **Vitest 5** no padrão AAA e testes **E2E em Playwright** (Desktop + Mobile) com Page Objects, massas mockadas e execução no CI antes do deploy.

## Rotas

| Página | Inglês (padrão) | Português |
| --- | --- | --- |
| Home | `/` | `/pt` |
| Projetos | `/projects` | `/pt/projetos` |
| Trajetória | `/about` | `/pt/trajetoria` |
| Artigos | `/articles` | `/pt/artigos` |
| Leitura de artigo | `/articles/:slug` | `/pt/artigos/:slug` |
| Feed RSS | `/rss.xml` | `/pt/rss.xml` |

## Desenvolvimento

Requer **Node.js 24 LTS** (definido em [.nvmrc](.nvmrc)).

```bash
npm ci
npm start            # Prepara artigos/feeds e sobe em http://localhost:4200
npm run test:ci      # Testes unitários Vitest com cobertura
npm run build        # Build estático, HTMLs de SEO e auditoria verify-seo
npm run test:e2e     # Suíte E2E Playwright (Desktop + Mobile) contra dist/
npm run test:e2e:ui  # Interface interativa do Playwright
```

## Documentação

- [Produto e Arquitetura](docs/PRODUCT.md) — propósito, stack Angular 22, rotas bilíngues, pipeline de artigos/SEO e deploy.
- [Sistema Visual e UI](docs/DESIGN.md) — paleta carvão/pedra + âmbar, tipografia, componentes, comportamento mobile e contrato de `data-testid`.

## Licença

- **Código-fonte** (`src/`, `e2e/`, `scripts/`, `.github/`): [GNU AGPL v3.0](LICENSE).
- **Conteúdo autoral** (`content/artigos/`, `public/images/`, `public/certificates/` e textos biográficos): [CC BY-NC-ND 4.0](LICENSE-CONTENT).
