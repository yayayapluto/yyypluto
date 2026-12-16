# Redesign Plan: Full GSAP Scroll Storytelling & Meaningful Interactive ASCII

## 1. Diagnosis of Current Issue (from Live Screenshot)

Looking at the live site (`https://yyypluto.my.id/`) screenshot:
- The right-hand Selected Work canvas currently renders abstract diagonal ASCII stripes + generic waves (`src/lib/work-shaders.ts`). Visually it feels like **random decorative ASCII art disconnected from what each project actually does**.
- Scrolling down the page still feels mostly like stacked vertical sections with light entrance fades, rather than a **pinned, scrubbed GSAP storytelling journey** where every scroll actively advances a narrative and illuminates real systems.

## 2. Core Design Principles for This Overhaul

1. **Zero Random ASCII Art:** Every ASCII visual on the site must directly explain or simulate a real system or tool (`Pluto` for identity, real interactive architecture blueprints for the 4 Selected Work projects, real mini tool previews for the 6 Lab repos). Delete `src/lib/work-shaders.ts` completely.
2. **True Pinned & Scrubbed GSAP Storytelling:** Use `GSAP` + `ScrollTrigger` (`pin: true`, `scrub`) + `Lenis` so scrolling literally moves through chapters and steps, rather than just fading static blocks once.
3. **Interactive & Clickable Too:** Every scroll-driven stage also supports direct clicking (chapter jump tabs, step click, and a live `[ Simulate flow ]` button) so visitors are never trapped by scroll-only UI.
4. **Performance, Accessibility & Restraint Preserved:** Warm off-white (`#F6F4EE`) + deep ink (`#111110`) + single burnt-orange accent (`#AF3E12` / `#F06A35`), clean dark mode inversion, strict 7-bit ASCII, `CLS = 0`, global `Pause`/`Play`, and automatic `prefers-reduced-motion` static fallback.

---

## 3. Scene-by-Scene Storytelling Architecture

### Scene 0 — Hero (`CH.00 // ORBIT`): Pinned Orbit-to-Systems Transition
- **Visual:** Keep the full-bleed `100svh` high-density Pluto + Charon ASCII field (identity centerpiece) with asymmetric bottom-left poster typography (`"Hey, I'm Shidiq."` / `"yayayapluto online."`) and raw editorial bracket CTAs (`[ See work -> ]`, `[ GitHub ↗ ]`).
- **GSAP Scrub Storytelling (`pin: true, scrub: 1, end: '+=65%'` on desktop):**
  - As the user starts scrolling, Pluto accelerates its orbital spin, drifts upward and scales softly out of frame, while the bottom-left hero typography glides smoothly upward and hands off directly into Chapter 01 — turning the hero into an active opening scene rather than a static banner.

### Scene 1 — Selected Work (`CH.01 // SYSTEMS`): Pinned `100svh` Interactive Architecture Storytelling Deck
- **Replaces:** The old vertical 4-row list + random abstract shader box.
- **Desktop Layout (`lg:`):** A single **pinned `100svh` full-viewport stage** (`ScrollTrigger` `pin: true, scrub: 0.75, end: '+=420%'`) that walks smoothly through all 4 projects (`01 TixWar` -> `02 Parkieee` -> `03 IsyaratKu` -> `04 Seporsi Terakhir`).
  - **Top Chapter Switcher Bar:** `[01] TixWar` | `[02] Parkieee` | `[03] IsyaratKu` | `[04] Seporsi Terakhir` + thin live chapter progress bar. Clicking any tab smoothly scrolls Lenis directly to that project's exact scroll stop.
  - **Left Column (Narrative Beats):**
    - Project code, year, context, huge display title, and 1-line general-audience explanation.
    - **3 Interactive Story Steps per Project** that activate sequentially as you scroll through that project's slice (and can also be clicked directly):
      - **TixWar:** `01 Surge at checkout` -> `02 Atomic Redis Lua gate` -> `03 Outbox + BullMQ -> QR ticket`
      - **Parkieee:** `01 Gate camera snapshot` -> `02 Go/Fiber JWT + isolated FastAPI LPR OCR` -> `03 PostgreSQL + Midtrans QRIS + SSE`
      - **IsyaratKu:** `01 Local webcam + MediaPipe Hands` -> `02 BISINDO A-Z + 4-of-5 smoother + KBBI` -> `03 Virtual cam subtitle + Piper TTS`
      - **Seporsi Terakhir:** `01 Canteen posts ~45% surplus + cook time` -> `02 120-240m safe TTL + Supabase RLS` -> `03 Student reserves + QR pickup`
    - Direct editorial links: `[ Open full case study -> ]` (`/work/[slug]`) and `[ GitHub ↗ ]`.
  - **Right Column (REAL Interactive ASCII System Blueprint — Zero Random Noise):**
    - Renders the **real 7-bit ASCII architecture diagram** of the active project as layered monospace nodes & connector paths inside the dark OpenCode panel (`#151413`).
    - **Step-Synchronized Highlighting:** Only the nodes & arrows belonging to the active story step glow in burnt orange (`#F06A35`) + crisp warm ivory (`#EAE5DB`) with live traveling ASCII packets (`>>>`) and a real 1-line status readout (e.g., `REDIS LUA: QUOTA -1 ATOMIC`, `LPR OCR: B 1343 PLT (0.99)`, `SMOOTHER: 4/5 -> "HALO"`, `TTL WINDOW: 180M ACTIVE`), while inactive nodes recede cleanly (`#5C5852`).
    - **Interactive `[ Simulate flow ]` button:** Runs a crisp 1.8s GSAP step-by-step packet trace across steps `01 -> 02 -> 03` on demand.
