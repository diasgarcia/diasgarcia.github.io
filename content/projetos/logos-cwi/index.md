---
context: "CWI Software · Mantenedor / Contribuidor"
articles: []
---

## Contexto

O Logos é a plataforma interna da CWI que centraliza, versiona e distribui conhecimento técnico para agentes de código pelo protocolo MCP. Ele concentra as regras de engenharia e arquitetura adotadas pela empresa, além de skills específicas para os fluxos internos que são úteis para todos os times. A aplicação roda com backend em FastAPI, frontend em Next.js e containers Docker.

## Problemas reais resolvidos

Manter autenticação local por senha em paralelo ao provedor corporativo gerava fluxo duplicado e risco operacional. Implementei login 100% federado, integrado ao Microsoft Entra ID em produção e ao Keycloak no ambiente local de desenvolvimento, e removi os fluxos legados de troca de senha e exclusão manual de conta sem quebrar as suítes de integração e E2E.

Outro problema era a interface expor ações de edição ou telas administrativas para quem só precisava consumir o catálogo. Separei permissões e fluxos entre perfis `admin` e `viewer`: administradores acompanham métricas globais de uso MCP e governança do catálogo, enquanto perfis `viewer` leem skills e documentos em modo estritamente somente leitura e seguem um onboarding direto para conectar seus agentes ao servidor MCP.

## Entregas e impacto

- Autenticação federada unificada entre desenvolvimento local (Keycloak) e produção (Entra ID), sem gestão manual de senhas.
- Controle de acesso por perfil aplicado na API e na interface de leitura de skills e documentação.
- Telemetria global de uso MCP visível para administradores e conexão simplificada para quem consome o catálogo.
