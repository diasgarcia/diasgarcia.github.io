---
title: "Audile: leitura em voz alta, OCR e tradução local no navegador"
excerpt: "Por que criei um leitor PWA 100% client-side em Angular 22 com PaddleOCR ONNX, PDF.js e Bergamot WASM — sem backend e sem enviar arquivos para terceiros."
date: "2026-11-27"
---

Eu queria ouvir trechos de PDFs, artigos longos e páginas de livros enquanto estudava. Na faculdade, a UNIFIO disponibiliza a plataforma [**Minha Biblioteca**](https://minhabiblioteca.com.br/), mas o leitor em voz alta dela usa vozes antigas e robóticas que não acompanham as vozes mais humanizadas já disponíveis hoje. Outras ferramentas exigiam cadastro, enviavam documentos para servidores externos ou travavam quando o texto vinha quebrado de um PDF.

Criei o [Audile](https://audile.diasgarcia.com/) para resolver isso no próprio navegador. O aplicativo é um PWA estático, feito em [Angular 22](https://angular.dev/), sem backend. Todo o processamento roda localmente no dispositivo do usuário. O código-fonte fica aberto no [repositório do Audile no GitHub](https://github.com/diasgarcia/audile).

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Tela principal do Audile no modo escuro, com o texto inicial do diálogo Fedro de Platão
    </figcaption>
    <img src="2026/11/27/audile-leitura-ocr-traducao-no-navegador/assets/audile-editor.webp"
         alt="Interface principal do Audile mostrando editor de texto minimalista no modo escuro, contagem de palavras e barra de controles no canto inferior direito"
         width="1200"
         height="740"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Por que escolhi uma arquitetura 100% client-side

Documentos de estudo, contratos e notas pessoais não precisam sair da máquina do leitor. Um servidor de backend adicionaria custo fixo, latência de rede e risco de privacidade.

Como o navegador moderno executa WebAssembly, Web Workers e armazena arquivos na Cache API, eu movi todo o pipeline para o cliente. Quem abre o site apenas para colar texto carrega somente o editor e o motor de fala. Os módulos pesados de PDF, OCR e tradução só são baixados quando o usuário realmente precisa deles.

---

## Limpeza de texto e leitura sincronizada

Copiar texto de um PDF costuma trazer hifens de quebra de linha, ligaduras (`ﬁ`, `ﬂ`), números de página soltos e quebras de coluna. Se o sintetizador lê esse texto bruto, a fala perde o ritmo.

Para corrigir isso, implementei uma camada de limpeza (`tratarTexto`) e normalização de pronúncia:

- **Limpeza estrutural:** remove caracteres de controle, une palavras hifenizadas no fim da linha, corrige ligaduras, elimina números de página isolados e limpa marcações básicas de Markdown.
- **Pronúncia natural:** expande abreviações comuns, algarismos romanos contextuais e formas como `a.C.` e `d.C.` sem quebrar a frase no ponto.
- **Mapeamento exato de posição:** cada ajuste preserva os índices do texto original para manter o destaque sincronizado na tela.

O motor de fala (`SpeechService`) usa a [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API). Ele divide o texto em trechos de até 240 caracteres e mantém uma fila antecipada de duas frases. O código também omite o ponto final simples no fim da fala para evitar a pausa dupla que vários navegadores inserem.

Durante a leitura, o editor ativa o modo foco automaticamente com a [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API) (`::highlight(audile-frase)` e `::highlight(audile-leitura)`). Essa API destaca a frase inteira e sublinha a palavra atual sem alterar os nós do DOM. Assim, o histórico de desfazer (`Ctrl + Z`) continua intacto.

Eu também isolei toda a barra de controles com `aria-hidden="true"` e removi nós de texto visíveis dos botões. Esse cuidado permite usar o recurso nativo "Ler em voz alta" do Microsoft Edge sem que o navegador leia os rótulos da própria interface.

---

## OCR local com PaddleOCR ONNX e suporte a PDF

Para fotografar páginas de livro ou colar capturas de tela, o Audile carrega o [`onnxruntime-web`](https://onnxruntime.ai/docs/tutorials/web/) em WebAssembly sob demanda dentro de um Web Worker dedicado (`ocr.worker.ts`). A inferência não trava a interface.

Usei o modelo único `latin` do [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) (`PP-OCRv3` para detecção e `PP-OCRv5` para reconhecimento, cerca de 10 MB no total). Ele cobre português, inglês, espanhol, francês, alemão e italiano sem trocar arquivos ao mudar o idioma. Antes de salvar os pesos na Cache API, o aplicativo valida o hash `SHA-256`. Após 25 minutos sem uso, o worker libera as sessões ONNX da memória.

Antes do OCR, o usuário pode recortar e girar várias imagens em fila. O pré-processamento trata cada caso separadamente:

- **Capturas de tela limpas (claras ou escuras):** preservam as cores RGB originais para evitar degradação em fontes finas.
- **Fotos de páginas físicas:** aplicam nivelamento de iluminação (*flat-field*) e correção de curvatura por faixas.

Para arquivos `.pdf`, o aplicativo carrega o [`pdfjs-dist`](https://mozilla.github.io/pdf.js/) sob demanda com um seletor de intervalo de páginas. Se o PDF contém texto selecionável, a extração é direta. Se o documento é escaneado, o sistema aciona o OCR local automaticamente, com limite de 20 páginas por importação para proteger a memória do dispositivo.

---

## Tradução offline com Bergamot WASM

Na versão `1.3.0`, adicionei tradução local direto no navegador. Avaliei quatro alternativas antes de escolher o motor:

1. **API `Translator` nativa do navegador:** ainda sem suporte em Firefox e Safari.
2. **APIs externas (DeepL ou LLMs via proxy):** quebram a arquitetura sem servidor e criam limite de cota.
3. **`NLLB-200` em ONNX:** exige cerca de 895 MB de download e até 3 GB de RAM, o que fecha a aba em celulares.
4. **`TranslateGemma 4B`:** passa de 2,5 GB e depende de WebGPU.

Escolhi o [**Bergamot**](https://browser.mt/) em WebAssembly, o mesmo motor do [Firefox Translations](https://mozilla.github.io/translations/). Cada par de idiomas ocupa entre 15 MB e 20 MB, usa menos de 100 MB de RAM e funciona offline em qualquer navegador.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Painel de preferências do Audile com tradução local (Bergamot WASM), seleção de voz e idiomas
    </figcaption>
    <img src="2026/11/27/audile-leitura-ocr-traducao-no-navegador/assets/audile-preferencias.webp"
         alt="Menu de preferências do Audile aberto no canto inferior direito exibindo seletor de tradução local de inglês para português, escolha de voz e seis idiomas"
         width="1200"
         height="740"
         class="img-fluid rounded shadow-sm">
</figure>

Os modelos são baixados sob demanda do [Hugging Face](https://huggingface.co/) em um commit fixo e guardados na Cache API. Quando não existe um par direto entre dois idiomas, o serviço traduz em duas etapas usando o inglês como ponte. Eu removi a detecção automática de idioma de propósito: o usuário escolhe origem e destino explicitamente para evitar erros em textos curtos ou mistos. Ao terminar a tradução, o texto entra no editor preservando o `Ctrl + Z`, e o leitor muda a voz automaticamente para o novo idioma.

---

## Engenharia, testes e publicação

O projeto usa Angular 22 com componentes *standalone*, `OnPush`, *signals* e injeção de APIs globais por `InjectionToken` (`WINDOW_TOKEN`, `LOCAL_STORAGE_TOKEN`, `SPEECH_SYNTHESIS_TOKEN` e loaders de OCR). Essa separação permite testar cada módulo sem depender de um navegador real.

O CI executa [Vitest](https://vitest.dev/) com exigência de **100% de cobertura por arquivo**, analisa o código no [SonarQube Cloud](https://www.sonarsource.com/products/sonarcloud/) e publica o build estático no [Cloudflare Pages](https://pages.cloudflare.com/). Os cabeçalhos HTTP em `public/_headers` configuram a CSP para permitir `'wasm-unsafe-eval'`, Web Workers em `blob:`, acesso à câmera e download dos modelos no Hugging Face, além de desativar o cache do `sw.js` para garantir atualizações limpas do PWA.

---

## O que aprendi construindo o Audile

- **Carregamento sob demanda define a velocidade real:** manter OCR, PDF e tradução fora do pacote inicial garante abertura imediata mesmo em conexões móveis.
- **O navegador já executa inferência local útil:** modelos pequenos e bem calibrados (PaddleOCR + Bergamot) entregam privacidade total sem exigir placa de vídeo.
- **Detalhes pequenos mudam a leitura:** remover pausas duplas no ponto final, respeitar `Ctrl + Z` e isolar a interface do leitor do Edge fizeram mais diferença no uso diário do que qualquer recurso visual complexo.