- **Mobile & Tablet (`<lg`):** Clean unpinned vertical storytelling blocks (no sticky scroll traps on small screens) with clickable `01 / 02 / 03` step tabs and the compact real ASCII architecture diagram underneath.

### Scene 2 — Lab & Experiments (`CH.02 // LAB`): Horizontal GSAP Scrubbed Track + Real Tool ASCII Artifacts
- **Desktop (`lg:`):** A **GSAP horizontal scroll-scrubbed gallery** (`pin: true, scrub: 1`) gliding smoothly sideways across the 6 curated Lab repos (`mdview`, `metatool`, `local-anydoc`, `web_pilketos_tb`, `GachaQuest`, `Pokemon Catcher`).
- **Meaningful Mini 7-Bit ASCII Artifact per Repo (Zero Random Shapes):**
  - `mdview` `[Desktop]`: mini Markdown source-to-preview ASCII pane (`# Notes.md | live reload`)
  - `metatool` `[CLI]`: mini metadata scrub output (`Author: [STRIPPED] / EXIF: CLEAN`)
  - `local-anydoc` `[Hybrid]`: mini `[DOCX/PDF] -> WASM | Docker OCR -> [MD]` pipeline
  - `web_pilketos_tb` `[Web]`: mini voting window & ballot bar (`WINDOW: OPEN | [######....]`)
  - `GachaQuest` `[Terminal]`: real mini ASCII dungeon room (`+-----+ / | @ * | / +-----+`)
  - `Pokemon Catcher` `[Terminal]`: mini turn-based terminal battle HUD (`HP [######....]`)
- **Mobile & Tablet (`<lg`):** Clean stacked editorial index rows with the same mini ASCII snippet cleanly bounded inside each row.

### Scene 3 — Capabilities (`CH.03 // CRAFT`): Scroll-Scrubbed System Layer Ledger
- Keeps the card-free horizontal hairline ledger (`[A] Backend & APIs`, `[B] Data & Queues`, `[C] OCR, Vision & Automation`, `[D] Web, CLI & Tools`).
- **GSAP Scroll Storytelling:** As you scroll down through the 4 rows, an active editorial focus band (`border-l-2` + full ink brightness) scrubs cleanly from layer `[A]` -> `[B]` -> `[C]` -> `[D]`, displaying which Selected Work projects rely on that layer (`Applied in: TixWar, Parkieee`).

### Scene 4 — About & Now (`CH.04 // STORY`): Scrubbed Narrative Timeline
- Open card-free 2-column monograph spread.
- **GSAP Scroll Storytelling:** The vertical burnt-orange timeline rail fills downward with scroll (`scrub: true`), while each milestone (`[01] School & UKK` -> `[02] Campus & coursework` -> `[03] Backend systems & tooling now`) actively steps into crisp contrast as you scroll past it.

### Scene 5 — Contact & Giant `100vw` Footer (`CH.05 // SIGNAL`): Scrubbed Reveal & Interactive Banner
- Editorial bracket links (`[ GitHub / yayayapluto ↗ ]`, `[ mfarrasashshiddiqi@gmail.com ]`, `[ Copy email ]`).
- Giant edge-to-edge `100vw` `YAYAYAPLUTO` / `SHIDIQ` ASCII banner scrubs smoothly from expanded tracking / subtle rise into locked full-width alignment via GSAP `ScrollTrigger` as you hit 100% scroll, with mouse-hover glyph ripple.

---

