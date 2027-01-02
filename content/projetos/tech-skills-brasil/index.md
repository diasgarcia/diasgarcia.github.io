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

O Tech Skills Brasil é a base técnica da minha iniciação científica PIBIC/CNPq na UNIFIO (NuPE). Quem estuda programação ou busca a primeira vaga no Brasil costuma decidir o que estudar ouvindo opinião em rede social. Faltavam dados abertos mostrando o que anúncios de estágio, aprendiz, trainee e nível júnior realmente pedem por área, região e modalidade, e como isso conversa com as diretrizes curriculares do MEC e da SBC.

## Como funciona

O coletor em Python 3.12 consulta 10 portais todos os dias via GitHub Actions e rotinas no meu servidor Debian ARM64 ([Galaxy M51](/pt/projetos/galaxy-m51-homelab)). Os anúncios vão para um banco SQLite e passam por uma taxonomia aberta em YAML com 416 skills canônicas, junto com regras de senioridade e área.

A publicação segue governança em dois níveis. O corpus bruto fica em repositório privado com artefatos intermediários do CI criptografados em AES-256-CBC e acesso acadêmico sob NDA. Já o painel em Angular 22 (no Cloudflare Pages), a API JSON estática com CORS aberto e os datasets derivados de 15 colunas no [Hugging Face](https://huggingface.co/datasets/diasgarcia/tech-skills-br) e no [Kaggle](https://www.kaggle.com/datasets/rafaeldiasgarcia/tech-skills-br) (com DOI próprio) expõem os dados estruturados sem republicar texto bruto dos anúncios. A mesma base alimenta o [relatório científico em LaTeX (abnTeX2)](https://github.com/diasgarcia/relatorio-parcial-ic-2026-2027).

## Problemas reais resolvidos

Nas primeiras coletas apareceram falsos positivos difíceis de notar olhando poucas vagas. A regra que buscava nível júnior pelo numeral romano `I` casava com o sufixo `T.I` nos títulos, cargos de liderança com `N1` entravam na amostra e vagas de docência ou PCP passavam pelos filtros.

Reescrevi as regras de senioridade com lookbehind negativo (`(?<!t\.)\bi\b$`), movi termos de liderança para exclusão explícita mantendo exceções reais como "Assistente de Gerente" e removi 302 anúncios fora do escopo no saneamento histórico. Na validação empírica sobre 370 vagas anotadas, a extração multi-label alcançou Micro-F1 de 97,40% com taxa de erro de 2,97%.

A deduplicação entre 10 portais também pedia cuidado para não juntar vagas diferentes da mesma empresa. O pipeline confere `source + external_id` e URL exata primeiro. Só usa comparação de texto entre fontes diferentes quando título, empresa, cidade e uma janela de 7 dias batem, sem sobrescrever descrições válidas já salvas.

## Pontos principais

- Pesquisa PIBIC/CNPq na UNIFIO com coleta diária em 10 portais e mais de 15 mil vagas de entrada consolidadas em SQLite.
- Taxonomia aberta em YAML com 416 skills canônicas e Micro-F1 de 97,40% na validação empírica sobre 370 vagas.
- Governança em dois níveis separando corpus bruto privado de datasets públicos derivados (15 colunas no Hugging Face, Kaggle com DOI e API JSON estática).
- Painel estático em Angular 22 e relatório científico em LaTeX (`abnTeX2`) cruzando o mercado com DCNs do MEC e diretrizes da SBC.
