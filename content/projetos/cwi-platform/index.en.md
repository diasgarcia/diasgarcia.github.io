---
context: "CWI Software · Fullstack, QA & AppSec"
articles: []
---

## Context

I work on Rocket, a corporate generative AI product platform built with TypeScript, React, Next.js, Node.js, FastAPI, and PostgreSQL on Azure. My role spans fullstack feature delivery, automated test architecture, and application security (AppSec).

## What I built and maintain

On the product side, I deliver end-to-end features across the UI, APIs, role-based access control (RBAC), internationalization (i18n), and database migrations. I also debug production edge issues involving WAF rules and CORS policies.

On the quality side, I architected and maintain native Playwright suites covering API, frontend, database persistence, and E2E journeys. Everything runs on one Docker Compose stack shared between local dev and CI. Each test uses isolated synthetic identities and data, validating real token signatures, tenant boundaries, and RBAC rules without coupling tests to personal accounts.

To keep CI predictable, I split smoke and sanity gates and isolated sequential suites for feature-flag scenarios. I also added load and capacity tests with k6. On AppSec, I handle Content-Security-Policy (CSP) hardening, security headers, and ongoing runtime and dependency security updates.

## Key outcomes

- End-to-end regression coverage across UI, API, and database in one reproducible Docker Compose stack.
- Real authentication, tenant, and RBAC validation in CI with no personal-account coupling.
- Dedicated smoke, sanity, and k6 load-testing gates integrated into the release pipeline.
- Hardened web posture with strict CSP, security headers, and current runtimes.
