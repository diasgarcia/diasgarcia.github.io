---
context: "CWI Software · Fullstack, QA & AppSec"
articles: []
---

## Contexto

Atuo na Rocket, plataforma corporativa de produtos com IA generativa construída com TypeScript, React, Next.js, Node.js, FastAPI e PostgreSQL em ambiente Azure. Meu trabalho junta desenvolvimento fullstack, arquitetura de testes automatizados e segurança de aplicação (AppSec).

## O que construí e mantenho

No desenvolvimento do produto, entrego funcionalidades de ponta a ponta entre interface, APIs, regras de autorização por papel (RBAC), internacionalização (i18n) e migrações de banco de dados. Também atuo na depuração de incidentes de borda em produção envolvendo WAF e políticas de CORS.

Na frente de qualidade, estruturei e mantenho suítes nativas em Playwright para API, frontend, persistência em banco e fluxos E2E. Tudo roda sobre a mesma pilha Docker Compose no ambiente local e no CI. Os testes criam dados e identidades sintéticas por execução, validando assinatura real de tokens, tenant e permissões RBAC sem acoplar a automação a contas pessoais.

Para manter o pipeline previsível, separei gates de smoke e sanity no CI e isolei execuções sequenciais para cenários de feature flags. Também implantei testes de carga e capacidade com k6. Em segurança web, cuido do endurecimento com Content-Security-Policy (CSP), headers de segurança e atualização de runtimes e dependências críticas.

## Entregas e impacto

- Cobertura automatizada entre interface, API e banco na mesma pilha Docker Compose reprodutível.
- Validação real de autenticação, tenant e RBAC no CI sem dependência de credenciais pessoais.
- Gates de smoke, sanity e testes de carga em k6 integrados à rotina de entrega.
- Aplicação protegida com políticas estritas de CSP, headers de segurança e runtimes atualizados.
