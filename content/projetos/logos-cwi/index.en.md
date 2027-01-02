---
context: "CWI Software · Maintainer / Contributor"
articles: []
---

## Context

Logos is CWI's internal platform that centralizes, versions, and serves technical guidance to coding agents over MCP. It stores engineering and architecture rules adopted across the company alongside reusable skills tailored to internal workflows used by every team. It runs a FastAPI backend and Next.js frontend packaged with Docker.

## Real engineering problems solved

Maintaining local password auth alongside the corporate identity provider created duplicated flows and operational overhead. I implemented 100% federated login connected to Microsoft Entra ID in production and Keycloak in local development, removing legacy password-change and manual account-deletion flows without breaking integration or E2E test suites.

The UI also exposed misleading edit controls and admin areas to users who only needed to browse the catalog. I separated permissions and views between `admin` and `viewer` roles: admins track global MCP usage metrics and catalog governance, while `viewer` users browse skills and Markdown docs in strict read-only mode with a direct onboarding flow to connect their coding agents over MCP.

## Key outcomes

- Unified federated login across local dev (Keycloak) and production (Entra ID), removing manual password management.
- Role-based access control enforced across both the API and the skill-reading interface.
- Global MCP usage visibility for admins paired with frictionless catalog onboarding for team members.
