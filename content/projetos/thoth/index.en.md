---
context: "Rust CLI + TUI · Open-source"
articles:
  - tinyasr-vs-whisper-large-v3-pt-br
  - thoth-gravador-transcritor-local-obsidian
---

<figure>
  <img
    src="assets/thoth-control-center.webp"
    alt="Thoth TUI control center displaying microphone device, system loopback, Obsidian vault path, and recording actions"
    width="1113"
    height="626"
  >
  <figcaption>Thoth TUI Control Center for launching dual-track recordings and processing the local transcription queue.</figcaption>
</figure>

## Why I built it

Cloud meeting bots join calls as an extra participant and upload work conversations to third-party servers. They also rarely produce clean notes structured for a local Obsidian vault.

## How it works

Thoth is a native Rust binary (Edition 2024, GNU AGPL-3.0) structured around Ports & Adapters, with a `crossterm` TUI and mdBook docs on Cloudflare Pages. It records microphone input and system loopback audio on two separate tracks via WASAPI, PipeWire, or CoreAudio and optionally archives compressed Opus audio (`.ogg` at 48 kbps).

Two local transcription engines sit behind the same `Transcriber` trait: pure-Rust TinyASR INT4 on CPU and `whisper.cpp` with Silero VAD on GPU (CUDA or Metal). Express Setup checks GPU VRAM to recommend a default engine while keeping manual choice open. Releases ship prebuilt binaries on GitHub Releases and OS-specific npm packages (`optionalDependencies`) published through GitHub Actions OIDC (`--provenance`) with no static npm token.

```bash
npx @diasgarcia/thoth
```

## Real engineering problems solved

Mixing mic and call audio into one track forced reliance on ONNX diarization, which frequently misattributed speakers on long calls. Recording separate `mic.wav` and `system.wav` tracks solved speaker separation at capture time, with `rubato` resampling and gap filling over 80 ms on Windows.

On laptops without a dedicated GPU, `whisper.cpp` plus CUDA binaries and weights required 4.2 GB on disk. Integrating the pure-Rust `tinyasr` crate (skipping the 2 GB+ upstream Git history in CI) cut the footprint to 32.6 MB with no external subprocess. On 38.5 minutes of real Portuguese meeting audio, TinyASR finished on CPU in 14.97 seconds with zero hallucination loops, versus 102.65 seconds for Whisper `large-v3` on an RTX 3050 (which hit two repetition loops).

Daily Windows and LLM runs exposed several production edge cases. `whisper-cli.exe` exited with code 11 on non-ASCII Windows paths, so output now writes into an isolated `TempDir` with a short ASCII prefix while filtering noisy VAD stderr lines. Reasoning models burned `max_tokens` inside `reasoning_content` and truncated JSON responses, while Ollama on a 6 GB GPU looped at `num_ctx: 16384`. I omitted `max_tokens` on remote APIs with compact retry on truncated output, pinned `num_ctx: 8192`, and added automatic Map-Reduce chunking above 14k characters on Ollama. For setup and self-updates, I removed primary reliance on rate-limited GitHub API calls using `releases/latest` redirects and cascaded mirrors.

## Key highlights

- Native dual-track recording with no meeting bot, keeping your voice separate from call audio.
- Both TinyASR (32.6 MB on CPU, 15s for 38.5 min) and `whisper.cpp` (CUDA/Metal GPU) behind one Rust trait.
- Obsidian-ready Markdown notes with Map-Reduce summaries via Ollama (cleaned up via Rust `Drop`) or remote APIs and validated `[[wikilinks]]`.
- Cross-platform GitHub Releases and `npx @diasgarcia/thoth` using npm Trusted Publishing (OIDC).
