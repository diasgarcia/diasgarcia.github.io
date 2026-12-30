---
title: "Transformando um Galaxy M51 antigo em servidor Linux ARM64 24/7"
excerpt: "Como compilei um kernel Linux customizado, subi Debian 12 ARM64 com Docker em um celular parado e transformei o aparelho em um homelab privado com painel, monitoramento e utilitários 24/7."
date: "2026-12-17"
---

Eu precisava de uma máquina Linux ligada 24 horas por dia para rodar serviços pessoais: um servidor central de memória para agentes ([`ai-memory`](https://github.com/akitaonrails/ai-memory)), scripts diários de coleta do [Tech Skills Brasil](https://techskillsbr.diasgarcia.com/), um servidor DNS privado com bloqueio de anúncios e um compartilhamento simples de arquivos.

Alugar uma VPS traria custo mensal recorrente. Comprar um mini PC ou um Raspberry Pi custaria dinheiro por um hardware que eu já tinha parado em casa: um **Samsung Galaxy M51**. Ele entrega um Snapdragon 730G de 8 núcleos (`arm64`), cerca de 5,4 GB de RAM úteis, 128 GB de armazenamento UFS e uma bateria de 7.000 mAh que funciona como nobreak natural em quedas de energia.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Arquitetura base em quatro camadas do servidor Galaxy M51
    </figcaption>
    <img src="2026/12/17/servidor-debian-galaxy-m51/assets/arquitetura-m51.svg"
         alt="Diagrama em quatro camadas mostrando hardware do Galaxy M51, kernel customizado sobre LineageOS, Debian 12 ARM64 com Docker e Tailscale, e os serviços ativos na rede privada"
         width="1280"
         height="720"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Bateria como nobreak sem risco de estufar

Deixar um celular na tomada o tempo inteiro em 100% degrada a bateria rápido. Para evitar isso, configurei o limite de carga via `sysfs` da Samsung (`store_mode=1`), mantendo a bateria travada entre 60% e 70%.

Com essa faixa fixa, o aparelho trabalha frio, evita sobrecarga contínua e ainda segura horas fora da tomada se faltar luz em casa.

---

## Por que precisei compilar um kernel customizado

Um kernel padrão de Android não traz os recursos exigidos pelo [Docker Engine](https://docs.docker.com/engine/). Faltam namespaces completos, `OverlayFS`, interfaces virtuais `veth`, suporte adequado a `cgroups` e módulos de `netfilter/iptables`.

O caminho foi usar o Android apenas como camada de drivers:

1. Desbloqueei o bootloader e instalei o [**LineageOS 23.2**](https://lineageos.org/) (base limpa de drivers) com [**Magisk 31.1**](https://github.com/topjohnwu/Magisk) para executar scripts no boot.
2. Fiz um fork do código-fonte do kernel em [diasgarcia/android_kernel_samsung_a71](https://github.com/diasgarcia/android_kernel_samsung_a71) e compilei o Linux `4.14.336+` no WSL Debian usando Clang 19 com Thin LTO.
3. Ativei os recursos de container na configuração do kernel: `PID_NS`, `USER_NS`, `IPC_NS`, `NET_NS`, `UTS_NS`, `CGROUP_DEVICE`, `CGROUP_PIDS`, `OVERLAY_FS`, `VETH`, `SYSVIPC`, `POSIX_MQUEUE` e regras de `iptables`.

Durante os testes, encontrei um bug crítico nesse kernel antigo: a função `__range_close()` em `fs/file.c` entrava em loop infinito consumindo 100% de CPU sempre que processos modernos chamavam `close_range()`. Isso travava comandos básicos como `sudo`, `su` e `sshd`. Corrigi o laço diretamente no fork (`branch close-range-fix`) antes de gravar a imagem final do kernel.

---

## Debian 12 ARM64 com `pivot_root` e os limites reais

Em vez de depender de ambientes emulados no espaço de usuário (como Termux ou PRoot), criei uma imagem `ext4` esparsa de 40 GB dentro de `/data/local/` com uma instalação limpa do [**Debian 12 (`bookworm`)**](https://www.debian.org/) arm64.

No boot do aparelho, um script do Magisk monta a imagem, força o Wi-Fi em modo de baixa latência pelo comando nativo do Android (`cmd wifi force-low-latency-mode enabled`) e isola o sistema Linux.

Um detalhe decisivo foi usar **`pivot_root`** em vez de `chroot` simples:

- Com `chroot`, comandos como `docker exec` e *healthchecks* falhavam porque `setns(mnt_ns)` devolvia a raiz do processo para a partição do Android.
- Com `pivot_root . .oldroot` seguido de `umount -l /.oldroot`, o espaço de montagem do Debian passa a enxergar a própria raiz de forma consistente para o Docker.

Mesmo assim, rodar Linux ao lado do Android impõe duas limitações claras que assumi no projeto:

- **Sem `systemd`:** o PID 1 pertence ao `init` do Android. Os serviços nativos (`sshd`, `smbd`, `cron`, `tailscaled` e `dockerd`) sobem pelos scripts de boot, e os containers usam `restart: unless-stopped`.
- **Sem flag `--memory` no Docker:** o controlador `memory` do `cgroup2` pertence ao Android. Por isso, o Docker roda com `overlay2`, `iptables-legacy`, `--ip6tables=false` e sem limites `--memory` por container.

---

## Os serviços base na rede privada

Nenhum serviço do M51 fica exposto à internet pública nem altera o roteador da casa. Todo acesso passa por uma malha privada [**Tailscale**](https://tailscale.com/) ([WireGuard](https://www.wireguard.com/)):

1. **`ai-memory` (Docker):** servidor central de memória para meus agentes de IA, acessível apenas dentro da rede privada. Roda busca completa (`fts`, `entity`, `vector`, `graph`, `observation`) com embeddings locais `all-MiniLM-L6-v2` e faz backup automático em três slots rotativos (meio-dia, meia-noite e semanal) para uma release privada no GitHub.
2. **[AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) (Docker):** servidor DNS privado com DNS-over-HTTPS paralelo (Cloudflare + Quad9) e listas de bloqueio, escutando apenas na interface da Tailscale. Um DNS público de fallback garante que meus dispositivos continuem navegando se o celular reiniciar.
3. **Cron diário do Tech Skills Brasil:** um clone enxuto (*sparse-clone* de cerca de 73 MB) com ambiente virtual Python mínimo executa a rotina diária de sincronização de dados de vagas e envia alerta no Discord apenas em caso de erro.
4. **[Samba](https://www.samba.org/) (SMB3) e [OpenSSH](https://www.openssh.com/):** acesso SSH somente por chave pública (senha desabilitada) e disco de rede SMB3 restrito à malha da Tailscale, permitindo montar os arquivos diretamente no PC Windows sem abrir porta na rede Wi-Fi local.

---

## De servidor mínimo a homelab completo

Depois de quase duas semanas ligado direto, percebi que o M51 trabalhava com muita folga: sobravam mais de 3 GB de RAM e o processador ficava quase ocioso. Aproveitei essa margem para organizar o uso diário do servidor sem depender de terminal o tempo todo.

### Painel central com Homepage

Em vez de decorar portas diferentes para cada serviço, subi o [**Homepage**](https://gethomepage.dev/) como página inicial do homelab. Em uma única tela, ele reúne:

- Uso ao vivo de CPU, memória, disco e tempo ligado do M51, junto com clima e barra de busca.
- Status de cada container e métricas em tempo real de DNS, monitoramento do aparelho e disponibilidade.
- Meus sites publicados, cotações rápidas e atalhos para os repositórios e painéis que uso no dia a dia.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Painel Homepage centralizando serviços do M51, métricas ao vivo, sites publicados e atalhos
    </figcaption>
    <img src="2026/12/17/servidor-debian-galaxy-m51/assets/m51-homepage.webp"
         alt="Dashboard escuro do Homepage exibindo recursos do Galaxy M51 no topo, cards com métricas ao vivo de AdGuard Home, Beszel e Uptime Kuma, utilitários dev, status dos sites diasgarcia.com, câmbio e links de repositórios"
         width="1903"
         height="951"
         class="img-fluid rounded shadow-sm">
</figure>

### Monitoramento e temperatura com Beszel

Para acompanhar a saúde real do celular sem pesar na memória, instalei o [**Beszel**](https://beszel.dev/). Ele coleta histórico de CPU, memória, disco, carga e sensores de temperatura do aparelho, além de disparar avisos no Discord se algo passar do limite.

Mesmo em tardes acima de 35 °C, o M51 fica estável entre 30 °C e 35 °C, com uso médio de CPU perto de 2% a 4% e mais de 3 GB de memória livres.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Histórico de 12 horas no Beszel mostrando CPU baixa, memória estável e temperatura controlada
    </figcaption>
    <img src="2026/12/17/servidor-debian-galaxy-m51/assets/m51-beszel.webp"
         alt="Painel do Beszel exibindo gráficos de 12 horas do Galaxy M51 com uso de CPU entre 2% e 4%, uso de memória constante perto de 2,1 GiB de 5,4 GiB, carga média abaixo de 0,6 e temperatura entre 30 °C e 35 °C"
         width="1903"
         height="951"
         class="img-fluid rounded shadow-sm">
</figure>

### Outros utilitários no mesmo celular

Além do painel e do monitoramento, quatro serviços leves fecharam o pacote:

- [**Uptime Kuma**](https://github.com/louislam/uptime-kuma): vigia meus sites públicos e os serviços internos do M51 e manda aviso no Discord se qualquer um sair do ar.
- [**Dockge**](https://github.com/louislam/dockge): mostra o status das stacks Docker, exibe logs ao vivo e permite reiniciar ou atualizar containers pelo navegador.
- [**IT-Tools**](https://github.com/CorentinTh/it-tools): caixa de utilitários dev offline (JWT, Base64, hashes, cron, JSON) sem precisar colar dados em sites aleatórios.
- [**FileBrowser**](https://filebrowser.org/): acesso web simples aos arquivos do servidor, prático para subir ou baixar algo direto do celular.

Para manter a manutenção simples e segura, criei regras de acesso na Tailscale separando dispositivos pessoais de máquinas com permissão restrita, configurei uma checagem semanal no cron que avisa no Discord quando existem atualizações de segurança do Debian e versionei todas as configurações limpas (sem senhas ou credenciais) em um repositório privado para facilitar qualquer reinstalação futura.

---

## O que aprendi com o servidor no celular

- **Hardware antigo ainda tem muita margem:** mesmo com nove containers rodando juntos, painel central e monitoramento 24/7, o M51 continua frio, silencioso e com mais de metade da memória livre consumindo poucos watts.
- **Kernel e namespaces explicam como containers funcionam:** depurar `__range_close()`, `pivot_root` e cgroups do Android ensina mais sobre Linux do que qualquer tutorial teórico de Docker.
- **Isolar na Tailscale simplifica segurança:** sem portas abertas no roteador, sem IP fixo e sem expor painéis administrativos à internet, tudo fica acessível só para os dispositivos autorizados.
