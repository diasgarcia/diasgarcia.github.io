---
title: "Aprendendo Go com Téo Me Why"
excerpt: "Primeiras impressões do curso de Go do Téo Me Why: sintaxe, structs, tratamento de erros, goroutines, canais e tooling."
date: "2026-02-03"
---

Quando comecei o curso de Go do Téo, meu objetivo era entender por que a linguagem ficou tão popular em sistemas distribuídos e infraestrutura. Encontrei uma linguagem que junta a legibilidade do Python com a velocidade e a estrutura direta do C.

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://www.youtube.com/embed/videoseries?list=PLvlkVRRKOYFSV2F2JT2Ijd5_B461pl5yE" title="Curso Go do Téo Me Why" allowfullscreen></iframe>
</div>

O Téo traz uma didática prática. Sendo cientista de dados, ele ensina Go como uma ferramenta direta para resolver problemas reais. O curso é gratuito no YouTube e funciona bem para quem quer começar do zero na linguagem.

---

## Primeiras impressões

Logo nas primeiras aulas, Go passou a sensação de um Python compilado. A sintaxe é limpa e sem a verbosidade de linguagens como Java. Ao mesmo tempo, a estrutura do código lembra bastante C, o que para mim foi um ponto positivo.

Veja um exemplo simples de "Hello World" em Go:

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
```

Sem classes extras nem boilerplate.

---

## Curva de aprendizado

Como programo principalmente em Java, a transição para Go foi tranquila. A sintaxe enxuta e a falta de "magia" escondida facilitam entender o que o código faz. O curso tem cerca de 14 módulos, e terminei em aproximadamente duas semanas estudando algumas horas por dia.

A filosofia do Go de ter um caminho claro para cada tarefa ajudou bastante. Diferente do Java, onde existem várias formas de estruturar o mesmo problema, Go é mais direto. Para quem está aprendendo, isso evita travar escolhendo qual padrão seguir.

Os conceitos que exigiram mais atenção foram ponteiros, interfaces implícitas e o modelo de concorrência. Ponteiros são mais simples que em C, mas ainda pedem cuidado com `&` (endereço) e `*` (valor). Já as interfaces funcionam de forma implícita, sem declaração explícita como no Java. E goroutines com canais eram novidade para mim, mas o Téo explica o passo a passo com clareza.

No geral, quem já programa em outra linguagem pega Go rápido. Para quem começa do zero, também funciona bem por ser explícita.

---

## Performance e o atraso da primeira execução

Notei logo de cara um pequeno atraso na compilação da primeira vez que rodo um arquivo. Depois disso, as execuções seguintes ficam quase instantâneas.

Provavelmente vem do processo de compilação e cache do Go, mas como usei o GoLand, ainda quero testar direto no terminal para confirmar se a IDE influencia nisso. Para quem vem de linguagens interpretadas como Python, esse atraso inicial chama atenção, mas o ganho aparece na execução, que é muito rápida.

---

## Structs: orientação a objetos sem classes

Go não tem classes no modelo tradicional. Em vez disso, usa structs com métodos associados e tipos personalizados.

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

Criar tipos próprios em cima de `float64` traz segurança real. Se você tentar passar um `Celsius` onde a função espera `Fahrenheit`, o compilador barra na hora.

Para quem vem de herança de classes, a ideia de composição sobre herança muda o jeito de modelar. Você combina structs simples e define comportamentos com interfaces implícitas, deixando o código menos acoplado.

---

## Formatação automática com `gofmt`

O Go traz formatação automática pela ferramenta `gofmt`. O ponto que me incomodou foi o espaçamento em algumas expressões, que nem sempre bate com o que eu escolheria manualmente.

No exemplo de conversão de temperatura, repare na linha 16:

```go
package main

import "fmt"

type Altura float64 
type Peso float64   

type Celsius float64
type Fahrenheit float64

func IMC(h Altura, p Peso) float64 {
	return float64(p) / float64(h*h)
}

func CtoF(c Celsius) Fahrenheit {
	return Fahrenheit(float64(c)*9.0/5.0 + 32.0) // aqui!
}

