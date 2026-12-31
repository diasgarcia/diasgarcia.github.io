---
title: "TinyASR vs Whisper large-v3 in Portuguese: real test and Thoth integration"
excerpt: "I tested TinyASR (32.6 MB on CPU) against Whisper large-v3 (4.2 GB on CUDA) on a real 19-minute technical meeting in Brazilian Portuguese and shipped both engines in Thoth v0.10.0."
date: "2026-12-30"
---

From its first release, [Thoth](https://thoth.diasgarcia.com/) relied only on [`whisper.cpp`](https://github.com/ggml-org/whisper.cpp). On my laptop with a 6 GB NVIDIA GPU, `ggml-large-v3.bin` transcribes Portuguese and English well. On laptops without a dedicated GPU, setup was much heavier. Before transcribing the first minute, the user had to download `whisper-cli`, native libraries, and up to 2.9 GB of weights.

When Telegram released [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) with a pure-[Rust](https://www.rust-lang.org/) library ([`dkaraush/tinyasr`](https://github.com/dkaraush/tinyasr)), I wanted to test whether it held up under real Thoth workloads. I took a 19-minute meeting from my own workflow, ran both engines side by side, and shipped the result in `v0.10.0` of the [Thoth repository](https://github.com/diasgarcia/thoth).

---

## What changes with TinyASR

TinyASR uses INT4-quantized Zipformer models that stay quantized in memory during inference. Instead of asking for a GPU, it runs SIMD kernels directly on the CPU (AVX2 and AVX-512 on x86_64; NEON on ARM64).

That removes the three setup bottlenecks `whisper.cpp` had on standard laptops. The [`tinyasr`](https://crates.io/crates/tinyasr) crate compiles directly into the Thoth binary, with no subprocess, no CUDA DLLs, and no temporary files on disk. The multilingual `en-es-it-pt.tzf.gz` pack (English, Spanish, Italian, and Portuguese in one file) weighs 30.71 MB and, paired with [Silero VAD](https://github.com/snakers4/silero-vad) (`silero_vad.onnx.gz`, 1.85 MB), everything fits in 32.6 MB. Each utterance still carries start and end timestamps to keep the chronological merge between microphone and call tracks intact, and both code and weights use Apache-2.0, compatible with Thoth's `AGPL-3.0` license.

---

## How I ran the test

Instead of trusting clean benchmark datasets like FLEURS or Common Voice, I used a real technical meeting recorded by Thoth. It runs 19 minutes and 16 seconds across two separate tracks (`mic.wav` at 1,156.5 s and `system.wav` at 1,156.6 s), totaling 38.5 minutes of 16 kHz mono PCM16 audio decoded with [FFmpeg](https://ffmpeg.org/).

The conversation is in Brazilian Portuguese, switching constantly to English engineering terms about databases, schema versioning, ORMs, containers, and token usage. I ran both engines on the same laptop, an Intel Core i5-13450HX with an NVIDIA GeForce RTX 3050 Laptop GPU (6 GB VRAM):

- TinyASR with `en-es-it-pt.tzf.gz` and `silero_vad.onnx.gz`, full-context mode (`beam = 4`), language `pt`, running on 8 CPU threads with no GPU.
- Whisper `large-v3` through `whisper-cli.exe` with CUDA on the RTX 3050, `ggml-large-v3.bin` (FP16), and `ggml-silero-v6.2.0.bin` (`--vad-speech-pad-ms 100`), language `pt`.

---

## Speed, disk space, and repetition loops

TinyASR on the CPU finished nearly 7 times faster than Whisper `large-v3` on the dedicated GPU. On disk, it took 130 times less space once `whisper-cli.exe` and the CUDA DLLs are counted.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Real benchmark across 38.5 minutes of audio (2 tracks × 19m16s): TinyASR on CPU vs Whisper large-v3 on CUDA
    </figcaption>
    <img src="2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/assets/benchmark-performance-en.svg"
         alt="Chart comparing transcription time, realtime throughput, disk footprint, and hallucination loops between TinyASR on CPU and Whisper large-v3 on an RTX 3050"
         width="1280"
         height="720"
         class="img-fluid rounded shadow-sm">
</figure>

| Metric | TinyASR (CPU, 8 threads) | Whisper `large-v3` (CUDA RTX 3050) | Difference |
| --- | ---: | ---: | ---: |
| Model load time | 0.17 s | ~2–4 s | ~15× faster |
| `mic.wav` (19m16s) | 6.29 s (183.9× realtime) | 30.74 s (37.6× realtime) | 4.9× faster |
| `system.wav` (19m16s) | 8.68 s (133.3× realtime) | 71.90 s (16.1× realtime) | 8.3× faster |
| Total (38.5 min audio) | 14.97 s (154.5× realtime) | 102.65 s (22.5× realtime) | 6.9× faster |
| Model + VAD on disk | 32.6 MB | 2,952.5 MB | 91× smaller |
| Full stack on disk (with binaries/DLLs) | 32.6 MB | 4,220.5 MB | 130× smaller |
| Output segments | 159 | 283 | Less fragmentation |
| Repetition loops (hallucinations) | 0 | 2 (5× and 8× repeats) | No loops |

Reading `raw.md` line by line showed two practical differences beyond runtime. Even with Silero VAD enabled, Whisper `large-v3` fell into two short loops on the call track. It repeated a sentence about *SQL ANSI* five times in a row and another about *container deployment* eight times. TinyASR produced zero repetitions and grouped the recording into 159 punctuated segments, compared to 283 choppy chunks from Whisper.

---

## Accuracy in Portuguese with technical jargon

To measure accuracy loss without guessing, I listed 30 English engineering terms spoken during the call (`tokens`, `prompts`, `bug`, `cache`, `insight`, `COBOL`, `Rust`, `React`, `Liquibase`, `ORM`, `migrations`, `Prisma`, `.NET`, `EF Core`, `Code First`, `annotation`, `SQL ANSI`, `rollback`, `Postgres`, `SQL Server`, `Oracle`, `Clean Code`, `DevOps`, `Node`, `Java`, `Flyway`, `JPA`, `Hibernate`, `CRUD`, and `stack`) and checked how many came out right in each transcript.

Whisper `large-v3` matched at least one occurrence of 29 out of 30 terms (96.7%) and missed `cache` every time (writing *"cash"* and *"cachê"*). TinyASR matched 22 out of 30 (73.3%).

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Trade-off between total transcription time (ms), hit rate across 30 technical terms, and disk footprint
    </figcaption>
    <img src="2026/12/30/tinyasr-vs-whisper-large-v3-pt-br/assets/speed-vs-accuracy-en.svg"
         alt="XY bubble chart comparing TinyASR (14,970 ms, 73.3% hit rate, 32.6 MB bubble) and Whisper large-v3 (102,650 ms, 96.7% hit rate, 4.2 GB bubble)"
         width="960"
         height="540"
         class="img-fluid rounded shadow-sm">
</figure>

In everyday spoken Portuguese, TinyASR kept sentences coherent and recognized most of the tools mentioned (`Liquibase`, `DevOps`, `Prisma`, `Flyway`, `ORM`, `React`, `Rust`, `Oracle`, `SQL Server`, `Code First`, `cache`, `tokens`, `CRUD`, and `JPA`). In several places, it spelled `Liquibase` correctly where Whisper kept writing *"leak base"*.

On the 8 terms it missed, mostly short acronyms or names spoken quickly over compressed call audio, Whisper's 2.88 GB FP16 model kept a clear lead over the 30 MB INT4 model:

| Spoken term | Whisper `large-v3` (FP16) | TinyASR `en-es-it-pt` (INT4) |
| --- | --- | --- |
| `Liquibase` | *"leak base"* (most occurrences) | `Liquibase` / *"LickBase"* |
| `SQL ANSI` | `SQL ANSI` | *"SPLANC"* / *"âncias KL"* |
| `Postgres` | `Postgres` | *"posts"* / *"posters"* |
| `Hibernate` | `Hibernate` | *"Hiberdade"* |
| `.NET` / `EF Core` | `.NET` / `EF, Core` | *"docNet"* / *"OF, Core"* |
| `COBOL` | `COBOL` | *"cobola"* |

The two profiles complement each other. When the goal is generating [Obsidian](https://obsidian.md/) summaries through an LLM ([Ollama](https://ollama.com/) or a cloud API), TinyASR gives enough context and finishes in 15 seconds. When a meeting needs rare acronyms spelled verbatim in the raw transcript, Whisper `large-v3` on GPU remains safer.

### Why the launch chart shows the opposite

In the chart shared in [Pavel Durov's post on X](https://x.com/durov/status/2137949554876313742), Whisper `large-v3` sits below the TinyASR baseline, with roughly one and a half times as many errors. At first glance, that looks opposite to what my meeting test showed.

The raw numbers in the [official TinyASR benchmark](https://dkaraush.github.io/tinyasr/benchmark.html) explain the gap. The summary chart aggregates 197 test runs across 73 languages, and Whisper `large-v3` collapses on low-resource languages such as Burmese (149.18% WER vs 1.77% for TinyASR), Lao (117.58% vs 5.62%), and Bashkir (101.75% vs 6.26%). Across all 197 rows, TinyASR wins 141 comparisons and pulls Whisper's aggregate score down.

Filtering Telegram's own table to Portuguese matches my test closely. Whisper `large-v3` makes fewer errors on three of the four datasets: FLEURS (3.36% WER vs 6.53% for TinyASR), Common Voice 27 (6.64% vs 9.15%), and MLS (6.63% vs 10.54%). TinyASR comes ahead only on Common Voice 17 (9.08% vs 9.95%), where Whisper's high CER (7.49% vs 3.47%) points to the same isolated clip hallucinations I saw in the recording.

Telegram shipped TinyASR in a single model size, around 30 MB to 38 MB per INT4 language pack plus matching `float32` checkpoints for fine-tuning. There is no larger TinyASR tier to trade speed for higher accuracy on calls packed with English technical jargon.

---

## How both engines landed in Thoth `v0.10.0`

Instead of replacing `whisper.cpp`, I added TinyASR as a second native backend in Thoth and reused the GPU detection that already picks the local Ollama model.

In `src/config/hardware.rs`, `recommended_transcription_engine(gpu)` sets the initial suggestion from detected VRAM:

| Detected hardware | Recommended engine | Express Setup download |
| --- | --- | --- |
| No GPU or under 3 GB VRAM | TinyASR (`en-es-it-pt.tzf.gz` + VAD) | 32.6 MB (skips `whisper-cli`) |
| 3 GB to 5 GB VRAM | Whisper.cpp (`ggml-large-v3-q5_0.bin`) | ~2.3 GB (Q5 model + binary) |
| 6 GB+ VRAM (CUDA / Metal) | Whisper.cpp (`ggml-large-v3.bin` FP16) | ~4.2 GB (FP16 model + binary) |

The rule only suggests the default. In Custom Setup and the `thoth config` menu, anyone can choose or download either engine regardless of hardware. Existing config files without `transcription_engine` continue loading `whisper` with no migration needed.

Because transcription already sat behind the `Transcriber` trait in `src/transcribe/mod.rs`, the new `src/transcribe/tinyasr.rs` adapter fit in without touching `process`, `import`, or `reprocess --full`. It stores loaded weights inside `OnceLock<Models>` so the model loads once across `mic.wav` and `system.wav`, and reads `.tzf` or `.tzf.gz` files directly with [`flate2`](https://crates.io/crates/flate2).

Before adding the dependency to `Cargo.toml`, I checked the `dkaraush/tinyasr` Git repository and dodged a CI headache. Its history carries more than 2 GB of versioned web demos and benchmarks, which would stall [GitHub Actions](https://github.com/features/actions) builds. The `0.1.0` crate on `crates.io` already supports `TZF1` through `TZF7` and Silero VAD v5/v6 with zero transitive dependencies.

---

## What the test left clear

Real audio exposes failures that WER tables hide, including repetition loops and rapid switches between Portuguese and English jargon.

Going from a 4.2 GB CUDA stack to 32.6 MB in pure Rust changes how practical it is to install Thoth (also runnable via [`npx @diasgarcia/thoth`](https://www.npmjs.com/package/@diasgarcia/thoth)) on laptops without a dedicated GPU. Recommending an engine without locking the choice covers both sides. Anyone with a dedicated GPU can keep Whisper `large-v3` for acronym-heavy meetings or switch to TinyASR whenever speed matters most.
