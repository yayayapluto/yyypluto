# Tasks: Portfolio Pribadi yayayapluto (Shidiq)

Source plan: `specs/001-portfolio-yayayapluto/plan.md`

## Phase 3: Design System & Throwaway Prototype

### Task 1: Scaffold Astro 5 + Tailwind CSS v4 + Fonts + Test Config
**Description:** Inisialisasi `package.json`, `astro.config.mjs`, `tsconfig.json`, `public/favicon.svg`, `public/robots.txt`, `public/_headers`, dan `src/styles/global.css` dengan seluruh token warna terverifikasi AA, `@custom-variant dark`, font `Schibsted Grotesk`, `Chivo Mono`, dan `Instrument Serif` (400 italic), serta fallback metrics anti-CLS.
**Acceptance criteria:**
- [ ] `bun install` sukses hanya dengan `bun.lock`
- [ ] `bun x astro check` dan `bun run build` exit 0 pada halaman dasar
- [ ] Semua token warna light, dark, dan dark-panel sesuai hasil `antislop.check_contrast`
**Verification:** `rtk bun x astro check` dan `rtk bun run build`
**Scope:** Medium (5 files)

### Task 2: Throwaway Prototype Hero Pluto ASCII & Work Preview
**Description:** Buat prototipe throwaway di folder scratch (`scratch/proto-pluto-work.html`) untuk menguji kepadatan ASCII Pluto + orbit + starfield dan tata letak sticky ASCII preview stage di mode terang/gelap, lalu dokumentasikan keputusan visual yang dikunci ke `DESIGN.md`.
**Acceptance criteria:**
- [ ] Proporsi Pluto ASCII dan orbit terbaca jelas di terang & gelap
- [ ] Preview stage Selected Work terasa tenang, presisi, dan zero layout shift
- [ ] Keputusan final dicatat di `DESIGN.md`; kode prototipe tidak masuk bundle `src/`
**Verification:** Inspeksi browser Playwright di desktop & mobile
**Scope:** Small (1 scratch file + update `DESIGN.md`)

### Checkpoint A: Foundation & Visual Validation
- [ ] Scaffold Astro + Tailwind v4 build bersih
- [ ] Prototipe Pluto & Work preview tervalidasi secara visual

## Phase 4: TDD Core Modules & Vertical Slices

### Task 3: TDD Pure ASCII Engine, Pause State Machine, & Theme Resolver
**Description:** Tulis failing tests dulu (`tests/pluto-ascii.test.ts`, `tests/pluto-motion.test.ts`, `tests/theme.test.ts`) lalu implementasikan `src/lib/pluto-ascii.ts`, `src/lib/pluto-motion.ts`, dan `src/lib/theme.ts`.
**Acceptance criteria:**
- [ ] Generator Pluto hanya menghasilkan karakter 7-bit printable ASCII dengan dimensi persis
- [ ] Pause controller menjaga `userPaused` tetap terkunci meski melewati siklus `offscreen` / `tabHidden`
- [ ] Theme parser mengembalikan `'light'` untuk semua nilai selain `'dark'`
**Verification:** `rtk bun test` (RED -> GREEN -> REFACTOR)
**Scope:** Medium (6 files: 3 test + 3 lib)

### Task 4: Typed Portfolio Data & Repository Content Guard Tests
**Description:** Buat `src/data/site.ts`, `src/data/projects.ts` (4 Selected Work lengkap dengan diagram arsitektur ASCII 7-bit + preview ASCII + teks audiens umum), dan `src/data/lab.ts` (8 Lab dikelompokkan dalam 3 fungsi), serta `tests/content-guard.test.ts` yang memindai seluruh `src/` terhadap em dash, banned repo, PII, dan protokol URL.
**Acceptance criteria:**
- [ ] Tepat 4 Selected Work dan 8 Lab terverifikasi sesuai repo GitHub
- [ ] Nol `daspro-api`, `OMP-jb`, nama lengkap, NIM, email karangan, atau em dash (`—`)
- [ ] Seluruh URL eksternal valid `https://`
**Verification:** `rtk bun test`
**Scope:** Medium (4 files)

