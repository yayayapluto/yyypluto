# Implementation Plan (v2): 2.5D Pluto Wormhole & Warp Dimension Scroll (`004-pluto-wormhole-scroll`)

> **Keputusan Terkunci dari Review #1:**
> - **Arah dipilih:** **Opsi A (2.5D Edition)** - *Editorial 2.5D Z-Axis Warp Stage ("Dive Into Pluto" Hybrid)*
> - **Dimensi visual:** Diperkaya menjadi **2.5D nyata** (3-layer depth parallax di kanvas ASCII + vanishing point mengikuti kursor + CSS 3D perspective planes untuk konten, tetap datar & tajam saat berhenti di reading plateau).
> - **Page Transition:** Upgrade `#ascii-curtain` menjadi **Radial 2.5D ASCII Wormhole Jump** (`/ <-> /work/[slug]`).
> - **Audio:** Tambah **Procedural Web Audio Soundscape** (zero file audio/MP3, pure Web Audio API ~1.5 KB, opt-in toggle `[ Sound ]` agar ramah browser & tidak mengganggu).

---

## 1. Bagaimana Kita Membuatnya Benar-Benar **2.5D** (Tanpa Three.js / WebGL Berat)

Biar terasa nyata sebagai **2.5D depth** (bukan sekadar zoom 2D datar), kita menggabungkan **2 sistem 2.5D yang sinkron**:

### A. 3-Layer Depth Engine di Pure 7-Bit ASCII Canvas (`src/lib/pluto-warp.ts`)
Setiap frame 7-bit ASCII (` .,-:=+*x#%@`) dirender dari 3 bidang kedalaman (`Z`) dengan kecepatan gerak dan respons kursor berbeda:
1. **Far Plane (`z = 0.25`) - Deep Starfield & Gravity Lattice:** Pergeseran parallax paling pelan, memberi jangkar cakrawala luar angkasa.
2. **Mid Plane (`z = 0.65`) - 3D-Projected Pluto Sphere & Polar Wormhole Rings:**
   - Di Hero (`Zone 00`): Pluto sphere berotasi 3D dengan Tombaugh Regio + cincin Charon yang memotong di depan dan belakang bola Pluto.
   - Saat scroll dive (`Zone 01`): Vanishing point terowongan wormhole ikut bergeser halus mengikuti posisi kursor (`pointerX`, `pointerY`), dan cincin polar yang lebih dekat ke kamera bergerak jauh lebih cepat daripada cincin di kedalaman terowongan.
3. **Near Plane (`z = 1.35`) - Foreground Velocity Dust & Streaks:** Partikel ASCII tipis (`.`, `-`, `+`, `*`) melesat cepat melewati tepi layar sesuai `lenis.velocity`, menciptakan efek kedalaman 2.5D seketika begitu scroll atau mouse digerakkan.

### B. CSS 2.5D Perspective Stage Planes (`perspective: 1100px; transform-style: preserve-3d`)
Hanya aktif di **Desktop (`>= 1024px`) + `prefers-reduced-motion: no-preference`**:
- **Reading Plateau Rule (Anti-Blur & WCAG Aman):** Ketika user berhenti membaca di sebuah proyek/section, plane konten selalu terkunci rata di `translate3d(0,0,0) rotateX(0) rotateY(0) scale(1)` sehingga teks 100% tajam tanpa blur subpixel.
- **Hero (`CH.00 // ORBIT`):**
  - Pointer gerak halus memberi tilt 2.5D tipis pada panggung (`rotateX` / `rotateY` max `+/-2.2deg`, damped via `gsap.quickTo`).
  - Saat mulai scroll turun: **layer teks Hero meluncur maju melewati kamera (`translateZ(+85px)`, opacity -> 0)** sementara **Pluto di mid-plane mengembang membuka portal wormhole** di belakangnya (true multi-plane 2.5D separation!).
