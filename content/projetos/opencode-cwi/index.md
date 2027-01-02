---
context: "CWI Software · Mantenedor"
articles: []
---

## Contexto

Mantenho a distribuição corporativa do OpenCode (baseada no `anomalyco/opencode`, em TypeScript e Bun) usada no dia a dia de engenharia da CWI. Ela entrega autenticação corporativa, atualizações automáticas e isolamento local sem ficar presa em versões antigas do upstream.

## Problemas reais resolvidos

Manter um fork de uma ferramenta que muda toda semana costuma virar pesadelo de merge. Isolei todas as customizações internas em módulos próprios (atualizador, migração no primeiro uso, instalador de `PATH`, autenticação MSAL e ponte SSE). Num salto grande de upstream (`v2.6.7` para `v2.7.0`, com 1.507 arquivos alterados), só 8 arquivos (cerca de 63 linhas) tocaram os nossos ganchos e a adaptação levou 4 linhas.

Em sessões longas de código, o recorte deslizante de histórico invalidava o cache KV de prompt e acabava descartando o prompt original do usuário. Troquei a estratégia na ponte com os modelos por limites imutáveis por papel e subi a janela efetiva para 500k tokens em templates de código, reduzindo compactações em cascata e cache misses.

No Windows, atualizar um binário em execução falha por bloqueio de arquivo, e vários devs precisavam usar o OpenCode pessoal e o corporativo na mesma máquina. Implementei download paralelo por faixas HTTP (`6 x 4 MB`) com retentativas, dupla verificação SHA-256, tratamento de arquivo bloqueado com limpeza em caso de falha e isolamento total dos diretórios globais de dados, configuração, cache e estado (mantendo `.opencode/` por projeto).

## Entregas e impacto

- Fork mantido próximo do upstream com baixo custo de merge, validado em atualizações grandes.
- Atualização automática com integridade em SHA-256 e distribuição via scripts `.sh` e `.ps1`.
- Isolamento do ambiente local sem conflito entre uso corporativo e pessoal na mesma máquina.
- Sessões longas mais estáveis, com menos compactações em cascata e maior aproveitamento de cache KV.
