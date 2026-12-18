import { animateDiagramFlow, renderSignalDivider } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

const RADAR_FRAMES = ['[ / ] . * +', '[ - ] : . *', '[ \\ ] + : .', '[ | ] * + :'];

function renderRippleGrid(
  cols: number,
  rows: number,
  cx: number,
  cy: number,
  radius: number,
): string {
  const lines: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    let line = '';
    for (let c = 0; c < cols; c += 1) {
      const dist = Math.hypot((c - cx) * 0.55, r - cy);
      const band = Math.abs(dist - radius);
      if (band < 0.85) line += '*';
      else if (band < 1.8) line += '+';
      else if (band < 2.8) line += '.';
      else line += ' ';
    }
    lines.push(line);
  }
  return lines.join('\n');
}

function initAsciiEffects(): void {
  initGlobalMotion();

  const dividers = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-divider]'));
  const flowDiagrams = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-flow]'));
  const radars = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-radar]'));
  const lostPlutos = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-404]'));
  const bannerWrap = document.getElementById('footer-banner-wrap');
  const bannerRipple = document.getElementById('footer-banner-ripple');

  const visibleSet = new Set<Element>();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rippleState: { cx: number; cy: number; radius: number } | null = null;
  if (
    bannerWrap &&
    bannerRipple &&
    !reducedMotion &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    bannerWrap.addEventListener('pointermove', (event) => {
      if (!isGlobalMotionActive()) return;
      const rect = bannerWrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = Math.floor(((event.clientX - rect.left) / rect.width) * 86);
      const cy = Math.floor(((event.clientY - rect.top) / rect.height) * 8);
      if (!rippleState || rippleState.radius > 14) {
        rippleState = { cx, cy, radius: 1.2 };
      } else {
        rippleState.cx = cx;
        rippleState.cy = cy;
      }
      if (visibleSet.size > 0) scheduleLoop();
    });

    bannerWrap.addEventListener('pointerleave', () => {
      rippleState = null;
      bannerRipple.textContent = '';
    });
  }

  flowDiagrams.forEach((el) => {
    if (!el.dataset.baseAscii) el.dataset.baseAscii = el.textContent || '';
  });

  lostPlutos.forEach((el) => {
    if (!el.dataset.baseAscii) el.dataset.baseAscii = el.textContent || '';
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSet.add(entry.target);
        else visibleSet.delete(entry.target);
      });
      if (visibleSet.size > 0 && isGlobalMotionActive()) scheduleLoop();
      else if (visibleSet.size === 0) stopLoop();
    },
    { threshold: 0.01 },
  );

  [
    ...dividers,
    ...flowDiagrams,
    ...radars,
    ...lostPlutos,
    ...(bannerWrap ? [bannerWrap] : []),
  ].forEach((el) => io.observe(el));

  let rafId = 0;
  let lastFastTick = 0;
  let lastFlowTick = 0;
  let fastTick = 0;
  let flowTick = 0;

  function restoreStatic(): void {
    dividers.forEach((el) => {
      el.textContent = renderSignalDivider(180, 18);
    });
    flowDiagrams.forEach((el) => {
      if (el.dataset.baseAscii) el.textContent = el.dataset.baseAscii;
    });
    if (bannerRipple) {
      rippleState = null;
      bannerRipple.textContent = '';
    }
    radars.forEach((el) => {
      el.textContent = RADAR_FRAMES[0];
    });
    lostPlutos.forEach((el) => {
      if (el.dataset.baseAscii) el.textContent = el.dataset.baseAscii;
    });
  }

  function scheduleLoop(): void {
    if (!isGlobalMotionActive() || visibleSet.size === 0 || document.hidden || rafId !== 0) return;
    rafId = window.requestAnimationFrame(loop);
  }

  function stopLoop(): void {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function loop(now: number): void {
    rafId = 0;
    if (!isGlobalMotionActive() || visibleSet.size === 0 || document.hidden) return;

    if (now - lastFastTick >= 90) {
      lastFastTick = now;
      fastTick += 1;

      dividers.forEach((el, idx) => {
        if (!visibleSet.has(el)) return;
        el.textContent = renderSignalDivider(180, fastTick + idx * 17);
      });

      if (bannerRipple && rippleState) {
        rippleState.radius += 1.4;
        if (rippleState.radius > 16) {
          rippleState = null;
          bannerRipple.textContent = '';
        } else {
          bannerRipple.textContent = renderRippleGrid(
            86,
            8,
            rippleState.cx,
            rippleState.cy,
            rippleState.radius,
          );
        }
      }
    }

    if (now - lastFlowTick >= 180) {
      lastFlowTick = now;
      flowTick += 1;

      flowDiagrams.forEach((el) => {
        if (!visibleSet.has(el) || !el.dataset.baseAscii) return;
        el.textContent = animateDiagramFlow(el.dataset.baseAscii, flowTick);
      });

      radars.forEach((el) => {
        if (!visibleSet.has(el)) return;
        el.textContent = RADAR_FRAMES[flowTick % RADAR_FRAMES.length];
      });

      lostPlutos.forEach((el) => {
        if (!visibleSet.has(el) || !el.dataset.baseAscii) return;
        const base = el.dataset.baseAscii;
        const beacon = flowTick % 4 === 0 ? '!' : flowTick % 2 === 0 ? '?' : ':';
        const star = flowTick % 3 === 0 ? '+' : '*';
        el.textContent = base.replace('?', beacon).replace('*', star);
      });
    }

    scheduleLoop();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (isGlobalMotionActive() && visibleSet.size > 0) scheduleLoop();
  });

  subscribeGlobalMotion(() => {
    if (isGlobalMotionActive()) {
      scheduleLoop();
    } else {
      stopLoop();
      restoreStatic();
    }
  });

  if (isGlobalMotionActive()) {
    scheduleLoop();
  } else {
    restoreStatic();
  }
}

initAsciiEffects();
