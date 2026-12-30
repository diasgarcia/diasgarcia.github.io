---
title: "TinyASR vs Whisper large-v3 em português: teste real e integração no Thoth"
excerpt: "Testei o TinyASR (32,6 MB em CPU) contra o Whisper large-v3 (4,2 GB em CUDA) em uma reunião técnica real de 19 minutos em PT-BR e integrei os dois motores no Thoth v0.10.0."
date: "2026-12-30"
---

Desde a primeira versão, o [Thoth](https://thoth.diasgarcia.com/) dependia apenas do [`whisper.cpp`](https://github.com/ggml-org/whisper.cpp). Na minha máquina com GPU NVIDIA de 6 GB, o modelo `ggml-large-v3.bin` funciona bem em português e inglês. O problema aparecia em notebooks sem placa dedicada: antes de transcrever o primeiro minuto, o usuário precisava baixar o `whisper-cli`, bibliotecas nativas e até 2,9 GB de pesos.

Quando o Telegram liberou o [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) com uma biblioteca em [Rust](https://www.rust-lang.org/) puro ([`dkaraush/tinyasr`](https://github.com/dkaraush/tinyasr)), resolvi medir se ele aguentava o uso real do Thoth. Peguei uma reunião de 19 minutos gravada no meu dia a dia, rodei os dois motores lado a lado e levei a conclusão para a `v0.10.0` no [repositório do Thoth](https://github.com/diasgarcia/thoth).

---

## O que muda com o TinyASR

O TinyASR usa modelos Zipformer quantizados em INT4 que continuam quantizados na memória durante a inferência. Em vez de exigir GPU, ele executa kernels SIMD direto na CPU (AVX2 e AVX-512 em x86_64; NEON em ARM64).

Na prática, ele resolve os três atritos de instalação que o `whisper.cpp` tinha em máquinas comuns:

- **Compilação embutida:** a crate [`tinyasr`](https://crates.io/crates/tinyasr) entra direto no binário do Thoth, sem subprocesso, sem DLL de CUDA e sem arquivos temporários em disco.
- **Pacote leve:** o modelo multilíngue `en-es-it-pt.tzf.gz` (inglês, espanhol, italiano e português no mesmo arquivo) tem 30,71 MB. Somado ao [Silero VAD](https://github.com/snakers4/silero-vad) (`silero_vad.onnx.gz`, 1,85 MB), tudo ocupa 32,6 MB.
- **Timestamps e licença:** cada fala sai com marcação de início e fim, mantendo o merge entre microfone e chamada, e tanto o código quanto os pesos usam licença Apache-2.0, compatível com a `AGPL-3.0` do Thoth.

---

## O teste em uma reunião real

Em vez de confiar em números de datasets limpos como FLEURS ou Common Voice, usei uma reunião técnica real gravada pelo próprio Thoth: 19 minutos e 16 segundos em duas faixas separadas (`mic.wav` com 1.156,5 s e `system.wav` com 1.156,6 s), somando 38,5 minutos de áudio PCM16 mono 16 kHz decodificado com [FFmpeg](https://ffmpeg.org/).

A conversa é em português do Brasil com troca constante para termos de engenharia em inglês (bancos de dados, versionamento de schema, ORMs, contêineres e consumo de tokens). Rodei os dois motores na mesma máquina — um notebook com Intel Core i5-13450HX e NVIDIA GeForce RTX 3050 Laptop GPU (6 GB de VRAM):

- **TinyASR:** `en-es-it-pt.tzf.gz` + `silero_vad.onnx.gz`, modo `full-context` (`beam = 4`), idioma `pt`, rodando em 8 threads na CPU (sem GPU).
- **Whisper `large-v3`:** `whisper-cli.exe` com CUDA na RTX 3050, `ggml-large-v3.bin` (FP16) e `ggml-silero-v6.2.0.bin` (`--vad-speech-pad-ms 100`), idioma `pt`.

---

## Velocidade, disco e loops de repetição

O TinyASR rodou na CPU quase 7 vezes mais rápido do que o Whisper `large-v3` na GPU dedicada e ocupou 130 vezes menos espaço em disco quando contamos o binário `whisper-cli.exe` e as DLLs de CUDA.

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

A tabela abaixo reúne as medições coletadas na mesma máquina:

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

Olhando o `raw.md` linha por linha, apareceram duas diferenças relevantes além do tempo:

- **Sem loops de repetição:** mesmo com o Silero VAD ligado, o Whisper `large-v3` entrou em dois loops curtos na faixa da chamada — repetiu uma frase sobre *SQL ANSI* cinco vezes seguidas e outra sobre *deploy em contêiner* oito vezes seguidas. O TinyASR não gerou nenhuma repetição.
- **Menos fragmentação:** o TinyASR agrupou o áudio em 159 segmentos pontuados, contra 283 trechos mais curtos gerados pelo Whisper no mesmo arquivo.

---

## Precisão em português com jargão técnico

Para medir perda de precisão sem achismo, listei 30 termos técnicos em inglês falados na chamada (`tokens`, `prompts`, `bug`, `cache`, `insight`, `COBOL`, `Rust`, `React`, `Liquibase`, `ORM`, `migrations`, `Prisma`, `.NET`, `EF Core`, `Code First`, `annotation`, `SQL ANSI`, `rollback`, `Postgres`, `SQL Server`, `Oracle`, `Clean Code`, `DevOps`, `Node`, `Java`, `Flyway`, `JPA`, `Hibernate`, `CRUD` e `stack`) e conferi quantos saíram corretos em cada transcrição.

O Whisper `large-v3` acertou ao menos uma ocorrência de 29 dos 30 termos (96,7%), errando `cache` em todas as menções (transcrito como *"cash"* e *"cachê"*). O TinyASR acertou 22 de 30 (73,3%). O gráfico abaixo cruza o tempo total de transcrição em milissegundos, a taxa de acerto nesses 30 termos e o espaço em disco de cada stack.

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

No português falado do dia a dia, o TinyASR segurou bem o sentido das frases e acertou a maioria das ferramentas citadas (`Liquibase`, `DevOps`, `Prisma`, `Flyway`, `ORM`, `React`, `Rust`, `Oracle`, `SQL Server`, `Code First`, `cache`, `tokens`, `CRUD` e `JPA`). Em várias passagens, ele grafou `Liquibase` corretamente enquanto o Whisper escreveu *"leak base"*.

Nos 8 termos em que errou — quase sempre siglas curtas ou nomes ditos rápido sob compressão de voz —, o modelo FP16 de 2,88 GB do Whisper manteve folga clara sobre o modelo INT4 de 30 MB:

| Termo falado | Whisper `large-v3` (FP16) | TinyASR `en-es-it-pt` (INT4) |
| --- | --- | --- |
| `Liquibase` | *"leak base"* (maioria das ocorrências) | `Liquibase` / *"LickBase"* |
| `SQL ANSI` | `SQL ANSI` | *"SPLANC"* / *"âncias KL"* |
| `Postgres` | `Postgres` | *"posts"* / *"posters"* |
| `Hibernate` | `Hibernate` | *"Hiberdade"* |
| `.NET` / `EF Core` | `.NET` / `EF, Core` | *"docNet"* / *"OF, Core"* |
| `COBOL` | `COBOL` | *"cobola"* |

Na prática, os dois perfis se complementam. Quando o objetivo é gerar resumos no [Obsidian](https://obsidian.md/) passando o texto por um LLM ([Ollama](https://ollama.com/) ou API externa), o TinyASR entrega contexto suficiente e termina em 15 segundos. Quando a reunião depende de siglas raras transcritas ao pé da letra no arquivo bruto, o Whisper `large-v3` na GPU continua sendo a escolha mais segura.

---

## Como integrei os dois motores no Thoth `v0.10.0`

Em vez de substituir o `whisper.cpp`, adicionei o TinyASR como segundo backend nativo no Thoth, reutilizando a detecção de GPU que já escolhe o modelo local do Ollama.

Em `src/config/hardware.rs`, a função `recommended_transcription_engine(gpu)` define a sugestão inicial pela VRAM detectada:

| Hardware detectado | Motor recomendado | Download no Express Setup |
| --- | --- | --- |
| Sem GPU ou menos de 3 GB de VRAM | TinyASR (`en-es-it-pt.tzf.gz` + VAD) | 32,6 MB (pula `whisper-cli`) |
| 3 GB a 5 GB de VRAM | Whisper.cpp (`ggml-large-v3-q5_0.bin`) | ~2,3 GB (modelo Q5 + binário) |
| 6 GB ou mais de VRAM (CUDA / Metal) | Whisper.cpp (`ggml-large-v3.bin` FP16) | ~4,2 GB (modelo FP16 + binário) |

A regra só destaca o padrão recomendado. Tanto no *Custom Setup* quanto no menu `thoth config`, qualquer pessoa escolhe ou baixa o motor que preferir, independente da placa detectada. Configurações antigas sem o campo `transcription_engine` continuam usando `whisper` sem exigir migração.

Como a transcrição já ficava isolada atrás da trait `Transcriber` em `src/transcribe/mod.rs`, o adapter `src/transcribe/tinyasr.rs` entrou sem alterar `process`, `import` ou `reprocess --full`. Ele guarda os pesos em `OnceLock<Models>` para carregar o modelo uma única vez entre `mic.wav` e `system.wav` e lê arquivos `.tzf` ou `.tzf.gz` direto via [`flate2`](https://crates.io/crates/flate2).

Antes de adicionar a dependência no `Cargo.toml`, chequei o repositório Git `dkaraush/tinyasr` e evitei uma armadilha de CI: o histórico tem mais de 2 GB de arquivos de demonstração web e benchmarks versionados, o que travaria builds no [GitHub Actions](https://github.com/features/actions). A crate `0.1.0` publicada no `crates.io` já suporta os formatos `TZF1` a `TZF7` e o Silero VAD v5/v6 sem nenhuma dependência transitiva.

---

## O que aprendi com o teste

- **Áudio real expõe problemas que benchmark limpo esconde:** tabelas de WER não mostram loops de repetição nem trocas rápidas entre português e termos em inglês.
- **32,6 MB em Rust puro mudam a barreira de entrada:** sair de uma stack CUDA de 4,2 GB para um download pequeno na CPU torna o Thoth (também instalável via [`npx @diasgarcia/thoth`](https://www.npmjs.com/package/@diasgarcia/thoth)) prático em notebooks sem placa dedicada.
- **Recomendar funciona melhor do que travar:** quem tem GPU dedicada pode manter o Whisper `large-v3` para jargão denso ou alternar para o TinyASR quando quiser velocidade.
