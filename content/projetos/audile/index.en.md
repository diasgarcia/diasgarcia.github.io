---
context: "Client-side PWA · Open-source"
articles:
  - audile-leitura-ocr-traducao-no-navegador
---

<figure>
  <img
    src="assets/audile-reader.webp"
    alt="Audile two-column reader highlighting the active sentence, underlining the spoken word, and showing local text-to-speech playback controls"
    width="1478"
    height="859"
  >
  <figcaption>Audile paginated reader with synchronized sentence and word highlighting during local speech playback.</figcaption>
</figure>

## Why I built it

Text-to-speech extensions, PDF OCR tools, and translators usually require a paid account or upload private files to remote servers. Many also break when the text sits inside a screenshot or scanned PDF.

## How it works

Audile is a backend-free Angular 22 PWA built with standalone components, zoneless change detection, and signals. OCR runs locally with PaddleOCR on ONNX Runtime inside a Web Worker, while PDF.js handles PDF pages.

Offline translation runs Bergamot models in WebAssembly. During speech playback, the editor highlights each spoken word in sync.

## Key highlights

- Runs entirely in the browser with no files, screenshots, or text sent to external APIs.
- Local PaddleOCR (ONNX Runtime Web) supporting pasted screenshots and multi-page PDFs.
- Offline Bergamot WASM translation paired with synchronized speech playback.
- Vitest test suite maintaining 100% per-file coverage across the Angular 22 codebase.
