---
context: "Mentoria de algoritmos · Rust"
articles:
  - beremiz-mentoria-algoritmos-rust-tree-sitter
---

<figure>
  <img
    src="assets/beremiz-session.webp"
    alt="Sessão do Beremiz no OpenCode executando a skill continuar, detectando linguagens Tier 1 e Tier 2 instaladas na máquina e iniciando uma trilha em Rust"
    width="1113"
    height="626"
  >
  <figcaption>Sessão do Beremiz no OpenCode detectando as linguagens instaladas (Tier 1 e modo universal Tier 2) para iniciar a trilha.</figcaption>
</figure>

## Por que criei

Estudar algoritmos direto no chat de IA quase sempre acaba com o modelo entregando o código pronto. Antes do Beremiz, eu mantinha um repositório separado por linguagem (`pre-leetcode-java` e `pre-leetcode-ts`), o que duplicava runners, regras e scripts de estudo.

## Como funciona

O Beremiz (licença GNU AGPL-3.0) separa pedagogia, estado do aluno e validação determinística em camadas independentes. No editor, o agente segue `AGENTS.md` e 14 skills abertas em `.agents/skills/` com cinco papéis isolados (`beremiz`, `verificador`, `revisor`, `criador-exercicio` e `guardiao-git`) e uma escala fixa de dicas do nível 1 ao 5.

Toda checagem de código roda fora da IA, no binário `beremiz-engine` em Rust. Ele embute o scaffold do workspace via `build.rs`, mede complexidade ciclomática com 10 gramáticas `tree-sitter` linkadas estaticamente (mais fallback heurístico), aplica lint pedagógico via AST e executa testes isolados por protocolo NDJSON (`BEREMIZ_EVENT`) em `trilhas/<linguagem>/`. A distribuição usa pacotes por sistema operacional no npm com GitHub Actions OIDC (`--provenance`) e documentação mdBook no Cloudflare Pages.

```bash
npx @diasgarcia/beremiz new
```

## Problemas reais resolvidos

Ao implementar o cálculo de complexidade ciclomática em 10 gramáticas `tree-sitter` (`engine/src/ccn/ast.rs`), apareceram dois bugs sutis. Palavras-chave literais como `"if"` e `"for"` surgiam como nós anônimos dentro dos statements e dobravam a contagem até filtrar com `if !node.is_named() { return 0; }`. Em arrow functions sem bloco no JavaScript e TypeScript, o próprio nó raiz do corpo já era a expressão booleana e precisou entrar na soma.

Usar a própria trilha de Python no dia a dia (dogfooding da `v0.4.0`) revelou bugs reais no executor em Rust. Um `print` dentro de um loop de 20 mil itens enchia o buffer de pipe do SO (~64 KB) e causava deadlock até drenar `stdout` e `stderr` em threads separadas com teto de 4 MB. Exceções no meio da suíte geravam falso `PASS` se o primeiro teste tivesse passado, e `print(..., end="")` engolia o marcador `BEREMIZ_EVENT`; corrigi exigindo finalização limpa da sessão e localizando o marcador com `find()`.

Também separei solução (`exercicios/`) e testes (`testes/`) em pastas paralelas para o lint AST nunca acusar código de teste (com helper `importlib` no Python para importar pastas iniciadas por dígito) e criei `beremiz setup-agent` para gerar adaptadores finos (`opencode.json`, `.claude/agents/`, `.cursor/rules/`) sem duplicar prompts entre ferramentas.

## Pontos principais

- Motor determinístico em Rust com 10 gramáticas `tree-sitter`, fallback heurístico e protocolo NDJSON resistente a `stdout` do aluno.
- Currículo com 11 módulos por competências, Bosses reais do LeetCode e modo opcional Vida Real.
- 5 Language Packs oficiais Tier 1 (Python, C++, Java, TypeScript, JavaScript) e modo universal Tier 2 para qualquer linguagem instalada.
- Scaffold embutido via `build.rs` e distribuição multiplataforma em `npx @diasgarcia/beremiz` com npm OIDC.
