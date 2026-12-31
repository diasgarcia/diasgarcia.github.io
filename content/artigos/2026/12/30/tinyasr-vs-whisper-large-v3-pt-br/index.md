---
title: "TinyASR vs Whisper large-v3 em português: teste real e integração no Thoth"
excerpt: "Testei o TinyASR (32,6 MB na CPU) contra o Whisper large-v3 (4,2 GB em CUDA) em uma reunião real de 19 minutos em PT-BR e coloquei os dois motores no Thoth v0.10.0."
date: "2026-12-30"
---

Desde a primeira versão, o [Thoth](https://thoth.diasgarcia.com/) só funcionava com o [`whisper.cpp`](https://github.com/ggml-org/whisper.cpp). No meu notebook com GPU NVIDIA de 6 GB, o modelo `ggml-large-v3.bin` transcreve bem português e inglês. Em máquinas sem placa dedicada, a história mudava. Antes de transcrever um único minuto, era preciso baixar o `whisper-cli`, bibliotecas nativas e até 2,9 GB de pesos.

Quando o Telegram publicou o [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) junto com uma biblioteca em [Rust](https://www.rust-lang.org/) puro ([`dkaraush/tinyasr`](https://github.com/dkaraush/tinyasr)), resolvi testar se ele dava conta do uso real do Thoth. Peguei uma reunião de 19 minutos do meu dia a dia, rodei os dois motores lado a lado e levei o resultado para a `v0.10.0` no [repositório do Thoth](https://github.com/diasgarcia/thoth).

---

## O que muda com o TinyASR

O TinyASR usa modelos Zipformer quantizados em INT4 que continuam quantizados na memória durante a inferência. Em vez de pedir GPU, ele roda kernels SIMD direto na CPU (AVX2 e AVX-512 em x86_64; NEON em ARM64).

Com isso, os três gargalos de instalação do `whisper.cpp` somem em notebooks comuns. A crate [`tinyasr`](https://crates.io/crates/tinyasr) compila embutida no binário do Thoth, sem subprocesso, sem DLL de CUDA e sem arquivos temporários em disco. O pacote multilíngue `en-es-it-pt.tzf.gz` (inglês, espanhol, italiano e português no mesmo arquivo) pesa 30,71 MB e, somado ao [Silero VAD](https://github.com/snakers4/silero-vad) (`silero_vad.onnx.gz`, 1,85 MB), tudo ocupa 32,6 MB. Cada fala ainda sai com timestamp de início e fim para manter a junção cronológica entre microfone e chamada, e tanto o código quanto os pesos usam licença Apache-2.0, compatível com a `AGPL-3.0` do Thoth.

---

## Como montei o teste

Em vez de olhar apenas números de datasets limpos como FLEURS ou Common Voice, usei uma reunião técnica real gravada pelo próprio Thoth. São 19 minutos e 16 segundos em duas faixas separadas (`mic.wav` com 1.156,5 s e `system.wav` com 1.156,6 s), somando 38,5 minutos de áudio PCM16 mono 16 kHz decodificado com [FFmpeg](https://ffmpeg.org/).

A conversa é em português do Brasil, mas pula o tempo inteiro para termos de engenharia em inglês sobre bancos de dados, versionamento de schema, ORMs, contêineres e consumo de tokens. Rodei os dois motores na mesma máquina, um notebook com Intel Core i5-13450HX e NVIDIA GeForce RTX 3050 Laptop GPU (6 GB de VRAM):

- TinyASR com `en-es-it-pt.tzf.gz` e `silero_vad.onnx.gz`, modo `full-context` (`beam = 4`), idioma `pt`, rodando em 8 threads na CPU e sem GPU.
- Whisper `large-v3` via `whisper-cli.exe` com CUDA na RTX 3050, `ggml-large-v3.bin` (FP16) e `ggml-silero-v6.2.0.bin` (`--vad-speech-pad-ms 100`), idioma `pt`.

---

## Velocidade, disco e loops de repetição

O TinyASR na CPU terminou quase 7 vezes mais rápido que o Whisper `large-v3` na GPU dedicada. Em disco, ocupou 130 vezes menos espaço quando entram na conta o `whisper-cli.exe` e as DLLs de CUDA.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Benchmark real em 38,5 minutos de áudio (2 faixas × 19m16s): TinyASR em CPU vs Whisper large-v3 em CUDA
    </figcaption>
    <img src="2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/assets/benchmark-desempenho-pt.svg"
         alt="Gráfico comparando tempo de transcrição, velocidade em múltiplos de tempo real, espaço em disco e loops de alucinação entre TinyASR na CPU e Whisper large-v3 na RTX 3050"
         width="1280"
         height="720"
         class="img-fluid rounded shadow-sm">
</figure>

| Métrica | TinyASR (CPU, 8 threads) | Whisper `large-v3` (CUDA RTX 3050) | Diferença |
| --- | ---: | ---: | ---: |
| Tempo de carregamento | 0,17 s | ~2–4 s | ~15× menor |
| Tempo em `mic.wav` (19m16s) | 6,29 s (183,9× tempo real) | 30,74 s (37,6× tempo real) | 4,9× mais rápido |
| Tempo em `system.wav` (19m16s) | 8,68 s (133,3× tempo real) | 71,90 s (16,1× tempo real) | 8,3× mais rápido |
| Tempo total (38,5 min de áudio) | 14,97 s (154,5× tempo real) | 102,65 s (22,5× tempo real) | 6,9× mais rápido |
| Modelo + VAD em disco | 32,6 MB | 2.952,5 MB | 91× menor |
| Stack total em disco (com binários/DLLs) | 32,6 MB | 4.220,5 MB | 130× menor |
| Segmentos produzidos | 159 | 283 | Menos fragmentação |
| Loops de repetição (alucinação) | 0 | 2 (trechos repetidos 5× e 8×) | Sem loops |

Lendo o `raw.md` linha por linha, apareceram duas diferenças importantes além do tempo. Mesmo com o Silero VAD ligado, o Whisper `large-v3` entrou em dois loops curtos na faixa da chamada. Ele repetiu uma frase sobre *SQL ANSI* cinco vezes seguidas e outra sobre *deploy em contêiner* oito vezes. O TinyASR não entrou em nenhum loop e ainda agrupou a gravação em 159 segmentos pontuados, contra 283 trechos bem mais picados do Whisper.

---

## Precisão em português com jargão técnico

Para não medir qualidade no olhômetro, listei 30 termos técnicos em inglês falados na reunião (`tokens`, `prompts`, `bug`, `cache`, `insight`, `COBOL`, `Rust`, `React`, `Liquibase`, `ORM`, `migrations`, `Prisma`, `.NET`, `EF Core`, `Code First`, `annotation`, `SQL ANSI`, `rollback`, `Postgres`, `SQL Server`, `Oracle`, `Clean Code`, `DevOps`, `Node`, `Java`, `Flyway`, `JPA`, `Hibernate`, `CRUD` e `stack`) e conferi quantos saíram corretos em cada transcrição.

O Whisper `large-v3` acertou ao menos uma ocorrência de 29 dos 30 termos (96,7%) e errou `cache` em todas as menções (escreveu *"cash"* e *"cachê"*). O TinyASR acertou 22 de 30 (73,3%).

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Relação entre tempo total (ms), taxa de acerto em 30 termos técnicos e espaço em disco
    </figcaption>
    <img src="2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/assets/velocidade-vs-acerto-pt.svg"
         alt="Gráfico X-Y de bolhas comparando TinyASR (14.970 ms, 73,3% de acerto, bolha de 32,6 MB) e Whisper large-v3 (102.650 ms, 96,7% de acerto, bolha de 4,2 GB)"
         width="960"
         height="540"
         class="img-fluid rounded shadow-sm">
</figure>

No português falado do dia a dia, o TinyASR segurou bem o sentido das frases e acertou quase todas as ferramentas citadas (`Liquibase`, `DevOps`, `Prisma`, `Flyway`, `ORM`, `React`, `Rust`, `Oracle`, `SQL Server`, `Code First`, `cache`, `tokens`, `CRUD` e `JPA`). Em várias passagens, ele grafou `Liquibase` certo enquanto o Whisper insistiu em *"leak base"*.

Já nos 8 termos em que errou, quase sempre siglas curtas ou nomes ditos rápido sob compressão de voz, o modelo FP16 de 2,88 GB do Whisper abriu folga clara sobre o modelo INT4 de 30 MB:

| Termo falado | Whisper `large-v3` (FP16) | TinyASR `en-es-it-pt` (INT4) |
| --- | --- | --- |
| `Liquibase` | *"leak base"* (maioria das ocorrências) | `Liquibase` / *"LickBase"* |
| `SQL ANSI` | `SQL ANSI` | *"SPLANC"* / *"âncias KL"* |
| `Postgres` | `Postgres` | *"posts"* / *"posters"* |
| `Hibernate` | `Hibernate` | *"Hiberdade"* |
| `.NET` / `EF Core` | `.NET` / `EF, Core` | *"docNet"* / *"OF, Core"* |
| `COBOL` | `COBOL` | *"cobola"* |

Os dois perfis se complementam. Quando o objetivo é gerar notas no [Obsidian](https://obsidian.md/) passando o texto por um LLM ([Ollama](https://ollama.com/) ou API externa), o TinyASR entrega contexto suficiente e termina em 15 segundos. Quando a reunião precisa de siglas raras transcritas ao pé da letra no arquivo bruto, o Whisper `large-v3` na GPU continua mais seguro.

### Por que o gráfico oficial mostra o oposto

No gráfico divulgado no [post de Pavel Durov no X](https://x.com/durov/status/2137949554876313742), o Whisper `large-v3` aparece abaixo da linha do TinyASR, com cerca de uma vez e meia mais erros. À primeira vista, esse resultado parece contradizer o que medi na reunião.

Os números brutos do [benchmark oficial do TinyASR](https://dkaraush.github.io/tinyasr/benchmark.html) explicam o motivo. O gráfico junta 197 testes em 73 idiomas, e o Whisper `large-v3` despenca em línguas de baixo recurso como birmanês (149,18% de WER contra 1,77% do TinyASR), laociano (117,58% contra 5,62%) e basquir (101,75% contra 6,26%). No placar agregado, o TinyASR vence 141 das 197 comparações e empurra a média do Whisper para baixo.

Quando o filtro fica só em português na própria tabela do Telegram, o resultado bate com o meu teste. O Whisper `large-v3` erra menos em três dos quatro datasets avaliados: FLEURS (3,36% de WER contra 6,53% do TinyASR), Common Voice 27 (6,64% contra 9,15%) e MLS (6,63% contra 10,54%). O TinyASR fica à frente apenas no Common Voice 17 (9,08% contra 9,95%), onde o CER alto do Whisper (7,49% contra 3,47%) repete o mesmo padrão de alucinação em clipes pontuais que apareceu na gravação.

O Telegram liberou o TinyASR em um único porte de arquitetura, com 30 MB a 38 MB por pacote de idiomas em INT4 e os checkpoints correspondentes em `float32` para ajuste fino. Não há uma variante maior do modelo para disputar precisão máxima em reuniões densas em siglas técnicas em inglês.

---

## Como os dois motores entraram no Thoth `v0.10.0`

Em vez de trocar o `whisper.cpp` pelo TinyASR, coloquei o TinyASR como segundo backend nativo no Thoth e reaproveitei a detecção de GPU que já escolhe o modelo local do Ollama.

Em `src/config/hardware.rs`, a função `recommended_transcription_engine(gpu)` define a recomendação inicial pela VRAM encontrada:

| Hardware detectado | Motor recomendado | Download no Express Setup |
| --- | --- | --- |
| Sem GPU ou menos de 3 GB de VRAM | TinyASR (`en-es-it-pt.tzf.gz` + VAD) | 32,6 MB (pula `whisper-cli`) |
| 3 GB a 5 GB de VRAM | Whisper.cpp (`ggml-large-v3-q5_0.bin`) | ~2,3 GB (modelo Q5 + binário) |
| 6 GB ou mais de VRAM (CUDA / Metal) | Whisper.cpp (`ggml-large-v3.bin` FP16) | ~4,2 GB (modelo FP16 + binário) |

A regra só sugere o padrão inicial. No *Custom Setup* e no menu `thoth config`, qualquer pessoa escolhe ou baixa o motor que preferir, independentemente da placa. Arquivos de configuração antigos sem o campo `transcription_engine` continuam usando `whisper` sem exigir migração.

Como a transcrição já estava atrás da trait `Transcriber` em `src/transcribe/mod.rs`, o adapter `src/transcribe/tinyasr.rs` entrou sem mexer em `process`, `import` ou `reprocess --full`. Ele guarda os pesos em `OnceLock<Models>` para carregar o modelo uma única vez entre `mic.wav` e `system.wav` e lê arquivos `.tzf` ou `.tzf.gz` direto via [`flate2`](https://crates.io/crates/flate2).

Antes de colocar a dependência no `Cargo.toml`, olhei o repositório Git `dkaraush/tinyasr` e escapei de uma dor de cabeça no CI. O histórico dele tem mais de 2 GB de arquivos de demonstração web e benchmarks versionados, o que travaria builds no [GitHub Actions](https://github.com/features/actions). A crate `0.1.0` publicada no `crates.io` já suporta os formatos `TZF1` a `TZF7` e o Silero VAD v5/v6 sem nenhuma dependência transitiva.

---

## O que ficou do teste

Áudio real mostra falhas que tabela de WER esconde, como loops de repetição e trocas rápidas entre português e termos em inglês.

Sair de uma stack CUDA de 4,2 GB para 32,6 MB em Rust puro muda o peso de instalar o Thoth (também disponível via [`npx @diasgarcia/thoth`](https://www.npmjs.com/package/@diasgarcia/thoth)) em notebooks sem placa dedicada. E recomendar o motor sem travar a escolha resolve os dois lados. Quem tem GPU dedicada pode manter o Whisper `large-v3` em reuniões cheias de sigla ou trocar para o TinyASR quando quiser velocidade.
