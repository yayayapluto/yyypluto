# Implementation Plan: Portfolio Pribadi yayayapluto (Shidiq)

Source spec: `specs/001-portfolio-yayayapluto/spec.md`
Constraints: `CONSTRAINTS.md`
Product truth: `PRODUCT.md`
Design direction: `DESIGN.md`

## Overview

Membangun portfolio statis `yayayapluto` (Shidiq) berbasis **Astro 5 + TypeScript strict + Tailwind CSS v4 (`@tailwindcss/vite`) + `@astrojs/sitemap`**, siap deploy ke Cloudflare Pages (`dist/`). Situs memadukan restraint editorial terang hangat (Aino), struktur isi dan copy ringkas (Paco Coursey), serta grid monospace dan preview ASCII interaktif (Yannick Gregoire), berpusat pada planet Pluto ASCII original dan diagram arsitektur ASCII yang berbeda untuk tiap project utama.

## Verified Sources (Source-Driven Development)

- Astro + Tailwind CSS v4 (`@tailwindcss/vite`) & `@astrojs/sitemap`:
  - `https://docs.astro.build/en/guides/styling` (grounded-docs lokal & Context7 `/withastro/docs`)
  - `https://docs.astro.build/en/guides/integrations-guide/sitemap/` (Context7 `/withastro/docs`)
- Tailwind CSS v4 `@theme` & `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`:
  - `https://tailwindcss.com/docs/dark-mode` (grounded-docs lokal & Context7 `/tailwindlabs/tailwindcss.com`)
- Modern Web Guidance (`modern-web-guidance@latest`):
  - `dark-mode-toggle`, `component-specific-light-dark-theme`, `motion`, `efficient-background-processing`, `visually-stable-font-fallbacks`, `accessibility`
- Referensi visual yang dibuka langsung (`grounded-docs.fetch_url`):
  - `https://aino.agency`, `https://paco.me/`, `https://yannickgregoire.nl/`, `https://wrdlss.club`, `https://opencode.ai`, `https://rauno.me`, `https://bierman.io`, `https://antfu.me/`
- Fakta project diverifikasi langsung dari 15 repo GitHub `yayayapluto` (`tixwar-api`, `tixwar-web`, `parkieee-api`, `parkieee-lpr-service`, `isyaratku-rework`, `isyaratku-cam`, `Seporsi-Terakhir`, `mdview`, `metatool`, `local-anydoc`, `gem-ai-popup-extension`, `web_pilketos_tb`, `Abstract-GSAP`, `uas-gacha-quest`, `Mini-Project-Vtech-Pokemon-Catcher`).

## Architecture Decisions

### 1. Stack & Dependency Minimalism
- Runtime dependencies: `astro`, `@astrojs/sitemap`, `@tailwindcss/vite`, `tailwindcss`, `@fontsource-variable/schibsted-grotesk`, `@fontsource-variable/chivo-mono`, `@fontsource/instrument-serif` (hanya mengimpor `400-italic.css`).
- Dev dependencies: `typescript`, `@astrojs/check`, `@types/bun`.
- Zero React, Next.js, UI kits, icon libraries, GSAP, atau Three.js. Semua ikon UI kecil (sun/moon, pause/play, arrow-right, arrow-up-right) berupa inline SVG sederhana buatan sendiri (`stroke-width="1.5"`, `aria-hidden="true"`), tanpa emoji atau Unicode icon.
- Package manager tunggal: **Bun 1.3.14** (`bun.lock`).

### 2. Visual System, Palette & Typography (Verified WCAG AA)
- **Light Mode (default)**:
  - Ground `#F6F4EE` (warm off-white), Surface `#ECE8DF`, Border `#D8D2C6`
  - Ink `#111110` (17.18:1), Muted `#57534E` (6.94:1 on ground / 6.24:1 on surface)
  - Burnt-orange accent `#AF3E12` (5.42:1 on ground / 4.88:1 on surface), Accent button ink `#FAF8F4` (5.62:1)
