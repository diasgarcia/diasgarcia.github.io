---
title: "Brazil's National Financial System in practice: how it changed the way I see software"
excerpt: "A personal synthesis of CWI's introduction to Brazil's National Financial System, connecting credit, investments, treasury, Pix, CNAB, anti-fraud, and software architecture."
---

After **Crescer Level 2**, I joined an onboarding track at CWI focused on Brazil's **National Financial System (SFN)**. It was a training program for those of us who had completed Level 2 while waiting to be assigned to our product teams — that transition window where one stage has ended and the next hasn't quite started yet.

The sessions were led by Rafael Johann, Rômulo Thomé Mendes, João Rafael Colombo, Jonas Siqueira Ayres, and João Antonio de Oliveira. What stood out most wasn't memorizing agencies, acronyms, or financial products. It was realizing that behind a seemingly simple banking screen lies a deep chain of rules, controls, integrations, and decisions.

This article does not reproduce internal classes or exercises. It is a personal synthesis written in my own words, grounded in public concepts from the Brazilian financial market. More than summarizing topics, the goal is to share what changed in how I think about software after studying SFN, credit, investments, treasury, billing, and anti-fraud together.

---

## The map comes before the flow

Before thinking about APIs, databases, or front-ends, there is a bigger question: **who is allowed to do what inside the financial system?**

