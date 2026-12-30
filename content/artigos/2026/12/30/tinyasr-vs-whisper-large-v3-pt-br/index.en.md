---
title: "TinyASR vs Whisper large-v3 in Portuguese: real test and Thoth integration"
excerpt: "I tested TinyASR (32.6 MB on CPU) against Whisper large-v3 (4.2 GB on CUDA) on a real 19-minute technical meeting in Brazilian Portuguese and integrated both engines into Thoth v0.10.0."
date: "2026-12-30"
---

From its first release, [Thoth](https://thoth.diasgarcia.com/) relied only on [`whisper.cpp`](https://github.com/ggml-org/whisper.cpp). On my machine with a 6 GB NVIDIA GPU, `ggml-large-v3.bin` works well in Portuguese and English. The problem showed up on laptops without a dedicated GPU: before transcribing the first minute, the user had to download `whisper-cli`, native libraries, and up to 2.9 GB of model weights.

When Telegram released [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) with a pure-[Rust](https://www.rust-lang.org/) library ([`dkaraush/tinyasr`](https://github.com/dkaraush/tinyasr)), I wanted to measure whether it could handle real Thoth workloads. I took a 19-minute meeting from my own workflow, ran both engines side by side, and shipped the result in `v0.10.0` of the [Thoth repository](https://github.com/diasgarcia/thoth).

---

## What changes with TinyASR

TinyASR uses INT4-quantized Zipformer models that stay quantized in memory during inference. Instead of requiring a GPU, it runs SIMD kernels directly on the CPU (AVX2 and AVX-512 on x86_64; NEON on ARM64).

In practice, it removes the three setup issues `whisper.cpp` had on standard laptops:

- **Embedded build:** the [`tinyasr`](https://crates.io/crates/tinyasr) crate compiles directly into the Thoth binary, with no subprocess, no CUDA DLLs, and no temporary files on disk.
- **Small footprint:** the multilingual `en-es-it-pt.tzf.gz` pack (English, Spanish, Italian, and Portuguese in one file) is 30.71 MB. Combined with [Silero VAD](https://github.com/snakers4/silero-vad) (`silero_vad.onnx.gz`, 1.85 MB), everything takes 32.6 MB.
- **Timestamps and license:** each utterance includes start and end times, preserving the chronological merge between microphone and call tracks, and both code and weights use Apache-2.0, compatible with Thoth's `AGPL-3.0` license.

---

## Testing on a real meeting

Instead of relying on clean academic datasets like FLEURS or Common Voice, I used a real technical meeting recorded by Thoth: 19 minutes and 16 seconds across two separate tracks (`mic.wav` at 1,156.5 s and `system.wav` at 1,156.6 s), totaling 38.5 minutes of 16 kHz mono PCM16 audio decoded with [FFmpeg](https://ffmpeg.org/).

The conversation is in Brazilian Portuguese with constant switches to English engineering terms (databases, schema versioning, ORMs, containers, and token usage). I ran both engines on the same machine — a laptop with an Intel Core i5-13450HX and an NVIDIA GeForce RTX 3050 Laptop GPU (6 GB VRAM):

- **TinyASR:** `en-es-it-pt.tzf.gz` + `silero_vad.onnx.gz`, full-context mode (`beam = 4`), language `pt`, running on 8 CPU threads (no GPU).
- **Whisper `large-v3`:** `whisper-cli.exe` with CUDA on the RTX 3050, `ggml-large-v3.bin` (FP16), and `ggml-silero-v6.2.0.bin` (`--vad-speech-pad-ms 100`), language `pt`.

---

## Speed, disk space, and repetition loops

TinyASR ran on the CPU nearly 7 times faster than Whisper `large-v3` on the dedicated GPU and used 130 times less disk space once `whisper-cli.exe` and CUDA DLLs are included.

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

The table below lists the measurements collected on the same machine:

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

Reading `raw.md` line by line revealed two practical differences beyond runtime:

- **No repetition loops:** even with Silero VAD enabled, Whisper `large-v3` entered two short loops on the call track — repeating a sentence about *SQL ANSI* five times and another about *container deployment* eight times. TinyASR produced zero repetitions.
- **Less fragmentation:** TinyASR grouped the audio into 159 punctuated segments, compared to 283 shorter chunks from Whisper on the same recording.

---

## Accuracy in Portuguese with technical jargon

To measure accuracy loss without guessing, I listed 30 English engineering terms spoken during the call (`tokens`, `prompts`, `bug`, `cache`, `insight`, `COBOL`, `Rust`, `React`, `Liquibase`, `ORM`, `migrations`, `Prisma`, `.NET`, `EF Core`, `Code First`, `annotation`, `SQL ANSI`, `rollback`, `Postgres`, `SQL Server`, `Oracle`, `Clean Code`, `DevOps`, `Node`, `Java`, `Flyway`, `JPA`, `Hibernate`, `CRUD`, and `stack`) and checked how many appeared accurately in each transcript.

Whisper `large-v3` matched at least one occurrence of 29 out of 30 terms (96.7%), missing `cache` every time (transcribed as *"cash"* and *"cachê"*). TinyASR matched 22 out of 30 (73.3%). The chart below plots total transcription time in milliseconds, the hit rate across those 30 terms, and the disk footprint of each stack.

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

In everyday spoken Portuguese, TinyASR kept sentences coherent and recognized most of the tools mentioned (`Liquibase`, `DevOps`, `Prisma`, `Flyway`, `ORM`, `React`, `Rust`, `Oracle`, `SQL Server`, `Code First`, `cache`, `tokens`, `CRUD`, and `JPA`). In several places, it spelled `Liquibase` correctly where Whisper wrote *"leak base"*.

On the 8 terms it missed — mostly short acronyms or names spoken quickly over compressed call audio — Whisper's 2.88 GB FP16 model kept a clear lead over the 30 MB INT4 model:

| Spoken term | Whisper `large-v3` (FP16) | TinyASR `en-es-it-pt` (INT4) |
| --- | --- | --- |
| `Liquibase` | *"leak base"* (most occurrences) | `Liquibase` / *"LickBase"* |
| `SQL ANSI` | `SQL ANSI` | *"SPLANC"* / *"âncias KL"* |
| `Postgres` | `Postgres` | *"posts"* / *"posters"* |
| `Hibernate` | `Hibernate` | *"Hiberdade"* |
| `.NET` / `EF Core` | `.NET` / `EF, Core` | *"docNet"* / *"OF, Core"* |
| `COBOL` | `COBOL` | *"cobola"* |

In practice, the two profiles complement each other. When the goal is generating [Obsidian](https://obsidian.md/) summaries through an LLM ([Ollama](https://ollama.com/) or a cloud API), TinyASR gives enough context and finishes in 15 seconds. When a meeting depends on rare acronyms spelled verbatim in the raw transcript, Whisper `large-v3` on GPU remains the safer choice.

---

## How I integrated both engines into Thoth `v0.10.0`

Instead of replacing `whisper.cpp`, I added TinyASR as a second native backend in Thoth, reusing the GPU detection that already picks the local Ollama model.

In `src/config/hardware.rs`, `recommended_transcription_engine(gpu)` sets the default suggestion from detected VRAM:

| Detected hardware | Recommended engine | Express Setup download |
| --- | --- | --- |
| No GPU or under 3 GB VRAM | TinyASR (`en-es-it-pt.tzf.gz` + VAD) | 32.6 MB (skips `whisper-cli`) |
| 3 GB to 5 GB VRAM | Whisper.cpp (`ggml-large-v3-q5_0.bin`) | ~2.3 GB (Q5 model + binary) |
| 6 GB+ VRAM (CUDA / Metal) | Whisper.cpp (`ggml-large-v3.bin` FP16) | ~4.2 GB (FP16 model + binary) |

The rule only highlights the recommended default. In both Custom Setup and the `thoth config` menu, anyone can select or download either engine regardless of detected hardware. Existing config files without `transcription_engine` continue loading `whisper` with no migration needed.

Because transcription was already isolated behind the `Transcriber` trait in `src/transcribe/mod.rs`, the new `src/transcribe/tinyasr.rs` adapter fit in without changing `process`, `import`, or `reprocess --full`. It keeps loaded weights inside `OnceLock<Models>` so the model loads once across `mic.wav` and `system.wav`, and reads `.tzf` or `.tzf.gz` files directly with [`flate2`](https://crates.io/crates/flate2).

Before editing `Cargo.toml`, I checked the `dkaraush/tinyasr` Git repository and avoided a CI trap: its history holds more than 2 GB of versioned web demos and benchmarks, which would stall [GitHub Actions](https://github.com/features/actions) builds. The `0.1.0` crate on `crates.io` already supports `TZF1` through `TZF7` and Silero VAD v5/v6 with zero transitive dependencies.

---

## What I learned from the test

- **Real audio reveals failure modes clean benchmarks hide:** WER tables do not capture repetition loops or rapid switches between Portuguese and English jargon.
- **32.6 MB in pure Rust changes onboarding:** dropping from a 4.2 GB CUDA stack to a small CPU download makes Thoth (also runnable via [`npx @diasgarcia/thoth`](https://www.npmjs.com/package/@diasgarcia/thoth)) practical on laptops without a dedicated GPU.
- **Recommending works better than locking choices:** users with a dedicated GPU can keep Whisper `large-v3` for dense jargon or switch to TinyASR whenever speed matters most.
