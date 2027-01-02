---
context: "CWI Software · Fullstack, QA & AppSec"
articles: []
---

## Context

I work on Rocket, a corporate generative AI product platform built with TypeScript, React, Next.js, Node.js, FastAPI, and PostgreSQL on Azure. My work spans fullstack features (UI, APIs, RBAC, i18n, and database migrations), automated test architecture, and application security (AppSec).

## Real engineering problems solved

Testing RBAC rules, tenant boundaries, and real token signatures without tying the suite to personal accounts was brittle. I implemented the full Playwright test pipeline covering API, frontend, database persistence, and E2E journeys inside one Docker Compose stack shared between local dev and CI. Each test provisions isolated synthetic identities and data, validating real token signatures and permissions with no cross-test interference.

Long test runs slowed CI feedback, and feature-flag tests collided under parallel execution. I built smoke and sanity gates covering nearly 100% of the application, isolated sequential suites for configuration and feature-flag scenarios, and added k6 load and capacity testing.

On production and AppSec, I debugged edge issues involving WAF rules and CORS policies, hardened Content-Security-Policy (CSP) and security headers, and maintained ongoing runtime and dependency security updates.

## Key outcomes

- Full Playwright testing pipeline (smoke, sanity, API, database, and E2E) covering nearly 100% of the site on one reproducible Docker Compose stack.
- Real authentication, tenant, and RBAC validation in CI with no personal-account coupling.
- k6 load and capacity tests integrated into the release pipeline.
- Hardened web posture with strict CSP, security headers, and current runtimes.
