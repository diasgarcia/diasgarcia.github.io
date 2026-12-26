---
title: "First Spells in SQL"
excerpt: "Completing Téo Calvo's free SQL course with real community datasets, joins, window functions, and my query setup in IntelliJ IDEA."
---

# First Spells in the Language of Data

This semester I'm starting Database Design and Development at university. To prepare, I started reading C. J. Date's [*An Introduction to Database Systems*](https://www.amazon.com.br/Introdu%C3%A7%C3%A3o-Sistemas-Bancos-Dados-Date/dp/8535212736) and looked for hands-on SQL courses. Even after an earlier introduction in CWI Crescer, I wanted a rock-solid foundation — which led me to Téo Calvo's (Téo Me Why) free SQL course on YouTube.

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://www.youtube.com/embed/videoseries?list=PLvlkVRRKOYFRo651oD0JptVqfQGDvMi3j" title="SQL Course Téo Me Why" allowfullscreen></iframe>
</div>

The course uses SQLite, whereas at UNIFIO we'll work with MySQL — it will be interesting comparing the practical differences between both engines day to day.

---

## Beyond Toy Examples

A major highlight of the course is working with real data. Instead of lifeless generic "customer" and "product" tables, we queried actual livestream community data from the [TeoMeWhy Loyalty System](https://www.kaggle.com/datasets/teocalvo/teomewhy-loyalty-system) dataset on Kaggle. Real volume and context make it immediately clear why queries are written the way they are.

---

## SQL as a Decision-Making Tool

Téo emphasizes that SQL isn't about memorizing keywords — it's about answering business questions. Understanding **granularity** (what each row in a table actually represents) prevents duplicated counts and broken reports, which is just as critical for backend engineers writing business logic as it is for analysts.

---

## Tooling: VS Code vs IntelliJ IDEA

While the course uses VS Code with a SQLite extension, my daily environment is IntelliJ IDEA because of Java, so I tried JetBrains' built-in database tools. Having the query console, schema browser, and autocomplete right next to my Java code made the workflow seamless.

<img src="2026/01/12/primeiras-magias-sql/assets/image.webp" alt="My IntelliJ setup querying SQLite" width="1919" height="1032">
*(Caption: Exploring tables and running queries directly in IntelliJ IDEA)*

---

## Practice: Joins and Aggregations

Even with great explanations, `JOIN` ordering and `GROUP BY` logic still took some trial and error. Here is a query we wrote to find which month had the most attendance-list sign-ins:

```sql
-- Which month had the most attendance-list sign-ins?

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

## Leveling Up with Window Functions

Once joins and aggregations clicked, **Window Functions** opened a whole new toolkit. Using `lag()`, we calculated the average number of days between consecutive customer transactions in 2025 without messy correlated subqueries:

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

## Course Slides

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://docs.google.com/presentation/d/1eDEYXim51tBJcIkkeJ_HZtQO6o45xxEQx0lsmbBcDS0/embed?start=false&loop=false&delayms=3000" title="SQL Course Slides — Téo Me Why" frameborder="0" width="960" height="569" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true"></iframe>
</div>

---

## My Solutions Repository

All of my exercises, notes, and query solutions are documented on GitHub:

<div class="text-center my-4">
    <a href="https://github.com/rafaeldiasgarcia/primeiras-magias-na-linguagem-dos-dados" target="_blank" class="btn btn-outline-dark btn-lg px-5 shadow-sm">
        <i class="fab fa-github me-2"></i> View My Solutions
    </a>
</div>
