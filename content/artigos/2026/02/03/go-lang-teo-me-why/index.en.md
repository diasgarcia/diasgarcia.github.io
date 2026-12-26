---
title: "Learning Go with Téo Me Why"
excerpt: "First impressions from Téo Me Why's free Go course — exploring Go's clean syntax, structs, explicit error handling, goroutines, channels, and tooling."
---

When I started Téo's Go course, I had one clear goal: understand why Go became so popular for distributed systems and infrastructure. What I found surprised me — a language that feels like it merges two worlds: Python's clarity and readability with C's performance and straightforward structure.

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://www.youtube.com/embed/videoseries?list=PLvlkVRRKOYFSV2F2JT2Ijd5_B461pl5yE" title="Go Course - Téo Me Why" allowfullscreen></iframe>
</div>

As always, Téo brings a refreshingly practical teaching style. Coming from Data Science, he teaches Go not as an academic curiosity, but as a hands-on tool for solving real problems. The course is completely free on YouTube and great for getting started.

---

## First Impressions: The Best of Both Worlds

The first thing that caught my eye was how much Go felt like a turbocharged Python. The syntax is clean and direct, without Java's boilerplate, while the overall structure reminded me of C — which for me was a big plus.

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
```

Simple, explicit, and fast — no wrapper classes or ceremony needed.

---

## Learning Curve

Coming mostly from Java, picking up Go was surprisingly smooth. Clean syntax and the absence of hidden "magic" make it easy to trace what code is actually doing. Téo's course has around 14 modules, and I finished it in about two weeks studying a few hours a day.

Go's philosophy of *"one clear way to do things"* helped a lot. Unlike Java, where there are often half a dozen ways to structure the same task, Go is opinionated and direct — freeing when you're learning.

The topics that demanded the most focus were:

- **Pointers:** simpler than C, yet still requiring clarity on `&` (address) and `*` (dereference).
- **Interfaces:** implemented implicitly rather than declared explicitly like in Java.
- **Goroutines and Channels:** a new concurrency model, explained clearly throughout the course.

---

## Performance: First-Run Compilation Delay

One quirk I noticed right away was a short pause the first time a program ran, after which subsequent runs were nearly instantaneous. That comes down to compilation and build caching — a minor trade-off compared to interpreted languages like Python, paid back immediately in runtime speed.

---

## Structs: Object Orientation Without Classes

Go has no traditional classes, instead offering **structs** with attached methods and custom types:

```go
type Altura float64
type Peso float64

type Celsius float64
type Fahrenheit float64

func IMC(h Altura, p Peso) float64 {
	return float64(p) / float64(h*h)
}

func CtoF(c Celsius) Fahrenheit {
	return Fahrenheit(float64(c)*9.0/5.0 + 32.0)
}
```

Typed aliases add real safety: you can't accidentally pass a `Celsius` value where `Fahrenheit` is expected — the compiler catches it immediately. Composition over inheritance and implicit interfaces keep code flexible and loosely coupled.

---

## Auto-Formatting (`gofmt`): Love and Friction

Go ships with `gofmt`, which enforces one universal style across the language. That said, some of its spacing rules clashed with my intuition at first:

```go
func CtoF(c Celsius) Fahrenheit {
	return Fahrenheit(float64(c)*9.0/5.0 + 32.0) // tight multiplication/division, spaced addition
}
```

And in an average calculator:

```go
    media := (nota1 + nota2 + nota3) / 3
    ...
    fmt.Printf("Failed. Short by %.2f points.\n", 6.0-media)
```

`gofmt` uses tighter spacing around higher-precedence operators or compact expressions, which felt odd at first glance. Even so, the ecosystem-wide payoff is undeniable: every Go codebase in the world looks familiar, eliminating style bikeshedding on teams.

---

## Error Handling: Explicit and Predictable

Go skips `try/catch` exceptions. Instead, fallible functions return an explicit `error` as their last value:

```go
func dividir(a, b float64) (float64, error) {
    if b == 0 {
        return 0, fmt.Errorf("division by zero")
    }
    return a / b, nil
}

