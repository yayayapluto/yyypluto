# Design System — yayayapluto Portfolio

## Design Read (Antislop + Web Design Engineer)

Reading this as: **Personal builder portfolio** for a **general audience** (non-technical visitors + engineers), in a **warm editorial ASCII-system** style, dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.

- Mode: `Experience` (portfolio where the craft and ASCII Pluto identity lead from the first viewport, while prose clarity stays effortless to scan).
- Visual variance: 7/10 | Motion intensity: 4/10 | Information density: 5/10 | Asset dependence: 2/10 (ASCII & typography are the primary visual material) | Brand fidelity: 9/10.

## Direction Contract (Impeccable)

- **THESIS:** A quiet, sunlit editorial portfolio where an original 7-bit ASCII Pluto planet and real per-project ASCII architecture diagrams carry the visual weight, refusing both generic dark-neon developer templates and sterile card-grid portfolios.
- **OWN-WORLD:** Warm paper ground (`#F6F4EE`), deep ink (`#111110`), single burnt-orange accent (`#AF3E12` light / `#F06A35` dark), hairline editorial rules (`1px solid #D8D2C6`), `Schibsted Grotesk` editorial display/body paired with `Chivo Mono` technical metadata and 7-bit ASCII art, plus embedded `#151413` dark diagram panels for contrast.
- **STORY:** Visitor immediately meets Shidiq (`yayayapluto`), sees Pluto alive in the hero, understands four real systems in plain Indonesian before inspecting their ASCII architecture, scans curated Lab experiments by function, and leaves with a direct path to GitHub.
- **FIRST VIEWPORT:** Editorial header (`[pluto-mark] yayayapluto`, 4 nav links, theme toggle) above an asymmetric two-column hero: left side carries status `[status: building] backend / tools / experiments`, crisp display headline ("Halo, gue Shidiq."), sub-identity, one-sentence positioning, and two specific CTAs (`Lihat project`, `GitHub`); right side hosts the large framed ASCII Pluto canvas with subtle starfield, Charon orbit, and an unobtrusive Pause/Play control.
- **FORM:** `seed: none (pinned)` — visual world and first-viewport structure explicitly pinned by owner prompt ("Background terang warm off-white, teks utama hitam pekat, satu warna aksen oranye terbakar, layout editorial Aino + struktur/copy Paco + grid & preview ASCII Yannick + Pluto ASCII besar di hero + diagram gelap OpenCode + banner ASCII footer WRDLSS").
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Reference Hierarchy & Scoped Roles

1. **Aino (Primary Visual Authority):** Warm off-white ground, generous negative space, crisp tiny labels, sparse numbered project list, minimal single accent; adapted by putting ASCII Pluto at the hero centerpiece.
2. **Paco Coursey (Primary Structure & Copy Authority):** Short confident intro, single-line project summaries, calm index rhythm, focused Now section.
3. **Yannick Gregoire (Primary Grid & ASCII Interaction Authority):** Monospace character alignment, hover/focus ASCII preview with crisp glyph scramble, clean dark-mode inversion.
4. **WRDLSS (Supporting Texture & Footer):** Subtle ASCII starfield, consistent ASCII section dividers, technical metadata/colophon, large footer ASCII banner (`yayayapluto`).
5. **OpenCode (Supporting Markers & Diagram Surface):** Section markers `[01]`..`[06]`, `[+]` / `[status: building]` technical labels, high-contrast dark architecture panel inside the light page.
6. **Rauno Freiberg (Supporting Microinteractions):** Tactile press/hover/focus/toggle transitions under 220ms with zero layout shift.
7. **Matt Bierman (Supporting Hero Pointer):** Gentle pointer parallax on the ASCII Pluto canvas (`pointer: fine` only).
8. **Anthony Fu (Supporting Bio & Lab Grouping):** Builder-first introduction and functional Lab grouping (`Tools & CLI`, `Web & Ekstensi`, `Eksperimen Terminal`).

## Color Tokens (All Verified WCAG AA via `antislop.check_contrast`)

| Token            | Light Mode (Default) | Dark Mode | Purpose                                       | Verified Contrast                  |
| ---------------- | -------------------- | --------- | --------------------------------------------- | ---------------------------------- |
| `--bg`           | `#F6F4EE`            | `#111110` | Page canvas ground                            | —                                  |
| `--surface`      | `#ECE8DF`            | `#1B1A18` | Subtle surface / row hover wash               | —                                  |
| `--border`       | `#D8D2C6`            | `#2E2C29` | 1px editorial hairlines                       | —                                  |
| `--ink`          | `#111110`            | `#F3EFE6` | Primary text & headings                       | 17.18:1 (L) / 16.46:1 (D)          |
| `--muted`        | `#57534E`            | `#A8A29B` | Secondary copy & metadata                     | 6.94:1 (L) / 7.47:1 (D)            |
| `--accent`       | `#AF3E12`            | `#F06A35` | Single burnt-orange accent (key moments only) | 5.42:1 (L) / 6.13:1 (D)            |
| `--accent-ink`   | `#FAF8F4`            | `#111110` | Text on filled primary accent button          | 5.62:1 (L) / 6.13:1 (D)            |
| `--panel-bg`     | `#151413`            | `#151413` | Always-dark architecture diagram surface      | border `#2E2C29` separates in dark |
| `--panel-ink`    | `#EAE5DB`            | `#EAE5DB` | Diagram primary ASCII glyphs                  | 14.66:1                            |
| `--panel-muted`  | `#A19B93`            | `#A19B93` | Diagram chrome & captions                     | 6.68:1                             |
| `--panel-accent` | `#F06A35`            | `#F06A35` | Diagram highlight labels                      | 5.90:1                             |

