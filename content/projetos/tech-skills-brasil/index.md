---
context: "Pesquisa PIBIC/CNPq · Dados abertos"
articles: []
---

<figure>
  <img
    src="assets/tech-skills-brasil-preview.webp"
    alt="Painel do Tech Skills Brasil exibindo amostra de vagas, distribuição por área técnica, macrorregiões e modalidade de trabalho"
    width="1398"
    height="935"
  >
  <figcaption>Visão geral do observatório em techskillsbr.diasgarcia.com com dados agregados de vagas de entrada no Brasil.</figcaption>
</figure>

## Por que criei

Quem estuda programação ou busca a primeira vaga no Brasil costuma decidir o que estudar ouvindo opinião em rede social. Faltavam dados abertos mostrando o que os anúncios de entrada realmente pedem por área, região e modalidade.

## Como funciona

Um pipeline em Python roda todo dia no meu servidor Debian ARM64 ([Galaxy M51](/pt/projetos/galaxy-m51-homelab)). Ele coleta e normaliza os anúncios em SQLite e cruza os termos contra taxonomias curadas em YAML.

No build, o projeto publica JSONs estáticos para o painel em Angular 22 e atualiza os datasets abertos no [Hugging Face](https://huggingface.co/datasets/diasgarcia/tech-skills-br) e no [Kaggle](https://www.kaggle.com/datasets/rafaeldiasgarcia/tech-skills-br). Os mesmos dados embasam o [relatório científico em LaTeX](https://github.com/diasgarcia/relatorio-parcial-ic-2026-2027).

## Pontos principais

- Coleta diária com deduplicação e histórico guardado em SQLite.
- Taxonomia aberta em YAML para agrupar sinônimos, áreas técnicas e senioridade.
- Datasets públicos no Hugging Face e no Kaggle, junto com endpoints JSON estáticos.
- Painel estático em Angular 22 com filtros por área, habilidade, região e modalidade.
