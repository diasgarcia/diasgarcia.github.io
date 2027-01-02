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

Practicing algorithms inside a regular AI chat quickly ends with the model handing over the full solution. Keeping separate repositories per language (`pre-leetcode-java` and `pre-leetcode-ts`) also duplicated runners, rules, and study scripts.

## How it works

Beremiz (GNU AGPL-3.0) separates pedagogy, learner state, and deterministic checks into distinct layers. Inside the editor, the agent follows `AGENTS.md` and 14 open skills under `.agents/skills/` with five isolated roles (`beremiz`, `verificador`, `revisor`, `criador-exercicio`, and `guardiao-git`) and a five-level hint scale.

All code verification runs outside the LLM in the Rust `beremiz-engine` binary. It embeds the workspace scaffold via `build.rs`, computes cyclomatic complexity across 10 statically linked `tree-sitter` grammars (plus heuristic fallback), runs AST pedagogical lint, and executes isolated tests over an NDJSON protocol (`BEREMIZ_EVENT`) under `trilhas/<language>/`. Releases publish OS-specific npm packages via GitHub Actions OIDC (`--provenance`) alongside mdBook docs on Cloudflare Pages.

```bash
npx @diasgarcia/beremiz new
```

## Real engineering problems solved

Implementing cyclomatic complexity across 10 `tree-sitter` grammars (`engine/src/ccn/ast.rs`) surfaced two subtle AST bugs. Anonymous literal nodes like `"if"` and `"for"` appeared inside statements and doubled branch counts until filtered with `if !node.is_named() { return 0; }`. In blockless JS/TS arrow functions, the root body node itself was already the boolean expression and had to be counted directly.

Dogfooding the Python track in `v0.4.0` uncovered real Rust execution bugs. Printing inside a 20,000-item loop filled the OS pipe buffer (~64 KB) and deadlocked the runner until `stdout` and `stderr` were drained on separate threads with a 4 MB cap. Exceptions mid-suite produced false `PASS` summaries when earlier tests had passed, and `print(..., end="")` swallowed the `BEREMIZ_EVENT` prefix; both were fixed by requiring a clean session end event and matching markers with `find()`.

I also split solutions (`exercicios/`) and tests (`testes/`) into parallel folders so AST lint never flags test helpers (adding an `importlib` loader in Python for digit-prefixed module folders) and built `beremiz setup-agent` to emit thin tool adapters (`opencode.json`, `.claude/agents/`, `.cursor/rules/`) without duplicating prompts.

## Key highlights

- Deterministic Rust engine with 10 `tree-sitter` grammars, heuristic fallback, and a pipe-safe NDJSON protocol.
- 11 competency modules, real LeetCode Bosses, and an optional Real World mode.
- 5 official Tier 1 Language Packs (Python, C++, Java, TypeScript, JavaScript) plus universal Tier 2 mode for any installed language.
- Embedded scaffold via `build.rs` and cross-platform `npx @diasgarcia/beremiz` distribution using npm OIDC.
