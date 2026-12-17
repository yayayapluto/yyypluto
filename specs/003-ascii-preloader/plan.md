# Plan: ASCII Pluto Preloader (`003-ascii-preloader`)

> Scope: Tambahan cepat preloader 7-bit ASCII bertema Pluto yang selaras dengan identitas `yayayapluto` dan curtain page transition existing, tanpa mengubah struktur konten atau layout halaman.

---

## 1. Visual & Motion Concept

Selaras dengan bahasa visual `#ascii-curtain` (gelap `#111110`, teks ivory `#EAE5DB`, aksen oranye terbakar `#F06A35`, strictly 7-bit printable ASCII):

- **Top bar telemetry:** `(o)-. YAYAYAPLUTO` di kiri, `[BOOT // OBJ 134340]` di kanan.
- **Centerpiece:**
  - Mini ASCII Pluto orb (7-bit glyph yang berdenyut halus / scramble reveal saat loading).
  - Counter persentase tabular besar (`000%` -> `100%`) dengan font mono.
  - 7-bit ASCII progress rail (`[################........]`) yang terisi mulus sinkron dengan counter.
  - Status phase singkat yang berubah sesuai progres:
    - `000-035%`: `[01] LOCKING ORBIT TELEMETRY`
    - `036-072%`: `[02] LOADING TYPEFACES + SHADERS`
    - `073-099%`: `[03] MOUNTING SCROLL TIMELINE`
    - `100%`: `[OK] READY // ENTERING YAYAYAPLUTO`
- **Exit choreography (GSAP):**
  - Setelah `document.fonts.ready` selesai DAN animasi counter mencapai `100%` (durasi total ringkas ~`1.15s` hingga `1.35s`, hard cap `1.8s` agar tidak pernah terasa lambat).
  - Konten teks preloader fade-slide sedikit ke atas (`y: -16, opacity: 0`, `0.22s`), lalu panel `#ascii-preloader` terangkat penuh ke atas (`yPercent: -100`, `0.62s`, `ease: 'expo.inOut'`).
  - Saat selesai: `visibility: hidden; opacity: 0; pointer-events: none` (tidak pernah bocor di DOM/screenshot), `data-preload` dihapus dari `<html>`, dan scroll Lenis dilepas kembali.

---

## 2. Lifecycle & Zero-Flash Rules

1. **Session-once default:** Disimpan di `sessionStorage` (`pluto-preloaded = '1'`). Tampil penuh saat kunjungan pertama sesi browser, tidak muncul ulang saat pindah halaman internal (`/ -> /work/tixwar -> /`).
2. **Synchronous `<head>` guard (anti-FOUC):** Di inline `<script>` pada `BaseLayout.astro`, set `document.documentElement.dataset.preload = 'active'` **hanya jika**:
   - `sessionStorage.getItem('pluto-preloaded')` belum ada,
   - `sessionStorage.getItem('pluto-transit')` tidak sedang aktif (tidak bentrok dengan `#ascii-curtain`),
   - `window.matchMedia('(prefers-reduced-motion: reduce)').matches` bernilai `false`.
3. **Scroll lock aman:** Saat `:root[data-preload='active']`, `overflow: hidden` diterapkan di `html, body` dan Lenis tidak menjalankan scroll hingga preloader selesai.
4. **Hard failsafe:** Jika karena kondisi apa pun script tertunda, timeout pengaman + `pageshow` (`event.persisted`) langsung membersihkan `data-preload` agar user tidak pernah terkunci.
5. **Aksesibilitas & SEO:** `#ascii-preloader` memiliki `aria-hidden="true"`, halaman SSR tetap ter-render penuh di bawahnya tanpa memblokir crawler, dan langsung diskip untuk `prefers-reduced-motion: reduce`.

---

## 3. Exact Files to Touch

| File | Perubahan |
| :--- | :--- |
| `src/layouts/BaseLayout.astro` | Tambah cek `pluto-preloaded` di `<script is:inline>` `<head>`, tambah markup `#ascii-preloader`, dan muat `<script src="../scripts/preloader.ts"></script>`. |
| `src/styles/global.css` | Tambah style `.ascii-preloader` (`z-index: 90`, `visibility: hidden; opacity: 0` saat idle, aktif hanya di `:root[data-preload='active']`) + scroll lock sementara. |
| `src/scripts/preloader.ts` | Script baru GSAP untuk animasi counter `000% -> 100%`, ASCII Pluto pulse/scramble, 7-bit progress bar, sinkronisasi `document.fonts.ready`, exit upward curtain, dan penyimpanan `sessionStorage`. |
| `public/_headers` | Recompute exact SHA-256 CSP hash untuk inline `<script>` `<head>` yang berubah di `BaseLayout.astro` agar Cloudflare Pages CSP tidak memblokir preloader. |

---

## 4. Fast Delivery Path (Sesuai Request)

- **Tanpa QA panjang / tanpa screenshot Chromium** sesuai instruksi `"tambahan cepat tanpa test dan cek"`.
- Langkah eksekusi setelah approval:
  1. Implementasi `BaseLayout.astro`, `global.css`, dan `preloader.ts`.
  2. `bun run build` -> hitung ulang SHA-256 hash inline `<script>` -> update `public/_headers` -> `bun run build` ulang agar `dist/_headers` sinkron 100%.
  3. Commit bersih atas nama `yayayapluto <yayayapluto@users.noreply.github.com>` (tanpa credit AI), push ke `origin main`, dan deploy ke Cloudflare Pages (`yyypluto` -> `https://yyypluto.my.id/`).
