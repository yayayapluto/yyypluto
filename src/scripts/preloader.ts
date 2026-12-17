import gsap from 'gsap';
import type Lenis from 'lenis';
import { scrambleAscii } from '../lib/pluto-ascii';
import { isGlobalMotionActive } from './motion-state';

const PRELOAD_KEY = 'pluto-preloaded';
const RAIL_SLOTS = 28;

const PLUTO_FRAMES = [
  [
    '      .  *    .     ',
    '    .:+=###=+:.     ',
    '  .:+#@@@@@@@#+:.  *',
    ' .:+##@@%%%@@##+:.  ',
    '  .:+#@@@@@@@#+:.   ',
    ' *  .:+=###=+:.  .  ',
    '       .    *       ',
  ].join('\n'),
  [
    '    *   .    *      ',
    '    .:+=###=+:.   . ',
    '  .:+#@@%%%@@#+:.   ',
    '*.:+##@@***@@##+:.  ',
    '  .:+#@@%%%@@#+:.  *',
    '    .:+=###=+:.     ',
    '  .     *      .    ',
  ].join('\n'),
  [
    '   .     *     .    ',
    '  * .:+=###=+:.     ',
    '  .:+#@@@@@@@#+:.   ',
    ' .:+##@@###@@##+:. *',
    '  .:+#@@@@@@@#+:.   ',
    '    .:+=###=+:.  *  ',
    '      .   .         ',
  ].join('\n'),
];

function formatRail(pct: number): string {
  const filled = Math.round((Math.max(0, Math.min(100, pct)) / 100) * RAIL_SLOTS);
  const head = filled > 0 && filled < RAIL_SLOTS ? '>' : '';
  const solid = Math.max(0, filled - (head ? 1 : 0));
  const empty = Math.max(0, RAIL_SLOTS - solid - (head ? 1 : 0));
  return `[${'#'.repeat(solid)}${head}${'.'.repeat(empty)}]`;
}

function getPhaseLabel(pct: number): string {
  if (pct >= 100) return '[OK] READY // ENTERING YAYAYAPLUTO';
  if (pct >= 73) return '[03] MOUNTING SCROLL TIMELINE';
  if (pct >= 36) return '[02] LOADING TYPEFACES + SHADERS';
  return '[01] LOCKING ORBIT TELEMETRY';
}

function initPreloader(): void {
  const root = document.documentElement;
  const overlay = document.getElementById('ascii-preloader');
  if (!overlay) return;

  const inner = document.getElementById('ascii-preloader-inner');
  const orbEl = document.getElementById('ascii-preloader-orb');
  const pctEl = document.getElementById('ascii-preloader-pct');
  const railEl = document.getElementById('ascii-preloader-rail');
  const phaseEl = document.getElementById('ascii-preloader-phase');

  let cleaned = false;

  const getLenis = (): Lenis | undefined =>
    (window as unknown as { __plutoLenis?: Lenis }).__plutoLenis;

  const markSeen = (): void => {
    try {
      sessionStorage.setItem(PRELOAD_KEY, '1');
    } catch {
      // ignore restricted storage
    }
  };

  const cleanup = (): void => {
    if (cleaned) return;
    cleaned = true;
    markSeen();
    delete root.dataset.preload;
    gsap.set(overlay, { autoAlpha: 0, yPercent: -100, pointerEvents: 'none' });
    if (isGlobalMotionActive()) {
      getLenis()?.start();
    }
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (root.dataset.preload !== 'active' || reducedMotion) {
    cleanup();
    return;
  }

  // Keep scroll locked while preloader covers viewport
  getLenis()?.stop();
  gsap.set(overlay, { autoAlpha: 1, yPercent: 0 });

  let fontsDone = false;
  let counterDone = false;
  let exiting = false;

  const runExit = (): void => {
    if (exiting || cleaned) return;
    exiting = true;
    markSeen();

    const tl = gsap.timeline({ onComplete: cleanup });
    if (inner) {
      tl.to(inner, {
        y: -18,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
      });
    }
    tl.to(
      overlay,
      {
        yPercent: -100,
        duration: 0.62,
        ease: 'expo.inOut',
      },
      inner ? '-=0.06' : 0,
    );
  };

  const tryExit = (): void => {
    if (fontsDone && counterDone) {
      runExit();
    }
  };

  // Wait for fonts with a strict max wait cap so preloader stays snappy
  const fontPromise = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontPromise, new Promise((resolve) => window.setTimeout(resolve, 1100))]).then(
    () => {
      fontsDone = true;
      tryExit();
    },
  );

  // Hard failsafe so users are never stuck under any circumstance
  const failsafeTimer = window.setTimeout(() => {
    fontsDone = true;
    counterDone = true;
    runExit();
  }, 1900);

  let frameIdx = 0;
  let lastTick = 0;
  const state = { pct: 0 };

  gsap.to(state, {
    pct: 100,
    duration: 1.08,
    ease: 'power3.inOut',
    onUpdate: () => {
      const val = Math.round(state.pct);
      if (pctEl) {
        pctEl.textContent = `${String(val).padStart(3, '0')}%`;
      }
      if (railEl) {
        railEl.textContent = formatRail(val);
      }
      if (phaseEl) {
        const label = getPhaseLabel(val);
        phaseEl.textContent =
          val < 96 ? scrambleAscii(label, 0.72 + (val % 15) * 0.018, val) : label;
      }
      const now = performance.now();
      if (orbEl && now - lastTick > 110) {
        lastTick = now;
        frameIdx = (frameIdx + 1) % PLUTO_FRAMES.length;
        orbEl.textContent = PLUTO_FRAMES[frameIdx];
      }
    },
    onComplete: () => {
      window.clearTimeout(failsafeTimer);
      if (pctEl) pctEl.textContent = '100%';
      if (railEl) railEl.textContent = formatRail(100);
      if (phaseEl) phaseEl.textContent = getPhaseLabel(100);
      if (orbEl) orbEl.textContent = PLUTO_FRAMES[0];
      counterDone = true;
      window.setTimeout(tryExit, 120);
    },
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      cleanup();
    }
  });
}

initPreloader();
