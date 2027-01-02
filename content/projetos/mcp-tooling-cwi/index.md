---
context: "CWI Software · Mantenedor"
articles: []
---

## Contexto

Desenvolvo e mantenho servidores MCP, skills reutilizáveis e automações internas em TypeScript e Node.js. Construídos sobre `@modelcontextprotocol/sdk` via `stdio`, com contratos validados em Zod, testes em Vitest e integrações com `undici` e `playwright-core`, eles ligam agentes de código a rotinas como apontamento de horas, fluxos internos e utilitários de trabalho.

## Problemas reais resolvidos

Conectar agentes de IA a sistemas corporativos traz dois riscos imediatos: trafegar credenciais no histórico do chat e disparar escritas sem intenção. Resolvi a autenticação movendo o login MSAL para o navegador com aprovação MFA, sem nunca passar senhas ou códigos de verificação pelo chat, somado a reaproveitamento local de sessão e logout determinístico. Para conter risco operacional, cada servidor separa explicitamente o modo `read` (somente consultas) do modo `full` (escrita) via variável de ambiente.

Também reduzi o atrito de adoção nas máquinas do time criando um build de comando único que empacota o servidor MCP, os utilitários de CLI e os arquivos de skill em um diretório `dist` autônomo. Assim, qualquer pessoa conecta a ferramenta ao próprio agente em três passos.

## Entregas e impacto

- Menor risco operacional com separação explícita entre modo somente leitura e operações de escrita.
- Autenticação corporativa via navegador e MFA fora do histórico de conversa da IA.
- Pacote autônomo pronto para instalação rápida nas máquinas da equipe com cobertura automatizada em Vitest.
