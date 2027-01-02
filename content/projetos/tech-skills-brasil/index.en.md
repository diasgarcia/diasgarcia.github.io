---
context: "PIBIC/CNPq Research · Open data"
articles: []
---

<figure>
  <img
    src="assets/tech-skills-brasil-preview.webp"
    alt="Tech Skills Brasil dashboard showing job sample size, breakdown by technical domain, regions, and work mode"
    width="1398"
    height="935"
  >
  <figcaption>Overview of the observatory at techskillsbr.diasgarcia.com with aggregated Brazilian entry-level job data.</figcaption>
</figure>

## Why I built it

Students and entry-level developers in Brazil often decide what to study based on social media opinions. Open data on what junior job postings actually ask for by area, region, and work mode was hard to find.

## How it works

A Python pipeline runs daily on my Debian ARM64 home server ([Galaxy M51](/projects/galaxy-m51-homelab)). It ingests and normalizes postings into SQLite and matches terms against curated YAML taxonomies.

During the build, it publishes static JSON endpoints for the Angular 22 dashboard and refreshes the public datasets on [Hugging Face](https://huggingface.co/datasets/diasgarcia/tech-skills-br) and [Kaggle](https://www.kaggle.com/datasets/rafaeldiasgarcia/tech-skills-br). The same pipeline backs the [LaTeX research report](https://github.com/diasgarcia/relatorio-parcial-ic-2026-2027).

## Key highlights

- Daily ingestion with deduplication and historical records in SQLite.
- Open YAML taxonomy mapping skill synonyms, technical areas, and seniority levels.
- Public datasets on Hugging Face and Kaggle paired with static JSON endpoints.
- Static Angular 22 dashboard with filters by domain, skill, region, and work mode.
