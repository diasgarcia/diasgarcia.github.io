---
title: "Learning Go with Téo Me Why"
excerpt: "First impressions from Téo Me Why's free Go course: syntax, structs, explicit error handling, goroutines, channels, and tooling."
---

When I started Téo's Go course, my goal was to understand why Go became so popular for distributed systems and infrastructure. I found a language that combines Python's readability with C's speed and straightforward structure.

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://www.youtube.com/embed/videoseries?list=PLvlkVRRKOYFSV2F2JT2Ijd5_B461pl5yE" title="Go Course - Téo Me Why" allowfullscreen></iframe>
</div>

Téo brings a practical teaching style. Coming from data science, he teaches Go as a direct tool for solving real problems. The course is free on YouTube and works well for beginners.

---

## First impressions

Right away, Go felt like a compiled Python. The syntax stays clean without Java's boilerplate, while the structure reminded me of C, which I liked.

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
```

No extra classes or ceremony.

---

## Learning curve

Coming mostly from Java, picking up Go was smooth. Clean syntax and the absence of hidden magic make it easy to trace what code does. The course has around 14 modules, and I finished it in about two weeks studying a few hours a day.

Go's preference for one clear way to solve a task helped a lot. Unlike Java, where several patterns compete for the same job, Go is direct. That keeps beginners from stalling on design choices.

Three topics demanded more attention: pointers (simpler than C, though `&` and `*` still take care), implicit interfaces instead of Java's explicit declarations, and concurrency with goroutines and channels.

---

## Performance and first-run delay

I noticed a short pause the first time a program ran, while subsequent runs were nearly instant. That comes down to compilation and build caching. Compared to interpreted languages like Python, the initial pause is minor and pays off in runtime speed.

---

## Structs: object orientation without classes

Go has no traditional classes. Instead, it uses structs with attached methods and custom types:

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

Typed aliases add real safety. You cannot pass a `Celsius` value where `Fahrenheit` is expected because the compiler rejects it. Composition over inheritance and implicit interfaces keep code loosely coupled.

---

## Auto-formatting with `gofmt`

Go ships with `gofmt`, enforcing one style across every codebase. Some spacing rules felt odd to me at first:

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

`gofmt` tightens spacing around higher-precedence operators or compact expressions. Even if it looks unusual at first, the team payoff is clear: every Go repository looks familiar without formatting debates.

---

## Explicit error handling

Go skips `try/catch` exceptions. Functions that can fail return an explicit `error` as their last value:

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

Writing `if err != nil` feels repetitive at first, yet it forces you to handle failures on the spot. A function signature tells you immediately whether it can fail.

---

## Goroutines and channels

Concurrency stood out the most in the course. Goroutines are lightweight routines managed by Go's runtime. Prefixing a call with `go` runs it concurrently:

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

### Communicating with channels

To pass data safely between goroutines, Go provides typed channels (`chan`):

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

This producer-consumer pattern combines a 40-message buffered channel with `sync.WaitGroup` so producers work ahead of the consumer and shutdown stays predictable.

---

## Built-in tooling

Go ships with everything needed out of the box: `go mod` for dependencies, `go test` for unit testing, `go build` for fast single-binary builds, `gofmt` for formatting, and `go doc` for terminal docs. Compiling in seconds into one executable without JVM classpath or runtime setup makes deployment straightforward.

---

## Go, Java, or Python

- **Go** fits fast APIs, microservices, single-binary CLIs, and concurrency-heavy services.
- **Java** remains strong for large enterprise systems, Spring Boot platforms, and big teams.
- **Python** still leads in data science, machine learning, statistics, and quick scripts thanks to pandas, numpy, and scikit-learn.

---

## Course slides and material

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://docs.google.com/presentation/d/1A853kcKhvdhTrXK72xlufd5-wSVjg743HO0T1cuuvuc/embed?start=false&loop=false&delayms=3000" title="Go Course Slides - Téo Me Why" frameborder="0" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true"></iframe>
</div>

Official course files are in [Téo's GitHub repository](https://github.com/TeoMeWhy/curso-go-ds).

---

## Final thoughts

The course exceeded what I expected. For the final challenge, I built a [sticker album simulator](https://github.com/rafaeldiasgarcia/figurinhas_go) using goroutines and channels to run thousands of parallel simulations and find the average number of packs needed to complete an album.

If you are curious about Go, Téo's free course is an easy place to start.

<div class="text-center my-5">
    <a href="https://github.com/rafaeldiasgarcia/curso-go-ds" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-lg px-5 shadow-sm">
        View Repository on GitHub
    </a>
</div>

*"Simplicity is the ultimate sophistication."* (Leonardo da Vinci)