### Task 5: BaseLayout, Zero-FOUC Theme Toggle, Header, & Footer
**Description:** Implementasikan `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/AsciiDivider.astro`, dan `src/scripts/theme-toggle.ts` (inline FOUC script, skip link, mark Pluto ASCII, navigasi Work/Lab/About/Contact, toggle tema bebas CLS, colophon & banner ASCII footer `yayayapluto`).
**Acceptance criteria:**
- [ ] Default light mode; toggle dark mode tersimpan, zero-FOUC, sinkron `pageshow` & `storage`
- [ ] Semua link navigasi mengarah ke section nyata; touch target >= 44px
- [ ] Banner ASCII footer tidak overflow di 390px
**Verification:** `rtk bun x astro check` & `rtk bun run build`
**Scope:** Medium (5 files)

### Task 6: Hero Pluto Interactive Section & Selected Work Section
**Description:** Implementasikan `src/components/HeroPluto.astro`, `src/scripts/pluto-canvas.ts`, `src/components/SelectedWork.astro`, dan `src/scripts/work-preview.ts`.
**Acceptance criteria:**
- [ ] Hero memuat copy dasar exact, status `[status: building] backend / tools / experiments`, 2 CTA (`Lihat project`, `GitHub`), Pluto canvas + static `<pre>` fallback bertumpuk zero-CLS, dan tombol Pause/Play WCAG 2.2.2
- [ ] Hover/focus baris Selected Work di desktop mengganti sticky ASCII preview stage dengan scramble halus; mobile menampilkan strip ASCII statis tanpa tap conflict
**Verification:** `rtk bun test` & `rtk bun x astro check` & `rtk bun run build`
**Scope:** Medium (4 files)

### Task 7: Lab Index, Capabilities, About/Now, & Homepage Assembly
**Description:** Implementasikan `src/components/LabIndex.astro`, `src/components/Capabilities.astro`, `src/components/AboutNow.astro`, dan rakit `src/pages/index.astro`.
**Acceptance criteria:**
- [ ] Lab tampil sebagai indeks/tabel editorial terkelompok per fungsi (8 repo)
- [ ] Capabilities dikelompokkan berdasarkan fungsi, tanpa skill bar persen/logo wall, hanya teknologi yang terbukti dipakai di project
- [ ] About + timeline tanpa tanggal karangan + section Now tenang dan ringkas
**Verification:** `rtk bun test` & `rtk bun run build`
**Scope:** Medium (4 files)

### Task 8: Project Detail Pages (`/work/[slug]`) & Lost Pluto 404 Page
**Description:** Implementasikan `src/components/AsciiDiagram.astro` (panel gelap OpenCode dengan `<figure>`, `<figcaption>`, dan scrollable region), `src/pages/work/[slug].astro` (untuk 4 project utama lengkap dengan navigasi ke project berikutnya), serta `src/pages/404.astro` (planet Pluto tersesat).
**Acceptance criteria:**
- [ ] Seluruh 4 route `/work/tixwar`, `/work/parkieee`, `/work/isyaratku`, `/work/seporsi-terakhir` ter-build statis
- [ ] Setiap halaman detail memiliki: penjelasan umum, masalah, cara kerja, panel diagram arsitektur ASCII gelap yang unik, stack, hal teknis paling menarik, link GitHub terverifikasi, dan link project berikutnya
- [ ] Halaman `/404` ramah, punya Pluto ASCII tersesat, dan tombol kembali ke beranda
**Verification:** `rtk bun test` & `rtk bun x astro check` & `rtk bun run build`
**Scope:** Small (3 files)

### Checkpoint B: Complete Functional Build
- [ ] `bun test`, `astro check`, `bun run build` semuanya hijau
- [ ] Sitemap XML dan seluruh halaman statis terbentuk di `dist/`

## Phase 5 & 6: Motion Polish & Indonesian Copy Humanization

### Task 9: Motion Choreography, Performance & Removal Audit
**Description:** Terapkan `emil-design-eng`, `animate`, `choreograph`, `animation-performance`, `review-animations`, dan `remove-animations`: pastikan setiap transisi pakai custom `--ease-out`, durasi `< 300ms`, hanya `transform`/`opacity`, gated `@media (hover: hover) and (pointer: fine)`, `prefers-reduced-motion`, dan hapus gerak yang tidak punya tujuan UX.
**Acceptance criteria:**
- [ ] Zero `transition: all`, zero `ease-in`, zero `scale(0)`
- [ ] Canvas berjalan dalam frame budget dan berhenti total saat off-screen / hidden / paused / reduced-motion
**Verification:** Review tabel Before/After + DevTools frame check
**Scope:** Small (2–3 files)

