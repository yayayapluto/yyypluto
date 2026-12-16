# Specification: Portfolio Pribadi yayayapluto (Shidiq)

## Problem Statement

Pengunjung umum (non-programmer, rekan, maupun engineer) yang membuka profil `yayayapluto` belum punya satu situs pribadi yang langsung memperlihatkan siapa Shidiq, apa saja sistem nyata yang pernah dibangun, bagaimana cara kerja sistem-sistem itu secara visual dan mudah dipahami, serta eksperimen kecil yang terkurasi tanpa terasa seperti template AI generik atau terminal gelap yang asing bagi pembaca umum.

## Solution

Membangun website portfolio statis yang cepat dan ringan memakai Astro, TypeScript, dan Tailwind CSS v4 dengan arah editorial terang hangat (terinspirasi restraint editorial Aino, struktur isi dan copy ringkas Paco Coursey, serta grid berbasis karakter dan preview ASCII dari Yannick Gregoire), berpusat pada identitas planet Pluto ASCII yang playful, diagram arsitektur ASCII yang berbeda untuk empat project utama, indeks Lab terkurasi menurut fungsi, serta dark mode toggle yang bersih tanpa flash dan tanpa layout shift.

## User Stories

1. Sebagai pengunjung umum di homepage `/`, gue ingin langsung melihat siapa Shidiq (`yayayapluto`), karya visual planet Pluto ASCII yang ikonik, status singkat, dan dua aksi utama (`Lihat project` dan `GitHub`) tanpa tertutup loading screen atau animasi yang memblokir.
2. Sebagai pengunjung di homepage `/`, gue ingin membaca daftar 4 project utama (`TixWar`, `Parkieee`, `IsyaratKu`, `Seporsi Terakhir`) dalam format editorial bernomor dengan penjelasan satu kalimat yang mudah dipahami non-programmer, stack utama, dan konteks tahun yang terverifikasi.
3. Sebagai pengguna desktop (mouse atau keyboard) yang menyorot atau memfokuskan baris project di Selected Work, gue ingin melihat preview ASCII khusus project tersebut secara halus tanpa menggeser susunan baris di sekitarnya (zero layout shift).
4. Sebagai pengguna ponsel atau tablet (390px / 768px), gue ingin seluruh teks, baris project, preview ASCII, dan planet Pluto tetap proporsional, tidak meluber ke samping (`scrollWidth <= innerWidth`), dan semua tombol punya area sentuh minimal 44x44px.
5. Sebagai pengunjung yang mengklik salah satu project utama, gue ingin masuk ke halaman `/work/[slug]` yang memuat penjelasan untuk audiens umum, masalah yang diselesaikan, cara kerja sistem, panel diagram arsitektur ASCII gelap yang kontras dan terbaca, daftar stack, hal teknis paling menarik, link GitHub terverifikasi, serta navigasi ke project berikutnya.
6. Sebagai pengunjung yang tertarik pada eksperimen kecil Shidiq, gue ingin menelusuri section `Lab` dalam format indeks/tabel editorial yang dikelompokkan berdasarkan fungsi (`Tools & CLI`, `Web & Ekstensi`, `Eksperimen Terminal`) berisi 8 repo terverifikasi dengan penjelasan singkat, stack, dan link GitHub langsung.
7. Sebagai pengunjung yang ingin mengetahui kemampuan Shidiq, gue ingin melihat section `Capabilities` yang dikelompokkan berdasarkan fungsi (`Backend & API`, `Data & Antrean`, `OCR, Visi & Otomasi`, `Web & Tools`) tanpa skill bar persen atau logo wall, dan hanya mencantumkan teknologi yang terbukti ada di project yang ditampilkan.
8. Sebagai pengunjung yang ingin mengenal konteks perjalanan Shidiq, gue ingin membaca section `About` yang ringkas (tanpa nama lengkap, NIM, atau tanggal karangan) beserta timeline singkat (`Project sekolah & UKK`, `Project kuliah & kampus`, `Eksperimen backend & AI tooling sekarang`) dan section `Now` mengenai fokus saat ini.
9. Sebagai pengunjung yang ingin menghubungi atau menelusuri kode Shidiq, gue ingin menemukan section `Contact` dan footer dengan ajakan sederhana, link GitHub, metadata teknis/colophon ringkas, dan banner ASCII besar `yayayapluto` (tanpa alamat email karangan karena email belum diberikan).
10. Sebagai pengunjung yang lebih nyaman membaca tema gelap, gue ingin menyalakan dark mode lewat tombol di header yang membalik terang-gelap dengan bersih, tersimpan di browser, bebas flash saat muat ulang (zero FOUC), dan tetap memenuhi kontras WCAG AA di seluruh elemen.
11. Sebagai pengguna sensitif gerak (`prefers-reduced-motion: reduce`) atau pengguna yang ingin menghentikan gerakan visual, gue ingin animasi canvas Pluto berhenti otomatis saat reduced-motion aktif dan punya tombol Pause/Play yang jelas serta bisa dioperasikan lewat keyboard (WCAG 2.2.2).
12. Sebagai pengguna keyboard saja, gue ingin memakai skip-link ke konten utama, berpindah antar link dan kontrol dengan urutan Tab logis, melihat indikator fokus yang jelas (`:focus-visible`), dan mengaktifkan semua kontrol lewat Enter/Space.
13. Sebagai pengunjung yang membuka URL tidak dikenal, gue ingin melihat halaman 404 kustom bertema planet Pluto yang tersesat lengkap dengan aksi kembali ke beranda.