- **Selected Work (`CH.01 // SYSTEMS` - Subspace Core):**
  - Transisi antar 4 proyek (`TixWar` -> `Parkieee` -> `IsyaratKu` -> `Seporsi Terakhir`) bergerak sepanjang sumbu-Z: proyek lama terdorong melewati kamera (`translateZ(+70px)`) sementara proyek baru muncul dari kedalaman wormhole (`translateZ(-130px) -> 0`), dibarengi **180ms radial ASCII micro-warp surge** di kanvas belakang.
  - Panel dark blueprint di sisi kanan mendapat subtle 2.5D pointer tilt (`max +/-1.8deg`) saat hover.
- **Lab Orbital Corridor (`CH.02 // LAB`):**
  - Track horizontal dibungkus `perspective: 1100px`. Kartu yang melintas di tengah layar maju rata (`translateZ(0) rotateY(0)`), sedangkan kartu di kiri/kanan menekuk halus mengikuti lengkung orbit (`rotateY(+/-5deg) translateZ(-36px)`), dibarengi drift starfield ASCII menyamping.
- **Capabilities (`CH.03`) & About/Now (`CH.04`) + Footer (`CH.05`):**
  - Bidang baca kembali tenang dengan lapisan latar koordinat gravitasi 2.5D super halus agar pemindaian skill, bio, dan kontak tetap mudah.

---

## 2. Alur 6 Zona Perjalanan (`000%` -> `100%`) + Polarity Shift

| Zona | Range Scroll | Chapter HUD | Visual 2.5D & Polarity |
| :--- | :--- | :--- | :--- |
| **Zone 00** | `00% - 14%` | `CH.00 // ORBIT` | Warm Paper `#F6F4EE` (atau Dark Mode aktif). Hero editorial + Pluto/Charon 3D ASCII. Mulai scroll -> teks Hero memisah ke depan, Pluto mendekat & cincin membuka gerbang. |
| **Zone 01** | `14% - 24%` | `CH.01 // WORMHOLE` | **Event Horizon Dive.** Kanvas berubah jadi full-bleed 2.5D Polar ASCII Wormhole dengan streak oranye `#F06A35` reaktif terhadap `lenis.velocity`. Polarity ground bertransisi halus ke **Obsidian Core** (`#111110` di Light Mode / `#090908` di Dark Mode). Telemetry hidup: `ALT 1188KM -> 000KM // WARP 4.2c`. |
| **Zone 02** | `24% - 58%` | `CH.02 // SYSTEMS` | **Subspace Core (`Selected Work`).** Di dalam ruang inti gelap yang tenang & kontras tinggi (`>= 7:1`), 4 project berganti lewat transisi Z-depth + micro-warp pulse. Blueprint ASCII 3-step & `[ Simulate flow ]` tetap 100% interaktif dan bisa diklik. |
| **Zone 03** | `58% - 74%` | `CH.03 // KUIPER` | **Warp Exit -> Lab Orbital Corridor.** Keluar dari inti kembali ke ground tema aktif (`#F6F4EE` / `#111110`). 6 repo Lab meluncur horizontal dengan lengkung 2.5D orbital shelf. |
| **Zone 04** | `74% - 88%` | `CH.04 // GRAVITY` | **Capabilities & About / Now.** Warp mereda jadi garis koordinat gravitasi ASCII tipis di latar; timeline burnt-orange & ledger kemampuan tetap jernih dibaca. |
| **Zone 05** | `88% - 100%` | `CH.05 // SIGNAL` | **Deep Space Signal (`Contact` & Footer).** Kamera menarik mundur ke ruang terbuka dengan giant `100vw` `YAYAYAPLUTO` banner + beacon orbit berdenyut. |

### Navigasi Cepat (Anti Scroll-Trap)
- **Header Nav (`Work`, `Lab`, `About`, `Contact`):** Tetap langsung melakukan *fast-warp jump* (`< 0.9s`) ke koordinat Z yang tepat via `lenis.scrollTo`.
- **Right Waypoint Warp Rail (`src/components/WarpRail.astro`, desktop `xl:`):** 6 titik monospace tipis (`00`..`05`) di sisi kanan dengan label chapter saat hover/focus, `min-h-[44px]` target aksesibel, 1 klik langsung loncat ke zona mana pun.
- **Mobile (`< 1024px`) & Reduced Motion:** Tanpa scroll-pinning berat; mengalir vertikal super mulus dengan divider portal ASCII ringkas, dan tombol `Pause` / `prefers-reduced-motion: reduce` langsung membekukan seluruh efek 2.5D/warp ke mode statis bersih.

