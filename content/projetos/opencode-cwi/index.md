---
context: "CWI Software · Mantenedor"
articles: []
---

## Contexto

Mantenho a distribuição corporativa do OpenCode (baseada no `anomalyco/opencode`, em TypeScript e Bun) usada no dia a dia de engenharia da CWI. O desafio de manter um fork interno de uma ferramenta que evolui toda semana é entregar autenticação corporativa, atualizações seguras e isolamento local sem travar atrás do upstream.

## O que construí e mantenho

Isolei todas as customizações internas em módulos próprios para reduzir ao máximo o diff sobre o código original. Isso cobre o atualizador automático, a migração na primeira execução, o instalador de `PATH`, a autenticação corporativa via MSAL e a ponte SSE com o provedor de modelos. Num salto grande de upstream (`v2.6.7` para `v2.7.0`, com 1.507 arquivos alterados), só 8 arquivos (cerca de 63 linhas) tocaram os nossos ganchos e a adaptação exigiu 4 linhas.

O atualizador baixa os binários em paralelo usando faixas HTTP (`6 x 4 MB`), com retentativas, dupla verificação SHA-256 e barra de progresso em tempo real. No Windows, ele lida com bloqueio de arquivo em execução e faz limpeza automática em caso de falha.

Também separei os diretórios globais de dados, configuração, cache e estado. Assim, a versão corporativa convive com uma instalação pessoal do OpenCode na mesma máquina sem perder a leitura de pastas `.opencode/` por projeto.

Na ponte com os modelos, subi o limite efetivo de contexto para 500k tokens em templates de código. Também troquei o recorte deslizante de histórico por limites imutáveis por papel, mantendo o prompt original intacto e preservando o cache KV em sessões longas.

## Entregas e impacto

- Fork mantido próximo do upstream com baixo custo de merge, comprovado em atualizações grandes.
- Atualização automática com integridade validada em SHA-256 e distribuição via scripts `.sh` e `.ps1`.
- Isolamento total do ambiente local, evitando conflito entre uso corporativo e pessoal na mesma máquina.
- Sessões longas mais estáveis, com menos compactações em cascata e menor perda de cache de prompt.
