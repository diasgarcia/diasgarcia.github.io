---
context: "CWI Software · Maintainer"
articles: []
---

## Context

I maintain CWI's corporate distribution of OpenCode (forked from `anomalyco/opencode`, built in TypeScript and Bun) for day-to-day engineering work. The core challenge of an internal fork is delivering enterprise authentication, safe self-updates, and runtime isolation without falling behind a fast-moving upstream.

## What I built and maintain

I isolated every corporate customization into dedicated modules so the upstream diff stays small. That covers the auto-updater, first-run state migration, `PATH` installer, MSAL authentication, and the SSE provider bridge. During a major upstream jump (`v2.6.7` to `v2.7.0`, touching 1,507 files upstream), only 8 files (roughly 63 lines) intersected our hooks and needed a 4-line adjustment.

The updater downloads binaries in parallel over HTTP byte ranges (`6 x 4 MB`), with retries, double SHA-256 verification, and a live progress bar. On Windows, it handles locked running executables and cleans up partial files on rollback.

I also separated global data, config, cache, and state directories. Corporate and personal OpenCode installs run side by side on the same machine while keeping project-level `.opencode/` support.

In the model bridge, I raised the effective context window to 500k tokens for coding templates. I also replaced sliding history re-truncation with immutable per-role bounds, keeping the initial prompt intact and prompt KV caching warm across long sessions.

## Key outcomes

- Fast upstream tracking with minimal merge overhead, validated across major releases.
- SHA-256 verified self-updates and cross-platform distribution through `.sh` and `.ps1` installers.
- Clean local runtime isolation with zero conflicts between corporate and personal setups.
- More stable long coding sessions with fewer cascading compactions and lower cache-miss cost.