---

## 3. Upgrade Page Transition (`#ascii-curtain` -> Radial 2.5D ASCII Wormhole Jump)

Saat user klik link internal seperti `[ Open full case study -> ]` (`/ -> /work/tixwar`) atau kembali ke `/`:
- **Exit (`~380ms`):** Kanvas radial ASCII wormhole di dalam `#ascii-curtain` menyala dari tepi layar, cincin glyph menyedot cepat ke pusat sambil menampilkan telemetry `[ WARP // -> /WORK/TIXWAR ]`.
- **Enter (`~420ms`):** Di halaman tujuan, cincin wormhole meledak keluar membuka halaman secara mulus (tanpa FOUC tema, menggunakan `sessionStorage` flag `pluto-transit` yang sudah ada).

---

## 4. Procedural Web Audio Soundscape (`src/scripts/warp-audio.ts`)

Zero file MP3/WAV (tidak menambah aset jaringan, ~1.5 KB gzipped TypeScript murni menggunakan browser `AudioContext`):

### Aturan Kontrol & Kenyamanan
- **Default: Off (`[ Sound: Off ]`)** saat pertama masuk halaman (mematuhi aturan autoplay browser modern & etika portofolio di kantor/meeting).
- **Toggle aksesibel** di Hero HUD dan Header (`[ ))) Sound ]` / `[ x Mute ]`, `min-h-[44px]`, keyboard-accessible). Status disimpan di `sessionStorage` (`pluto-audio`).
- **Auto-silence aman:** Otomatis mute halus (`fade 120ms`) saat user menekan tombol `Pause`, berpindah tab (`document.visibilityState === 'hidden'`), atau saat `prefers-reduced-motion: reduce`.

### 4 Suara Editorial-SciFi (Halus, Warm Analog - Bukan Laser Norak)
1. **Orbit Sub-Drone (Ambient Bed):** Dual detuned low-pass sine/triangle (`55 Hz` + `82.4 Hz`, volume sangat lembut `-26 dB`). Frekuensi low-pass filter terbuka pelan saat menyelam masuk ke Wormhole (`Zone 01`) lalu mereda lagi saat keluar di `Zone 03`.
2. **Velocity-Reactive Warp Whoosh:** Bandpass-filtered noise yang gain & frekuensi tengahnya dipetakan langsung ke damped `lenis.velocity`. Scroll pelan = desiran ruang hampa super lembut; flick scroll kencang menembus wormhole = *resonant warp swell* yang responsif.
3. **Pluto Pulse Sonar:** Nada FM bell lembut (`440 Hz -> 220 Hz`, decay `420ms`) ketika user klik area Hero atau tombol `[ + Pulse ]` untuk melepaskan shockwave ASCII.
4. **Telemetry Micro-Click & Page Warp Sweep:** Klik relay analog `18ms` saat berpindah project/step di Selected Work atau klik Waypoint Rail, plus *soft pitch sweep* `360ms` saat Radial Wormhole Page Jump aktif.

---

## 5. Exact File Plan