func main() {

	alturaTeo := Altura(1.80)
	pesoTeo := Peso(70.34)

	res := float64(alturaTeo) + float64(pesoTeo)
	fmt.Println("altura + peso =", res)

	imc := IMC(alturaTeo, pesoTeo)
	fmt.Printf("IMC do Téo: %f\n", imc)

	c := Celsius(30)

	fNew := CtoF(c)
	fmt.Printf("%f C = %f F", c, fNew)

}
```

Na conversão `float64(c)*9.0/5.0 + 32.0`, o `gofmt` cola multiplicação e divisão sem espaço (`c*9.0/5.0`), mas separa a soma (` + 32.0`). Ele faz isso para destacar visualmente a precedência dos operadores.

Agora compare com este verificador de média:

```go
package main

import "fmt"

func main() {
    fmt.Println("=== Verificador de Média ===")
    fmt.Println("Digite as 3 notas:")

    var nota1, nota2, nota3 float64

    fmt.Print("Nota 1: ")
    fmt.Scanf("%f", &nota1)

    fmt.Print("Nota 2: ")
    fmt.Scanf("%f", &nota2)

    fmt.Print("Nota 3: ")
    fmt.Scanf("%f", &nota3)

    media := (nota1 + nota2 + nota3) / 3 // aqui!

    fmt.Printf("\nMédia: %.2f\n", media)

    if media >= 6.0 {
        fmt.Println("Aprovado! Parabéns!")
    } else {
        fmt.Printf("Reprovado. Faltaram %.2f pontos.\n", 6.0-media) // aqui!
    }
}
```

Na linha 20, a divisão fica com espaço: `(nota1 + nota2 + nota3) / 3`. Já no `else`, na linha 27, o `gofmt` junta tudo em `6.0-media`.

De primeira, esse critério não me pareceu intuitivo. Eu preferia manter um espaçamento uniforme para ler mais fácil. Por outro lado, o ganho em equipe é claro: toda base Go segue o mesmo estilo sem discussão sobre formatação.

---

## Gerenciamento de erros explícito

Go não tem `try/catch` nem exceções tradicionais. Funções que podem falhar retornam múltiplos valores, com o `error` por último.

```go
func dividir(a, b float64) (float64, error) {
    if b == 0 {
        return 0, fmt.Errorf("divisão por zero")
    }
    return a / b, nil
}

