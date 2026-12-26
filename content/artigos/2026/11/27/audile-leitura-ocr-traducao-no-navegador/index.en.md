---
title: "Audile: client-side text-to-speech, local OCR, and offline translation in the browser"
excerpt: "Why I built a 100% client-side Angular 22 PWA with PaddleOCR ONNX, PDF.js, and Bergamot WASM — zero backend and zero file uploads."
date: "2026-11-27"
---

I wanted to listen to PDF excerpts, long articles, and book pages while studying. At university, UNIFIO gives students access to the [**Minha Biblioteca**](https://minhabiblioteca.com.br/) platform, but its built-in text-to-speech uses outdated robotic voices instead of the natural neural voices available today. Other tools required an account, uploaded private files to external servers, or broke when pasted text came from poorly formatted PDFs.

I built [Audile](https://audile.diasgarcia.com/) to solve these problems directly inside the browser. The app is a static [Angular 22](https://angular.dev/) PWA with no backend. All processing runs locally on the user's device. The source code is open in the [Audile GitHub repository](https://github.com/diasgarcia/audile).

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Audile main reader screen in dark mode, showing Plato's Phaedrus opening excerpt
    </figcaption>
    <img src="2026/11/27/audile-leitura-ocr-traducao-no-navegador/assets/audile-editor.webp"
         alt="Audile main screen in dark mode showing a minimalist text editor, word count, and playback controls in the bottom right corner"
         width="1200"
         height="740"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Why I chose a 100% client-side architecture

Study notes, contracts, and personal excerpts do not need to leave the reader's device. A backend server would add hosting costs, network latency, and privacy risk.

Modern browsers run WebAssembly, isolate heavy work in Web Workers, and store model weights in the Cache API. Users who only paste plain text load just the editor and speech engine. Heavy modules for PDF parsing, OCR, and translation download only when the user invokes them.

---

## Text cleanup and synchronized speech

Text copied from PDFs often contains line-break hyphens, ligatures (`ﬁ`, `ﬂ`), standalone page numbers, and broken columns. When a speech engine reads raw PDF text, cadence breaks down.

To fix this, I built a cleanup pipeline (`tratarTexto`) and a speech normalization step:

- **Structural cleanup:** removes control characters, rejoins hyphenated words across line breaks, replaces ligatures, drops isolated page numbers, and strips basic Markdown syntax.
- **Natural pronunciation:** expands common abbreviations, contextual Roman numerals, and era markers (`a.C.`, `d.C.`) without splitting sentences on periods.
- **Exact offset tracking:** every transformation maps back to original character offsets so word highlighting stays accurate.

The speech engine (`SpeechService`) uses the [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API). It splits text into segments up to 240 characters and pre-queues two utterances ahead. It also strips trailing single periods from utterances to avoid double pauses inserted by speech synthesizers.

During playback, the editor enables Focus Mode automatically through the [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API) (`::highlight(audile-frase)` and `::highlight(audile-leitura)`). This highlights the active sentence and underlines the current word without mutating DOM nodes, which keeps browser undo (`Ctrl + Z`) working.

I also marked the entire toolbar with `aria-hidden="true"` and removed visible text nodes from its buttons. That lets Microsoft Edge's built-in Read Aloud feature read only the document content instead of UI labels.

---

## Local OCR with PaddleOCR ONNX and on-demand PDFs

For book photos and screenshots, Audile lazy-loads [`onnxruntime-web`](https://onnxruntime.ai/docs/tutorials/web/) in WebAssembly inside a dedicated Web Worker (`ocr.worker.ts`). Inference never blocks the main thread.

It uses a single `latin` [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) model (`PP-OCRv3` detection + `PP-OCRv5` recognition, about 10 MB total). One model covers Portuguese, English, Spanish, French, German, and Italian without swapping files when switching languages. The app verifies a `SHA-256` checksum before caching weights in the Cache API, and releases ONNX sessions after 25 minutes of idle time.

Before running OCR, the user can crop and rotate multiple images in a queue. Preprocessing adapts to the input type:

- **Clean light or dark screenshots:** keep original RGB channels intact so thin fonts stay sharp.
- **Photos of physical pages:** apply flat-field lighting normalization and band-based curve alignment.

For `.pdf` files, the app lazy-loads [`pdfjs-dist`](https://mozilla.github.io/pdf.js/) with a page-range picker. Searchable PDFs extract text directly. Scanned PDFs fall back to local OCR automatically, capped at 20 pages per import to keep memory usage bounded.

---

## Offline translation with Bergamot WASM

In version `1.3.0`, I added offline translation inside the browser. I evaluated four options before choosing the engine:

1. **Browser `Translator` API:** still unsupported in Firefox and Safari.
2. **External APIs (DeepL or proxied LLMs):** break the serverless, private design and introduce quotas.
3. **`NLLB-200` in ONNX:** requires ~895 MB download and up to 3 GB of RAM, crashing mobile tabs.
4. **`TranslateGemma 4B`:** exceeds 2.5 GB and requires WebGPU.

I selected [**Bergamot**](https://browser.mt/) in WebAssembly, the same engine behind [Firefox Translations](https://mozilla.github.io/translations/). Each language pair uses 15–20 MB of storage, under 100 MB of RAM, and works offline in any browser.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Audile preferences drawer with local Bergamot WASM translation, voice picker, and language controls
    </figcaption>
    <img src="2026/11/27/audile-leitura-ocr-traducao-no-navegador/assets/audile-preferencias.webp"
         alt="Audile preferences popover open in the bottom right corner showing local translation from English to Portuguese, voice selector, and six reading languages"
         width="1200"
         height="740"
         class="img-fluid rounded shadow-sm">
</figure>

Models download on demand from a pinned [Hugging Face](https://huggingface.co/) commit and persist in the Cache API. When no direct model exists for a pair, the service pivots automatically through English. I intentionally omitted automatic language detection: selecting source and target explicitly prevents misfires on short or mixed-language excerpts. After translation completes, the editor replaces the text while keeping `Ctrl + Z`, and the speech engine switches its voice to the target language.

---

## Engineering, testing, and deployment

Audile runs on Angular 22 with standalone components, `OnPush`, signals, and browser APIs wrapped in `InjectionToken` providers (`WINDOW_TOKEN`, `LOCAL_STORAGE_TOKEN`, `SPEECH_SYNTHESIS_TOKEN`, and OCR loaders). Isolating browser globals makes every module unit-testable without a full browser.

The CI pipeline enforces **100% per-file [Vitest](https://vitest.dev/) coverage**, runs [SonarQube Cloud](https://www.sonarsource.com/products/sonarcloud/) analysis, and deploys the static bundle to [Cloudflare Pages](https://pages.cloudflare.com/). HTTP headers in `public/_headers` configure CSP for `'wasm-unsafe-eval'`, `blob:` workers, camera access, and Hugging Face model downloads, while serving `sw.js` with `no-cache` so PWA updates apply cleanly.

---

## Key takeaways

- **Lazy loading defines real-world speed:** keeping OCR, PDF, and translation outside the initial bundle keeps startup fast on mobile networks.
- **Browsers can run practical local AI today:** compact, well-tuned models (PaddleOCR + Bergamot) deliver full privacy without requiring a GPU.
- **Small reading details matter most:** removing double pauses on periods, preserving `Ctrl + Z`, and isolating toolbar markup from Edge Read Aloud improved daily usability more than any visual effect.