## Implementation Decisions

### Identitas, Copy, dan Kebijakan Konten
- Identitas tunggal: `yayayapluto`, panggilan `Shidiq`, positioning `backend-leaning builder`, GitHub `https://github.com/yayayapluto`.
- Bahasa seluruh copy website: Bahasa Indonesia santai tapi rapi (diaudit `humanizer-indonesia` dan `antislop-copywriting`), istilah teknis boleh Bahasa Inggris, nol em dash (`—`), nol emoji UI, nol klaim palsu.
- Copy hero memakai dasar dari prompt:
  - Status: `[status: building] backend / tools / experiments`
  - Headline: `Halo, gue Shidiq.` / `yayayapluto di internet.`
  - Deskripsi: `Gue bikin backend, tools, dan sistem yang jelas cara kerjanya, dari API dan antrean sampai OCR dan otomasi.`
  - CTA: `Lihat project` (scroll ke `#work`), `GitHub` (`https://github.com/yayayapluto`, `rel="noopener noreferrer"`).
- Privasi & larangan: nama lengkap, NIM, `daspro-api`, `OMP-jb`, repo bypass/WARP, email karangan, testimoni, angka dampak tak terverifikasi, dan placeholder palsu dilarang muncul di situs.

### Struktur Route dan Halaman
- `/` — Homepage (Header, Hero + Pluto ASCII Canvas, Selected Work [01], Lab [02], Capabilities [03], About [04], Now [05], Contact & Footer dengan banner ASCII besar).
- `/work/[slug]` — Static routes untuk `tixwar`, `parkieee`, `isyaratku`, `seporsi-terakhir`.
- `/404` — Halaman 404 dengan ASCII planet Pluto tersesat dan tautan kembali ke `/`.
- SEO & Meta: `@astrojs/sitemap`, `robots.txt`, Open Graph & Twitter card tags, SVG favicon dari mark Pluto, semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).

### Hierarki Referensi Desain
- Visual utama & editorial restraint: **Aino** (warm off-white ground, ruang kosong besar, label kecil rapi, daftar sparse, 1 aksen warna hemat; Pluto ASCII sebagai karya utama hero).
- Struktur isi & gaya copy: **Paco Coursey** (intro pendek, deskripsi 1 baris, indeks tenang, section Now, copy percaya diri karena ringkas).
- Grid huruf & interaksi ASCII: **Yannick Gregoire** (keselarasan monospace, preview ASCII pada baris project saat hover/focus, dark mode inversi bersih).
- Pendukung sesuai peran saja: **WRDLSS** (starfield halus, divider ASCII, metadata/colophon, banner ASCII footer), **OpenCode** (marker `[01]`/`[+]`/`[status: building]`, panel diagram arsitektur gelap di halaman terang), **Rauno Freiberg** (microinteraction hover/focus/toggle presisi tanpa layout shift), **Matt Bierman** (reaksi halus Pluto hero terhadap pointer), **Anthony Fu** (bio builder & pengelompokan Lab berdasarkan fungsi).

