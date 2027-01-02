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

An unused Samsung Galaxy M51 (8-core Snapdragon 730G, 5.4 GB usable RAM, 7,000 mAh battery) uses LineageOS and Magisk purely as a driver and boot layer. Built in WSL with Clang 19 and Thin LTO, a custom Linux `4.14.336+` kernel enables namespaces, `OverlayFS`, `veth`, `cgroups`, and `iptables`. On top of it, Debian 12 ARM64 boots from a 40 GB sparse `ext4` image isolated via `pivot_root`.

All 9 containers run on native Docker (`overlay2` and `iptables-legacy`) behind a private Tailscale mesh with device ACLs and zero public ports. Sanitized configs live in a private infrastructure repository, and a weekly cron job alerts Discord whenever Debian security updates are available.

<figure>
  <img
    src="/artigos/2026/12/17/servidor-debian-galaxy-m51/assets/m51-architecture.png"
    alt="Four-layer diagram of the Galaxy M51 server: hardware, custom kernel, Debian 12 ARM64, and private Tailscale services"
    width="1280"
    height="720"
  >
  <figcaption>Four-layer stack of the Galaxy M51 operating as a 24/7 ARM64 Linux server over Tailscale.</figcaption>
</figure>

## Real engineering problems solved

While testing the custom kernel, a bug in `__range_close()` (`fs/file.c`) pinned CPU usage at 100% whenever modern binaries called `close_range()`, hanging `sudo`, `su`, and `sshd`. I patched the loop directly in my kernel fork before flashing the final image. Booting Debian with a plain `chroot` also broke `docker exec` and healthchecks because `setns(mnt_ns)` switched the process root back to Android; switching to `pivot_root . .oldroot` and unmounting the old root stabilized the mount namespace.

To stay plugged in 24/7 without swelling the battery, I capped charging between 60% and 70% via Samsung's `sysfs` (`store_mode=1`). Whenever charging paused at 70%, Android looped trying to enter deep sleep (`PM: suspend`), pushing kernel CPU to 45% and 41 °C. Holding a kernel wakelock (`m51_server` in `/sys/power/wake_lock`) eliminated the suspend loops and dropped the device to 30 °C to 35 °C with 2% to 4% average CPU load and over 3 GB of free RAM.

Brief Wi-Fi or router drops also caused Android to clear the `default` route in `table main`. I added a 1-minute cron watchdog (`m51-net-watchdog`) that maintains Docker `ip rule` priorities, reads the active gateway from `dumpsys connectivity`, and restores the default route and low-latency Wi-Fi mode automatically.

## Key highlights

- Custom Linux `4.14.336+` kernel with a `close_range()` fix, kernel wakelock, and isolated Debian 12 ARM64 via `pivot_root` running native Docker.
- Automatic network recovery (`m51-net-watchdog`) and 60% to 70% battery cap acting as a built-in UPS.
- Hosts my personal `ai-memory` server with local vector search (`all-MiniLM-L6-v2`) and 3-slot rotating backups to a private release.
- Homepage, AdGuard Home (parallel DoH), Beszel, Uptime Kuma, Dockge, IT-Tools, FileBrowser, Samba (SMB3), and Tech Skills Brasil cron over Tailscale.