## Typography Tokens

- `--font-sans`: `'Schibsted Grotesk Variable', 'Schibsted Grotesk Fallback', system-ui, sans-serif` (Scandinavian editorial grotesque — chosen for high general-audience legibility and sharp display presence without AI-default font cliches).
- `--font-mono`: `'Chivo Mono Variable', 'Chivo Mono Fallback', ui-monospace, monospace` (Neo-Grotesk monospace — matches Schibsted Grotesk x-height; 7-bit printable ASCII guarantees 100% glyph coverage with zero OS fallback).
- `--font-serif`: `'Instrument Serif', Georgia, serif` (400 italic ONLY, restricted to 1–2 editorial words so the page never reads as a fashion magazine).

## One-Line Decision Reasons (Antislop R-31)

- **Color:** Warm off-white paper with deep ink and a single burnt-orange accent keeps general-audience reading effortless while giving Pluto and key actions unmistakable focus.
- **Layout:** Asymmetric editorial grid with numbered sparse rows (Selected Work), sticky ASCII preview stage (desktop), grouped index table (Lab), and functional capability columns varies rhythm cleanly (`RHYTHM 3`) with zero generic card grids.
- **Typography:** `Schibsted Grotesk` carries warm editorial authority, `Chivo Mono` locks character-grid alignment for ASCII and markers, and `Instrument Serif` italic lends a single restrained typographic flourish.
- **Spacing:** Generous vertical breathing room between sections (`96px–128px` desktop, `64px–80px` mobile) with tighter internal groups and more space above headings than below turns whitespace into structure.
- **Border radius & shadows:** Crisp sharp-to-2px editorial corners (`0px`–`4px`) with 1px hairlines instead of floating shadows or pill soup, keeping the editorial print-meets-systems character coherent.
- **ASCII & SVG icons:** 7-bit ASCII serves as the core visual identity (Pluto + real architecture diagrams), while 4 minimal authored inline SVGs handle sun/moon, pause/play, and directional arrows with zero emoji or stock icon packs.
- **Motion:** Custom `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, durations `120ms–220ms`, composite-only `transform`/`opacity` plus `prefers-reduced-motion` and a WCAG 2.2.2 Pause/Play control keep motion intentional and quiet.

## Finish Review & Visual Verification Verdict (Impeccable)

- **Round 1 Critique Findings (Caught Visually & Remediated):**
  1. Footer ASCII banners had character omissions (`YAYAPLUTO` / `YPUTO`); replaced with verified fixed-width 7-bit ASCII banners (`YAYAYAPLUTO` 75-col on desktop/tablet, `SHIDIQ` 37-col on mobile) backed by unit test assertions.
  2. Mobile 390px had 2 targets under 44px (`Lab` 42px width, skip link 41px height) and a 121px header; updated nav links and skip link to `min-w-[44px] min-h-[44px]` and tightened mobile header to 103px (`smallTargetCount: 0`).
  3. Desktop Contact CTA row wrapped `Salin email` onto a second line; widened left contact column to `1.35fr` so GitHub, mailto, and Copy Email align on a single row.
  4. Architecture diagram panels on desktop left excess empty space on the right and lacked a mobile scroll cue; centered `<pre>` cleanly on desktop, scaled mobile diagram type with `clamp(9px, 2.3vw, 13px)`, and added a mobile-only `Geser horizontal ->` cue.
  5. Added Web Interface Guidelines polish: `scroll-padding-top` / `scroll-margin-top`, dynamic `<meta name="theme-color">`, `touch-action: manipulation`, and `translate="no"` on handle tokens.
- **Round 2 Verification Verdict: PASS.** Zero console errors, zero page exceptions, zero failed requests, `CLS = 0`, `overflow = 0px` across 1440px / 768px / 390px and worst-case `break-ui` stress test, `smallTargetCount = 0`, `prefers-reduced-motion` verified live.
- **English + Kinetic ASCII Upgrade (Post-Interview):** Switched entire site copywriting to concise English (`lang="en"`), simplified Lab to a flat 6-repo index (`Desktop`, `CLI`, `Hybrid`, `Web`, `Terminal`) removing `gem-ai-popup-extension`, `Abstract-GSAP`, and `Chrome MV3`.
- **Full-Bleed Editorial Storytelling Overhaul (Post `/grill-me-with-docs`):**
  - Replaced safe conventional cards and SaaS rectangle buttons with a true full-bleed (`max-w-[1440px]`) editorial-programmatic layout faithful to Aino, Yannick Gregoire, and WRDLSS: `100svh` asymmetric poster hero over a high-density Yannick-style Pluto gravity shader, raw editorial bracket CTAs (`[ See work -> ]`), card-free Capabilities horizontal specification ledger, card-free About/Now monograph spread with scroll-linked burnt-orange timeline rail, and a giant `100vw` edge-to-edge `YAYAYAPLUTO` / `SHIDIQ` footer banner.
  - Added 6-chapter continuous scroll storytelling HUD (`CH.00 // ORBIT` .. `CH.05 // SIGNAL` + `000%` + 1px progress bar), scroll-triggered Yannick glyph decode (`decodeGlyphText`), 4 distinct generative ASCII shaders in the sticky Selected Work stage (`TixWar`, `Parkieee`, `IsyaratKu`, `Seporsi Terakhir`) driven by scroll & hover, Lenis smooth scroll, GSAP ScrollTrigger scrub parallax, and a `mix-blend-difference` custom smooth cursor (`cursor: none` on active desktop, auto-restoring on Pause/touch/reduced-motion).