### Arsitektur Teknis & Modul
- Framework: Astro 5 static output (siap Cloudflare Pages, dilengkapi `public/_headers` untuk security headers), TypeScript strict, Tailwind CSS v4 (`@tailwindcss/vite`), `@astrojs/sitemap`.
- Sumber data terstruktur: satu pola konsisten berupa file data TypeScript ter-type (`src/data/projects.ts`, `src/data/lab.ts`, `src/data/site.ts`) yang divalidasi oleh unit test.
- Sistem ASCII: modul pure TypeScript untuk generator/proyeksi planet Pluto + orbit + starfield (`src/lib/pluto-ascii.ts`) yang terpisah dari adapter Canvas DOM (`src/scripts/pluto-canvas.ts`), plus komponen diagram arsitektur ASCII khusus per project dan preview ASCII per baris.
- Tema: default `light` (`#F6F4EE`), dark toggle (`#111110`), sinkronisasi `<meta name="color-scheme">` + `data-theme` + `localStorage` (`pluto-theme`) lewat inline `<script is:inline>` bebas FOUC.

## Testing Decisions

### Seams & Strategi Pengujian
1. **Pure Domain & ASCII Engine Tests (`bun test`)**: menguji perilaku eksternal (bukan detail internal) dari generator frame ASCII Pluto (dimensi grid deterministik, clamp pointer offset, perubahan fase orbit, nol karakter tak valid), resolver state tema (`light`/`dark` default dan transisi), serta validasi integritas data portfolio (tepat 4 Selected Work, 8 Lab terverifikasi, semua URL GitHub valid, nol string terlarang seperti `daspro-api`/`OMP-jb`/nama lengkap/NIM, nol em dash `—` di seluruh copy).
2. **Typecheck & Build Gate**: `astro check` dan `bun run build` memastikan seluruh template Astro, props, route dinamis `/work/[slug]`, dan sitemap terkompilasi bersih.
3. **Browser Runtime, Interaction & Visual QA (Playwright + Chrome DevTools MCP)**: menguji production preview (`astro preview`) di 1440px, 768px, dan 390px untuk semua route (`/`, `/work/tixwar`, `/work/parkieee`, `/work/isyaratku`, `/work/seporsi-terakhir`, `/404`), interaksi klik/hover/focus/keyboard/theme toggle/canvas pause, kontras light & dark, overflow 0px, CLS, console 0 error, serta minimal 2 putaran screenshot-kritik-perbaikan-screenshot ulang.

## Out of Scope

- Backend server, CMS, database, atau autentikasi.
- Deployment ke Cloudflare Pages, `git commit`, atau `git push` (hanya menyiapkan output statis yang siap deploy).
- Form kontak dengan pengiriman email (email kontak belum diberikan; dicatat sebagai TODO).
- Screenshot aplikasi asli atau angka metrik/dampak yang tidak terverifikasi (dicatat sebagai TODO).
- Library berat: React, Next.js, GSAP, Three.js, shadcn, atau icon pack eksternal.

## Further Notes

- Email kontak, domain produksi, screenshot asli project, dan peran eksplisit pada tiap project tidak dikarang dan akan dicantumkan di daftar TODO pada laporan akhir.
- Domain sementara untuk konfigurasi `site` di `astro.config.mjs` (agar `@astrojs/sitemap` menghasilkan XML valid) akan diset ke placeholder konfigurasi yang jelas terdokumentasi di TODO (misal `https://yayayapluto.pages.dev`) tanpa mengklaim domain kustom sudah aktif.
