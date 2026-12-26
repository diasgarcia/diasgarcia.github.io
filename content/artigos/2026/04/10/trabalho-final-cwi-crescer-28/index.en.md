---
title: "DEFI Finances: test automation in the CWI Crescer 28 capstone project"
excerpt: "How we designed the quality strategy and test automation for the DEFI Finances POC — layered Playwright architecture, contract tests, race conditions, and 95% coverage in two weeks."
---

**CWI Crescer 28** wrapped up with a capstone project: each team received a product brief and had just over two weeks to deliver a working application from scratch. My team — Mateus, Fabrício, Júlia, João, and I — took on SMB financial management. Mateus and I worked as QAs while the other three focused on development.

The result was **DEFI Finances**: an intelligent cash-flow assistant POC. This post isn't about the product pitch — it's about what I actually built on the project: the quality strategy and test automation suite.

> The codebase is proprietary to CWI and belongs to a real client, so I cannot publish it publicly. The snippets below are anonymized to illustrate the patterns we used without exposing product details.

---

## The product in 30 seconds

DEFI Finances addresses a concrete pain point: business managers struggle to spot cash-flow bottlenecks early without a tool that consolidates historical data intelligently. The application delivers:

- transaction management with categories and filters;
- a dashboard showing current balance, revenue, and expenses;
- an interactive calendar view by date;
- PDF statement exports;
- financial scenario simulation (sandbox);
- 7-, 15-, and 30-day balance projections;
- integration with CWI's internal AI assistant — a chatbot that reads the user's financial context and answers questions like *"if I close this expense on Friday, what will my balance look like at the end of the month?"*;
- full auditing of critical actions;
- Multi-Tenant architecture: each company only sees its own data.

Stack: Angular 20 on the frontend, Spring Boot on the backend, Playwright + Postman for automation.

---

## Timeline and Shift-Left Testing

We ran from March 24 to April 10 — about two and a half weeks. The first week was dedicated entirely to planning: we wrote all User Stories following *"As a [persona], I want [feature], so that [business value]"*, defined acceptance criteria in Gherkin, and aligned on `data-testid` attributes with the developers before a single line of code was written.

That is **Shift-Left Testing** in action: quality starts at conception, not at handoff. In practice, by the time the first endpoint went live, its test already existed. There was no guesswork over requirements because the acceptance criteria served as the single source of truth from day one.

---

## Automation architecture

The suite is split into three layers, each with a single responsibility:

| Layer | Location | Responsibility |
|---|---|---|
| Page Objects | `pages/` | UI locators and interactions |
| Service Objects | `services/` | API calls and assertions |
| Fixtures | `fixtures/` | Dependency injection and test context |

We kept two fixture files: one for frontend tests (injecting Page Objects) and one for API tests (injecting Service Objects and context fixtures like `authenticatedAccount`).

Playwright projects cleanly separate both worlds: `frontend` (Desktop Chrome, `tests/frontend/`) and `api` (headless/no browser, `tests/api/`).

---

## Page Objects: the constructor owns every locator

One rule I really enjoyed following: **every `locator` lives in the constructor**. Methods only reference `this.*`. That keeps selectors from scattering across the codebase and makes interaction methods easy to read.

```js
export class [Module]Page {
  constructor(page) {
    this.page = page;

    this.[newEntityButton]  = page.getByTestId('[module]-btn-add');
    this.[searchInput]      = page.getByTestId('[module]-input-search');
    this.[modal]            = page.getByTestId('modal-[entity]');
    this.[formInput]        = page.getByTestId('form-input-[field]');
    this.[formSaveButton]   = page.getByTestId('form-btn-save');
  }

  async [openNewEntityModal]() {
    await this.[newEntityButton].click();
    await expect(this.[modal]).toBeVisible();
  }

  async [fillForm](data) {
    await this.[formInput].fill(data.[field]);
  }

  async [saveForm]() {
    await this.[formSaveButton].click();
    await expect(this.[modal]).toBeHidden({ timeout: 30000 });
  }
}
```

Every selector relies on `data-testid`, agreed upon with the developers during planning. As a result, visual refactors (CSS classes, DOM layout tweaks) don't break the test suite.

---

## Service Objects: internal state and fluent assertions

On the API side, we applied the same philosophy: the Service Object receives `request` in its constructor and holds `this.response` and `this.responseBody` internally. Assertions live inside the class, making tests read almost like plain English.