- **Dark Mode (opt-in toggle, Yannick clean inversion)**:
  - Ground `#111110`, Surface `#1B1A18`, Border `#2E2C29`
  - Ink `#F3EFE6` (16.46:1), Muted `#A8A29B` (7.47:1 on ground / 6.88:1 on surface)
  - Burnt-orange accent `#F06A35` (6.13:1 on ground / 5.65:1 on surface), Accent button ink `#111110` (6.13:1)
- **Dark Architecture Diagram Panel (OpenCode role, selalu gelap)**:
  - Background `#151413`, Border `1px solid #2E2C29` (tetap jelas di mode gelap maupun terang dan `forced-colors`), Ink `#EAE5DB` (14.66:1), Muted `#A19B93` (6.68:1), Accent `#F06A35` (5.9:1).
  - Mengatur `color-scheme: only dark;` dan variabel warna eksplisit lokal (tidak mengandalkan `dark:*` atau pewarisan `light-dark()`).
- **Typography (bebas AI-default roster)**:
  - Sans display & body: `Schibsted Grotesk` (Scandinavian editorial grotesque, selaras dengan arah Aino).
  - Monospace (ASCII, marker `[01]`, label status, diagram): `Chivo Mono` (Neo-Grotesk mono serasi).
  - Aksen serif italic sangat terbatas (1–2 kata editorial): `Instrument Serif` (400 italic saja).
  - Pencegahan CLS font: metric-adjusted `@font-face` fallback (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) plus `font-size-adjust: from-font`.

### 3. Sistem ASCII (7-Bit Printable ASCII Only)
Seluruh karya ASCII memakai **7-bit printable ASCII murni** (`+ - | / \ . : * # @ = _ [ ] ( ) > < ^ v o O`) agar 100% ter-render memakai `Chivo Mono` tanpa per-glyph fallback OS font (mengatasi bug Fontsource yang menghapus box-drawing Unicode).
- **Hero Pluto Canvas (`src/lib/pluto-ascii.ts` + `src/scripts/pluto-canvas.ts`)**:
  - Proyeksi bola 3D Pluto + jantung Tombaugh Regio halus + cincin orbit/satelit Charon + starfield halus.
  - Pre-rendered static `<pre aria-hidden="true">` dan `<canvas aria-hidden="true">` ditumpuk di sel grid yang sama (`grid-area: 1 / 1`) dalam wadah `aspect-ratio` tetap + `overflow: hidden` -> CLS = 0 dan 0 overflow di 390px.
  - HiDPI DPR scaling (`window.devicePixelRatio`) + `ResizeObserver` guard (`width > 0`) + redraw paksa saat `document.fonts.ready` dan saat tema berubah (meski sedang pause!).
  - State machine pause multi-sumber (`src/lib/pluto-motion.ts`) dengan 4 flag independen: `userPaused`, `offscreen` (`IntersectionObserver`), `tabHidden` (`visibilitychange`), `reducedMotion` (`prefers-reduced-motion` + listener). Tombol Pause/Play (`>= 44x44px`, tanpa `aria-pressed`, muncul di slot berdimensi tetap saat JS aktif) mematuhi WCAG 2.2.2.
  - Pointer parallax (peran Matt Bierman) hanya aktif di `(hover: hover) and (pointer: fine)` saat `pointerType === 'mouse'` dan animasi sedang berjalan.
- **Selected Work Preview ASCII (peran Yannick Gregoire)**:
  - Desktop (`>= 1024px`): 2 kolom editorial — kiri berisi daftar bernomor `01`..`04` (Aino + Paco), kanan berisi **ASCII Preview Stage** sticky berdimensi tetap (default menampilkan project `01 / TixWar`, tidak pernah kosong). Hover/focus pada baris memicu transisi glyph scramble cepat (`<= 220ms`, berhenti instan saat reduced-motion) menuju motif ASCII dan ringkasan alur project tersebut. Zero layout shift, zero popover occlusion.
  - Mobile & Tablet (`< 1024px`): setiap baris `<a href="/work/[slug]">` menampilkan strip ASCII ringkas 4 baris yang sudah terpasang rapi di dalam kartu baris (tanpa nested button/expand yang memicu tap conflict atau CLS).
