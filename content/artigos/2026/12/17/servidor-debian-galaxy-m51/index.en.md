---
title: "Turning an old Galaxy M51 into a 24/7 ARM64 Linux server"
excerpt: "How I compiled a custom Linux kernel, booted Debian 12 ARM64 with Docker on a spare phone, and turned it into a private 24/7 homelab with a dashboard, monitoring, and daily tools."
date: "2026-12-17"
---

I needed a quiet 24/7 Linux machine for personal infrastructure: a shared memory server for AI agents ([`ai-memory`](https://github.com/akitaonrails/ai-memory)), daily Python sync jobs for [Tech Skills Brasil](https://techskillsbr.diasgarcia.com/), private DNS ad blocking, and simple network file storage.

Renting a VPS adds a recurring monthly bill. Buying a mini PC or Raspberry Pi made little sense when I already had an unused **Samsung Galaxy M51**. It has an 8-core Snapdragon 730G (`arm64`), about 5.4 GB of usable RAM, 128 GB of UFS storage, and a 7,000 mAh battery that works as a built-in UPS during power outages.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Four-layer base architecture of the Galaxy M51 home server
    </figcaption>
    <img src="2026/12/17/servidor-debian-galaxy-m51/assets/m51-architecture.svg"
         alt="Four-layer architecture diagram showing Galaxy M51 hardware, custom Linux kernel on LineageOS, Debian 12 ARM64 with Docker and Tailscale, and active services on the private mesh"
         width="1280"
         height="720"
         class="img-fluid rounded shadow-sm">
</figure>

---

## Using the battery as a safe built-in UPS

Keeping a phone plugged in at 100% charge wears down the battery quickly. To prevent swelling, I enabled Samsung's `store_mode=1` flag through `sysfs`, capping battery charge between 60% and 70%.

Within that band, the phone stays cool, avoids continuous trickle stress, and keeps services running for hours if home power drops.

---

## Why I had to build a custom Linux kernel

A stock Android kernel lacks features required by [Docker Engine](https://docs.docker.com/engine/). It ships without full namespaces, `OverlayFS`, `veth` virtual interfaces, container cgroups, and required `netfilter/iptables` modules.

I kept Android strictly as a hardware driver layer:

1. Unlocked the bootloader and flashed [**LineageOS 23.2**](https://lineageos.org/) (clean driver base) plus [**Magisk 31.1**](https://github.com/topjohnwu/Magisk) to run boot hooks.
2. Forked the kernel source at [diasgarcia/android_kernel_samsung_a71](https://github.com/diasgarcia/android_kernel_samsung_a71) and cross-compiled Linux `4.14.336+` inside WSL Debian using Clang 19 with Thin LTO.
3. Enabled container kernel flags: `PID_NS`, `USER_NS`, `IPC_NS`, `NET_NS`, `UTS_NS`, `CGROUP_DEVICE`, `CGROUP_PIDS`, `OVERLAY_FS`, `VETH`, `SYSVIPC`, `POSIX_MQUEUE`, and `iptables` modules.

During testing, I hit a real kernel bug: `__range_close()` in `fs/file.c` entered an infinite loop at 100% CPU whenever modern binaries called `close_range()`. That hung `sudo`, `su`, and `sshd`. I patched the loop directly in my fork (`close-range-fix` branch) before flashing the final boot image.

---

## Real Debian 12 ARM64 via `pivot_root` and real trade-offs

Instead of relying on userspace emulation (such as PRoot), I created a 40 GB sparse `ext4` image under `/data/local/` with a clean [**Debian 12 (`bookworm`)**](https://www.debian.org/) arm64 root filesystem.

At boot, a Magisk script mounts the image, enables low-latency Wi-Fi via Android's native command (`cmd wifi force-low-latency-mode enabled`), and enters the isolated Linux environment.

Switching from plain `chroot` to **`pivot_root`** was essential:

- Under plain `chroot`, `docker exec` and container healthchecks failed because `setns(mnt_ns)` reset `fs->root` back to Android's root partition.
- With `pivot_root . .oldroot` followed by `umount -l /.oldroot`, Debian owns a proper root mount namespace for Docker.

Running Linux alongside Android still comes with two clear constraints:

- **No `systemd`:** Android's `init` holds PID 1. Native services (`sshd`, `smbd`, `cron`, `tailscaled`, `dockerd`) start from custom boot scripts, while containers use `restart: unless-stopped`.
- **No Docker `--memory` flag:** Android owns the `cgroup2` memory controller. Docker runs with `overlay2`, `iptables-legacy`, `--ip6tables=false`, and without per-container `--memory` caps.

---

## Core 24/7 services on a private mesh

Nothing on the M51 faces the public internet, and my home router remains untouched. Every connection runs over a private [**Tailscale**](https://tailscale.com/) ([WireGuard](https://www.wireguard.com/)) mesh:

1. **`ai-memory` (Docker):** central memory server for my AI coding agents, reachable only inside the private mesh. It runs full search (`fts`, `entity`, `vector`, `graph`, `observation`) with local `all-MiniLM-L6-v2` embeddings and uploads verified `.tar.gz` backups to a private GitHub Release across three rotating slots (noon, midnight, and weekly).
2. **[AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) (Docker):** private DNS server using parallel DNS-over-HTTPS (Cloudflare + Quad9) and blocklists, bound strictly to the Tailscale interface. A public fallback resolver keeps devices online whenever the phone reboots.
3. **Tech Skills Brasil daily cron:** a ~73 MB sparse-clone with a minimal Python virtual environment runs the daily job-posting sync and alerts Discord only on errors.
4. **[Samba](https://www.samba.org/) (SMB3) and [OpenSSH](https://www.openssh.com/):** key-only SSH (passwords disabled) and an SMB3 share restricted strictly to the Tailscale mesh so my Windows PC mounts server files directly without exposing ports on home Wi-Fi.

---

## From minimal server to full homelab

After nearly two weeks of continuous uptime, the phone still had more than 3 GB of free RAM and an almost idle CPU. I used that headroom to make daily operation easier without living inside an SSH terminal.

### A single starting page with Homepage

Instead of memorizing port numbers for each tool, I deployed [**Homepage**](https://gethomepage.dev/) as a central dashboard. On one screen, it brings together:

- Live M51 CPU, memory, disk, and uptime stats, plus local weather and quick search.
- Container status dots and live metrics for DNS queries, hardware health, and uptime monitoring.
- My published sites, live currency rates, and shortcuts to the repositories and admin panels I open every day.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        Homepage dashboard grouping M51 services, live metrics, published sites, and quick links
    </figcaption>
    <img src="2026/12/17/servidor-debian-galaxy-m51/assets/m51-homepage.webp"
         alt="Dark Homepage dashboard showing Galaxy M51 system metrics at the top, live widget cards for AdGuard Home, Beszel, and Uptime Kuma, developer utilities, status cards for diasgarcia.com sites, exchange rates, and repository links"
         width="1903"
         height="951"
         class="img-fluid rounded shadow-sm">
</figure>

### Hardware health and temperature with Beszel

To track how the phone holds up over time without heavy monitoring overhead, I added [**Beszel**](https://beszel.dev/). It charts CPU, memory, disk, system load, and battery/device temperature sensors, sending Discord alerts if anything crosses a threshold.

Even on afternoons above 35 °C outside, the M51 stays steady between 30 °C and 35 °C, averaging 2% to 4% CPU with over 3 GB of free RAM.

<figure class="text-center my-4">
    <figcaption class="mb-2 text-muted small fw-bold">
        12-hour Beszel history showing low CPU usage, flat memory footprint, and steady temperatures
    </figcaption>
    <img src="2026/12/17/servidor-debian-galaxy-m51/assets/m51-beszel.webp"
         alt="Beszel monitoring screen showing 12-hour charts for the Galaxy M51 with 2% to 4% CPU usage, steady memory usage near 2.1 GiB out of 5.4 GiB, load average below 0.6, and temperatures between 30 °C and 35 °C"
         width="1903"
         height="951"
         class="img-fluid rounded shadow-sm">
</figure>

### Other lightweight tools on the same phone

Four small containers rounded out the setup:

- [**Uptime Kuma**](https://github.com/louislam/uptime-kuma): checks my public sites and internal M51 services and sends Discord alerts if anything goes down.
- [**Dockge**](https://github.com/louislam/dockge): shows Docker stack status, streams live logs, and lets me restart or update containers from a browser.
- [**IT-Tools**](https://github.com/CorentinTh/it-tools): offline developer toolbox (JWT, Base64, hashes, cron, JSON) so I never paste payloads into random websites.
- [**FileBrowser**](https://filebrowser.org/): simple web file manager to upload or download files straight from my phone.

To keep maintenance predictable and safe, I added Tailscale access rules separating personal devices from restricted clients, set up a weekly cron check that notifies Discord whenever Debian security updates appear, and stored all clean configuration files (with zero secrets) in a private repository so the whole setup is easy to rebuild.

---

## Key takeaways

- **Older mobile hardware still has plenty of headroom:** even with nine containers, a live dashboard, and 24/7 monitoring, the M51 stays cool, silent, and above 50% free RAM at a few watts.
- **Debugging kernel constraints teaches container internals:** fixing `__range_close()`, configuring `pivot_root`, and working around Android cgroups taught me more about Linux than any container tutorial.
- **Tailscale removes exposure overhead:** with zero open router ports, no static IP, and no public admin panels, every service stays reachable only from authorized devices.
