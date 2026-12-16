# yayayapluto Portfolio Constitution

## Core Principles

### I. Audience-First Clarity Over Terminal Gimmicks
Target audience is general (non-programmers and engineers alike). Every project explanation leads with plain Indonesian prose anyone can understand before detailing backend or systems architecture. ASCII art and monospace labels serve hierarchy and identity, never obscure readability.

### II. Editorial Restraint With Intentional Pluto Identity
Visual hierarchy follows Aino-inspired warm off-white editorial restraint, Paco-inspired concise copy and sparse index rhythm, and Yannick-inspired character-grid alignment and ASCII preview interactions. Exactly one accent color (burnt orange) is used sparingly. Supporting touches from WRDLSS, OpenCode, Rauno, Bierman, and Anthony Fu stay strictly scoped to their assigned roles.

### III. Evidence Over Fabrication (Zero Placeholder Policy)
No invented metrics, user counts, testimonials, roles, emails, dates, or fake screenshots. All project facts, stacks, and links must be verified against `yayayapluto` GitHub repositories. Unavailable details (email, domain, unverified roles, real screenshots) are omitted from the site and documented as explicit TODOs. Private personal data (full name, NIM) is strictly forbidden on the site. Excluded repositories (`daspro-api`, `OMP-jb`, bypass/proxy repos, uncurated repos) never appear.

### IV. Static-First Minimalism and Zero Layout Shift
Stack is Astro (static output ready for Cloudflare Pages), TypeScript, and Tailwind CSS v4 via `@tailwindcss/vite`, plus `@astrojs/sitemap`. Zero React/Next/UI-kit/icon-library/GSAP/Three.js dependencies. All ASCII canvas motion uses Vanilla TypeScript, caps frame work, pauses off-screen, honors `prefers-reduced-motion`, provides a visible pause control (WCAG 2.2.2), and causes zero layout shift.

### V. Verified Quality Gates (Non-Negotiable)
No phase is complete without executable evidence: passing `bun test`, `astro check`, `bun run build`, zero console errors, contrast verification in both light and dark modes, full interactive verification at 1440px, 768px, and 390px, at least two screenshot-critique-fix-rescreenshot rounds on homepage and one project detail page, Antislop Delivery Gate PASS report, Impeccable critique/audit, and final security audit.

## Technical Constraints

- Package manager: Bun (`bun.lock` only; never mix lockfiles).
- Default theme: Light mode (warm off-white `#F6F4EE`), with zero-FOUC dark mode toggle (`#111110`).
- Contrast: WCAG AA minimum (`>= 4.5:1` normal text, `>= 3.0:1` large text) across all surfaces in both themes and the dark architecture diagram panel.
- Mobile: Zero horizontal overflow at 390px, touch targets `>= 44px`, intentional ASCII scaling/cropping.
- Git: Do not commit, push, or deploy unless explicitly requested in this session.

## Governance

Decision precedence:
1. Explicit user prompt instructions (highest)
2. Global `AGENTS.md` rules
3. Final reference role hierarchy (Visual: Aino > Structure/Copy: Paco > Grid/ASCII Preview: Yannick > Supporting: WRDLSS/OpenCode/Rauno/Bierman/Anthony Fu)
4. Loaded skill guidance

**Version**: 1.0.0 | **Ratified**: 2026-12-17 | **Last Amended**: 2026-12-17
