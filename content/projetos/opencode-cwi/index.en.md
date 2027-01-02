---
context: "CWI Software · Maintainer"
articles: []
---

## Context

I maintain CWI's corporate distribution of OpenCode (forked from `anomalyco/opencode`, built in TypeScript and Bun) for daily engineering work. It delivers enterprise auth, safe self-updates, and local isolation while staying close to upstream.

## Real engineering problems solved

Maintaining a fork of a tool that ships every week quickly turns into merge debt. I isolated every corporate customization into dedicated modules (auto-updater, first-run migration, `PATH` installer, MSAL auth, and SSE provider bridge). During a major upstream jump (`v2.6.7` to `v2.7.0`, 1,507 files changed), only 8 files (roughly 63 lines) touched our hooks and needed a 4-line adjustment.

In long coding sessions, sliding history re-truncation busted prompt KV caching and eventually dropped the user's original prompt. I replaced it in the model bridge with immutable per-role bounds and raised the effective context limit to 500k tokens for coding templates, reducing cascading compactions and cache misses.

On Windows, replacing a running executable fails due to file locks, and engineers also needed personal and corporate OpenCode setups on the same machine. I built parallel HTTP byte-range downloads (`6 x 4 MB`) with retries, double SHA-256 checks, Windows lock handling with rollback cleanup, and full separation of global data, config, cache, and state directories while keeping project-level `.opencode/` support.

## Key outcomes

- Fast upstream tracking with minimal merge overhead, validated across major releases.
- SHA-256 verified self-updates and cross-platform distribution through `.sh` and `.ps1` installers.
- Clean local runtime isolation with zero conflicts between corporate and personal setups.
- More stable long coding sessions with fewer cascading compactions and warm prompt KV caching.
