---
title: "Beremiz: agent-guided algorithm mentoring with a Rust and tree-sitter engine"
excerpt: "From pre-leetcode-java and pre-leetcode-ts to Beremiz: Malba Tahan's calculating traveler, the deterministic Rust engine, NDJSON protocol, 10 tree-sitter grammars, and npx distribution with OIDC."
date: "2026-12-27"
---

Before [Beremiz](https://beremiz.diasgarcia.com/), I built two separate study repositories for [LeetCode](https://leetcode.com/) preparation: [diasgarcia/pre-leetcode-java](https://github.com/diasgarcia/pre-leetcode-java) and [diasgarcia/pre-leetcode-ts](https://github.com/diasgarcia/pre-leetcode-ts). Both worked well in daily practice, but every new language forced me to duplicate test runners, complexity analyzers, and agent rules.

I created Beremiz to solve those limits inside one language-agnostic platform. The source code is open under `AGPL-3.0` in the [Beremiz GitHub repository](https://github.com/diasgarcia/beremiz).

---

## Who Beremiz is — and why I picked this name

The name comes from **Beremiz Samir**, the protagonist of *The Man Who Counted* (*O Homem que Calculava*, 1938), written by Brazilian mathematics teacher Júlio César de Mello e Souza under the pen name **Malba Tahan**. Throughout the book, Beremiz travels toward Baghdad resolving disputes and puzzles through arithmetic, observation, and clear reasoning.

His best-known episode is the **35 camels puzzle**. Three brothers inherit 35 camels split by will into one-half, one-third, and one-ninth. None of those fractions produces a whole number: half is 17.5, a third is 11.66, and a ninth is 3.88.

Beremiz adds his own camel to the herd, making 36:

- The first brother takes half of 36: **18 camels** (more than 17.5).
- The second takes one-third of 36: **12 camels** (more than 11.66).
- The third takes one-ninth of 36: **4 camels** (more than 3.88).

The total `18 + 12 + 4` equals **34**. Every brother gains extra camels, Beremiz takes his own camel back, and he keeps the remaining camel as payment for his reasoning. The math works because `1/2 + 1/3 + 1/9` sums to `17/18`, not `1`.

That mindset captures the goal of the platform. An algorithm problem looks locked until you find the hidden invariant and split the problem into simple logical pieces — the exact opposite of memorizing solutions.

---

## What I learned from `pre-leetcode-java` and `pre-leetcode-ts`

Beremiz did not start from a blank slate. It consolidated lessons from two earlier labs I used in August 2026:

1. **[pre-leetcode-java](https://github.com/diasgarcia/pre-leetcode-java) (August 2026):** the first version, built with Maven, JUnit, `AGENTS.md`, and `PROGRESSO.md`. Its goal was to invert the usual frustration of LeetCode, Codeforces, and HackerRank: teach fundamentals and patterns first, then face combined problems.
2. **[pre-leetcode-ts](https://github.com/diasgarcia/pre-leetcode-ts) (two weeks later):** the second iteration in TypeScript. It introduced ideas that survived into Beremiz: a colorized test table, a custom cyclomatic complexity (CCN) analyzer under `src/util/` with 100% unit test coverage in `test/util/`, and specialized agents in `.opencode/`.

Keeping one repository per language validated the pedagogy, but broke down in three ways as soon as I wanted Python, C++, or other languages:

- **Duplicated infrastructure:** each language required rewriting and maintaining full test coverage for the runner, output table, and CCN analyzer.
- **Drifting rules:** keeping `.opencode/agents/`, `.opencode/commands/`, `.opencode/skills/`, and `AGENTS.md` side by side caused real conflicts — including mismatched definitions of Level 5 hints and duplicated clean-code checklists between validation and review.
- **Heavy per-language toolchains:** the Java lab required `pom.xml` and Maven just to compile and run a single array exercise.

---

## Architecture: separating pedagogy from deterministic validation

Beremiz splits the system into four layers: the student's editor workflow, structured curriculum and state, a deterministic Rust engine, and isolated language tracks.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Four-layer architecture of Beremiz: agents, curriculum, Rust engine, and isolated student tracks
    </figcaption>
    <img src="2026/12/27/beremiz-mentoria-algoritmos-rust-tree-sitter/assets/beremiz-architecture.svg"
         alt="Four-layer diagram showing the student workflow via AGENTS.md and skills, structured curriculum and state in .beremiz, deterministic Rust engine with tree-sitter and NDJSON, and Tier 1 and Tier 2 language packs"
         width="1280"
         height="720"
         class="img-fluid rounded shadow-sm">
</figure>

### Editor + agent instead of a custom app

I rejected building a web IDE, a native desktop app, or a separate interactive CLI wizard. Students learn better inside the same editor (VS Code or any other) and Git workflow they use on real projects.

On the first interaction, when `trilha_ativa` is empty in `.beremiz/estado.json`, the agent asks which language the student wants, verifies the local compiler, and runs the engine to scaffold `trilhas/<language>/`. The student installs only the one language they chose — never Rust or other track toolchains.

### Open `.agents/skills/` standard and five clear roles

To work without duplication across [OpenCode](https://opencode.ai/), Antigravity, [Claude Code](https://docs.anthropic.com/en/docs/claude-code), Codex, and [Cursor](https://www.cursor.com/), I dropped the proprietary `.opencode/` folder and separate command layer. All workflows live in `AGENTS.md` plus `.agents/skills/` (14 open skills: `continuar`, `validar`, `revisar`, `dica`, `proximo`, `analisar`, `progresso`, `commit`, `simular`, `vida-real`, `quiz-do-modulo`, `retrospectiva-do-modulo`, `leetcode`, and `poliglota`).

Internal role specifications live in `.beremiz/agentes/` with non-overlapping boundaries:

- **`beremiz`:** leads mentoring, enforces progressive hints, and never reveals the solution to an unfinished exercise.
- **`verificador`:** runs strictly objective machine checks through the engine (tests, CCN, and AST lint), with no subjective review mixed in.
- **`revisor`:** evaluates clarity, complexity, language idioms, and recurring pitfalls.
- **`criador-exercicio`:** generates new exercises and adaptive drills from logged weaknesses.
- **`guardiao-git`:** enforces per-track branches (`trilha/<language>/modulo-<NN>-<slug>`) and isolated commits, blocking commits on `main` and `git add .`.

### Unified 1–5 progressive hint ladder

To stop coding agents from spoiling exercises too early, `.beremiz/regras/dicas.md` acts as the single source of truth with five strict levels:

| Level | Hint type | Allowed content |
| --- | --- | --- |
| 1 | Reasoning question | One short question pointing to a blind spot or edge case, no code |
| 2 | Concept or dry run | Names a theory pattern or walks through 3–4 elements by hand |
| 3 | General steps | Logical plan in 2–4 plain-language steps, zero language syntax |
| 4 | Partial pseudocode | Language-agnostic skeleton with explicit gaps for the student |
| 5 | Explained solution | Last resort after explicit request; never edits files and logs reinforcement in `armadilhas.json` |

---

## Deterministic Rust engine and NDJSON protocol

The execution core (`beremiz-engine`) lives under `engine/` in [Rust](https://www.rust-lang.org/). Before choosing Rust, I evaluated and rejected two alternatives:

- **C:** maintaining cross-platform builds, subprocess timeouts, Windows UTF-8/ANSI output, and ten linked [tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammars would be brittle.
- **[Go](https://go.dev/):** `tree-sitter` bindings require CGO, breaking clean cross-compilation across Windows, Linux, and macOS.

With Rust, a single native binary owns eight deterministic subcommands:

| Command | Responsibility |
| --- | --- |
| `new [folder]` | Creates a clean student workspace from the embedded scaffold |
| `doctor --lang <id>` | Verifies that the pack's compiler or runtime is installed |
| `init --lang <id>` | Scaffolds `trilhas/<id>/` and initializes `.beremiz/estado.json` + `PROGRESSO.md` |
| `run` | Compiles, runs tests, computes CCN, runs AST lint, and probes Big-O scale |
| `ccn` | Measures cyclomatic complexity standalone on any source file |
| `status` | Checks consistency across `estado.json`, files on disk, and active Git branch |
| `sync-progresso` | Regenerates `PROGRESSO.md` from `.beremiz/estado.json` |
| `packs` | Lists available Tier 1 and Tier 2 Language Packs |

### Universal `BEREMIZ_EVENT` protocol

Instead of building a heavy test runner per language, the engine parses NDJSON events printed to `stdout` with the prefix `BEREMIZ_EVENT `:

```json
BEREMIZ_EVENT {"tipo":"inicio","arquivo":"trilhas/python/exercicios/01_arrays_e_loops/exercicio_01.py","limite_ccn":3,"metodos":["somar"],"modo":"fundamentos"}
BEREMIZ_EVENT {"tipo":"teste","caso":"array comum","esperado":"15","obtido":"15","passou":true,"duracao_ns":4200}
BEREMIZ_EVENT {"tipo":"escala","caso":"n=100","n":100,"duracao_ns":12000}
BEREMIZ_EVENT {"tipo":"escala","caso":"n=1000","n":1000,"duracao_ns":115000}
BEREMIZ_EVENT {"tipo":"fim"}
```

Regular `print`, `console.log`, or `System.out.println` debug output stays separate and never breaks the protocol. Each Language Pack needs only a thin helper (~60–100 lines for Tier 1 or ~15–30 lines for Tier 2). Colorized tables and `--json` reports stay centralized inside the engine.

### Two-tier CCN, AST lint, and real `tree-sitter` edge cases

Cyclomatic complexity runs in two layers:

1. **AST (`tree-sitter`):** ten grammars statically linked into the binary (Python, C++, Java, TypeScript, JavaScript, Go, Rust, C, C#, and Ruby). Ignores comments, strings, and nested functions.
2. **Heuristic (universal fallback):** strips comments and strings configured in `pack.json`, isolates the function body, and counts branch keywords and operators (`&&`, `||`, `??`).

Pedagogical lint maps each module's abstract rules to real AST nodes, preventing false positives when a student mentions a disallowed helper inside a comment.

While writing `engine/src/ccn/ast.rs`, two real `tree-sitter` quirks surfaced in tests:

- **Unnamed nodes double-counting branches:** literal keywords (`"if"`, `"for"`, `"while"`) appear as unnamed child nodes inside `if_statement` or `for_statement`. Without filtering `if !node.is_named() { return 0; }`, every branch was counted twice.
- **Expression-bodied JS/TS arrow functions:** in expressions like `const ehPar = (n) => n % 2 === 0 || n === 0`, the body root node is already the `binary_expression`, so the analyzer must count the root node's own weight when walking the subtree.

---

## Tier 1, Tier 2 universal mode, and isolated `trilhas/`

Language support splits into two tiers:

- **Tier 1 (5 official packs):** Python, C++20, Java 17+ (invoking `javac`/`java` directly, removing Maven from `pre-leetcode-java`), native TypeScript on Node 22+ (no `tsx` required), and JavaScript ESM.
- **Tier 2 (universal mode):** for any language outside the Top 5 (Go, Rust, Lua, Zig, AWK, Elixir, Haskell), the agent checks the local runtime and generates a pack in `.beremiz/linguagens-locais/` with `pack.json`, `revisor.md`, and a minimal NDJSON helper.

All student work lives isolated under `trilhas/<language>/` (`teoria/`, `exercicios/`, and `vida_real/`). I chose this layout (Model A) over placing code directly in a root `src/` folder (Model B) for three reasons:

1. Keeps the Rust `engine/` separate from `node_modules`, `target/`, or `.class` files.
2. Enables **polyglot mode**: studying or revisiting the same Boss problems across multiple languages inside one clone.
3. Reduces merge conflicts when pulling platform updates.

---

## Competency-based curriculum, 11 modules, and Real-World mode

Capping every module at 5 or 10 fixed exercises creates busywork on simple topics and leaves gaps on dense ones. In Beremiz, the 11 modules under `.beremiz/curriculo/modulos/` define atomic competencies, mandatory edge cases, and real LeetCode Boss problems:

| # | Module | Core focus |
| --- | --- | --- |
| 1 | Arrays and loops | Traversal, accumulation, search, and basic invariants |
| 2 | Strings | Frequencies, palindromes, normalization, and string building |
| 3 | HashMap and HashSet | Complements, deduplication, and constant-time lookup |
| 4 | Two pointers | Convergence, partitioning, and conditional movement |
| 5 | Sliding window | Fixed and dynamic ranges over contiguous sequences |
| 6 | Stack and queue | Nesting, monotonic stacks, and ordered processing |
| 7 | Binary search | Sorted search spaces and binary search on the answer |
| 8 | Recursion and backtracking | Decision trees, pruning, and state rollback |
| 9 | Linked list | Pointer manipulation, cycle detection, and reversal |
| 10 | Trees | Depth-first search (DFS), breadth-first search (BFS), and BSTs |
| 11 | Graphs | Representations, connectivity, topological sort, and shortest paths |

A module generates 5 or 30+ exercises until 100% of its competencies are verified. Repeated mistakes or Level 5 hints log into `armadilhas.json` to trigger reinforcement before unlocking Bosses.

Two design choices keep practice practical:

- **Non-blocking Big-O scale probe:** the engine compares runtimes across smaller and larger inputs (`O(1)/O(n)`, `O(n log n)`, or `possible O(n²)+`), but never fails tests due to CPU noise, JIT warm-up, or garbage collection. The reviewer flags the trend and lets the student choose whether to optimize or move on.
- **Optional post-module "Real-World" stage:** after closing a fundamentals module without shortcuts, the student can solve engineering-style tasks in `trilhas/<lang>/vida_real/<module>/`. Under `modo: "vida_real"`, pedagogical lint turns off standard-library restrictions to encourage idiomatic code.

---

## Distribution via `npx`, Trusted Publishing (OIDC), and CI gotchas

I wanted anyone with [Node.js](https://nodejs.org/) to start with a single command (`npx @diasgarcia/beremiz new my-studies`), without downloading `engine/` or the main repository's Git history. I rejected having `npx` run `git clone` because it pulls Rust internals into the student's workspace and requires Git plus GitHub access.

Instead, `engine/build.rs` embeds an explicit whitelist of 64 clean study files directly inside the Rust binary (`AGENTS.md`, `README.md`, `PROGRESSO.md`, `.gitignore`, `.agents/skills/`, `.beremiz/`, and `scripts/`). Folders like `engine/`, `docs/`, `assets/`, `trilhas/`, and `.git/` stay excluded. For students who prefer Fork/Clone on GitHub, native launchers (`scripts/beremiz.ps1` and `scripts/beremiz.sh`) resolve a local binary or download the official release with `SHA-256` verification.

Packaging follows the same cross-OS pattern I built for [Thoth](https://thoth.diasgarcia.com/): [`@diasgarcia/beremiz`](https://www.npmjs.com/package/@diasgarcia/beremiz) delegates to four platform packages via `optionalDependencies` (`win32-x64`, `linux-x64`, `darwin-arm64`, and `darwin-x64`), published from [GitHub Actions](https://github.com/features/actions) with **npm Trusted Publishing (OIDC)** and `--provenance` — zero `NPM_TOKEN` secrets stored in CI.

Shipping `v0.1.0` (27 engine tests covering all 5 Tier 1 packs, heuristic Tier 2, and `beremiz new`) surfaced three real release gotchas:

- **`macos-13` retired on GitHub Actions:** jobs targeting `macos-13` stayed stuck in `queued`. I switched to cross-compiling `x86_64-apple-darwin` directly on `macos-latest` (~56 seconds).
- **Staged Packages for npm OIDC:** for brand-new package names, I created *Staged Packages* (`0.0.0-stage`) for all five packages, wired Trusted Publishers on each, and enabled `Allow npm publish`.
- **`toc.html` in mdBook:** besides `404.html` and `print.html`, [mdBook](https://rust-lang.github.io/mdBook/) outputs `toc.html` for the sidebar iframe; the SEO postbuild marks all three `noindex, follow` and excludes them from `sitemap.xml` and `llms.txt`.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Official Beremiz documentation published at beremiz.diasgarcia.com
    </figcaption>
    <img src="2026/12/27/beremiz-mentoria-algoritmos-rust-tree-sitter/assets/beremiz-docs.webp"
         alt="Beremiz mdBook documentation landing page in dark mode showing the navigation sidebar for guides, installation, skills, and architecture"
         width="1280"
         height="760"
         class="img-fluid rounded shadow-sm">
</figure>

The full Portuguese documentation runs on mdBook deployed to [Cloudflare Pages](https://pages.cloudflare.com/) at [beremiz.diasgarcia.com](https://beremiz.diasgarcia.com/), validated by an automated SEO check (`verify-seo.mjs`) in CI.

---

## Key takeaways

- **Proving the workflow in smaller repos prevents overengineering:** `pre-leetcode-java` and `pre-leetcode-ts` exposed exact pain points (duplicated CCN analyzers, drifting rules, heavy toolchains) before I wrote a single line of Rust.
- **Separating conversation from deterministic checks preserves rigor:** agents focus on teaching and review while the Rust binary enforces tests, CCN, and AST rules consistently.
- **A thin stdout protocol unlocks any language:** printing `BEREMIZ_EVENT` lines covered five official languages and universal Tier 2 packs without multiplying runner code.
- **Clean packaging is part of the learning experience:** embedding the scaffold in the binary and shipping via `npx` + OIDC removed setup friction for students who just want to open their editor and practice algorithms.