```js
export class [Module]Service {
  constructor(request) {
    this.request      = request;
    this.response     = null;
    this.responseBody = null;
  }

  async [performAction](payload) {
    this.response     = await this.request.post('/[endpoint]', { data: payload });
    this.responseBody = await this.response.json().catch(() => null);
  }

  async [assertCreated]() {
    expect(this.response.status()).toBe(201);
  }

  async [assertResponseContract]() {
    expect(this.responseBody).toHaveProperty('[field1]');
    expect(typeof this.responseBody.[field1]).toBe('number');
    expect(this.responseBody).toHaveProperty('[field2]');
  }

  async [assertConflict]() {
    expect(this.response.status()).toBe(409);
  }
}
```

The resulting test reads top to bottom without jumping across files:

```js
test('Sign in with valid credentials', async ({ authenticatedAccount, [module]Service }) => {
  await [module]Service.[signIn]({ email: authenticatedAccount.email, password: authenticatedAccount.password });
  await [module]Service.[assertSignInStatus]();
  await [module]Service.[assertTokenPresent]();
  await [module]Service.[assertSignInContract]();
  await [module]Service.[assertTokenRole]('[ROLE]');
  await [module]Service.[assertIdentityClaims]();
});
```

---

## Fixtures: ready-to-use context before the test runs

One of the cleanest parts of the suite is the `authenticatedAccount` fixture. Instead of repeating data setup in every test, the fixture registers a brand-new company, signs the admin in, and hands the full context to the test:

```js
authenticatedAccount: async ({ request }, use) => {
  const service = new [Module]Service(request);
  const account = [module]Data.[validRegistration]();

  await service.[registerCompanyAndAdmin](account);
  await service.[signIn]({ email: account.email, password: account.password });

  await use({
    token:     service.[getToken](),
    companyId: service.[getCompanyId](),
    userId:    service.[getUserId](),
    role:      service.[getRole](),
    email:     account.email,
    password:  account.password,
  });
},
```

Every test receives `authenticatedAccount` and starts with a real, isolated tenant in the database — guaranteeing Multi-Tenant isolation across parallel runs.

---

## Catching race conditions

One of the most impactful findings came from concurrency testing. The system allowed two simultaneous registration requests with the same email — or the same CNPJ (tax ID) — to succeed, creating duplicate records and threatening Multi-Tenant isolation.

The test that caught it fired both requests concurrently with `Promise.all`:

```js
async [registerConcurrently](payload1, payload2) {
  this.multiResponses = await Promise.all([
    this.request.post('/[auth]/register', { data: payload1 }),
    this.request.post('/[auth]/register', { data: payload2 })
  ]);
}

async [assertSingleSuccessAndConflict]() {
  const statuses = this.multiResponses.map(res => res.status());
  expect(statuses).toContain(201);
  expect(statuses).toContain(409);
}
```

The fix belonged at the persistence layer — database uniqueness constraints on CNPJ and email — rather than application memory checks. Enforcing integrity at the database ensures consistency regardless of concurrency.

---

## Hybrid strategy: not everything should be automated

Out of 175 planned scenarios, 167 were automated — 95.42% coverage. The remaining 8 were tested manually and exploratorily by deliberate choice.

The AI chatbot responds non-deterministically: the same question can yield different valid phrasings, so rigid assertions would produce flaky false negatives. Likewise, dynamically rendered Angular charts would create brittle scripts expensive to maintain in a short sprint.

Our guiding principle: automate what is deterministic and critical (authentication, transactions, API contracts, RBAC), and test manually what is non-deterministic or visually fluid.

---

## Final numbers

| Metric | Value |
|---|---|
| User Stories covered | 14 |
| Scenarios written | 175 |
| Scenarios automated | 167 |
| Automation coverage | 95.42% |
| Bugs reported and closed | 11 |
| Average scenarios per story | ~13 |

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Full Playwright suite passing at the end of the cycle
    </figcaption>
    <img src="2026/04/10/trabalho-final-cwi-crescer-28/assets/testes-passando.webp"
         alt="Screenshot of Playwright tests passing"
         width="1127"
         height="979"
         class="img-fluid rounded shadow-sm">
</figure>

The 11 bugs included missing CNPJ validation, unauthorized collaborator access to admin endpoints, HTTP 400 returned where 409 was expected, case-sensitive email handling, and the concurrency bug above. Every single one was fixed before final delivery.

---

## Takeaways

Three months earlier, I didn't even know what a Page Object was. By the end of this sprint, I could design a layered suite from scratch, align testability with developers before the first commit, and uncover bugs the application didn't know it had.

Mateus was a true partner throughout — we split automation fronts, reviewed each other's code, and crossed the finish line together. Crescer 28 wraps up here, and what I learned in those two weeks stays with me.