## 3.5 Page-to-Page Transition Options (Astro `ClientRouter` + GSAP)

Clean SPA-like static transitions with zero theme FOUC and full Lenis/ScrollTrigger lifecycle cleanup (`astro:before-swap` -> `astro:page-load`):

1. **Option A (Recommended) — ASCII Glyph Curtain Sweep:** Clicking any route sweeps a sleek dark `#111110` curtain with live scrambling 7-bit ASCII telemetry (`[ TRANSIT // /WORK/TIXWAR ]`) across the screen, swaps DOM cleanly, then lifts away into the destination GSAP hero reveal.
2. **Option B — Shared-Element Morph + Smooth Crossfade:** Native View Transitions API morphs the project title & `[/01]` index smoothly from Selected Work into the `/work/[slug]` display H1 with an editorial crossfade.
3. **Option C — Editorial Hairline Split Wipe:** Two panels part cleanly from a 1px burnt-orange center seam like opening a printed monograph chapter.

---

## 3.6 Overhaul `/work/[slug]` Project Detail Pages (Fixing the "Flat" Feel)

Replaces the flat static article layout with an interactive GSAP case-study monograph:

1. **Full-Bleed Case-Study Hero (`~82svh`):** Oversized display title (`clamp(3.25rem, 8vw, 6.75rem)`), top telemetry metadata (`[/01]`, `2026`, `Role: Primary contributor`, context), crisp plain-English overview, raw editorial repo links, and a scrubbed scroll handoff into the walkthrough.
2. **Pinned Interactive Architecture Walkthrough (`ScrollTrigger` `pin: true` on desktop):** Merges the static diagram and "How It Works" into ONE living storytelling sequence! As you scroll through Steps `01 -> 02 -> 03 -> 04` on the left, the **pinned full dark ASCII architecture diagram** on the right illuminates the exact active nodes & live connector packets (`>>>`) for each step, with clickable steps and a `[ Simulate full flow ]` trace button.
3. **High-Contrast Problem vs Technical Highlight Spread:** Asymmetric split pairing warm-paper `Problem Solved` typography on the left with an embedded dark `#151413` OpenCode-style callout panel for `Most Interesting Technical Detail` on the right (real visual contrast instead of two flat paragraphs).
4. **Structured Stack Ledger:** Hairline editorial stack index (clean inline monospace spec rows, no generic gray pill boxes).
5. **Full-Width Next-Project Portal:** Massive hover-reactive editorial band (`NEXT CASE STUDY [/02] -> Parkieee`) that triggers the chosen page transition straight into the next project.

---

## 4. Technical & File Changes Planned

- **Delete:** `src/lib/work-shaders.ts` (removes all random abstract project shaders).
- **Update Data:**
  - `src/data/projects.ts`: add structured `storySteps` (3 beats per project, each specifying step title, short explanation, live telemetry status line, and exact active ASCII diagram lines/nodes to highlight).
  - `src/data/lab.ts`: add verified 4-line `miniAscii` artifact per repo (strictly 7-bit printable ASCII, directly depicting what each repo does).
  - `src/data/site.ts`: add `usedIn` project tags for each Capability layer.
- **Update Components & Scripts:**
  - `src/components/SelectedWork.astro` + `src/scripts/work-preview.ts`: rebuild as pinned `100svh` GSAP storytelling stage with clickable tabs, 3-step live narrative, interactive step-highlighted real ASCII architecture diagram, and `[ Simulate flow ]`.
  - `src/components/LabIndex.astro`: rebuild as desktop horizontal GSAP scrubbed track + mobile clean stacked list with real mini ASCII artifacts.
  - `src/components/Capabilities.astro` + `src/components/AboutNow.astro` + `src/components/Footer.astro` + `src/components/HeroPluto.astro`: connect all pinned/scrubbed GSAP timelines in `src/scripts/motion-gsap.ts`.
- **Tests & Gates:**
  - Update `tests/pluto-ascii.test.ts` and `tests/content-guard.test.ts` (assert 7-bit ASCII on all `miniAscii` & `storySteps`, zero em dashes, zero PII).
  - Recompute exact SHA-256 CSP hashes in `public/_headers`.
  - Run `bun test`, `bun run check`, `bun run build`.
  - Run 2-round Chromium visual QA capturing top-of-page, mid-scroll pinned Selected Work (showing TixWar & Parkieee real highlighted diagrams!), mid-scroll horizontal Lab, Capabilities, About/Now, Footer, mobile 390px, and tablet 768px — visually inspect every PNG before committing, pushing to `yayayapluto/yyypluto`, and deploying live to `https://yyypluto.my.id/`.
