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

O Audile é um PWA em Angular 22 (standalone, zoneless nos testes, `OnPush` e signals) sem backend, publicado no Cloudflare Pages. Quem cola texto carrega só o editor e o motor de fala. Os módulos de PDF (`pdfjs-dist`), OCR (`onnxruntime-web` com PaddleOCR em Web Worker) e tradução (Bergamot em WebAssembly) só baixam quando o usuário aciona cada recurso.

A política de segurança (`public/_headers`) configura CSP compatível com runtime local (`'wasm-unsafe-eval'`, Web Workers em `blob:`, câmera e origens dos modelos) e desativa cache em `/sw.js` para o PWA atualizar sem ficar preso em versão antiga.

## Problemas reais resolvidos

Texto copiado de PDF chega cheio de hifens de fim de linha, ligaduras (`ﬁ`, `ﬂ`) e números de página soltos. Mutar o `contenteditable` diretamente zerava o `Ctrl + Z`, e diferenças entre `<div>` e `<br>` no Chromium desalinhavam o destaque da fala. Unifiquei leitura e cálculo de posição em `percorrerDomTexto(el)`, apliquei a CSS Custom Highlight API (`::highlight`) sem alterar nós do DOM, removi o ponto final simples antes da Web Speech API para cortar pausas duplas e isolei os botões com `aria-hidden="true"` para conviver com o leitor nativo do Edge.

Na tradução offline, modelos como `NLLB-200` (895 MB e até 3 GB de RAM) e `TranslateGemma 4B` (>2,5 GB com WebGPU) fechavam abas em celulares. Escolhi o Bergamot WASM, que ocupa 15 a 20 MB por par de idiomas, usa menos de 100 MB de RAM e guarda os pesos na Cache API (com inglês como ponte quando falta par direto).

No OCR, o Web Worker roda o modelo único `latin` do PaddleOCR (`PP-OCRv3` + `PP-OCRv5`, ~10 MB) para seis idiomas e libera as sessões ONNX após 25 minutos sem uso. Prints limpos preservam o RGB original para proteger fontes finas, enquanto fotos de páginas físicas passam por nivelamento de iluminação (*flat-field*) e correção de curvatura. Em PDFs escaneados, o fallback para OCR limita cada importação a 20 páginas para proteger a memória do dispositivo.

## Pontos principais

- Roda 100% no navegador, sem enviar documentos, prints ou texto para APIs externas.
- OCR local com PaddleOCR (ONNX Runtime Web em Web Worker) para imagens coladas, câmera e PDFs multipágina.
- Tradução offline com Bergamot WASM (15 a 20 MB por par) integrada à leitura em voz alta sincronizada.
- Qualidade contínua com Vitest exigindo 100% de cobertura por arquivo e análise no SonarQube Cloud.
