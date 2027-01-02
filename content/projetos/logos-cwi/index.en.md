---
context: "CWI Software · Maintainer / Contributor"
articles: []
---

## Context

Logos is CWI's internal platform for curating, versioning, and distributing agent skills and technical documentation to coding agents over MCP. It runs a FastAPI backend and Next.js frontend packaged with Docker.

## What I built and maintain

I implemented 100% federated enterprise authentication, connecting to Microsoft Entra ID in production and Keycloak in local development. Alongside that change, I removed legacy password-change and manual account-deletion flows without breaking integration or E2E test suites.

I separated permissions and UI flows between `admin` and `viewer` roles. Admins get global MCP usage metrics and catalog governance controls, while `viewer` users browse skills and Markdown docs in a strict read-only view with no misleading unsaved-edit controls or exposed admin screens.

I also streamlined the MCP onboarding flow so engineers can wire their coding agents to the platform with minimal manual setup.

## Key outcomes

- Unified federated login across local dev (Keycloak) and production (Entra ID), removing manual password management.
- Role-based access control enforced across both the API and the skill-reading interface.
- Global MCP usage visibility for admins paired with frictionless catalog onboarding for team members.