// Usando a função
resultado, err := dividir(10, 0)
if err != nil {
    log.Println("Erro:", err)
    return
}
fmt.Println("Resultado:", resultado)
```

No começo parece repetitivo escrever `if err != nil` toda hora. A vantagem é que você trata o erro na hora em que escreve a chamada, e a própria assinatura já avisa quais funções podem falhar.

---

## Goroutines: concorrência direto na linguagem

A parte que mais me chamou atenção no curso foi o módulo de concorrência. Goroutines são rotinas leves gerenciadas pelo runtime do Go. Basta colocar `go` antes da chamada de uma função para rodá-la em paralelo.

Veja este exemplo simples de padrão rítmico "Tum Tá":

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

Duas goroutines rodam juntas: uma imprime "Tum" a cada segundo e a outra imprime "Tá" a cada dois segundos.

### Canais para comunicar goroutines

Para trocar dados entre goroutines com segurança, Go oferece os canais (`chan`), que funcionam como tubos tipados de mensagens.

Um exemplo usando canal com buffer e sincronização via `sync.WaitGroup`:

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
		log.Println("Mensagem enviada! (ping)")
	}
	fmt.Println("Envio de Pinger Finalizado!!")
}

func ponger(c chan string, wg *sync.WaitGroup) {
	defer wg.Done()
	for i := 1; i <= 20; i++ {
		c <- "pong!"
		log.Println("Mensagem enviada! (pong)")
	}
	fmt.Println("Envio de Ponger Finalizado!!")
}

func printer(c chan string, wg *sync.WaitGroup) {
	defer wg.Done()
	for msg := range c {
		log.Println("Mensagem recebida!", msg)
		time.Sleep(time.Millisecond * 250)
	}
	log.Println("Todas mensagens retiradas do canal!")
}

func main() {
	wgSenders := sync.WaitGroup{}
	canal := make(chan string, 40) // canal com buffer de 40
	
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

Aqui implementamos o padrão producer-consumer: duas goroutines (`pinger` e `ponger`) produzem mensagens e uma terceira (`printer`) consome. O `sync.WaitGroup` espera todas terminarem antes de encerrar o programa. Com buffer de 40 mensagens, os produtores não travam esperando o consumidor.

---

## Ferramentas que já vêm instaladas

Uma surpresa boa foi o conjunto de ferramentas padrão do Go. Na instalação base você já recebe `go mod` para dependências, `go test` para testes sem precisar instalar framework externo, `go build` para gerar um único binário executável, `gofmt` para formatação e `go doc` para consultar documentação no terminal.

A compilação é muito rápida. O que leva minutos em projetos Java grandes compila em segundos no Go. No fim você copia um único executável e roda no servidor, sem precisar configurar `java -jar`, classpath ou runtime.

A biblioteca padrão já cobre servidores web, banco de dados e APIs REST. Quando precisa de algo externo, o `go get` instala sem atrito.

---

## Go, Java ou Python: quando usar cada uma?

Com o que vi até agora, minhas impressões sobre o ponto forte de cada linguagem ficaram assim:

**Go faz sentido para:**
- Microserviços e APIs REST onde performance conta bastante
- Ferramentas CLI distribuídas como binário único
- Serviços que lidam com muitas operações simultâneas
- Projetos que pedem velocidade sem a complexidade do C

**Java, pelo que vejo no estágio, é forte em:**
- Sistemas corporativos grandes e complexos
- Projetos mantidos por times grandes
- Aplicações com Spring Boot e muita documentação consolidada
- Integrações com sistemas legados já escritos em Java

**Python continua melhor para:**
- Ciência de dados, machine learning e análise estatística, por causa de bibliotecas como pandas, numpy e scikit-learn
- Scripts rápidos e automações do dia a dia
- Protótipos para validar uma ideia rápido

Para subir uma API ou serviço novo do zero, Go seria minha primeira opção hoje. Java segue firme no meu estágio, e Python continua sendo a escolha óbvia para dados e automações rápidas.

---

## Por que vale a pena aprender Go

Mesmo com a estranheza inicial do `gofmt`, cinco pontos me convenceram:

1. A linguagem é simples de ler e manter.
2. Entrega velocidade próxima de C sem exigir gerenciamento manual de memória.
3. Concorrência nativa com goroutines facilita muito código paralelo.
4. Empresas como Google, Uber, Docker e Kubernetes usam Go em infraestrutura pesada.
5. Compilação estática em um único binário simplifica o deploy.

---

## Slides e material do curso

A apresentação completa do curso tem os exemplos de código e exercícios:

<div class="ratio ratio-16x9 my-5 shadow-lg rounded overflow-hidden">
    <iframe src="https://docs.google.com/presentation/d/1A853kcKhvdhTrXK72xlufd5-wSVjg743HO0T1cuuvuc/embed?start=false&loop=false&delayms=3000" title="Slides do Curso de Go (Téo Me Why)" frameborder="0" allowfullscreen="true" mozallowfullscreen="true" webkitallowfullscreen="true"></iframe>
</div>

Todo o material oficial está no [repositório do Téo no GitHub](https://github.com/TeoMeWhy/curso-go-ds).

---

## Conclusão

O curso superou o que eu esperava. Comecei só por curiosidade e terminei com vontade real de usar Go em projetos próprios.

A linguagem tem pontos que incomodam no começo, como as regras rígidas do `gofmt` e a repetição do `if err != nil`. Ainda assim, o conjunto de simplicidade, velocidade e tooling nativo compensa bastante, tanto para quem está começando quanto para quem já programa e quer mexer com infraestrutura ou serviços concorrentes.

Como desafio final do curso, fiz um [simulador de álbum de figurinhas](https://github.com/rafaeldiasgarcia/figurinhas_go) que calcula quantos pacotes são necessários em média para completar um álbum. Usei goroutines e canais para rodar milhares de simulações em paralelo sem complicação.

Se você tinha curiosidade sobre Go, o curso gratuito do Téo é um ótimo ponto de partida.

<div class="text-center my-5">
    <a href="https://github.com/rafaeldiasgarcia/curso-go-ds" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-lg px-5 shadow-sm">
        Ver Repositório no GitHub
    </a>
</div>

*"Simplicidade é o último grau de sofisticação."* (Leonardo da Vinci)