Brazil's National Financial System can be understood in layers. In short, there are bodies that set guidelines, entities that supervise, and institutions that operate day to day. This structure is documented in public sources such as the [Central Bank of Brazil's SFN overview](https://www.bcb.gov.br/estabilidadefinanceira/sfn) and the [Investor Portal guide to the National Financial System](https://www.gov.br/investidor/pt-br/investir/como-investir/conheca-o-mercado-de-capitais/sistema-financeiro-nacional).

In my head, the picture settled like this: at the top, those who define the rules of the game; in the middle, those who oversee compliance; and at the base, those who actually run financial operations.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Main layers of Brazil's National Financial System
    </figcaption>
    <img src="2026/06/05/sistema-financeiro-na-pratica-cwi/assets/camadas-sfn.svg"
         alt="Layered diagram of Brazil's National Financial System showing regulatory bodies, supervisors, and operators"
         width="1280"
         height="690"
         class="img-fluid rounded shadow-sm">
</figure>

It's not a complete map of everything in the market, of course, but it keeps responsibilities distinct. Defining policy, supervising institutions, and operating end-user products are very different jobs.

For software developers, this shifts how you read requirements. A business rule may exist for a commercial reason, or because of regulation, operational control, accountability, traceability, or system-wide safety.

That was one of my first mindset shifts: in financial systems, requirements often don't originate on a UI screen. They originate in an obligation, a risk, or an institutional responsibility.

---

## Credit is a state machine

Credit looks simple from the outside: someone asks for money, the bank evaluates, and decides whether to lend. Look at it as a system, though, and the workflow becomes much richer.

There is a meaningful difference between simulating, proposing, approving, disbursing, and servicing a loan. Every step changes the institution's commitment, the risk exposure, and the data that must be recorded.

A clear way to model it is as a state machine:

```text
SIMULATED -> PROPOSED -> APPROVED -> DISBURSED -> IN_SERVICING -> SETTLED
```

A simulation is an estimate. A proposal carries customer data and concrete terms. Approval depends on credit policy, income, credit score, restrictions, limits, and further checks. Disbursement is the moment a promise turns into actual money movement. After that comes servicing: installments, delinquency, renegotiation, provisioning, write-offs, and audit history.

This kind of workflow teaches a crucial backend lesson: **state matters**. A basic CRUD for proposals is nowhere near enough. You need to know which transitions are valid, who can trigger them, what evidence must be stored, and what happens if a step fails halfway through.

---

## Investments: a balance is never just a number

In investments, another idea stuck with me: "balance" and "position" are not just columns in a table.

An investment position depends on prior events: contributions, redemptions, yield accrual, mark-to-market pricing, custody, settlement, and product-specific rules. The screen displays a single figure, but that number is the outcome of a history.

That changes how carefully you design data models. When users inspect their portfolio, they don't just want a sum — they want to trust that the system knows:

- which product was purchased;
- when the operation took place;
- how yield is calculated;
- where the asset is held in custody;
- how much is available right now;
- how much is still pending settlement.

The temptation to overwrite a single "final balance" column is strong, yet financial systems almost always need an event trail. Events, movements, and derived positions must stay consistent. It looks like a modeling detail, until it becomes user trust in the number shown on screen.

---

## Treasury and billing: the quiet backbone

Treasury and billing are less flashy than a sleek investment dashboard, yet they may be the best domains for understanding real financial software.

A paid bank slip (*boleto*), for instance, isn't just a button flipping to "paid." There are batch files, bank return files, reconciliation, dates, amounts, event codes, identifiers, and settlement rules. In Brazil, standards like CNAB serve as the integration language between companies and banks.

In one exercise, I inspected an **Itaú CNAB400 billing file**. Without publishing the file or its contents, the general structure is straightforward: a fixed-width text file with 400-character lines, a header, detail records, and a trailer. The validator identified the bank as Itaú (`341`) and the payload as an outbound remittance — even though the filename extension `.ret` suggested an inbound return file.

That small mismatch is a great lesson. In financial systems, filenames are hints, never the source of truth. The system has to parse the actual payload, validate the layout, check sequence numbers, record types, dates, and amounts, and then reconcile everything against the company's internal ledger. Without that cross-check, a file only tells you what arrived in CNAB — it does not prove the receivable is reconciled.

With Pix, the user experience feels instantaneous, yet underneath sits a clearing and settlement infrastructure connecting participants. The Central Bank summarizes Pix as Brazil's instant payment system operating 24/7 on its public [Pix page](https://www.bcb.gov.br/estabilidadefinanceira/pix).

As a developer, this teaches deep respect for three words: **idempotency, reconciliation, and traceability**.

- **Idempotency**, because the same confirmation may arrive more than once.
- **Reconciliation**, because your internal ledger must match the external world.
- **Traceability**, because someone will eventually need to reconstruct the exact path of a transaction.

---

## Anti-fraud and balancing security with experience

Anti-fraud was one of my favorite topics because it forces you to think about product, engineering, and risk simultaneously.

Validating documents, authenticating users, analyzing behavior, scoring risk, and deciding whether a transaction can proceed are not isolated checks. Together they form a protective layer that must stay strong without turning the user journey into an obstacle course.

An anti-fraud system skewed one way approves transactions it should have blocked. Skewed the other way, it blocks legitimate users and creates needless friction. The challenge lives in the middle: combining signals, rules, scores, biometrics, document checks, history, and transaction context to make proportional decisions.

It reminds me a lot of automated testing. It's never purely "pass" or "fail" — it's about confidence, evidence, false positives, false negatives, and the maintenance cost of each decision.

---

## A mental model for financial software

Putting all these domains together, I began seeing financial systems as flows of trust. A user initiates an action; the system verifies identity and permissions, evaluates risk, records the operation, integrates with external rails, reconciles the outcome, and preserves audit evidence.

Before, I would jump straight to implementing a feature. Now I pause and ask: does this rule come from product design, internal policy, regulation, an external integration, or an operational control?

One question kept echoing in a good way:

> What needs to be validated, decided, recorded, integrated, and reconciled for this action to be trustworthy?

It's a simple question, and it prevents a lot of naive architecture.

---

## What changes in my code

After this track, a few habits became much more natural:

| Before I focused mostly on... | Now I also pay attention to... |
|---|---|
| The screen and the endpoint | The full lifecycle of the operation |
| The current record | The origin and audit trail of the data |
| Happy-path success | Partial failures, duplicates, and retries |
| Isolated business rules | Regulation, auditing, and controls |
| Testing the final output | Testing transitions, permissions, and consistency |

This connects directly to software quality. In financial systems, a bug is rarely just a visual glitch — it can mean wrong balances, duplicate charges, inconsistent proposals, wrongful blocks, approved fraud, or missing audit trails.

I also started caring even more about precise naming. When a domain has closely related concepts like simulation, proposal, contract, disbursement, settlement, write-off, balance, position, and custody, a sloppy identifier in code can hide an important rule.

---

## Public references for further study

If you want to explore these topics independently using public material, here are solid starting points:

- [National Financial System at the Central Bank of Brazil](https://www.bcb.gov.br/estabilidadefinanceira/sfn)
- [Financial System Supervision (Central Bank of Brazil)](https://www.bcb.gov.br/estabilidadefinanceira/supervisao)
- [CVM's role in Brazil's securities market](https://www.gov.br/cvm/pt-br/acesso-a-informacao-cvm/perguntas-frequentes-da-cvm/teste-assunto/teste-combo-assunto)
- [Pix at the Central Bank of Brazil](https://www.bcb.gov.br/estabilidadefinanceira/pix)
- [Central Bank Credit Information System (SCR)](https://www.bcb.gov.br/estabilidadefinanceira/scr/)
- [Itaú CNAB400 Billing Layout](https://download.itau.com.br/bankline/layout_cobranca_400bytes_cnab_itau.pdf)

---

## Closing thoughts

What I appreciated most in this track was shifting from *"how do I build this feature?"* to *"what responsibility does this feature carry inside a financial operation?"*

The code is still JavaScript, Java, SQL, endpoints, tables, and tests — yet the weight of what it represents changes significantly.

Ultimately, financial software is software with memory, accountability, and consequences. The earlier we internalize that, the better we design systems that not only work, but can also explain what they did.
