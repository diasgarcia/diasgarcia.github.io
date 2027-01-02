---
context: "CWI Software · Maintainer"
articles: []
---

## Context

I build and maintain internal MCP servers, reusable skills, and automations in TypeScript and Node.js. They connect coding agents to everyday team operations, including time-tracking queries and entries, internal workflows, and developer utilities.

## What I built and maintain

Each server is built on `@modelcontextprotocol/sdk` over `stdio`, with strict Zod contract validation, automated Vitest suites, and HTTP or browser integrations via `undici` and `playwright-core`.

Security is enforced by default. Servers expose explicit permission modes through environment configuration: `read` for read-only queries and `full` for write operations. Authentication runs in the browser through MSAL with MFA approval, so passwords and verification codes never touch the agent chat, paired with deterministic local session reuse and logout.

For internal rollout, I set up a single-command build that bundles the standalone MCP server, helper CLI commands, and skill files into a self-contained `dist` package. Any teammate can connect it to their agent in three steps.

## Key outcomes

- Lower operational risk through explicit read-only versus write permission modes.
- Safe enterprise authentication via browser MSAL and MFA outside AI chat history.
- Self-contained package with three-step onboarding and automated Vitest coverage.
