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

Tech Skills Brasil is the technical foundation of my PIBIC/CNPq undergraduate research fellowship at UNIFIO (NuPE). Students and entry-level developers in Brazil often choose what to study based on social media opinions. Open data showing what internship, trainee, and junior postings actually ask for by domain, region, and work mode, and how that compares with MEC and SBC curriculum guidelines, was hard to find.

## How it works

A Python 3.12 pipeline queries 10 job portals daily via GitHub Actions and scheduled jobs on my Debian ARM64 [Galaxy M51](/projects/galaxy-m51-homelab) server. Postings go into SQLite and match against an open YAML taxonomy of 416 canonical skills, plus separate seniority and domain rule files.

Publishing follows a two-tier data governance model. The raw corpus lives in a private repository with AES-256-CBC encrypted CI artifacts and academic access under NDA. Public surfaces, including the Angular 22 dashboard on Cloudflare Pages, the open CORS static JSON API, and 15-column derived datasets on [Hugging Face](https://huggingface.co/datasets/diasgarcia/tech-skills-br) and [Kaggle](https://www.kaggle.com/datasets/rafaeldiasgarcia/tech-skills-br) (with a DOI), expose structured data without republishing raw posting text. The same pipeline backs my [LaTeX (`abnTeX2`) research report](https://github.com/diasgarcia/relatorio-parcial-ic-2026-2027).

## Real engineering problems solved

Early runs surfaced false positives that only showed up at scale. A rule detecting junior postings via the Roman numeral `I` matched titles ending in `T.I`, leadership roles labeled `N1` slipped through, and non-tech postings such as teaching or production planning passed the filters.

I rewrote seniority matching with a negative lookbehind (`(?<!t\.)\bi\b$`), moved leadership titles to explicit exclusion while keeping valid exceptions like manager assistant roles, and removed 302 out-of-scope records during historical cleanup. Across 370 labeled postings, multi-label skill extraction reached 97.40% Micro-F1 with a 2.97% error rate.

Deduplicating across 10 portals also needed strict boundaries so separate openings at the same company would not merge. The pipeline checks `source + external_id` and exact URLs first. Text matching only runs across different portals when title, company, city, and a 7-day window align, and never overwrites a valid saved description.

## Key highlights

- PIBIC/CNPq research at UNIFIO with daily ingestion across 10 portals and over 15k entry-level postings in SQLite.
- Open YAML taxonomy of 416 canonical skills validated at 97.40% Micro-F1 across 370 labeled postings.
- Two-tier data governance separating the private raw corpus from public 15-column datasets on Hugging Face, Kaggle (with DOI), and a static JSON API.
- Static Angular 22 dashboard and LaTeX (`abnTeX2`) research report comparing market demand with MEC and SBC curriculum references.
