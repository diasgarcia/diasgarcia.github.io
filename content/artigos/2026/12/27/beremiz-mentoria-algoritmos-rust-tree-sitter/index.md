---
title: "Beremiz: mentoria de algoritmos guiada por agentes com motor em Rust e tree-sitter"
excerpt: "Da origem nos repositórios pre-leetcode-java e pre-leetcode-ts à v0.4.0 do Beremiz: motor em Rust, protocolo NDJSON, 10 gramáticas tree-sitter, testes separados, bugs reais do dogfooding e distribuição via npx com OIDC."
date: "2026-12-27"
---

Antes do [Beremiz](https://beremiz.diasgarcia.com/), eu já tinha construído dois laboratórios de estudo para preparação ao [LeetCode](https://leetcode.com/): [diasgarcia/pre-leetcode-java](https://github.com/diasgarcia/pre-leetcode-java) e [diasgarcia/pre-leetcode-ts](https://github.com/diasgarcia/pre-leetcode-ts). Os dois funcionavam bem na prática, mas cada linguagem nova obrigava duplicar toda a infraestrutura de testes, métricas e regras de agentes.

O Beremiz nasceu para resolver esse limite de forma definitiva em uma única plataforma agnóstica de linguagem. O código-fonte fica aberto sob licença `AGPL-3.0` no [repositório do Beremiz no GitHub](https://github.com/diasgarcia/beremiz).

---

## Quem é Beremiz — e por que escolhi esse nome

O nome vem de **Beremiz Samir**, o protagonista de *O Homem que Calculava* (1938), escrito pelo professor brasileiro Júlio César de Mello e Souza sob o pseudônimo **Malba Tahan**. No livro, Beremiz viaja até Bagdá resolvendo disputas e enigmas usando aritmética simples, observação e clareza lógica.

O episódio mais famoso é o **problema dos 35 camelos**. Três irmãos herdam 35 camelos divididos por testamento em metade, terça parte e nona parte. Nenhuma dessas divisões resulta em número inteiro: a metade daria 17,5; a terça parte, 11,66; e a nona parte, 3,88.

Beremiz junta o próprio camelo aos 35, formando 36:

- O primeiro irmão recebe metade de 36: **18 camelos** (mais do que 17,5).
- O segundo recebe um terço de 36: **12 camelos** (mais do que 11,66).
- O terceiro recebe um nono de 36: **4 camelos** (mais do que 3,88).

A soma `18 + 12 + 4` dá **34**. Todos saem ganhando, Beremiz pega de volta o próprio camelo e ainda recebe o camelo que sobrou pelo raciocínio. O truque funciona porque `1/2 + 1/3 + 1/9` soma `17/18`, não `1`.

Essa lógica resume o objetivo da plataforma. Um problema de algoritmo parece travado até você enxergar a invariante escondida e desmontá-lo em peças simples — o oposto de decorar soluções prontas.

---

## O que aprendi com `pre-leetcode-java` e `pre-leetcode-ts`

O Beremiz não começou do zero. Ele consolidou aprendizados de dois projetos anteriores que usei nos meus próprios estudos em agosto de 2026:

1. **`pre-leetcode-java` (agosto de 2026):** primeiro experimento, montado com Maven, JUnit, `AGENTS.md` e `PROGRESSO.md`. A proposta era inverter o caminho comum de plataformas como LeetCode, Codeforces e HackerRank: primeiro ensinar fundamentos e padrões; só depois enfrentar problemas que combinam várias estruturas.
2. **`pre-leetcode-ts` (duas semanas depois):** segunda geração, já em TypeScript. Aqui surgiram ideias que ficaram permanentes no Beremiz: tabela colorida de execução, sessão de testes, analisador próprio de complexidade ciclomática (CCN) em `src/util/` com 100% de cobertura em `test/util/` e agentes especializados em `.opencode/`.

O modelo de um repositório por linguagem funcionou para validar a pedagogia, mas quebrou em três pontos quando pensei em expandir para Python, C++ ou outras linguagens:

- **Infraestrutura duplicada:** cada linguagem nova exigia reescrever e manter testes para o runner, a tabela colorida e o analisador de CCN.
- **Regras divergentes:** manter `.opencode/agents/`, `.opencode/commands/`, `.opencode/skills/` e `AGENTS.md` em paralelo criou conflitos reais — incluindo definições diferentes para dica nível 5 e duplicação de checklist de clean code entre validação e revisão.
- **Peso de toolchain:** no projeto em Java, o aluno precisava de `pom.xml` e Maven apenas para compilar e testar um exercício isolado de arrays.

---

## Arquitetura: separar pedagogia de validação determinística

No Beremiz, dividi o sistema em quatro camadas claras: fluxo do aluno no editor, currículo/estado estruturado, motor determinístico em Rust e trilhas isoladas por linguagem.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Arquitetura em quatro camadas do Beremiz: agentes, currículo, motor Rust e trilhas isoladas
    </figcaption>
    <img src="2026/12/27/beremiz-mentoria-algoritmos-rust-tree-sitter/assets/arquitetura-beremiz.svg"
         alt="Diagrama em quatro camadas mostrando o fluxo do aluno via AGENTS.md e skills, currículo e estado em .beremiz, motor determinístico em Rust com tree-sitter e NDJSON, e Language Packs com trilhas isoladas"
         width="1280"
         height="720"
         class="img-fluid rounded shadow-sm">
</figure>

### Editor + agente em vez de um aplicativo próprio

Eu descartei construir um editor web, um aplicativo nativo ou um *wizard* CLI interativo. Quem estuda algoritmos ganha mais praticando no próprio editor (VS Code ou qualquer outro) e com o fluxo real de Git.

Na primeira interação, quando `trilha_ativa` está vazio em `.beremiz/estado.json`, o próprio agente pergunta qual linguagem o aluno escolheu, valida o compilador local e chama o motor para materializar `trilhas/<linguagem>/`. O aluno só instala a linguagem que quer estudar — não precisa instalar Rust nem ferramentas das outras trilhas.

### Padrão aberto `.agents/skills/`, adaptadores finos e cinco papéis claros

Para rodar sem duplicação em [OpenCode](https://opencode.ai/), Antigravity, [Claude Code](https://docs.anthropic.com/en/docs/claude-code), Codex e [Cursor](https://www.cursor.com/), removi a pasta proprietária `.opencode/` e a camada separada de comandos. Todo o fluxo vive em `AGENTS.md` + `.agents/skills/` (14 skills abertas: `continuar`, `validar`, `revisar`, `dica`, `proximo`, `analisar`, `progresso`, `commit`, `simular`, `vida-real`, `quiz-do-modulo`, `retrospectiva-do-modulo`, `leetcode` e `poliglota`).

Testando na prática no OpenCode, notei uma nuance importante: a pasta `.agents/` compartilha **skills** entre agentes, mas a descoberta de **agentes customizados** ainda varia por ferramenta. Em vez de duplicar prompts, adicionei `beremiz new --agent <id>` e `beremiz setup-agent <id>`, que geram apenas um adaptador fino (`opencode.json` apontando para `.beremiz/agentes/*.md` com `default_agent: "beremiz"`, `CLAUDE.md` + `.claude/agents/`, `.cursor/rules/` ou `.github/copilot-instructions.md`).

As especificações internas ficam em `.beremiz/agentes/` com responsabilidades que não se misturam:

- **`beremiz`:** conduz a mentoria, aplica as dicas progressivas e nunca entrega a solução de um exercício pendente.
- **`verificador`:** executa apenas checagens objetivas via motor (testes, CCN e lint AST), sem misturar opinião subjetiva.
- **`revisor`:** analisa clareza, complexidade, idioma da linguagem e armadilhas recorrentes. Na `v0.3.0`, desacoplei `revisar` de `proximo`: após aprovar, o agente mostra sugestões de melhoria e pergunta se o aluno quer refinar o código atual (podendo re-revisar sem duplicar o histórico) ou avançar.
- **`criador-exercicio`:** cria exatamente um exercício novo e reforços adaptativos com base nos erros anteriores.
- **`guardiao-git`:** mantém branches `trilha/<linguagem>/modulo-<NN>-<slug>` e commits isolados, bloqueando commits em `main` e `git add .`.

### Escala unificada de dicas (níveis 1 a 5)

Para evitar que o agente estrague o aprendizado entregando código cedo demais, `.beremiz/regras/dicas.md` define uma fonte única da verdade com cinco níveis crescentes:

| Nível | Tipo de ajuda | O que pode mostrar |
| --- | --- | --- |
| 1 | Pergunta de raciocínio | Uma pergunta curta sobre o ponto cego ou caso extremo, sem código |
| 2 | Conceito ou prova de mesa | Nomeia o padrão da teoria ou propõe simular 3–4 elementos na mão |
| 3 | Passos gerais | Plano lógico em 2–4 passos em linguagem natural, sem sintaxe |
| 4 | Pseudocódigo parcial | Esqueleto agnóstico de linguagem com lacunas para o aluno preencher |
| 5 | Solução explicada | Último recurso após pedido explícito; não edita o arquivo e registra reforço em `armadilhas.json` |

---

## Motor determinístico em Rust e protocolo NDJSON

O núcleo de execução (`beremiz-engine`) fica em `engine/`, escrito em [Rust](https://www.rust-lang.org/). Antes de escolher Rust, avaliei e descartei duas opções:

- **C:** gerenciar build cross-platform, subprocessos com timeout, UTF-8/ANSI no Windows e linkagem de dez gramáticas [tree-sitter](https://tree-sitter.github.io/tree-sitter/) seria frágil e lento de manter.
- **[Go](https://go.dev/):** os bindings de `tree-sitter` dependem de CGO, o que quebra a simplicidade da compilação cruzada entre Windows, Linux e macOS.

Com Rust, um único binário concentra dez subcomandos determinísticos:

| Comando | Responsabilidade |
| --- | --- |
| `new [pasta] [--agent <id>]` | Cria um workspace limpo de estudo a partir do scaffold embutido e configura o adaptador do agente |
| `setup-agent <id>` | Adiciona ou troca o adaptador fino (`opencode`, `claude`, `cursor`, `copilot`, `padrao`, `todos`) |
| `update [--dry-run]` | Atualiza arquivos da plataforma e SDKs das trilhas oficiais preservando exercícios, testes e estado |
| `doctor --lang <id>` | Verifica se o compilador ou runtime da linguagem está disponível |
| `init --lang <id>` | Materializa `trilhas/<id>/` e inicializa `.beremiz/estado.json` + `PROGRESSO.md` |
| `run [arquivo]` | Compila, pareia e roda testes, calcula CCN, aplica lint AST e mede escala Big-O (aceita qualquer exercício anterior) |
| `ccn` | Mede complexidade ciclomática isoladamente em qualquer arquivo |
| `status` | Checa consistência entre `estado.json`, arquivos no disco e branch Git |
| `sync-progresso` | Regenera `PROGRESSO.md` a partir de `.beremiz/estado.json` |
| `packs` | Lista os Language Packs Tier 1 e Tier 2 disponíveis |

### Protocolo universal `BEREMIZ_EVENT`

Em vez de criar um runner complexo por linguagem, o motor lê eventos NDJSON impressos no `stdout` com o prefixo `BEREMIZ_EVENT `:

```json
BEREMIZ_EVENT {"tipo":"inicio","arquivo":"trilhas/python/exercicios/01_arrays_e_loops/exercicio_01.py","limite_ccn":3,"metodos":["somar"],"modo":"fundamentos"}
BEREMIZ_EVENT {"tipo":"teste","caso":"array comum","esperado":"15","obtido":"15","passou":true,"duracao_ns":4200}
BEREMIZ_EVENT {"tipo":"escala","caso":"n=100","n":100,"duracao_ns":12000}
BEREMIZ_EVENT {"tipo":"escala","caso":"n=1000","n":1000,"duracao_ns":115000}
BEREMIZ_EVENT {"tipo":"fim"}
```

Qualquer `print`, `console.log` ou `System.out.println` comum do aluno fica separado e não quebra o parser. Com esse contrato, um *Language Pack* completo precisa apenas de um helper fino (~60 a 100 linhas no Tier 1 ou ~15 a 30 linhas no Tier 2). Toda a tabela colorida e a saída `--json` consumida pelos agentes ficam em um só lugar.

### CCN em duas camadas, lint AST e bugs reais do `tree-sitter`

A medição de complexidade ciclomática funciona em duas camadas:

1. **AST (`tree-sitter`):** dez gramáticas linkadas estaticamente no binário (Python, C++, Java, TypeScript, JavaScript, Go, Rust, C, C# e Ruby). Ignora comentários, strings e funções aninhadas.
2. **Heurístico (fallback universal):** remove comentários e strings definidos em `pack.json`, isola o corpo da função e conta palavras-chave e operadores de decisão (`&&`, `||`, `??`).

O lint pedagógico cruza as restrições abstratas do módulo com os nós reais da AST, evitando falsos positivos quando o aluno cita um método proibido dentro de um comentário.

Na implementação (`engine/src/ccn/ast.rs`), dois detalhes reais do `tree-sitter` apareceram nos testes:

- **Nós anônimos duplicando decisões:** palavras-chave literais (`"if"`, `"for"`, `"while"`) surgem como filhos anônimos dentro de `if_statement` ou `for_statement`. Sem filtrar com `if !node.is_named() { return 0; }`, o motor contava cada desvio duas vezes.
- **Arrow functions sem bloco em JS/TS:** em expressões como `const ehPar = (n) => n % 2 === 0 || n === 0`, o nó raiz do corpo já é a `binary_expression`. Foi preciso somar o peso do próprio nó raiz ao percorrer a subárvore.

---

## Tier 1, Tier 2 universal e isolamento em `trilhas/`

O suporte a linguagens segue dois níveis:

- **Tier 1 (5 packs oficiais):** Python, C++20, Java 17+ (rodando direto com `javac`/`java`, eliminando o Maven obrigatório do `pre-leetcode-java`), TypeScript nativo no Node 22+ (sem exigir `tsx`) e JavaScript ESM.
- **Tier 2 (modo universal):** para qualquer linguagem instalada fora do Top 5 (Go, Rust, Lua, Zig, AWK, Elixir, Haskell), o agente valida o runtime local e gera um pack em `.beremiz/linguagens-locais/` com `pack.json`, `revisor.md` e um helper mínimo de eventos NDJSON.

Todo o código do aluno vive isolado em `trilhas/<linguagem>/` (`teoria/`, `exercicios/`, `testes/` e `vida_real/`; em Java, `src/main/java/` e `src/test/java/`). Escolhi essa estrutura (Modelo A) e descartei colocar código direto em `src/` na raiz (Modelo B) por três razões:

1. Evita misturar `engine/` em Rust com `node_modules`, `target/` ou arquivos `.class` na raiz.
2. Permite o **modo poliglota**: estudar ou revisitar os mesmos *Bosses* em mais de uma linguagem dentro do mesmo clone.
3. Reduz conflitos de merge quando o aluno atualiza a plataforma via `beremiz update`.

### Separação entre arquivo de solução e pasta paralela de testes

Nas versões iniciais (`v0.1.0` a `v0.3.0`), os casos de teste ficavam no final do mesmo arquivo que o aluno editava. Usar a plataforma na prática mostrou dois incômodos imediatos: poluição visual ao abrir o exercício e risco de o lint pedagógico AST acusar funções proibidas usadas pelo próprio código de teste.

Na `v0.4.0`, separei os dois papéis em pastas paralelas:

- **Arquivo de solução (`exercicios/` ou `vida_real/`):** contém apenas enunciado em texto simples, assinatura e implementação.
- **Arquivo de testes (`testes/` ou `src/test/java/`):** importa a solução e emite eventos `BEREMIZ_EVENT`. No SDK Python, adicionei `carregar_solucao()` com `importlib` porque pastas numeradas como `01_arrays_e_loops` começam com dígito e não podem ser importadas com sintaxe padrão.

Ao executar `beremiz run` (ou `beremiz run <caminho_da_solucao>`), o motor pareia os dois arquivos automaticamente, compila e executa o arquivo de testes e aplica **CCN** e **lint AST exclusivamente sobre o arquivo de solução**. Exercícios antigos em arquivo único continuam rodando sem migração obrigatória.

---

## Currículo por competências, 11 módulos e modo Vida Real

Limitar todo módulo a 5 ou 10 exercícios fixos gera repetição em temas simples e deixa lacunas em temas densos. No Beremiz, cada um dos 11 módulos em `.beremiz/curriculo/modulos/` define competências atômicas, casos extremos obrigatórios e *Bosses* reais do LeetCode:

| # | Módulo | Foco principal |
| --- | --- | --- |
| 1 | Arrays e loops | Percorrer, acumular, buscar e invariantes básicos |
| 2 | Strings | Frequência, palíndromos, normalização e construção |
| 3 | HashMap e HashSet | Complementos, deduplicação e busca em tempo constante |
| 4 | Dois ponteiros | Convergência, particionamento e movimento condicional |
| 5 | Janela deslizante | Faixas fixas e variáveis sobre sequências contínuas |
| 6 | Pilha e fila | Aninhamento, monotonicidade e processamento em ordem |
| 7 | Busca binária | Espaço de busca ordenado e busca na resposta |
| 8 | Recursão e backtracking | Árvore de decisão, poda e desfazer estado |
| 9 | Lista encadeada | Manipulação de ponteiros, ciclos e reversão |
| 10 | Árvores | Percursos em profundidade (DFS), largura (BFS) e BST |
| 11 | Grafos | Representações, conectividade, ordem topológica e caminhos |

Um módulo pode gerar 5 ou mais de 30 exercícios até 100% das competências estarem fechadas. Se o aluno repete um erro ou precisa de dica nível 5, o ponto fraco entra em `armadilhas.json` para gerar reforço antes dos *Bosses*.

Duas decisões mantiveram o fluxo pragmático:

- **Observação de escala Big-O sempre não-bloqueante:** os cinco SDKs oficiais executam 1 aquecimento (*warm-up*) seguido da mediana de 3 execuções (pulando repetições se o aquecimento já passar de 250 ms). O motor exibe a duração mediana real (`us`, `ms` ou `s`) e classifica o crescimento em `O(1) / O(log n)`, `O(n)`, `O(n log n)` ou `possível O(n²)+`, mas nunca reprova os testes por oscilação de CPU ou *garbage collector*. O `revisor` aponta o sinal e o aluno decide se otimiza ou avança.
- **Etapa opcional "Vida Real" pós-módulo:** depois de dominar o fundamento sem atalhos, o aluno pode praticar cenários próximos de produção em `trilhas/<lang>/vida_real/<modulo>/`. Nesse modo (`modo: "vida_real"`), o lint desliga as proibições da biblioteca padrão e incentiva código idiomático.

---

## O que o uso real revelou até a `v0.4.0`

Para validar a plataforma fora dos testes sintéticos, criei um workspace limpo com `npx @diasgarcia/beremiz@latest new leetcode-py --agent opencode` e resolvi os primeiros exercícios do Módulo 1 em Python (173 casos de teste e 3 Bosses reais do LeetCode: `#485`, `#1480` e `#724`). Depois, expandi esse workspace para vitrine completa na branch [`exemplo-py`](https://github.com/diasgarcia/beremiz/tree/exemplo-py), cobrindo todos os 11 módulos do currículo (115 exercícios de fundamentos, 33 práticas de Vida Real, 46 Bosses LeetCode, 22 guias de teoria e 1.874 testes passando).

Usar o Beremiz como aluno expôs cinco falhas reais no motor que passaram despercebidas nos testes iniciais — todas corrigidas com testes de regressão até a `v0.4.0` (hoje são 38 testes passando no `engine/`):

1. **Exceção no meio da suíte gerando falso `PASS`:** no Exercício 07, o primeiro teste (`lista vazia`) passou e o segundo disparou `IndexError`. Como já havia `1` teste aprovado e `0` falhas registradas, o motor ignorava o código de erro do processo e escondia o *traceback*. Corrigi exigindo processo com sucesso **e** evento `finalizar()` recebido; caso contrário, o motor marca `RESUMO FAIL`, aplica `CCN SKIP` e imprime o *traceback* sem vazar linhas `BEREMIZ_EVENT`.
2. **Deadlock de pipe com muito `print`:** enquanto o processo filho rodava, `runner.rs` consultava `try_wait()` sem drenar `stdout` e `stderr`. Imprimir dentro de um laço de 20 mil elementos enchia o buffer do sistema operacional (~64 KB) e travava até o timeout. Passei a drenar ambos os fluxos em threads dedicadas com teto de 4 MB.
3. **`print(..., end="")` engolindo eventos:** se o aluno imprimia sem quebra de linha antes de um teste, `strip_prefix("BEREMIZ_EVENT ")` descartava o evento. Troquei para `find()`, separando o texto anterior para `Debug (stdout)` e preservando o JSON.
4. **Listas longas quebrando a tabela:** um teste que devolvia 100 elementos esticava as colunas `Obtido` e `Esperado` para mais de 300 caracteres. Limitei a largura exibida na tabela (preservando início e fim, como `[9, 8, 7, 6, 5, 4 ... 1, 0]`) e adicionei um bloco com a saída completa logo abaixo quando um teste truncado falha.
5. **Jitter em medição única de escala:** uma solução linear `O(n)` marcou `22.7x` (`~1.36`) por causa de uma pausa pontual do sistema operacional. Com *warm-up* + mediana de 3, duas execuções consecutivas do mesmo exercício passaram a marcar `151.9us -> 1.64ms` (`10.8x`) e `154.2us -> 1.70ms` (`11.0x`).

---

## Distribuição via `npx`, Trusted Publishing (OIDC) e armadilhas de CI

Eu queria que qualquer pessoa com [Node.js](https://nodejs.org/) começasse em um comando (`npx @diasgarcia/beremiz@latest new meus-estudos`), sem baixar a pasta `engine/` nem o histórico Git do projeto principal. Descartei fazer o wrapper `npx` executar `git clone` porque isso traria código Rust desnecessário para a pasta do aluno e exigiria Git + rede no GitHub.

A solução foi embutir o scaffold dentro do próprio binário Rust via `engine/build.rs`, usando uma *whitelist* explícita de 64 arquivos limpos (`AGENTS.md`, `README.md`, `PROGRESSO.md`, `.gitignore`, `.agents/skills/`, `.beremiz/` e `scripts/`). Pastas como `engine/`, `docs/`, `assets/`, `trilhas/` e `.git/` ficam fora do pacote gerado. Para quem prefere Fork/Clone no GitHub, os launchers nativos `scripts/beremiz.ps1` e `scripts/beremiz.sh` resolvem o binário local ou baixam a release oficial validando `SHA-256`.

O empacotamento segue o mesmo modelo multiplataforma do [Thoth](https://thoth.diasgarcia.com/): o pacote [`@diasgarcia/beremiz`](https://www.npmjs.com/package/@diasgarcia/beremiz) referencia quatro subpacotes por SO via `optionalDependencies` (`win32-x64`, `linux-x64`, `darwin-arm64` e `darwin-x64`), publicados pelo [GitHub Actions](https://github.com/features/actions) com **npm Trusted Publishing (OIDC)** e `--provenance` — zero `NPM_TOKEN` guardado nos secrets.

No fechamento da `v0.1.0` até a `v0.4.0` (38 testes passando no motor, cobrindo os 5 packs Tier 1 em modo separado e legado, Tier 2 heurístico, `new` e `update`), apareceram três armadilhas reais de publicação:

- **`macos-13` aposentado no GitHub Actions:** jobs apontando para `macos-13` ficavam presos em `queued`. Resolvi compilando o alvo `x86_64-apple-darwin` por cross-compile direto em `macos-latest` (~56 segundos).
- **Staged Packages no npm OIDC:** em pacotes inéditos, criei primeiro *Staged Packages* (`0.0.0-stage`) para os 5 nomes, configurei o Trusted Publisher em cada um e ativei explicitamente `Allow npm publish`.
- **`toc.html` no mdBook:** além de `404.html` e `print.html`, o [mdBook](https://rust-lang.github.io/mdBook/) gera `toc.html` para a barra lateral; o pós-build SEO marca os três como `noindex, follow` e os remove do `sitemap.xml` e do `llms.txt`.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Documentação oficial do Beremiz em português publicada em beremiz.diasgarcia.com
    </figcaption>
    <img src="2026/12/27/beremiz-mentoria-algoritmos-rust-tree-sitter/assets/beremiz-docs.webp"
         alt="Página inicial da documentação do Beremiz em mdBook no modo escuro mostrando o menu lateral de guia, instalação, habilidades e arquitetura"
         width="1280"
         height="760"
         class="img-fluid rounded shadow-sm">
</figure>

A documentação completa em português roda em mdBook publicada no [Cloudflare Pages](https://pages.cloudflare.com/) em `beremiz.diasgarcia.com`, com auditoria automática de SEO (`verify-seo.mjs`) no CI.

---

## O que aprendi construindo o Beremiz

- **Validar antes em repositórios menores evita superengenharia:** `pre-leetcode-java` e `pre-leetcode-ts` mostraram exatamente o que doía na prática (duplicação de CCN, conflito de regras e peso de toolchain) antes de eu escrever uma linha em Rust.
- **Dogfooding revela falhas que testes sintéticos escondem:** usar o próprio Beremiz em 12 exercícios reais expôs o falso `PASS` em exceções, o ruído de medição única, a poluição de testes no mesmo arquivo e o fluxo rígido entre `revisar` e `proximo`.
- **Separar conversa de checagem determinística mantém o rigor:** o agente foca em didática e revisão, enquanto o binário Rust garante testes, CCN e regras AST com o mesmo resultado sempre.
- **Um protocolo simples no `stdout` destrava qualquer linguagem:** emitir linhas `BEREMIZ_EVENT` permitiu cobrir cinco linguagens oficiais e abrir suporte universal sem multiplicar o código de infraestrutura.
- **Empacotamento limpo faz parte da experiência de estudo:** embutir o scaffold no binário e publicar via `npx` + OIDC eliminou a barreira de instalação para quem só quer abrir o editor e estudar algoritmos.
