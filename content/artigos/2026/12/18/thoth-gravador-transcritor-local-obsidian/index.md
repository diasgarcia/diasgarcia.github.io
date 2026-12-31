---
title: "Thoth: gravador dual-track e transcritor local em Rust para Obsidian"
excerpt: "Por que construí uma CLI e TUI local-first em Rust que grava microfone e áudio do sistema separados, transcreve com whisper.cpp + Silero VAD e gera notas prontas para o Obsidian."
date: "2026-12-18"
---

Eu queria gravar reuniões técnicas e notas de voz, transcrever tudo com alta precisão em português e inglês e salvar o resumo já organizado no meu vault do [Obsidian](https://obsidian.md/). As opções comerciais colocavam um bot visível na chamada ou enviavam o áudio bruto da conversa para servidores de terceiros.

Criei o [Thoth](https://thoth.diasgarcia.com/) para resolver esse fluxo de forma local-first. Ele é um binário nativo escrito em [Rust](https://www.rust-lang.org/) (Edition 2024), com interface de linha de comando e painel interativo no terminal (TUI). O código-fonte fica no [repositório do Thoth no GitHub](https://github.com/diasgarcia/thoth).

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Painel interativo (Control Center) do Thoth no terminal
    </figcaption>
    <img src="2026/12/18/thoth-gravador-transcritor-local-obsidian/assets/thoth-control-center.webp"
         alt="Terminal exibindo o Control Center do Thoth com a arte ASCII do pássaro íbis à esquerda e o menu de gravação, fila, status e configuração à direita"
         width="1113"
         height="626"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Por que escolhi Rust em vez de Python

Minha primeira ideia seria juntar Python, [`faster-whisper`](https://github.com/SYSTRAN/faster-whisper) e [PyTorch](https://pytorch.org/). Descartei essa stack logo no começo porque ela exige de 3 GB a 5 GB de ambiente, quebra facilmente com versões de CUDA e dificulta a instalação em máquinas de outros usuários.

Com Rust, o Thoth entrega um binário único pequeno, distribuído via GitHub Releases e também instalável por `npx` ([`@diasgarcia/thoth`](https://www.npmjs.com/package/@diasgarcia/thoth)) em Windows, Linux e macOS Apple Silicon. A base de código segue arquitetura *Ports & Adapters*, separando adaptação de sistema operacional (`platform`), captura (`audio`), transcrição (`transcribe`), síntese (`llm`), escrita de notas (`vault`) e interface (`ui`).

---

## Gravação dual-track sem diarização frágil

Identificar quem falou cada frase depois de misturar todo o áudio em uma faixa só costuma falhar. Cheguei a testar diarização local com modelos ONNX, mas descartei a abordagem: o custo de configuração era alto e os rótulos erravam com frequência em chamadas longas.

A solução mais confiável foi gravar **duas faixas separadas** em 16 kHz mono PCM16:

- **`mic.wav`:** apenas a voz do dono da nota.
- **`system.wav`:** apenas o áudio remoto da chamada (*loopback*).

Cada sistema operacional usa sua API nativa: WASAPI com reamostragem `rubato` e preenchimento de silêncios acima de 80 ms no Windows; [PipeWire](https://pipewire.org/)/PulseAudio no Linux; CoreAudio Process Taps no macOS 14.2+. Opcionalmente, o Thoth arquiva o áudio comprimido em Opus (`.ogg` a 48 kbps) para permitir reprocessar a reunião depois sem guardar arquivos WAV gigantes.

---

## Transcrição local com `whisper.cpp` e Silero VAD

Para transcrever, o Thoth aciona o `whisper-cli` ([`whisper.cpp`](https://github.com/ggml-org/whisper.cpp)) combinado com o [**Silero VAD**](https://github.com/snakers4/silero-vad) (`ggml-silero-v6.2.0.bin`). O filtro de atividade de voz (VAD) corta trechos de silêncio antes do Whisper e elimina as alucinações clássicas de frases repetidas em pausas longas.

O próprio aplicativo detecta a GPU disponível e escolhe o perfil de modelo adequado para o hardware:

- **GPU com 6 GB ou mais de VRAM** (como minha RTX 3050): usa `ggml-large-v3.bin` em FP16 (2,88 GB).
- **GPU entre 3 GB e 5 GB:** usa `large-v3-q5_0`.
- **Somente CPU:** usa `large-v3-turbo-q5_0`.

Isso mantém boa precisão em português sem estourar memória de vídeo nem exigir configuração manual de parâmetros.

---

## Síntese com Map-Reduce e notas prontas para o Obsidian

Depois da transcrição, o Thoth envia o texto separado por faixa (`dono` vs `Call`) para um LLM local via [**Ollama**](https://ollama.com/) (que ele inicia e encerra automaticamente pelo `Drop` do Rust) ou para uma API compatível com OpenAI (DeepSeek, OpenAI ou Groq).

Reuniões de uma hora passam facilmente do limite útil de contexto de modelos locais pequenos. Em testes na minha GPU de 6 GB, usar `num_ctx: 16384` no Ollama vazava camadas para a RAM principal e fazia o `qwen2.5:7b` entrar em loop. Resolvi o problema fixando `num_ctx: 8192` e implementando **Map-Reduce automático**:

- Acima de 14 mil caracteres no Ollama (ou 80 mil em APIs externas), o Thoth divide a transcrição em blocos, resume cada parte e depois consolida tudo em uma nota final coerente.
- Em APIs de raciocínio, o cliente HTTP (`ureq` + `rustls`) omite `max_tokens` para evitar truncar respostas que retornam `reasoning_content`.

Cada reunião gera uma pasta `YYYY/MM/DD/rec-YYYYMMDD_HHMMSS/` com dois arquivos:

- **`raw.md`:** transcrição integral com timestamps e identificação de faixa.
- **`YYYY-MM-DD - <Título>.md`:** nota estruturada com bloco `> [!summary]`, lista de tópicos, `## Próximos Passos` com caixas `- [ ]` apenas para tarefas do dono da nota e `## Aguardando` (sem checkbox) para pendências de terceiros.

Dar um nome único para cada resumo evita centenas de arquivos chamados `summary.md` no Graph View do Obsidian. Um índice local (`.thoth-index.toml`) também reaproveita tags existentes e valida `[[wikilinks]]` entre notas relacionadas.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Graph View no Obsidian gerado com notas, tags e wikilinks validados pelo Thoth
    </figcaption>
    <img src="2026/12/18/thoth-gravador-transcritor-local-obsidian/assets/thoth-obsidian-graph.webp"
         alt="Obsidian Graph View mostrando dezenas de notas de reuniões conectadas por wikilinks e vinculadas às suas respectivas transcrições raw"
         width="1323"
         height="1031"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Interface de terminal e documentação

Para uso diário sem decorar flags, construí uma TUI cross-platform em [`crossterm`](https://github.com/crossterm-rs/crossterm) com layout fixo de duas colunas por 30 linhas. Ela mostra o cronômetro ao vivo durante a gravação, processa a fila de transcrições pendentes, edita configurações com salvamento imediato e inclui um desinstalador interativo que preserva o vault do Obsidian por padrão.

A documentação completa roda em [mdBook](https://rust-lang.github.io/mdBook/) publicada em [thoth.diasgarcia.com](https://thoth.diasgarcia.com/), com guia de instalação, configuração de modelos e referência de comandos.

---

## O que aprendi construindo o Thoth

Resolver o problema já na captura simplifica todo o resto. Gravar microfone e áudio do sistema em duas faixas separadas resolveu a atribuição de tarefas melhor do que qualquer modelo extra de diarização.

Hardware doméstico também impõe limites que não dá para ignorar. Ajustar `num_ctx`, escolher a quantização pela VRAM e quebrar transcrições longas com Map-Reduce tirou o projeto da fase de protótipo instável e tornou o uso diário confiável. No fim, empacotar binários pré-compilados com instalador simples e documentação clara pesou tanto na adoção quanto o próprio pipeline de áudio e transcrição.
