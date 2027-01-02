---
context: "24/7 Homelab · Debian ARM64"
articles:
  - servidor-debian-galaxy-m51
---

<figure>
  <img
    src="assets/m51-homepage-dashboard.webp"
    alt="Homepage dashboard running on the Galaxy M51 server showing AdGuard Home, Beszel, Uptime Kuma, ai-memory, IT-Tools, Dockge, and FileBrowser"
    width="1623"
    height="915"
  >
  <figcaption>Homepage dashboard running on the Galaxy M51 with private services, live telemetry, and uptime monitoring over Tailscale.</figcaption>
</figure>

## Why I built it

I wanted a quiet, low-power always-on machine to host my personal `ai-memory` server, run the daily [Tech Skills Brasil](/projects/tech-skills-brasil) cron jobs, and serve private DNS. Paying for a monthly VPS just for that made no sense.

## How it works

An unused Samsung Galaxy M51 (Snapdragon 730G, 6 GB RAM, 7000 mAh battery) runs a custom Linux kernel with namespaces and cgroups enabled. On top of it, Debian 12 ARM64 boots isolated via `pivot_root`.

Every service runs inside Docker and is reachable only through a private Tailscale mesh. No ports are exposed to the public internet.

<figure>
  <img
    src="/artigos/2026/12/17/servidor-debian-galaxy-m51/assets/m51-architecture.png"
    alt="Four-layer diagram of the Galaxy M51 server: hardware, custom kernel, Debian 12 ARM64, and private Tailscale services"
    width="1280"
    height="720"
  >
  <figcaption>Four-layer stack of the Galaxy M51 operating as a 24/7 ARM64 Linux server over Tailscale.</figcaption>
</figure>

## Key highlights

- Custom kernel and isolated Debian 12 ARM64 via `pivot_root` running native Docker.
- Hosts my personal `ai-memory` server syncing project memory across machines.
- Runs the daily Tech Skills Brasil ingestion and dataset refresh cron jobs.
- AdGuard Home, Beszel monitoring, and Tailscale-only access drawing only a few watts.
