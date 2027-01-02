---
context: "CWI Software · Fullstack, QA & AppSec"
articles: []
---

## Contexto

Atuo na Rocket, plataforma corporativa de produtos com IA generativa construída com TypeScript, React, Next.js, Node.js, FastAPI e PostgreSQL em ambiente Azure. Meu trabalho cobre entregas fullstack (interface, APIs, RBAC, i18n e migrações de banco), arquitetura de testes automatizados e segurança de aplicação (AppSec).

## Problemas reais resolvidos

Testar autorização RBAC, isolamento de tenant e validação real de tokens sem acoplar a suíte a contas pessoais era um ponto frágil. Implementei a esteira completa de testes em Playwright para API, frontend, banco e fluxos E2E rodando sobre a mesma pilha Docker Compose no ambiente local e no CI. Cada teste gera identidades e dados sintéticos isolados, validando assinatura real de tokens e permissões sem interferência entre execuções.

Suítes longas atrasavam o feedback no CI, e testes de feature flags colidiam quando rodavam em paralelo. Estruturei gates de smoke e sanity que cobrem praticamente 100% do site, isolei execuções sequenciais para cenários de configuração e adicionei testes de carga e capacidade com k6.

Em produção e AppSec, atuei na depuração de incidentes de borda envolvendo regras de WAF e políticas de CORS, no endurecimento com Content-Security-Policy (CSP) e headers de segurança e na atualização contínua de runtimes e dependências críticas.

## Entregas e impacto

- Esteira completa de testes em Playwright (smoke, sanity, API, banco e E2E) cobrindo praticamente 100% do site sobre a mesma pilha Docker Compose.
- Validação real de autenticação, tenant e RBAC no CI sem dependência de credenciais pessoais.
- Testes de carga e capacidade em k6 integrados à rotina de entrega.
- Aplicação endurecida com políticas estritas de CSP, headers de segurança e runtimes atualizados.
