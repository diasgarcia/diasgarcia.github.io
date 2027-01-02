---
context: "Algorithm mentoring · Rust"
articles:
  - beremiz-mentoria-algoritmos-rust-tree-sitter
---

<figure>
  <img
    src="assets/beremiz-session.webp"
    alt="Beremiz session in OpenCode running the continuar skill, detecting installed Tier 1 and Tier 2 languages, and starting a Rust track"
    width="1113"
    height="626"
  >
  <figcaption>Beremiz session in OpenCode detecting installed languages (Tier 1 Packs and Tier 2 Universal mode) to launch a study track.</figcaption>
</figure>

## Why I built it

Practicing algorithms inside a regular AI chat quickly ends with the model handing over the full solution. Keeping a separate repository per language also duplicated tests, rules, and study scripts.

## How it works

Beremiz separates pedagogy, learner state, and deterministic checks into distinct layers. Inside the editor, the agent follows `AGENTS.md` and 14 open skills under `.agents/skills/` with a five-level hint scale.

All code verification runs outside the LLM in the Rust `beremiz-engine` binary. It computes cyclomatic complexity across 10 `tree-sitter` grammars, runs AST pedagogical lint, and executes isolated tests over NDJSON under `trilhas/<language>/`.

```bash
npx @diasgarcia/beremiz new
```

## Key highlights

- Deterministic Rust engine with 10 `tree-sitter` grammars, heuristic fallback, and an NDJSON event stream.
- 11 competency modules, real LeetCode Bosses, and an optional Real World mode.
- 5 official Tier 1 Language Packs (Python, C++, Java, TypeScript, JavaScript) plus universal Tier 2 mode.
- Embedded scaffold via `build.rs`, published to `npx @diasgarcia/beremiz` using npm OIDC.
