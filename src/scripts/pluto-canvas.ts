import { clampPointer, renderPlutoFrame, type ShockwavePulse } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

/**
 * Hero-scoped interactive 7-bit ASCII Pluto renderer for desktop and mobile.
 * - Light mode runs at lower density/opacity so editorial copy stays dominant.
 * - Click/tap on Pluto triggers a single visible ASCII shockwave (off under prefers-reduced-motion).
 * - Responds to scroll morph progress via `pluto:morph` custom event.
 * - Strictly pauses when off-screen, tab-hidden, paused by user, or under prefers-reduced-motion.
 */
function initPlutoCanvas(): void {
  initGlobalMotion();

  const stageNode = document.getElementById('hero');
  const desktopCanvas = document.getElementById(
    'pluto-hero-canvas-desktop',
  ) as HTMLCanvasElement | null;
  const mobileCanvas = document.getElementById('pluto-ascii-canvas') as HTMLCanvasElement | null;
  const fallbackPre = document.getElementById('pluto-fallback-pre');

  if (!stageNode || (!desktopCanvas && !mobileCanvas)) return;
  const stage: HTMLElement = stageNode;

  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let phase = 0.42;
  let scrollMorph = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let pointerGridX: number | undefined;
  let pointerGridY: number | undefined;
  let isVisible = true;
  let cols = 120;
  let rows = 40;
  let fontSize = 12;
  let lineHeight = 15;
  let lastFrameTime = 0;
  let rafId = 0;
  const pulses: ShockwavePulse[] = [];

  function getActiveCanvas(): HTMLCanvasElement | null {
    return desktopQuery.matches ? desktopCanvas : mobileCanvas;
  }

  function shouldRun(): boolean {
    return isVisible && !document.hidden && (isGlobalMotionActive() || pulses.length > 0);
  }

  function readColors(): { ink: string; muted: string; accent: string; isDark: boolean } {
    const style = getComputedStyle(document.documentElement);
    return {
      ink: style.getPropertyValue('--ink').trim() || '#111110',
      muted: style.getPropertyValue('--muted').trim() || '#57534E',
      accent: style.getPropertyValue('--accent').trim() || '#AF3E12',
      isDark: document.documentElement.dataset.theme === 'dark',
    };
  }

  function resize(): boolean {
    const canvas = getActiveCanvas();
    if (!canvas) return false;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (desktopQuery.matches) {
      fontSize = Math.max(11, Math.min(18, rect.width / 118));
    } else {
      fontSize = rect.width < 460 ? 8.5 : 10.5;
    }
    lineHeight = Math.max(11, Math.round(fontSize * 1.24));
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    cols = Math.max(38, Math.ceil(rect.width / charWidth) + 2);
    rows = Math.max(16, Math.ceil(rect.height / lineHeight) + 2);
    return true;
  }

  function getPlutoCenterRatio(): { x: number; y: number } {
    if (desktopQuery.matches) {
      return {
        x: 0.75 - scrollMorph * 0.08,
        y: 0.5 + scrollMorph * 0.08,
      };
    }
    return { x: 0.5, y: 0.5 };
  }

  function drawFrame(): void {
    const canvas = getActiveCanvas();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const colors = readColors();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const center = getPlutoCenterRatio();
    const frame = renderPlutoFrame({
      cols,
      rows,
      phase: phase + scrollMorph * 1.4,
      pointerX: currentPointerX,
      pointerY: currentPointerY,
      centerXRatio: center.x,
      centerYRatio: center.y,
      pointerGridX,
      pointerGridY,
      scrollProgress: scrollMorph,
      pulses,
      clearLeftRatio: desktopQuery.matches ? 0.47 : 0,
    });

    const lines = frame.split('\n');
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    const startX = -charWidth * 0.5;
    const startY = -lineHeight * 0.25;

    ctx.save();
    // Lower ASCII density/alpha on light mode so editorial copy remains dominant
    const baseAlpha = colors.isDark
      ? desktopQuery.matches
        ? 0.82
        : 0.88
      : desktopQuery.matches
        ? 0.52
        : 0.66;
    ctx.globalAlpha = baseAlpha;

    for (let rowIdx = 0; rowIdx < lines.length; rowIdx += 1) {
      const line = lines[rowIdx];
      const y = startY + rowIdx * lineHeight;

      let baseRow = '';
      let accentRow = '';
      let hasAccent = false;

      for (let colIdx = 0; colIdx < line.length; colIdx += 1) {
        const ch = line[colIdx];
        if (ch === 'O' || ch === '+' || ch === '*' || ch === '@' || ch === '#') {
          baseRow += ' ';
          accentRow += ch;
          hasAccent = true;
        } else {
          baseRow += ch;
          accentRow += ' ';
        }
      }

      ctx.fillStyle = colors.ink;
      ctx.fillText(baseRow, startX, y);

      if (hasAccent) {
        ctx.fillStyle = colors.accent;
        ctx.fillText(accentRow, startX, y);
      }
    }

    ctx.restore();
  }

  function spawnPulse(gridX: number, gridY: number): void {
    if (reducedMotionQuery.matches || !isGlobalMotionActive()) return;
    pulses.length = 0;
    pulses.push({ x: gridX, y: gridY, radius: 1.5, strength: 1.15 });
    drawFrame();
    scheduleLoop();
  }

  function scheduleLoop(): void {
    if (!shouldRun() || rafId !== 0) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop(): void {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function tick(now: number): void {
    rafId = 0;
    if (!shouldRun()) return;

    const dt = lastFrameTime > 0 ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.032;
    if (now - lastFrameTime >= 30) {
      lastFrameTime = now;
      if (isGlobalMotionActive()) {
        phase += dt * 0.85;
        currentPointerX += (targetPointerX - currentPointerX) * Math.min(1, dt * 6);
        currentPointerY += (targetPointerY - currentPointerY) * Math.min(1, dt * 6);
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        pulses[i].radius += dt * 44;
        pulses[i].strength *= Math.pow(0.92, dt * 30);
        if (pulses[i].strength < 0.05 || pulses[i].radius > Math.max(cols, rows)) {
          pulses.splice(i, 1);
        }
      }

      drawFrame();
    }
    scheduleLoop();
  }

  function mount(): void {
    const canvas = getActiveCanvas();
    if (!canvas) return;
    if (resize()) {
      drawFrame();
      canvas.style.opacity = '1';
      if (fallbackPre && desktopQuery.matches) {
        fallbackPre.style.visibility = 'hidden';
      }
      if (shouldRun()) scheduleLoop();
    }
  }

  mount();

  desktopQuery.addEventListener('change', () => {
    stopLoop();
    lastFrameTime = 0;
    mount();
  });

  if (finePointerQuery.matches && !reducedMotionQuery.matches) {
    stage.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
        const canvas = getActiveCanvas();
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = (event.clientY - rect.top) / rect.height;
        targetPointerX = clampPointer((nx - 0.5) * 2);
        targetPointerY = clampPointer((ny - 0.5) * 2);
        pointerGridX = nx * cols;
        pointerGridY = ny * rows;
      },
      { passive: true },
    );

    stage.addEventListener('pointerleave', () => {
      targetPointerX = 0;
      targetPointerY = 0;
      pointerGridX = undefined;
      pointerGridY = undefined;
    });
  }

  stage.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button')) return;
    const canvas = getActiveCanvas();
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const gx = Math.max(0, Math.min(cols - 1, ((event.clientX - rect.left) / rect.width) * cols));
    const gy = Math.max(0, Math.min(rows - 1, ((event.clientY - rect.top) / rect.height) * rows));
    spawnPulse(gx, gy);
  });

  window.addEventListener('pluto:morph', ((event: CustomEvent<number>) => {
    const next = Math.max(0, Math.min(1, Number(event.detail) || 0));
    if (Math.abs(next - scrollMorph) > 0.005) {
      scrollMorph = next;
      drawFrame();
    }
  }) as EventListener);

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      isVisible = entry.isIntersecting;
      if (shouldRun()) {
        lastFrameTime = 0;
        scheduleLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.02 },
  );
  io.observe(stage);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (shouldRun()) {
      lastFrameTime = 0;
      scheduleLoop();
    }
  });

  subscribeGlobalMotion(() => {
    if (shouldRun()) {
      lastFrameTime = 0;
      scheduleLoop();
    } else {
      pulses.length = 0;
      stopLoop();
      drawFrame();
    }
  });

  window.addEventListener('pluto:themechange', () => {
    drawFrame();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (resize()) drawFrame();
    });
  }

  const ro = new ResizeObserver(() => {
    if (resize()) drawFrame();
  });
  if (desktopCanvas) ro.observe(desktopCanvas);
  if (mobileCanvas) ro.observe(mobileCanvas);
}

initPlutoCanvas();
