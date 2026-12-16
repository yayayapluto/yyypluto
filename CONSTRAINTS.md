# Constraints

Last reviewed: 2026-12-17 by lead agent (mode orchestrator)

## Floor (always enforced, no setup required)

- No suppression comments: `@ts-ignore`, `@ts-expect-error` without documented reason, `eslint-disable`, `biome-ignore`
- No unimplemented stubs: `throw new Error("Not implemented")`, empty `catch {}` (exception: `localStorage` read/write in restricted storage mode must still fall back cleanly to in-memory theme state)
- No skipped or deleted tests (`.skip`, `.only`)
- No secrets, full name, NIM, email fabrications, or banned repositories (`daspro-api`, `OMP-jb`) anywhere in source or built output
- Zero em dashes (`—`) in website copy (Antislop R-02)
- Zero emoji used as UI icons
- This file must not be weakened to make a check pass

## Enforced with numbers

| Dimension                        | Rule                                                                                                                                        | Checked by                                                            | Runs at                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------- |
| Types & Astro templates          | Zero type or template errors                                                                                                                | `rtk bun x astro check`                                               | every milestone & final gate |
| Unit & Content Integrity Tests   | 100% pass (ASCII engine, data schema, banned-content guard, em-dash guard, theme state)                                                     | `rtk bun test`                                                        | every edit & final gate      |
| Production Build                 | Clean static build to `dist/` with sitemap                                                                                                  | `rtk bun run build`                                                   | every milestone & final gate |
| Contrast (External)              | Normal text >= 4.5:1, Large text >= 3.0:1 in light, dark, and dark-panel surfaces                                                           | MCP `antislop.check_contrast` + browser computed style check          | Fase 3 & Fase 7              |
| Responsive & Overflow (External) | 0px horizontal overflow (`scrollWidth <= innerWidth`), touch targets >= 44px on 390px, 768px, 1440px                                        | MCP `playwright` + `chrome-devtools` against production preview       | Fase 7                       |
| Runtime Health (External)        | 0 console errors, 0 page errors, 0 failed local network requests across `/`, `/work/*`, `/404`                                              | MCP `chrome-devtools` + `playwright`                                  | Fase 7                       |
| Layout Stability                 | CLS <= 0.1 (target 0.00) on load, font swap, hover, and theme toggle                                                                        | MCP `chrome-devtools` performance/CLS measurement                     | Fase 7                       |
| Visual Critique Rounds           | >= 2 full screenshot -> critique -> fix -> re-screenshot rounds for `/` and >= 1 `/work/[slug]`                                             | MCP `playwright` screenshots inspected visually + Impeccable critique | Fase 7                       |
| Security & Hardening             | 0 critical/high vulnerabilities, safe external links (`rel="noopener noreferrer"`), CSP/security headers (`public/_headers`), zero PII leak | `security-audit` + `security-and-hardening` check                     | Fase 8                       |

## Measured, not yet enforced (ratcheted once built)

| Metric                               | Target              | Direction        |
| ------------------------------------ | ------------------- | ---------------- |
| Total client JS payload (gzipped)    | <= 25 KB            | keep minimal     |
| Lighthouse / CWV LCP (local preview) | <= 2500 ms          | must not regress |
| CLS (local preview)                  | <= 0.1 (target 0.0) | must not regress |

## Exceptions

None.
