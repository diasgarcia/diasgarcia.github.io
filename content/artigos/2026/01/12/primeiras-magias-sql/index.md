---
title: "Primeiras magias no SQL"
excerpt: "Concluí o curso gratuito de SQL do Téo Calvo. Aqui estão minhas impressões, queries e o material de apoio."
date: "2026-01-12"
---

# Primeiras magias na linguagem dos dados

Neste semestre começo a matéria de Design e Desenvolvimento de Banco de Dados na faculdade. Para me preparar, abri o livro [*Introdução a Sistemas de Bancos de Dados*](https://www.amazon.com.br/Introdu%C3%A7%C3%A3o-Sistemas-Bancos-Dados-Date/dp/8535212736) de C. J. Date e procurei cursos introdutórios de SQL. Mesmo já tendo visto uma base no CWI Crescer, queria chegar nas aulas mais seguro. Por indicação, encontrei o curso gratuito de SQL do Téo Calvo (Téo Me Why) no YouTube.

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://www.youtube.com/embed/videoseries?list=PLvlkVRRKOYFRo651oD0JptVqfQGDvMi3j" title="Curso SQL Téo Me Why" allowfullscreen></iframe>
</div>

O curso é muito bom. O Téo tem ótima didática e ensina lógica, modelagem e curiosidade para explorar os dados. Lá usamos SQLite, enquanto na UNIFIO vamos usar MySQL. Vai ser interessante comparar as diferenças práticas entre os dois no dia a dia.

---

## Além dos exemplos de prateleira

Um grande diferencial desse curso é o uso de um banco real. Em vez de tabelas genéricas de "cliente" e "produto", trabalhamos com dados reais das lives e da comunidade do Téo, reunidos no dataset [TeoMeWhy Loyalty System](https://www.kaggle.com/datasets/teocalvo/teomewhy-loyalty-system) no Kaggle.

Lidar com dados que têm contexto e volume real ajuda muito a entender por que certas queries precisam ser escritas de um jeito específico.

---

## SQL como ferramenta de decisão

O Téo insiste que SQL serve para responder perguntas de negócio, não para decorar comandos. O dataset do *Loyalty System* simula um programa de fidelidade com tabelas de transações, pontos e recompensas.

O desafio era responder perguntas concretas, como descobrir quais clientes mais acumulam pontos ou quais recompensas saem mais. Esse raciocínio de ler o dado para entender comportamento também ajuda quem desenvolve backend a escrever regras de negócio no código.

O curso também bate bastante em granularidade, ou seja, entender o que cada linha da tabela representa. Parece detalhe, mas é isso que evita duplicar registros ou gerar relatórios errados.

---

## Escolha de ferramentas: VS Code vs IntelliJ

No curso, o Téo usa o VS Code com a extensão de SQLite. É uma configuração leve, mas como já passo o dia no IntelliJ IDEA por causa do Java, testei as ferramentas de banco nativas da JetBrains.

O suporte a SQL no IntelliJ funciona muito bem. Ter o console de query, a visualização das tabelas e o autocomplete no mesmo lugar onde escrevo código Java deixou o fluxo bem mais direto.

<img src="2026/01/12/primeiras-magias-sql/assets/image.webp" alt="Meu setup no IntelliJ usando SQLite" width="1919" height="1032">
*(Legenda: Explorando as tabelas e rodando queries diretamente no IntelliJ IDEA)*

---

## Aprendizado e prática

A didática do Téo facilita muito. Ele explica conceitos mais densos de um jeito que faz sentido já na primeira passada.

Mesmo assim, nem tudo entra de primeira. Ainda tropeço em alguns `JOIN` e às vezes me confundo com a lógica do `GROUP BY`. A ordem das tabelas e a forma de agrupar resultados dão um nó de vez em quando, mas praticar direto no console de query resolve.

Um exemplo foi esta consulta para descobrir em qual mês houve mais assinaturas de lista de presença:

```sql
-- Qual mês tivemos mais lista de presença assinada?

SELECT  substr(t1.DtCriacao, 1, 7) AS anoMes,
        count(distinct t1.IdTransacao) AS qtdeTransacao
        
FROM transacoes AS t1

LEFT JOIN transacao_produto AS t2
ON t1.IdTransacao = t2.IdTransacao

LEFT JOIN produtos AS t3
ON t2.IdProduto = t3.IdProduto

WHERE t3.DescDescricaoProduto = 'Lista de presença'

GROUP BY substr(t1.DtCriacao, 1, 7)
ORDER BY qtdeTransacao DESC
```

---

## Subindo o nível com Window Functions

Depois de pegar o jeito com joins e agregações, comecei a explorar Window Functions. Elas ajudam em análises que dependem de ordenação ou precisam consultar a linha anterior sem montar subqueries longas.

Um exercício legal foi usar `lag()` para calcular o intervalo médio entre as transações de cada cliente em 2025. A lógica extrai o dia, busca a data da compra anterior com `lag()` e calcula a diferença em dias.

```sql
WITH cliente_dia AS (
    SELECT DISTINCT IdCliente,
                    substr(DtCriacao,1,10) AS dtDia
    FROM transacoes
    WHERE substr(DtCriacao,1,4) = '2025'
    ORDER BY IdCliente, dtDia
),
tb_lag AS (
    SELECT *,
           lag(dtDia) OVER (PARTITION BY IdCliente ORDER BY dtDia) AS lagDia
    FROM cliente_dia
),
tb_diff_dt AS (
    SELECT *,
           julianday(dtDia) - julianday(lagDia) AS DtDiff
    FROM tb_lag
),
avg_cliente AS (
    SELECT IdCliente,
           avg(DtDiff) AS avgDia
    FROM tb_diff_dt
    GROUP BY IdCliente
)
SELECT avg(avgDia)
FROM avg_cliente
```

---

## Material de apoio (slides)

Aqui estão os slides oficiais do curso para consultar junto com as aulas:

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://docs.google.com/presentation/d/1eDEYXim51tBJcIkkeJ_HZtQO6o45xxEQx0lsmbBcDS0/embed?start=false&loop=false&delayms=3000" title="Slides do Curso de SQL (Téo Me Why)" frameborder="0" width="960" height="569" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true"></iframe>
</div>

---

## Meu repositório de resoluções

Todo o meu progresso, resoluções de desafios e anotações estão no GitHub:

<div class="text-center my-4">
    <a href="https://github.com/rafaeldiasgarcia/primeiras-magias-na-linguagem-dos-dados" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-lg px-5 shadow-sm">
        Ver Minhas Resoluções
    </a>
</div>
