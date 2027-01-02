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

Estudar algoritmos direto no chat de IA quase sempre acaba com o modelo entregando o código pronto. Antes do Beremiz, eu mantinha um repositório separado por linguagem, o que duplicava testes, regras e scripts de estudo.

## Como funciona

O Beremiz separa pedagogia, estado do aluno e validação determinística em camadas independentes. No editor, o agente segue `AGENTS.md` e 14 skills em `.agents/skills/` com uma escala fixa de dicas do nível 1 ao 5.

Toda checagem de código roda fora da IA, no binário `beremiz-engine` em Rust. Ele mede complexidade ciclomática com 10 gramáticas `tree-sitter`, aplica lint pedagógico via AST e executa testes isolados por protocolo NDJSON em `trilhas/<linguagem>/`.

```bash
npx @diasgarcia/beremiz new
```

## Pontos principais

- Motor determinístico em Rust com 10 gramáticas `tree-sitter`, fallback heurístico e protocolo NDJSON.
- Currículo com 11 módulos por competências, Bosses reais do LeetCode e modo opcional Vida Real.
- 5 Language Packs oficiais Tier 1 (Python, C++, Java, TypeScript, JavaScript) e modo universal Tier 2.
- Scaffold embutido no binário via `build.rs`, publicado em `npx @diasgarcia/beremiz` com npm OIDC.
