import {
  animateDiagramFlow,
  renderBannerWave,
  renderSignalDivider,
  scrambleAscii,
} from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

const RADAR_FRAMES = ['[ / ] . * +', '[ - ] : . *', '[ \\ ] + : .', '[ | ] * + :'];

function initAsciiEffects(): void {
  initGlobalMotion();

  const dividers = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-divider]'));
  const flowDiagrams = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-flow]'));
  const banners = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-banner]'));
  const radars = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-radar]'));
  const lostPlutos = Array.from(document.querySelectorAll<HTMLElement>('[data-ascii-404]'));
  const scrambleTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-scramble]'));

  const visibleSet = new Set<Element>();
  const bannerHover = new Map<HTMLElement, { col: number; row: number }>();

  // Cache original baseline text for lossless animation & pause restore
  flowDiagrams.forEach((el) => {
    if (!el.dataset.baseAscii) el.dataset.baseAscii = el.textContent || '';
  });
  banners.forEach((el) => {
    if (!el.dataset.baseAscii) el.dataset.baseAscii = el.textContent || '';
    const parent = el.parentElement;
    if (parent && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      parent.addEventListener('pointermove', (event) => {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const lines = (el.dataset.baseAscii || '').split('\n');
        const cols = lines[0]?.length || 1;
        const rows = lines.length || 1;
        const col = Math.floor(((event.clientX - rect.left) / rect.width) * cols);
        const row = Math.floor(((event.clientY - rect.top) / rect.height) * rows);
        bannerHover.set(el, { col, row });
        if (!isGlobalMotionActive()) {
          el.textContent = renderBannerWave(el.dataset.baseAscii || '', 0, col, row);
        }
      });
      parent.addEventListener('pointerleave', () => {
        bannerHover.delete(el);
        if (!isGlobalMotionActive()) {
          el.textContent = el.dataset.baseAscii || '';
        }
      });
    }
  });
  lostPlutos.forEach((el) => {
    if (!el.dataset.baseAscii) el.dataset.baseAscii = el.textContent || '';
  });

  // Hover/focus inline glyph scramble (exact character length -> zero CLS)
  scrambleTargets.forEach((el) => {
    const original = el.dataset.scrambleText || el.textContent || '';
    el.dataset.scrambleText = original;
    let scrambleRaf = 0;

    const trigger = () => {
      if (!isGlobalMotionActive()) return;
      window.cancelAnimationFrame(scrambleRaf);
      const start = performance.now();
      const duration = 200;
      const seed = Math.floor(Math.random() * 97) + 1;

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        el.textContent = scrambleAscii(original, progress, seed);
        if (progress < 1) {
          scrambleRaf = window.requestAnimationFrame(step);
        } else {
          el.textContent = original;
          scrambleRaf = 0;
        }
      };
      scrambleRaf = window.requestAnimationFrame(step);
    };

    const host = el.closest('a, button') || el;
    host.addEventListener('pointerenter', trigger);
    host.addEventListener('focus', trigger);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSet.add(entry.target);
        else visibleSet.delete(entry.target);
      });
      scheduleLoop();
    },
    { threshold: 0.01 },
  );

  [...dividers, ...flowDiagrams, ...banners, ...radars, ...lostPlutos].forEach((el) =>
    io.observe(el),
  );

  let rafId = 0;
  let lastFastTick = 0;
  let lastFlowTick = 0;
  let fastTick = 0;
  let flowTick = 0;

  function restoreStatic(): void {
    dividers.forEach((el) => {
      el.textContent = renderSignalDivider(88, 18);
    });
    flowDiagrams.forEach((el) => {
      if (el.dataset.scrambling !== '1' && el.dataset.baseAscii) {
        el.textContent = el.dataset.baseAscii;
      }
    });
    banners.forEach((el) => {
      if (el.dataset.baseAscii) el.textContent = el.dataset.baseAscii;
    });
    radars.forEach((el) => {
      el.textContent = RADAR_FRAMES[0];
    });
    lostPlutos.forEach((el) => {
      if (el.dataset.baseAscii) el.textContent = el.dataset.baseAscii;
    });
  }

  function scheduleLoop(): void {
    if (!isGlobalMotionActive() || visibleSet.size === 0 || rafId !== 0) return;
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
    if (!isGlobalMotionActive() || visibleSet.size === 0) return;

    // ~12 FPS for divider signals & footer banner shimmer
    if (now - lastFastTick >= 85) {
      lastFastTick = now;
      fastTick += 1;

      dividers.forEach((el, idx) => {
        if (!visibleSet.has(el)) return;
        el.textContent = renderSignalDivider(88, fastTick + idx * 17);
      });

      banners.forEach((el) => {
        if (!visibleSet.has(el) || !el.dataset.baseAscii) return;
        const hover = bannerHover.get(el);
        el.textContent = renderBannerWave(
          el.dataset.baseAscii,
          fastTick,
          hover ? hover.col : -1,
          hover ? hover.row : -1,
        );
      });
    }

    // ~5.5 FPS for architecture diagram packet flow, Now radar, and 404 beacon
    if (now - lastFlowTick >= 180) {
      lastFlowTick = now;
      flowTick += 1;

      flowDiagrams.forEach((el) => {
        if (!visibleSet.has(el) || el.dataset.scrambling === '1' || !el.dataset.baseAscii) return;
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