| File | Aksi | Tanggung Jawab |
| :--- | :--- | :--- |
| `src/lib/pluto-warp.ts` | **Baru** | Engine murni 7-bit ASCII 2.5D: 3-layer depth (far starfield, mid Pluto->Polar Wormhole morph, near velocity streaks), radial transition renderer, & telemetry formatter. |
| `src/scripts/warp-state.ts` | **Baru** | Reactive state bus ringan (`progress`, `velocity`, `zone`, `warpIntensity`, `pointerX/Y`, `pulseQueue`, `coreActive`). |
| `src/scripts/warp-audio.ts` | **Baru** | Procedural Web Audio synthesizer (orbit sub-drone, velocity warp whoosh, pulse sonar, telemetry click, warp jump sweep) + kontrol opt-in `[ Sound ]` + auto-silence. |
| `src/components/WarpStage.astro` + `src/scripts/warp-canvas.ts` | **Baru** | Fixed full-viewport 2.5D ASCII `<canvas>` untuk desktop yang menyatukan Hero Pluto + Wormhole Dive + Subspace + Lab drift tanpa patahan, plus click-pulse & pointer tilt. |
| `src/components/WarpRail.astro` | **Baru** | Waypoint jump rail sisi kanan desktop (`00 ORBIT` .. `05 SIGNAL`) dengan indikator aktif live & keyboard support. |
| `src/components/Header.astro` | **Update** | Tambah indikator telemetry ringkas (`ALT / WARP`) di HUD desktop + toggle `[ Sound ]` kompak. |
| `src/components/HeroPluto.astro` | **Update** | Pasang wrapper 2.5D perspective untuk pemisahan teks vs Pluto saat dive, tetap pertahankan SSR `<pre>` fallback & dedicated mobile canvas, plus tombol `[ Sound ]` di Hero HUD. |
| `src/components/SelectedWork.astro` + `src/scripts/work-preview.ts` | **Update** | Pasang wrapper `perspective: 1200px` untuk transisi Z-depth antar proyek `01..04`, trigger 180ms micro-warp surge & telemetry click audio, plus subtle 2.5D hover tilt pada dark blueprint panel. |
| `src/components/LabIndex.astro` | **Update** | Pasang orbital 2.5D depth curve pada kartu saat track horizontal berjalan. |
| `src/scripts/motion-gsap.ts` | **Update** | Tambah pinned **Pluto Dive -> Wormhole** ScrollTrigger (`+=150%`), teruskan damped `lenis.velocity` ke `warp-state` & `warp-audio`, kelola polarity shift `.warp-core-active`, dan sinkronkan `WarpRail`. |
| `src/scripts/page-transition.ts` + `src/layouts/BaseLayout.astro` | **Update** | Upgrade `#ascii-curtain` dengan kanvas mini radial 2.5D ASCII wormhole jump + muat `WarpStage`, `WarpRail`, dan `warp-audio.ts`. |
| `src/styles/global.css` | **Update** | Tambah style 2.5D perspective helpers, `.warp-core-active` (WCAG AA verified light & dark polarity), `.warp-rail`, dan hard fallback `@media (prefers-reduced-motion: reduce)`. |
| `tests/pluto-warp.test.ts` | **Baru** | Unit test deterministik: strict 7-bit printable ASCII di semua fase `0..1`, batas dimensi frame, ketahanan terhadap velocity ekstrem / `NaN`, dan format telemetry. |
| `public/_headers` | **Update** | Hitung ulang SHA-256 CSP hash jika ada perubahan inline `<script>` di `BaseLayout.astro`. |

---

## 6. Verifikasi & Acceptance Criteria (`CONSTRAINTS.md`)

1. `bun test`, `bun run check`, dan `bun run build` lolos 100% tanpa error maupun warning suppression.
2. **Contrast check (WCAG 2.2 AA):** Normal `>= 4.5:1`, Large `>= 3.0:1` pada Light Mode, Dark Mode, dan **Obsidian Core (`.warp-core-active`)**.
3. **Browser Visual & Functional QA (Playwright + Chrome DevTools):**
   - Verifikasi screenshot di `1440px` pada semua tahap: `0%` (Hero Orbit), `18%` (tengah 2.5D Wormhole Dive), `35%` (Selected Work di Subspace Core), `65%` (Lab 2.5D Orbital Corridor), `95%` (Footer Signal), plus transisi ke `/work/tixwar`.
   - Verifikasi `768px` dan `390px`: `0px` horizontal overflow, touch target `>= 44px`, tidak ada scroll trap.
   - Verifikasi `0` console error, `0` page error, `CLS <= 0.1`, toggle `[ Sound ]` bekerja tanpa error autoplay, global `Pause` membekukan kanvas + audio, dan `prefers-reduced-motion: reduce` bersih total.
4. **Bundle Budget:** Ukur dan laporkan total gzipped client JS hasil build (zero Three.js, zero audio assets).
