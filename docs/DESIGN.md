# DESIGN.md — Sistema Visual e Contrato de Interface

## Arquitetura visual
- **Home (`/` e `/pt`):** layout em duas colunas no desktop. A coluna esquerda rola normalmente com `@diasgarcia`, bio com alternância `Default | Long` + `EN / PT` + tema, grade 2×2 de projetos (`Public`, `CWI`, `Homelab`, mantida em 2×2 também no mobile), lista de artigos recentes com rolagem horizontal constante, ícones sociais + Formspree discreto e rodapé. A arte `/images/home-art.webp` aparece fixa à direita (`position: fixed`, `3:4`, sem recorte, limitada a `--art-max-h: 76rem`) no desktop e como filete atmosférico dissolvido no topo atrás de `@diasgarcia` no mobile (`< 60rem`).
- **Páginas internas (`/projects`, `/about`, `/articles` e equivalentes `/pt/*`):** coluna única centralizada (`46rem`), título `<h1>` no topo, barra compartilhada `PageBar` logo abaixo (retorno à Home à esquerda; `EN / PT` e tema à direita), divisores horizontais de `1px` e rodapé `PageFooter` na mesma proporção.
- **Leitura de artigos (`/articles/:slug` e `/pt/artigos/:slug`):** coluna editorial de `68ch` com `ArticleHeader`, corpo Markdown renderizado com destaque de sintaxe (`highlight.js`), `ArticlePagination` (anterior/próximo), comentários `ArticleComments` (Giscus) e `PageFooter`.

## Paleta e tokens (`src/styles/_tokens.scss`)
- **Tema escuro (padrão):** superfície carvão quente (`#0f0b08` / `#120e0b`), texto papel (`#edeae4`), secundário (`#aba59c`), bordas sutis (`#26211c`) e acento dourado/âmbar antigo (`#c9973b`).
- **Tema claro:** superfície pedra fosca de baixo brilho (`#eceae5` / `#e8e5df`), texto grafite (`#1c1917`), secundário (`#57534e`), bordas (`#d5d0c7`) e acento âmbar escuro (`#8f6214`).
- **Barra de rolagem:** `6px` minimalista com trilha transparente e thumb discreto.

## Tipografia
- **Corpo e títulos (`--font-body`):** `Iowan Old Style`, `Palatino Linotype`, `Palatino`, `Book Antiqua`, `Georgia`, `serif`.
- **Metadados técnicos e código (`--font-mono`):** `JetBrains Mono`, `ui-monospace`, `monospace`.
- Datas e contadores usam `font-variant-numeric: tabular-nums`.

## Componentes de interface
- **`PageBar` e `LocaleThemeControls`:** ordem fixa `EN / PT` seguida do alternador de tema (`sun` / `moon`).
- **`PageFooter`:** exibe `© 2025–2027 Rafael Dias Garcia` à esquerda e link `Source code` à direita em todas as telas.
- **`CollapsibleSection`:** limita visualmente listas longas em Projetos e Trajetória com máscara de fade inferior e abertura/fechamento suave via `.disclosure` (`grid-template-rows: 0fr ↔ 1fr`).
- **`ProjectEntry`:** exibe ícones de aplicativos (`18×18px`) à direita do título para `Tech Skills Brasil`, `Audile`, `Thoth` e `Partituras MCP`.
- **`MarqueeTitle`:** aplica reticências quando o título do artigo ultrapassa a linha na Home; no desktop rola horizontalmente no hover à velocidade constante de `45 px/s` via Web Animations API (sem tooltip nativo); em dispositivos touch (`(hover: none)`), o `TouchMarqueeCoordinator` anima apenas 1 título visível por vez em revezamento sequencial.
- **`ArticleComments` (Giscus):** usa temas nativos `transparent_dark` (escuro) e `noborder_light` (claro), sincronizando tema e idioma por `postMessage` após o handshake do iframe.

## Movimento e continuidade de navegação
- O site não usa animações de entrada em texto (sem fade-in nem salto vertical).
- Apenas transições funcionais permanecem ativas: abertura/fechamento de `.disclosure` (Formspree, Projetos e Trajetória), rotação de chevron e deslocamento sutil de setas em links.
- `SameComponentReuseStrategy` mantém os componentes montados entre rotas bilíngues (`reuseKey`), evitando recriação da imagem da Home e desmontagem de artigos ou comentários ao alternar `EN / PT`.
- `AppScrollManager` centraliza elementos-alvo de âncoras (`block: 'center'`), preserva o scroll na troca de idioma na mesma tela, restaura posição no histórico e rola ao topo ao trocar de página.

## Contrato de `data-testid`
- Todos os controles interativos, regiões de escopo e saídas observáveis expõem `data-testid` em inglês minúsculo `kebab-case`.
- Os identificadores permanecem idênticos entre `EN` e `PT` e nunca derivam de texto traduzido ou índice de array.
- Coleções utilizam chaves estáveis de domínio (`project-entry-<id>`, `home-project-link-<id>`, `article-row-<slug>`, `contact-social-<id>`, `section-<key>-*`).
