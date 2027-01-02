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

Audile is a backend-free Angular 22 PWA (standalone components, `OnPush`, signals, zoneless tests) deployed on Cloudflare Pages. Users who paste text only load the editor and speech engine. Heavy modules for PDF (`pdfjs-dist`), OCR (`onnxruntime-web` running PaddleOCR in a Web Worker), and translation (Bergamot WebAssembly) download on demand.

HTTP headers (`public/_headers`) configure a CSP tailored for local runtimes (`'wasm-unsafe-eval'`, `blob:` Web Workers, camera access, and model origins) and serve `/sw.js` with `no-cache` so installed PWAs update cleanly.

## Real engineering problems solved

Text pasted from PDFs arrives broken by line-end hyphens, ligatures (`ﬁ`, `ﬂ`), and stray page numbers. Mutating `contenteditable` nodes wiped `Ctrl + Z` history, and Chromium `<div>` and `<br>` differences drifted speech highlight offsets. I unified text traversal and offset mapping in `percorrerDomTexto(el)`, highlighted active sentences and words with the CSS Custom Highlight API (`::highlight`) without touching DOM nodes, stripped trailing periods before Web Speech API calls to remove double pauses, and hid toolbar controls with `aria-hidden="true"` so Edge's built-in Read Aloud skips UI buttons.

For offline translation, models like `NLLB-200` (895 MB, up to 3 GB RAM) and `TranslateGemma 4B` (>2.5 GB, WebGPU) crashed mobile tabs. I chose Bergamot WASM, which takes 15 to 20 MB per language pair, uses under 100 MB of RAM, and caches weights in the Cache API (pivoting through English when no direct pair exists).

In OCR, a dedicated Web Worker runs PaddleOCR's single `latin` model (`PP-OCRv3` + `PP-OCRv5`, ~10 MB) across six languages and releases ONNX sessions after 25 idle minutes. Clean screenshots keep original RGB pixels to preserve thin fonts, while photographed book pages go through flat-field lighting normalization and curvature correction. Scanned PDF fallback caps OCR at 20 pages per import to protect device memory.

## Key highlights

- Runs 100% in the browser with no files, screenshots, or text sent to external APIs.
- Local PaddleOCR (ONNX Runtime Web in a Web Worker) for pasted screenshots, camera capture, and multi-page PDFs.
- Offline Bergamot WASM translation (15 to 20 MB per pair) paired with synchronized speech playback.
- Automated quality gate with Vitest enforcing 100% per-file coverage and SonarQube Cloud checks.
