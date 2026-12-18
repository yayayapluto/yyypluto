import { clampPointer } from '../lib/pluto-ascii';
import { renderCompactWormholeFrame } from '../lib/pluto-warp';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

/**
 * Lightweight, non-pinned ASCII wormhole portal band between Hero and Work.
 * Works across desktop, tablet, and mobile; pauses immediately when off-screen, hidden, or paused.
 */
function initWormholePortal(): void {
  initGlobalMotion();

  const host = document.getElementById('wormhole-bridge');
  const canvasNode = document.getElementById('wormhole-portal-canvas') as HTMLCanvasElement | null;
  const fallbackPre = document.getElementById('wormhole-portal-fallback');
  if (!host || !canvasNode) return;
  const context = canvasNode.getContext('2d');
  if (!context) return;

  const canvas: HTMLCanvasElement = canvasNode;
  const ctx: CanvasRenderingContext2D = context;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let isVisible = false;
  let phase = 0.6;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let cols = 80;
  let rows = 14;
  let fontSize = 11;
  let lineHeight = 14;
  let rafId = 0;
  let lastDraw = 0;

  function shouldRun(): boolean {
    return isVisible && !document.hidden && isGlobalMotionActive();
  }

  function resize(): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = Math.max(9.5, Math.min(15, rect.width / 100));
    lineHeight = Math.max(12, Math.round(fontSize * 1.24));
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    cols = Math.max(36, Math.ceil(rect.width / charWidth) + 2);
    rows = Math.max(10, Math.ceil(rect.height / lineHeight) + 2);
    return true;
  }

  function drawFrame(): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const frame = renderCompactWormholeFrame({ cols, rows, phase, pointerX, pointerY });
    const lines = frame.split('\n');
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    const startX = -charWidth * 0.5;
    const startY = -lineHeight * 0.25;

    ctx.save();
    ctx.globalAlpha = 0.76;

    for (let r = 0; r < lines.length; r += 1) {
      const line = lines[r];
      const y = startY + r * lineHeight;

      let baseRow = '';
      let accentRow = '';
      let hasAccent = false;

      for (let c = 0; c < line.length; c += 1) {
        const ch = line[c];
        if (ch === '@' || ch === '#' || ch === '*' || ch === '+') {
          baseRow += ' ';
          accentRow += ch;
          hasAccent = true;
        } else {
          baseRow += ch;
          accentRow += ' ';
        }
      }

      ctx.fillStyle = '#EAE5DB';
      ctx.fillText(baseRow, startX, y);
      if (hasAccent) {
        ctx.fillStyle = '#F06A35';
        ctx.fillText(accentRow, startX, y);
      }
    }

    ctx.restore();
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
    if (now - lastDraw >= 40) {
      const dt = lastDraw > 0 ? Math.min(0.06, (now - lastDraw) / 1000) : 0.04;
      lastDraw = now;
      phase += dt * 1.1;
      pointerX += (targetX - pointerX) * Math.min(1, dt * 6);
      pointerY += (targetY - pointerY) * Math.min(1, dt * 6);
      drawFrame();
    }
    scheduleLoop();
  }

  if (resize()) {
    drawFrame();
    canvas.style.opacity = '1';
    if (fallbackPre) fallbackPre.style.visibility = 'hidden';
  }

  if (finePointer) {
    host.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
        const rect = host.getBoundingClientRect();
        targetX = clampPointer(((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2);
        targetY = clampPointer(((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2);
      },
      { passive: true },
    );
    host.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      isVisible = entry.isIntersecting;
      if (shouldRun()) {
        lastDraw = 0;
        scheduleLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.02 },
  );
  io.observe(host);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (shouldRun()) {
      lastDraw = 0;
      scheduleLoop();
    }
  });

  subscribeGlobalMotion(() => {
    if (shouldRun()) {
      lastDraw = 0;
      scheduleLoop();
    } else {
      stopLoop();
      drawFrame();
    }
  });

  const ro = new ResizeObserver(() => {
    if (resize()) drawFrame();
  });
  ro.observe(canvas);
}

initWormholePortal();
