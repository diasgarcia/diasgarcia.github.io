---
context: "PWA client-side · Open-source"
articles:
  - audile-leitura-ocr-traducao-no-navegador
---

<figure>
  <img
    src="assets/audile-reader.webp"
    alt="Leitor em duas colunas do Audile destacando a frase em reprodução, sublinhando a palavra falada e exibindo os controles locais de leitura em voz alta"
    width="1478"
    height="859"
  >
  <figcaption>Tela de leitura do Audile em modo paginado com destaque sincronizado de frase e palavra durante a reprodução em voz alta.</figcaption>
</figure>

## Por que criei

Extensões de leitura em voz alta, ferramentas de OCR e tradutores costumam cobrar assinatura ou mandar documentos privados para servidores externos. Muitos também falham quando o texto está preso em um print ou PDF escaneado.

## Como funciona

O Audile é um PWA em Angular 22 (standalone, zoneless e signals) sem backend. O OCR roda no navegador com PaddleOCR sobre ONNX Runtime em um Web Worker, e os PDFs passam pelo PDF.js.

A tradução offline usa modelos Bergamot em WebAssembly. Durante a leitura em voz alta, o editor acompanha e destaca cada palavra falada.

## Pontos principais

- Tudo roda no navegador, sem enviar documentos, prints ou texto para APIs externas.
- OCR local com PaddleOCR (ONNX Runtime Web) para imagens coladas e PDFs multipágina.
- Tradução offline em Bergamot WASM integrada à leitura em voz alta.
- Suíte Vitest com 100% de cobertura por arquivo na base Angular 22.