- **Diagram Arsitektur ASCII per Project (`/work/[slug]`)**:
  - Empat diagram berbeda yang akurat sesuai repo asli (`TixWar`, `Parkieee`, `IsyaratKu`, `Seporsi Terakhir`).
  - Dibungkus `<figure>` dengan `<div role="region" aria-label="..." tabindex="0" class="overflow-x-auto">` berisi `<pre aria-hidden="true">`, diikuti `<figcaption>` teks terstruktur agar 100% ramah screen reader (WCAG 1.1.1) dan tidak meluber di 390px.
- **Identitas & Tekstur Lain**:
  - Mark Pluto ASCII kecil di header + SVG favicon bertema Pluto.
  - Marker section OpenCode: `[01]`, `[02]`, `[03]`, `[04]`, `[05]`, `[06]`, dan `[status: building]`.
  - Divider ASCII konsisten antarsection + starfield halus WRDLSS + banner ASCII besar `yayayapluto` di footer (skala/crop rapi di mobile).
  - Halaman `/404` dengan planet Pluto ASCII tersesat dan tautan kembali ke `/`.

### 4. Theme Toggle Zero-FOUC & Resilience
- `<meta name="color-scheme" content="light" />` diletakkan tepat sebelum `<script is:inline>` di `<head>`.
- Inline script mengecek `localStorage.getItem('pluto-theme') === 'dark'` (di dalam `try/catch`), lalu mengatur `data-theme="dark"` dan `<meta name="color-scheme" content="dark">` sebelum paint pertama.
- Listener `pageshow` (bfcache) dan `storage` (sinkronisasi antar-tab) menjaga konsistensi tema.
- Tombol toggle tema memakai CSS visibility untuk ikon sun/moon di slot tetap `>= 44x44px` -> nol flash ikon dan nol CLS header.

### 5. Doubt-Driven Development Reconciliation
Adversarial review (fresh-context subagent `494d85c0-7892-4cc8-8911-bdcf6fa6ab54`) menemukan 14 celah; seluruh temuan Valid + Actionable telah diintegrasikan ke arsitektur di atas (kontras `#AF3E12` & dark button ink `#111110`, font non-default `Schibsted Grotesk` + `Chivo Mono`, fallback `@font-face` metrics, `@astrojs/check` + `@types/bun`, `IntersectionObserver` langsung alih-alih `content-visibility: auto` pada hero, state machine pause 4-flag, redraw canvas saat tema/font berubah, 7-bit ASCII murni, sticky preview stage desktop + inline static strip mobile, `<figure>`/`<figcaption>` + region scrollable untuk diagram, `pageshow`/`storage` theme sync, CSP hash untuk inline script, serta content guard test lintas `.astro` + `.ts`).

## Route & File Structure