resultado, err := dividir(10, 0)
if err != nil {
    log.Println("Error:", err)
    return
}
fmt.Println("Result:", resultado)
```

At first `if err != nil` feels repetitive, but it forces you to handle failure paths right where you write the call — you can tell from a function signature alone whether it can fail.

---

## Goroutines and Channels: The Standout Feature

Concurrency was easily the highlight of the course. Goroutines are lightweight threads managed by Go's runtime — prefixing a call with `go` runs it concurrently:

```go
package main

import (
	"fmt"
	"log"
	"time"
)

func toque(txt string, t int) {
	for {
		log.Println(txt)
		time.Sleep(time.Second * time.Duration(t))
	}
}

func main() {
	go toque("Tum", 1)
	go toque("Tá", 2)

	stop := ""
	fmt.Scanf("%s", &stop)
}
```

### Communicating with Channels

To coordinate goroutines safely, Go provides **channels** — typed pipes for passing messages:

```go
package main

import (
	"fmt"
	"log"
	"sync"
	"time"
)

func pinger(c chan string, wg *sync.WaitGroup) {
	defer wg.Done()
	for i := 1; i <= 20; i++ {
		c <- "ping!"
		log.Println("Message sent! (ping)")
	}
	fmt.Println("Pinger finished!")
}

func ponger(c chan string, wg *sync.WaitGroup) {
	defer wg.Done()
	for i := 1; i <= 20; i++ {
		c <- "pong!"
		log.Println("Message sent! (pong)")
	}
	fmt.Println("Ponger finished!")
}

func printer(c chan string, wg *sync.WaitGroup) {
	defer wg.Done()
	for msg := range c {
		log.Println("Message received!", msg)
		time.Sleep(time.Millisecond * 250)
	}
	log.Println("Channel drained!")
}

func main() {
	wgSenders := sync.WaitGroup{}
	canal := make(chan string, 40)

	wgPrinter := sync.WaitGroup{}
	wgPrinter.Add(1)
	go printer(canal, &wgPrinter)

	wgSenders.Add(1)
	go pinger(canal, &wgSenders)

	wgSenders.Add(1)
	go ponger(canal, &wgSenders)

	wgSenders.Wait()
	close(canal)
	wgPrinter.Wait()
}
```

This producer-consumer setup combines buffered channels and `sync.WaitGroup` cleanly so producers work ahead of the consumer and shutdown stays deterministic.

---

## Tooling and Ecosystem

Everything ships out of the box with Go:

- **`go mod`** for clean dependency management;
- **`go test`** built-in testing without external frameworks;
- **`go build`** compiling fast into a single static binary;
- **`gofmt`** for consistent formatting;
- **`go doc`** for instant documentation in the terminal.

Compiling a project in seconds into a single self-contained binary — no JVM classpath or runtime setup — feels liberating.

---

## Go vs Java vs Python: Where Each Shines

- **Go** excels at high-performance APIs, microservices, single-binary CLIs, and concurrency-heavy services.
- **Java** remains a powerhouse for large enterprise systems, Spring Boot ecosystems, and teams maintaining long-lived corporate platforms.
- **Python** still dominates data science, machine learning, statistics, and rapid scripting thanks to libraries like pandas, numpy, and scikit-learn.

---

## Course Slides & Material

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://docs.google.com/presentation/d/1A853kcKhvdhTrXK72xlufd5-wSVjg743HO0T1cuuvuc/embed?start=false&loop=false&delayms=3000" title="Go Course Slides — Téo Me Why" frameborder="0" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true"></iframe>
</div>

Official course files are available in [Téo's GitHub repository](https://github.com/TeoMeWhy/curso-go-ds).

---

## Final Thoughts

Finishing this course exceeded my expectations. For the final challenge, I built a [sticker album simulator](https://github.com/rafaeldiasgarcia/figurinhas_go) using goroutines and channels to run thousands of parallel Monte Carlo simulations calculating the average number of packs required to complete an album.

**Is Go worth learning in 2026?** An emphatic yes — especially if you enjoy clean, fast code that works predictably without hidden magic.

<div class="text-center my-5">
    <a href="https://github.com/rafaeldiasgarcia/curso-go-ds" target="_blank" class="btn btn-outline-dark btn-lg px-5 shadow-sm">
        <i class="fab fa-github me-2"></i> View Repository on GitHub
    </a>
</div>

*"Simplicity is the ultimate sophistication."* — **Leonardo da Vinci**
