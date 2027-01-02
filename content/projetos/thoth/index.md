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

O Thoth é um binário nativo em Rust (Edition 2024, licença GNU AGPL-3.0) organizado em Ports & Adapters, com TUI em `crossterm` e documentação em mdBook no Cloudflare Pages. Ele grava microfone e áudio do sistema em duas faixas separadas via WASAPI, PipeWire ou CoreAudio e arquiva áudio comprimido em Opus (`.ogg` a 48 kbps).

Na transcrição, oferece dois motores locais atrás da mesma trait `Transcriber`: TinyASR INT4 em Rust puro na CPU e `whisper.cpp` com Silero VAD na GPU (CUDA ou Metal). O setup detecta a VRAM da placa para sugerir o motor inicial sem travar a escolha manual. A distribuição publica binários pré-compilados no GitHub Releases e pacotes por sistema operacional no npm (`optionalDependencies`) via GitHub Actions OIDC (`--provenance`), sem token estático.

```bash
npx @diasgarcia/thoth
```

## Problemas reais resolvidos

Misturar microfone e chamada em uma faixa só obrigava a depender de diarização ONNX, que errava com frequência quem falou cada trecho. Gravar `mic.wav` e `system.wav` separados resolveu a atribuição já na captura, com reamostragem `rubato` e preenchimento de silêncios acima de 80 ms no Windows.

Em notebooks sem GPU dedicada, instalar `whisper.cpp` com CUDA exigia 4,2 GB em disco entre binários, DLLs e pesos. Integrar a crate `tinyasr` em Rust puro (evitando clonar o repositório Git de mais de 2 GB no CI) reduziu o download para 32,6 MB sem subprocesso externo. Em 38,5 minutos de reunião real em PT-BR, o TinyASR terminou na CPU em 14,97 segundos sem loops de repetição, contra 102,65 segundos do Whisper `large-v3` na RTX 3050 (que entrou em dois loops).

No uso diário no Windows e com LLMs, corrigi vários gargalos de produção. O `whisper-cli.exe` falhava com `exit code 11` em caminhos não-ASCII, então passei a gravar em `TempDir` com prefixo ASCII curto e filtrar o ruído de log do VAD. Modelos de raciocínio consumiam `max_tokens` no `reasoning_content` truncando o JSON final, e o Ollama em GPU de 6 GB travava em loop com `num_ctx: 16384`. Omiti `max_tokens` em APIs externas com retry compacto para respostas cortadas, fixei `num_ctx: 8192` e implementei resumo Map-Reduce acima de 14 mil caracteres no Ollama. No instalador e auto-update, tirei a dependência direta da API do GitHub (sujeita a HTTP 403) usando redirects `releases/latest` e fallback em cascata entre mirrors.

## Pontos principais

- Gravação em duas faixas sem bot na chamada, separando sua voz do áudio remoto.
- TinyASR (32,6 MB na CPU, 15s para 38,5 min) e `whisper.cpp` (GPU CUDA/Metal) atrás da mesma trait em Rust.
- Notas prontas para o Obsidian com resumo Map-Reduce via Ollama (encerrado no `Drop`) ou API externa e `[[wikilinks]]` validados.
- Distribuição multiplataforma via GitHub Releases e `npx @diasgarcia/thoth` com npm Trusted Publishing (OIDC).
