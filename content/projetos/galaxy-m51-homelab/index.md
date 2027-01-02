---
context: "Homelab 24/7 · Debian ARM64"
articles:
  - servidor-debian-galaxy-m51
---

<figure>
  <img
    src="assets/m51-homepage-dashboard.webp"
    alt="Painel Homepage rodando no servidor Galaxy M51 mostrando AdGuard Home, Beszel, Uptime Kuma, ai-memory, IT-Tools, Dockge e FileBrowser"
    width="1623"
    height="915"
  >
  <figcaption>Painel Homepage rodando no Galaxy M51 com os serviços privados, telemetria em tempo real e monitoramento via Tailscale.</figcaption>
</figure>

## Por que criei

Eu precisava de uma máquina ligada 24 horas, silenciosa e econômica para rodar minha instância pessoal do `ai-memory`, os cron jobs diários do [Tech Skills Brasil](/pt/projetos/tech-skills-brasil) e um DNS privado. Pagar uma VPS mensal só para isso não compensava.

## Como funciona

Um Samsung Galaxy M51 parado (Snapdragon 730G, 6 GB de RAM e bateria de 7000 mAh) roda um kernel Linux customizado com namespaces e cgroups habilitados. Em cima dele, um Debian 12 ARM64 sobe isolado via `pivot_root`.

Todos os serviços rodam em Docker e só ficam acessíveis pela malha privada do Tailscale. Nenhuma porta fica aberta na internet pública.

<figure>
  <img
    src="/artigos/2026/12/17/servidor-debian-galaxy-m51/assets/arquitetura-m51.png"
    alt="Diagrama em quatro camadas do servidor Galaxy M51: hardware, kernel customizado, Debian 12 ARM64 e serviços privados via Tailscale"
    width="1280"
    height="720"
  >
  <figcaption>Pilha em quatro camadas do Galaxy M51 operando como servidor Linux ARM64 24/7 na Tailscale.</figcaption>
</figure>

## Pontos principais

- Kernel customizado e Debian 12 ARM64 isolado via `pivot_root` rodando Docker nativo.
- Hospeda o servidor pessoal do `ai-memory`, sincronizando memória de projetos entre máquinas.
- Roda os cron jobs diários de coleta e atualização do Tech Skills Brasil.
- AdGuard Home, monitoramento via Beszel e acesso restrito ao Tailscale consumindo poucos watts.
