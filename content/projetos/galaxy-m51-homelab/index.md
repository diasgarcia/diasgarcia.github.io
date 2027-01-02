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

Um Samsung Galaxy M51 parado (Snapdragon 730G de 8 núcleos, 5,4 GB de RAM úteis e bateria de 7.000 mAh) usa LineageOS com Magisk apenas como camada de drivers e boot. Compilado no WSL com Clang 19 e Thin LTO, um kernel Linux `4.14.336+` customizado habilita namespaces, `OverlayFS`, `veth`, `cgroups` e `iptables`. Em cima dele, um Debian 12 ARM64 sobe de uma imagem `ext4` esparsa de 40 GB isolado via `pivot_root`.

Todos os 9 containers rodam em Docker com `overlay2` e `iptables-legacy` e só ficam acessíveis pela malha privada do Tailscale (com ACLs separando dispositivos pessoais), sem nenhuma porta aberta na internet. As configurações limpas ficam versionadas em um repositório privado de infraestrutura, e um cron semanal alerta no Discord quando há atualizações de segurança do Debian.

<figure>
  <img
    src="/artigos/2026/12/17/servidor-debian-galaxy-m51/assets/arquitetura-m51.png"
    alt="Diagrama em quatro camadas do servidor Galaxy M51: hardware, kernel customizado, Debian 12 ARM64 e serviços privados via Tailscale"
    width="1280"
    height="720"
  >
  <figcaption>Pilha em quatro camadas do Galaxy M51 operando como servidor Linux ARM64 24/7 na Tailscale.</figcaption>
</figure>

## Problemas reais resolvidos

Nos testes do kernel customizado, um bug em `__range_close()` (`fs/file.c`) travava a CPU em 100% sempre que binários modernos chamavam `close_range()`, congelando `sudo`, `su` e `sshd`. Corrigi o laço direto no meu fork do kernel antes de gravar a imagem final. Subir o Debian em `chroot` simples também quebrava `docker exec` e healthchecks porque `setns(mnt_ns)` voltava a raiz do processo para a partição do Android; trocar para `pivot_root . .oldroot` e desmontar a raiz antiga estabilizou o namespace de montagem.

Para rodar na tomada 24/7 sem estufar a bateria, travei a carga entre 60% e 70% via `sysfs` da Samsung (`store_mode=1`). Quando a carga pausava em 70%, o Android entrava em loop tentando suspender o aparelho (`PM: suspend`), jogando a CPU de kernel para 45% e 41 °C. Aplicar um kernel wakelock (`m51_server` em `/sys/power/wake_lock`) eliminou os loops e derrubou o aparelho para 30 °C a 35 °C com 2% a 4% de CPU média e mais de 3 GB de RAM livres.

Quedas rápidas de roteador ou Wi-Fi também faziam o Android apagar a rota `default` da tabela `main`. Criei um watchdog no cron (`m51-net-watchdog`) rodando a cada minuto para manter as `ip rule` do Docker, ler o gateway ativo no `dumpsys connectivity` e restaurar a rota padrão e o Wi-Fi em modo de baixa latência sem intervenção manual.

## Pontos principais

- Kernel Linux `4.14.336+` customizado com fix de `close_range()`, wakelock e Debian 12 ARM64 via `pivot_root` rodando Docker nativo.
- Recuperação automática pós-queda de rede (`m51-net-watchdog`) e trava de bateria entre 60% e 70% atuando como nobreak natural.
- Hospeda o `ai-memory` pessoal com busca vetorial local (`all-MiniLM-L6-v2`) e backup rotativo em 3 slots para release privada.
- Homepage, AdGuard Home (DoH paralelo), Beszel, Uptime Kuma, Dockge, IT-Tools, FileBrowser, Samba (SMB3) e cron do Tech Skills Brasil na Tailscale.
