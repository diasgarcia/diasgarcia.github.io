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

Thoth is a native Rust binary structured around Ports & Adapters. It records microphone input and system loopback audio on two separate tracks via WASAPI, PipeWire, or CoreAudio.

Two local transcription engines come built in. Pure-Rust TinyASR INT4 runs on CPU, while `whisper.cpp` uses GPU acceleration (CUDA or Metal) paired with Silero VAD. A Map-Reduce pass then writes the Obsidian Markdown note through Ollama or an OpenAI-compatible API.

```bash
npx @diasgarcia/thoth
```

## Key highlights

- Native dual-track recording with no meeting bot, keeping your voice separate from call audio.
- Both TinyASR (32.6 MB on CPU, 15s for 38.5 min) and `whisper.cpp` (CUDA/Metal GPU) built in.
- Obsidian-ready Markdown notes with local Ollama or optional remote Map-Reduce summaries.
- Cross-platform releases on GitHub and `npx @diasgarcia/thoth`.
