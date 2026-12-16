# yayayapluto / Portfolio Pribadi (Shidiq)

Portfolio statis untuk **yayayapluto** (`Shidiq`), backend-leaning builder. Dibangun dengan gaya editorial terang hangat yang hemat warna, berpusat pada planet Pluto 7-bit ASCII generatif di hero serta diagram arsitektur sistem ASCII untuk setiap project utama.

## Fitur Utama

- **Hero Planet Pluto 7-bit ASCII (Full-Bleed):** Kanvas generatif full-bleed (~28 FPS) dengan orbit Charon, cincin orbital luar, starfield halus, reaksi pointer, gelombang shockwave ASCII saat klik, dukungan `prefers-reduced-motion`, dan kontrol global `Pause`/`Play` (WCAG 2.2.2).
- **Selected Work (4 Sistem Utama):** Daftar editorial bernomor (`TixWar`, `Parkieee`, `IsyaratKu`, `Seporsi Terakhir`) dengan preview arsitektur ASCII hidup (paket data berjalan + glyph scramble saat hover/fokus) dan halaman detail `/work/[slug]`.
- **Lab & Experiments Terkurasi:** Indeks datar berisi 6 repo pilihan dengan tag kategori singkat (`Desktop`, `CLI`, `Hybrid`, `Web`, `Terminal`).
- **Animasi Glyph ASCII Menyeluruh:** Divider sinyal ASCII bergerak antarsection, aliran paket live pada diagram arsitektur, hover glyph-scramble pada tautan & judul, radar Now, serta gelombang interaktif di banner ASCII footer.
- **Mode Terang & Gelap Tanpa Flash:** Default terang hangat (`#F6F4EE`), bisa dibalik bersih ke mode gelap (`#111110`) tanpa FOUC dan tanpa pergeseran layout (`CLS = 0`).
- **Aksesibel & Siap Cloudflare Pages:** Header keamanan (`public/_headers`) dengan strict hash-based CSP, sitemap XML otomatis, `robots.txt`, serta halaman 404 Pluto tersesat.

## Arsitektur & Alur Sistem

```text
  [src/data/*] (site, projects, lab)
        |
        v
  [Astro 7 Static Build] ---> [dist/ HTML + CSS + client JS ringan]
        |                                       |
        +--> [src/lib/pluto-ascii.ts]           +--> / (Homepage)
        +--> [src/lib/pluto-motion.ts]          +--> /work/[slug] (4 detail pages)
        +--> [src/lib/theme.ts]                 +--> /404.html + sitemap-index.xml
```

## Tech Stack

- **Framework:** Astro 7 (`output: 'static'`) + `@astrojs/sitemap`
- **Bahasa:** TypeScript (strict)
- **Styling & Motion:** Tailwind CSS v4 (`@tailwindcss/vite`), GSAP + ScrollTrigger, Lenis smooth scroll, dan smooth cursor berbasis `gsap.quickTo`
- **Referensi Desain:** Terdokumentasi di `REFERENCES.md` dan `DESIGN.md`
- **Tipografi Self-Hosted:** `@fontsource-variable/schibsted-grotesk`, `@fontsource-variable/chivo-mono`, `@fontsource/instrument-serif` (italic only)
- **Package Manager & Test Runner:** Bun (`bun.lock`, `bun test`)

## Struktur Direktori

```text
.
├── public/
│   ├── _headers          # Header keamanan + strict hash CSP (Cloudflare Pages)
│   ├── favicon.svg       # Favicon mark Pluto
│   └── robots.txt        # Konfigurasi crawler + sitemap
├── src/
│   ├── components/       # Header, HeroPluto, SelectedWork, LabIndex, Capabilities, AboutNow, AsciiDiagram, AsciiDivider, Footer
│   ├── data/             # Data typed terverifikasi (site.ts, projects.ts, lab.ts)
│   ├── layouts/          # BaseLayout.astro (meta SEO, OG/Twitter, zero-FOUC theme script)
│   ├── lib/              # Pure logic (pluto-ascii.ts, pluto-motion.ts, theme.ts)
│   ├── pages/            # index.astro, work/[slug].astro, 404.astro
│   ├── scripts/          # Client island scripts ringan (pluto-canvas.ts, work-preview.ts, theme-toggle.ts)
│   └── styles/           # global.css (Tailwind v4 tokens, theme inversion, a11y focus)
├── tests/                # Unit tests (pluto-ascii, pluto-motion, theme, content-guard)
├── DESIGN.md             # Kontrak desain, token warna terverifikasi, dan hasil finish review
├── PRODUCT.md            # Ringkasan produk & positioning
├── CONSTRAINTS.md        # Standar kualitas tertulis
└── astro.config.mjs      # Konfigurasi Astro, Vite Tailwind v4, dan sitemap
```

## Prasyarat

- [Bun](https://bun.sh/) v1.3 atau lebih baru

## Instalasi & Menjalankan Lokal

```bash
bun install
bun run dev
```

Untuk build produksi dan menjalankan preview statis lokal:

```bash
bun run build
bun run preview
```

## Skrip Tersedia

| Perintah          | Fungsi                                                          |
| ----------------- | --------------------------------------------------------------- |
| `bun run dev`     | Menjalankan server pengembangan Astro                           |
| `bun run check`   | Menjalankan pemeriksaan tipe Astro + TypeScript (`astro check`) |
| `bun test`        | Menjalankan seluruh unit test di `tests/`                       |
| `bun run build`   | Membangun output statis ke `dist/` beserta `sitemap-index.xml`  |
| `bun run preview` | Menjalankan preview hasil build produksi dari `dist/`           |

## Pengujian & Verifikasi

```bash
bun test
bun run check
bun run build
```

Seluruh pengujian mencakup logika generator Pluto 7-bit ASCII, state machine animasi & reduced-motion, utilitas tema, serta penjaga konten (zero em dash, zero data sensitif, dan validasi URL GitHub).

## Deploy (Cloudflare Pages)

Project ini sudah disiapkan untuk deploy statis ke Cloudflare Pages:

- **Build command:** `bun run build`
- **Build output directory:** `dist`
- **Security headers:** otomatis dibaca dari `public/_headers`
- **Domain produksi:** `https://yyypluto.my.id` (terpasang di `astro.config.mjs` dan `public/robots.txt`)

## Catatan & Lisensi

Konten dan kode portfolio ini milik **yayayapluto** (`Shidiq`).
