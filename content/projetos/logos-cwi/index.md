---
context: "CWI Software · Mantenedor / Contribuidor"
articles: []
---

## Contexto

O Logos é a plataforma interna da CWI que centraliza, versiona e distribui skills de agentes e documentação técnica para agentes de código pelo protocolo MCP. A aplicação roda sobre FastAPI no backend, Next.js no frontend e containers Docker.

## O que construí e mantenho

Implementei a autenticação corporativa 100% federada, conectada ao Microsoft Entra ID em produção e ao Keycloak no ambiente local de desenvolvimento. No mesmo processo, removi os fluxos legados de troca de senha e exclusão manual de conta mantendo intactas as suítes de integração e E2E.

Estruturei a separação de permissões e de experiência entre perfis `admin` e `viewer`. Administradores têm visão global de métricas de uso MCP e governança do catálogo. Já quem entra como `viewer` navega pelas skills e documentos em modo estritamente somente leitura, sem botões enganosos de edição local nem exposição de telas administrativas.

Também trabalhei no fluxo de onboarding para conectar agentes ao servidor MCP da plataforma com o mínimo de passos manuais.

## Entregas e impacto

- Autenticação federada unificada entre desenvolvimento local (Keycloak) e produção (Entra ID), sem gestão manual de senhas.
- Controle de acesso por perfil aplicado tanto na API quanto na interface de leitura de skills e documentação.
- Telemetria global de uso MCP visível para administradores e conexão simplificada para quem consome o catálogo.
