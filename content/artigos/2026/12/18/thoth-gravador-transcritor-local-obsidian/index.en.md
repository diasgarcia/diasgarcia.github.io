---
title: "Thoth: a local-first dual-track recorder and transcriber in Rust for Obsidian"
excerpt: "Why I built a native Rust CLI and TUI that captures mic and system audio separately, transcribes with whisper.cpp + Silero VAD, and synthesizes structured Obsidian notes."
date: "2026-12-18"
---

I wanted to record technical meetings and voice notes, transcribe them accurately in Portuguese and English, and save structured summaries directly into my [Obsidian](https://obsidian.md/) vault. Commercial tools either invited a visible bot into every call or uploaded raw meeting audio to third-party servers.

I built [Thoth](https://thoth.diasgarcia.com/) to run the full pipeline locally. It is a native [Rust](https://www.rust-lang.org/) (Edition 2024) binary with both a CLI and an interactive terminal UI (TUI). The source code is open in the [Thoth GitHub repository](https://github.com/diasgarcia/thoth).

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Thoth interactive Control Center inside the terminal
    </figcaption>
    <img src="2026/12/18/thoth-gravador-transcritor-local-obsidian/assets/thoth-control-center.webp"
         alt="Terminal window showing the Thoth Control Center with the ASCII ibis banner on the left and recording, queue, status, and configuration menu on the right"
         width="1113"
         height="626"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Why I chose Rust over Python

My first instinct was to combine Python, [`faster-whisper`](https://github.com/SYSTRAN/faster-whisper), and [PyTorch](https://pytorch.org/). I rejected that stack early because it drags 3–5 GB of runtime packages, breaks frequently across CUDA setups, and slows down onboarding on another machine.

With Rust, Thoth ships as a compact native binary distributed through GitHub Releases and `npx` ([`@diasgarcia/thoth`](https://www.npmjs.com/package/@diasgarcia/thoth)) for Windows, Linux, and macOS Apple Silicon. The codebase follows a Ports & Adapters layout, isolating OS integration (`platform`), audio capture (`audio`), transcription (`transcribe`), summarization (`llm`), vault generation (`vault`), and terminal UI (`ui`).

---

## Dual-track capture instead of fragile diarization

Guessing who spoke after mixing everyone into one mono file fails easily. I tested local ONNX speaker diarization and removed it: setup was heavy and speaker labels drifted during long calls.

The reliable fix was recording **two separate 16 kHz mono PCM16 tracks**:

- **`mic.wav`:** only the note owner's voice.
- **`system.wav`:** only remote participants via system loopback.

Each platform uses its native audio stack: WASAPI with `rubato` resampling and gap-filling above 80 ms on Windows, [PipeWire](https://pipewire.org/)/PulseAudio on Linux, and CoreAudio Process Taps on macOS 14.2+. Optionally, Thoth archives compressed Opus audio (`.ogg` at 48 kbps) so you can reprocess meetings later without keeping huge WAV files.

---

## Local transcription with `whisper.cpp` and Silero VAD

For speech-to-text, Thoth runs `whisper-cli` ([`whisper.cpp`](https://github.com/ggml-org/whisper.cpp)) paired with [**Silero VAD**](https://github.com/snakers4/silero-vad) (`ggml-silero-v6.2.0.bin`). Voice Activity Detection strips silence before Whisper runs and prevents hallucinated repetitive phrases during pauses.

Thoth inspects the local GPU and selects an appropriate model profile automatically:

- **6 GB+ VRAM GPU** (such as my RTX 3050): uses `ggml-large-v3.bin` FP16 (2.88 GB).
- **3–5 GB VRAM GPU:** uses `large-v3-q5_0`.
- **CPU only:** uses `large-v3-turbo-q5_0`.

This keeps Portuguese and English accuracy high without exhausting VRAM or forcing manual tuning.

---

## Map-Reduce summarization and clean Obsidian vaults

After transcription, Thoth feeds the dual-track transcript (`owner` vs `Call`) to a local [**Ollama**](https://ollama.com/) server (auto-started and cleaned up via Rust's `Drop` trait) or any OpenAI-compatible API (DeepSeek, OpenAI, or Groq).

One-hour meetings easily exceed the stable context window of small local models. On my 6 GB GPU, setting `num_ctx: 16384` in Ollama spilled layers into system RAM and caused `qwen2.5:7b` to loop. I fixed this by locking `num_ctx: 8192` and adding automatic **Map-Reduce**:

- Above 14,000 characters on Ollama (or 80,000 on cloud APIs), Thoth splits the transcript into chunks, summarizes each chunk, and merges the parts into one final note.
- For reasoning APIs, the HTTP client (`ureq` + `rustls`) omits `max_tokens` so responses containing `reasoning_content` never truncate.

Each session writes a folder `YYYY/MM/DD/rec-YYYYMMDD_HHMMSS/` with two Markdown files:

- **`raw.md`:** full timestamped transcript labeled by track.
- **`YYYY-MM-DD - <Title>.md`:** structured summary with a `> [!summary]` callout, key topics, `## Next Steps` with `- [ ]` checkboxes strictly for the note owner's tasks, and `## Waiting On` without checkboxes for external follow-ups.

Using descriptive filenames avoids hundreds of duplicate `summary.md` nodes in Obsidian's Graph View. A local `.thoth-index.toml` index reuses existing tags and validates `[[wikilinks]]` across related notes.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Obsidian Graph View built from notes, tags, and validated wikilinks generated by Thoth
    </figcaption>
    <img src="2026/12/18/thoth-gravador-transcritor-local-obsidian/assets/thoth-obsidian-graph.webp"
         alt="Obsidian Graph View showing meeting notes connected by wikilinks and linked to their raw transcript files"
         width="1323"
         height="1031"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Terminal UI and documentation

For daily use without memorizing CLI flags, I built a cross-platform [`crossterm`](https://github.com/crossterm-rs/crossterm) TUI in a fixed 2-column × 30-row layout. It displays a live recording timer, processes queued sessions, edits config with instant save, and includes an interactive uninstaller that keeps the Obsidian vault safe by default.

Full documentation runs on [mdBook](https://rust-lang.github.io/mdBook/) at [thoth.diasgarcia.com](https://thoth.diasgarcia.com/), covering installation, model selection, and CLI commands.

---

## Key takeaways

Solving speaker attribution at capture time beats trying to fix it later. Recording mic and system audio on separate tracks handled task ownership far better than adding a diarization model.

Consumer hardware sets hard limits that shape the architecture. Capping `num_ctx`, picking quantization from VRAM, and adding Map-Reduce turned a fragile prototype into a tool I can rely on every day. Shipping prebuilt binaries, one-command setup, and clear documentation mattered just as much as the audio and LLM pipeline itself.
