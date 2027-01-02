---
context: "CWI Software · Mantenedor"
articles: []
---

## Contexto

Desenvolvo e mantenho servidores MCP, skills reutilizáveis e automações internas em TypeScript e Node.js. Essas ferramentas ligam agentes de código às rotinas da equipe, como consultas e registros de apontamento de horas, fluxos internos e utilitários de trabalho.

## O que construí e mantenho

Construo os servidores sobre `@modelcontextprotocol/sdk` via `stdio`, com contratos validados em Zod, suíte de testes em Vitest e integrações HTTP e de navegador com `undici` e `playwright-core`.

Adotei segurança por padrão nas integrações. Cada servidor separa explicitamente o modo `read` (somente consultas) do modo `full` (com permissão de escrita) por variável de ambiente. A autenticação acontece no navegador via MSAL com aprovação MFA, sem nunca trafegar senhas ou códigos de verificação no chat do agente, com reaproveitamento local de sessão e logout determinístico.

Na distribuição interna, criei um build de comando único que empacota o servidor MCP, os utilitários de CLI e os artefatos de skill em um diretório `dist` autônomo. Com isso, qualquer pessoa do time conecta a ferramenta ao próprio agente em três passos.

## Entregas e impacto

- Menor risco operacional com separação explícita entre modo somente leitura e operações de escrita.
- Autenticação corporativa segura via navegador e MFA fora do histórico de conversa da IA.
- Pacote autônomo pronto para instalação rápida nas máquinas da equipe com cobertura automatizada em Vitest.
