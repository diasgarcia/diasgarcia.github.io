---
title: "Building a Sheet Music API with Spring Boot during CWI Crescer"
excerpt: "How I used a sheet music REST API to practice layered Spring Boot architecture during Crescer Level 2 — connecting controllers, services, mappers, validators, and JPA."
---

In early 2026 I joined **CWI Crescer Level 2** on the **Java & Spring Boot** track. Since I can't publish the official program project, I built a small side project to practice the exact same patterns in the open: a **sheet music API**.

Besides being a subject I actually use in real life (music), this project became an honest lab for practicing **layered architecture**, **DTOs**, **mappers**, **validators**, and how Spring Boot structures a clean web application.

---

## Motivation: why a sheet music API?

Instead of over-engineering a complex domain, I picked something focused and practical:

- **Lean domain**: a single `partitura` (sheet music) table with title, composer, arranger, BPM, musical key, rating, and creation date.
- **Complete CRUD**: list, inspect, create, update, and delete entries.
- **Architecture first**: more important than intricate business logic is **how** the layers talk to each other: `controller → service → validator/mapper → repository → database`.

This API isn't meant for production; it's a public sandbox to reinforce the exact engineering techniques I've been applying in Crescer.

---

## Routes overview

At the entry point sits `PatituraController`, annotated with `@RestController` and mapped to `/partituras`:

- **GET `/partituras`** — Lists all sheet music in a summary projection (`id`, title, composer, rating).
- **GET `/partituras/{id}`** — Returns full details for a single piece.
- **POST `/partituras`** — Creates a new entry from a JSON payload.
- **PUT `/partituras/{id}`** — Updates an existing entry.
- **DELETE `/partituras/{id}`** — Deletes an entry by `id`.

In practice, the controller does very little beyond receiving the HTTP request, deserializing it into a request DTO (`AdicionarPartituraRequest` or `AtualizarPartituraRequest`), and delegating the real work to the **service** layer.

---

## Starting at the edge: the Controller

`PatituraController` is our **HTTP gateway**, turning incoming HTTP requests into Java method calls:

```java
@RestController
@RequestMapping("/partituras")
public class PatituraController {

    @GetMapping
    public List<ListarPartituraResponse> lista() {
        return listarPartituraService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void adicionar(@Valid @RequestBody AdicionarPartituraRequest request) {
        adcionarPartituraService.adicionar(request);
    }

    // GET /{id}, PUT /{id}, and DELETE /{id} follow the same pattern:
    // receive input, delegate to the service, and return the HTTP status.
}
```

The separation is simple:

- **Controllers speak HTTP** (routes, verbs, status codes).
- **Services speak business logic** (what happens to a sheet music record).

---

## Service: where business logic lives

Services live in the `service` package annotated with `@Service`, bridging HTTP controllers and persistence (`repository` + database).

Here is the full creation flow:

```java
@Service
public class AdcionarPartituraService {

    @Autowired
    private AdicionarPartituraValidator validator;

    @Autowired
    private ParituraRepository parituraRepository;

    public void adicionar(AdicionarPartituraRequest request) {
        validator.validar(request);
        Partitura partitura = AdicionarPartituraMapper.toEntity(request);
        parituraRepository.save(partitura);
    }
}
```

In a single method you can see the whole architecture at a glance:

- accepts a **request DTO**;
- runs a **validator** to enforce business rules;
- uses a **mapper** to build a JPA entity;
- calls the **repository** to persist it.

The remaining services (`List`, `Detail`, `Update`, `Delete`) follow the same single-purpose approach, keeping controllers thin and logic cohesive.

---

## Validators: decoupled business rules

Validators live in the `validator` package as `@Component` beans, isolating reusable consistency checks from services.

For instance, preventing duplicate title + composer entries on creation:

```java
@Component
public class AdicionarPartituraValidator {

    @Autowired
    private ParituraRepository parituraRepository;

    public void validar(AdicionarPartituraRequest request) {
        if (parituraRepository.existsByTitulo(request.getTitulo())
                && parituraRepository.existsByAutor(request.getAutor())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "já existe uma partitura com esse nome e esse autor"
            );
        }
    }
}
```

The update validator follows the same logic while allowing an existing record to keep its own title and composer without conflicting with another record.

---

## DTOs, mappers, and the entity

Rather than exposing the JPA entity directly over HTTP, the API separates:

- **Requests** (`AdicionarPartituraRequest`, `AtualizarPartituraRequest`) for inbound payloads.
- **Responses** (`ListarPartituraResponse`, `DetalharPartituraResponse`) tailored to each view.
- **Mappers** translating cleanly between DTOs and entities so response contracts can evolve independently of the database schema.

At the core sits the `Partitura` entity:

```java
@Entity
public class Partitura {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titulo;
    private String autor;
    private String arranjador;
    private Integer bpm;
    private Integer avaliacao;
    private LocalDate dataCriacao;

    @Enumerated(EnumType.STRING)
    private Tonalidade tonalidade;
}
```

`ParituraRepository` extends `JpaRepository<Partitura, Long>` and adds lookup queries (`existsByTitulo`, `existsByAutor`, `existsByTituloAndAutorAndIdNot`) used by the validators. At the database level, `schema.sql` reinforces those constraints with `CHECK` clauses matching the `Tonalidade` enum.

---

## Sequence diagram: creating an entry

To visualize how the layers collaborate, I sketched the `POST /partituras` flow:

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Sequence diagram for the POST /partituras flow
    </figcaption>
    <img src="2026/03/04/api-partituras-spring-crescer/assets/diagrama.webp"
         alt="Sequence diagram of the sheet music API"
         width="3164"
         height="1302"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Connecting internship and university studies

Keeping this first project to a **single table** without relationships made it ideal for drilling Spring Boot, JPA, validation, and layered boundaries.

Since then, both at my internship and in university data modeling classes, things have leveled up:

- working with **table relationships** (`@OneToMany`, `@ManyToOne`, `@ManyToMany`);
- handling **dependency cycles**, **lazy loading**, and query performance;
- using transactions carefully so complex operations never leave partial or inconsistent state behind.

Seeing entity-relationship diagrams from class translate straight into JPA annotations and layered REST APIs turned this little side project into a bridge between **Crescer**, **university**, and **real-world music practice**.

<p class="text-center my-4">
    <a href="https://github.com/rafaeldiasgarcia/partituras-api"
       target="_blank"
       class="text-muted small text-decoration-none article-github-link">
        <i class="fab fa-github me-1"></i> View API source code on GitHub
    </a>
</p>