### Task 10: Copy Audit (`humanizer-indonesia` + `antislop-copywriting`)
**Description:** Audit seluruh copy Bahasa Indonesia (hero, work, detail 4 project, lab, capabilities, about, now, contact, 404) terhadap `humanizer-indonesia` dan `antislop-copywriting`, plus `asd-ste100` untuk label teknis Inggris. Pastikan nol em dash, nol kalke/buzzword, nol klaim palsu.
**Acceptance criteria:**
- [ ] Copy terdengar natural untuk audiens umum Indonesia sebelum masuk detail teknis
- [ ] `tests/content-guard.test.ts` lulus 100%
**Verification:** `rtk bun test`
**Scope:** Small (3 data/page files)

## Phase 7: Visual, Interactive, A11y, Break-UI & Perf QA

### Task 11: Production Preview Verification & Round 1 Screenshot Critique
**Description:** Jalankan `astro preview`, buka `/`, 4 route `/work/[slug]`, dan `/404` dengan Playwright + Chrome DevTools MCP. Verifikasi semua klik, navigasi, toggle tema, pause/play canvas, hover/focus preview, keyboard Tab/Enter, console error (0), network error (0), overflow (0px), kontras light & dark, dan CLS. Ambil screenshot desktop 1440px, tablet 768px, mobile 390px (homepage light & dark + detail project + 404) lalu lakukan Impeccable critique, `web-design-guidelines`, `a11y`, `antislop-layoutmobile`, `antislop-human`, dan stress-test `break-ui`.
**Acceptance criteria:**
- [ ] Semua screenshot dibuka dan diperiksa secara visual
- [ ] Daftar temuan Round 1 dicatat lengkap (overlap, ruang kosong, ritme, kontras, mobile, break-ui)
**Verification:** Playwright screenshots + DevTools metrics + console log
**Scope:** QA pass

### Task 12: Fix Round 1 Findings & Round 2 Re-Screenshot Verification
**Description:** Terapkan seluruh perbaikan dari Round 1 (termasuk `code-simplification`, `ponytail-review`, `antislop-code`), rebuild production, jalankan ulang test & typecheck, lalu ambil screenshot ulang (Round 2) di 1440px, 768px, 390px untuk homepage dan halaman detail project. Pastikan semua temuan penting tuntas dan Antislop Delivery Gate 100% PASS.
**Acceptance criteria:**
- [ ] Minimal 2 putaran screenshot -> kritik -> fix -> re-screenshot lengkap untuk `/` dan 1 `/work/[slug]`
- [ ] Zero console error, zero horizontal overflow, CLS <= 0.1, semua kontrol terverifikasi klik & keyboard
- [ ] Antislop Delivery Gate PASS 100%
**Verification:** Rebuild + Playwright Round 2 screenshots + DevTools verification
**Scope:** Small–Medium (targeted fixes)

## Phase 8: Security Audit, Documentation & Final Handoff

### Task 13: Security Audit, Hardening, README & Final Ledger
**Description:** Jalankan `security-audit` dan `security-and-hardening` (cek dependency, `public/_headers` + CSP hash inline script, external links `rel="noopener noreferrer"`, nol PII/secrets/banned repos), perbarui `DESIGN.md` final dari implementasi nyata, buat `README.md` sesuai `skill://readme` + `AGENTS.md` (dengan diagram alur dikompilasi `pele` jika menyertakan flow diagram), dan lengkapi skill ledger + laporan akhir Bahasa Indonesia.
**Acceptance criteria:**
- [ ] Security audit selesai tanpa temuan Critical/High
- [ ] `rtk bun test`, `rtk bun x astro check`, `rtk bun run build` semuanya exit 0 pada kondisi final
- [ ] Tidak ada commit, push, atau deploy yang dilakukan tanpa izin
**Verification:** Final gate run + laporan lengkap ke user
**Scope:** Small (docs + headers)