```text
public/
  favicon.svg           # Mark Pluto minimalis
  robots.txt            # Sitemap & crawl rules
  _headers              # Cloudflare Pages security headers
src/
  styles/global.css     # Tailwind v4 @import, @theme, @custom-variant dark, tokens, motion, fallback metrics
  data/
    site.ts             # Identitas, hero copy, capabilities, about, timeline, now, footer banner
    projects.ts         # 4 Selected Work terverifikasi + diagram arsitektur ASCII + preview ASCII
    lab.ts              # 8 Lab terverifikasi dikelompokkan berdasarkan fungsi (3 grup)
  lib/
    pluto-ascii.ts      # Pure 3D ASCII Pluto + orbit + starfield + scramble generator
    pluto-motion.ts     # Pure 4-source pause controller state machine
    theme.ts            # Pure theme parser & toggle state helper
  scripts/
    pluto-canvas.ts     # Canvas DOM adapter (HiDPI, IO, ResizeObserver, theme redraw, pointer parallax)
    work-preview.ts     # Desktop hover/focus ASCII preview stage controller
    theme-toggle.ts     # Header theme toggle + pageshow/storage sync
  layouts/
    BaseLayout.astro    # HTML head, zero-FOUC theme script, skip link, Header, Footer, SEO/OG/Twitter
  components/
    Header.astro        # Mark Pluto ASCII, yayayapluto, nav (Work/Lab/About/Contact), theme toggle
    HeroPluto.astro     # Copy hero + Pluto ASCII canvas/fallback + Pause/Play control
    AsciiDivider.astro  # Divider ASCII konsisten + marker section [01]..[06]
    SelectedWork.astro  # Editorial numbered list + sticky ASCII preview stage (desktop) / inline strip (mobile)
    LabIndex.astro      # Indeks/tabel editorial Lab dikelompokkan per fungsi
    Capabilities.astro  # Kelompok kemampuan berbasis fungsi (hanya teknologi dari project ditampilkan)
    AboutNow.astro      # About ringkas, timeline tanpa tanggal karangan, blok Now
    Footer.astro        # Contact sederhana, link GitHub, metadata/colophon, banner ASCII yayayapluto
    AsciiDiagram.astro  # Dark architecture diagram panel (OpenCode) dengan a11y figure/figcaption + scroll region
  pages/
    index.astro         # Route /
    work/[slug].astro   # Route /work/tixwar, /work/parkieee, /work/isyaratku, /work/seporsi-terakhir
    404.astro           # Route /404 (Pluto tersesat)
tests/
  pluto-ascii.test.ts   # Unit test generator ASCII 7-bit & parallax clamp
  pluto-motion.test.ts  # Unit test 4-flag pause controller (WCAG 2.2.2)
  theme.test.ts         # Unit test theme parser & toggle
  content-guard.test.ts # Guard lintas src/: nol em dash, nol banned repo, nol PII, URL https valid
```

## Prototype Plan (Fase 3, Throwaway)

Sebelum menulis halaman produksi penuh, jalankan 1 prototipe HTML throwaway (`scratch/proto-pluto-work.html` di luar `src/` agar tidak mengotori bundle produksi) untuk memvalidasi secara visual dua pertanyaan desain utama:
1. Proporsi, kepadatan karakter, dan keterbacaan planet Pluto ASCII + orbit + starfield di background terang `#F6F4EE` vs gelap `#111110`.
2. Keseimbangan visual daftar Selected Work bernomor + sticky ASCII preview stage (termasuk efek glyph scramble saat hover/focus).

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| ASCII diagram atau banner overflow di 390px | High | 7-bit ASCII murni, container `overflow-x-auto` + `tabindex="0"` untuk diagram, responsive clamped scale/crop untuk banner & hero; diverifikasi lewat Playwright di 390px. |
| Contrast drop di light/dark/dark-panel | High | Seluruh pasangan warna sudah lolos `antislop.check_contrast` >= 4.88:1; dicek ulang di browser pada kedua tema. |
| Inline theme script terblokir CSP di Cloudflare `_headers` | Medium | Hitung SHA-256 hash persis dari inline script setelah build dan uji tanpa console error di preview. |
| Fakta/peran/kontak tidak tersedia | Medium | Tidak dikarang; dihilangkan dengan rapi dari UI dan dicatat di daftar TODO laporan akhir. |

## Open Decisions (Dicatat di TODO Jika Belum Diisi)

- **Email kontak**: diberikan via Plannotator (`mfarrasashshiddiqi@gmail.com`) -> dipasang di section Contact dengan tautan `mailto:` dan tombol salin email (Rauno microinteraction + `aria-live="polite"` feedback).
- **Domain produksi**: `astro.config.mjs` sementara memakai `https://yayayapluto.pages.dev` agar `@astrojs/sitemap` aktif -> tinggal diganti jika sudah punya domain kustom.
- **Cross-model doubt check**: dilewati (proceeding with single-model findings only).
