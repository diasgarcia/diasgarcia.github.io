---
context: "CWI Software · Maintainer"
articles: []
---

## Context

I build and maintain internal MCP servers, reusable skills, and automations in TypeScript and Node.js. Built on `@modelcontextprotocol/sdk` over `stdio` with Zod contract validation, Vitest suites, and `undici` or `playwright-core` integrations, they connect coding agents to team operations such as time-tracking queries and entries, internal workflows, and developer utilities.

## Real engineering problems solved

Connecting AI agents to corporate systems introduces two clear risks: leaking credentials into chat history and triggering unintended writes. I solved authentication by running MSAL login in the browser with MFA approval so passwords and verification codes never touch the chat, paired with deterministic local session reuse and logout. To limit operational risk, each server separates `read` (read-only queries) from `full` (write operations) through an explicit environment variable.

I also removed setup friction across team machines with a single-command build that bundles the standalone MCP server, helper CLI commands, and skill files into a self-contained `dist` package. Any teammate can wire it into their agent in three steps.

## Key outcomes

- Lower operational risk through explicit read-only versus write permission modes.
- Safe enterprise authentication via browser MSAL and MFA outside AI chat history.
- Self-contained package with three-step onboarding and automated Vitest coverage.
