---
context: "CLI + TUI em Rust · Open-source"
articles:
  - tinyasr-vs-whisper-large-v3-pt-br
  - thoth-gravador-transcritor-local-obsidian
---

<figure>
  <img
    src="assets/thoth-control-center.webp"
    alt="Painel TUI do Thoth exibindo dispositivos de microfone, loopback do sistema, pasta do cofre Obsidian e ações de gravação"
    width="1113"
    height="626"
  >
  <figcaption>Control Center em TUI do Thoth para iniciar gravações em duas faixas e processar a fila local.</figcaption>
</figure>

## Por que criei

Bots de reunião na nuvem entram na chamada como participante extra e sobem conversas de trabalho para servidores de terceiros. Além disso, raramente entregam notas limpas organizadas no meu cofre do Obsidian.

## Como funciona

O Thoth é um binário nativo em Rust organizado em Ports & Adapters. Ele captura microfone e áudio do sistema em duas faixas separadas via WASAPI, PipeWire ou CoreAudio.

Na transcrição, oferece dois motores locais. O TinyASR INT4 roda em Rust puro na CPU, enquanto o `whisper.cpp` usa GPU (CUDA ou Metal) junto com o Silero VAD. Depois, um pipeline Map-Reduce gera a nota em Markdown usando Ollama ou uma API compatível.

```bash
npx @diasgarcia/thoth
```

## Pontos principais

- Gravação em duas faixas sem bot na chamada, separando sua voz do áudio dos demais participantes.
- TinyASR (32,6 MB na CPU, 15s para 38,5 min) e `whisper.cpp` (GPU CUDA/Metal) no mesmo binário.
- Notas em Markdown prontas para o Obsidian, com resumo local via Ollama ou API opcional.
- Distribuição multiplataforma no GitHub Releases e via `npx @diasgarcia/thoth`.
