import { clampPointer, renderPlutoFrame } from '../lib/pluto-ascii';
import { createMotionController } from '../lib/pluto-motion';

const PAUSE_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>';
const PLAY_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 5l12 7-12 7V5Z"/></svg>';

function initPlutoCanvas(): void {
  const rootNode = document.getElementById('pluto-stage-root');
  const canvasNode = document.getElementById('pluto-ascii-canvas') as HTMLCanvasElement | null;
  const fallbackPre = document.getElementById('pluto-fallback-pre');
  const pauseBtn = document.getElementById('pluto-pause-btn') as HTMLButtonElement | null;
  const pauseText = document.getElementById('pluto-pause-text');
  const pauseIcon = document.getElementById('pluto-pause-icon');

  if (!rootNode || !canvasNode) return;
  const context = canvasNode.getContext('2d');
  if (!context) return;

  const root: HTMLElement = rootNode;
  const canvas: HTMLCanvasElement = canvasNode;
  const ctx: CanvasRenderingContext2D = context;

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const controller = createMotionController({ reducedMotion: reducedQuery.matches });

  let phase = 0.35;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let cols = 52;
  let rows = 24;
  let fontSize = 11;
  let lineHeight = 13;
  let lastDrawTime = 0;
  let rafId = 0;

  function syncPauseControl(): void {
    if (!pauseBtn || !pauseText || !pauseIcon) return;
    const paused = controller.isUserPaused();
    pauseBtn.hidden = false;
    pauseText.textContent = paused ? 'Putar' : 'Jeda';
    pauseIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
    pauseBtn.setAttribute(
      'aria-label',
      paused ? 'Putar animasi planet Pluto' : 'Jeda animasi planet Pluto',
    );
  }

  function readColors(): { ink: string; muted: string; accent: string; bg: string } {
    const style = getComputedStyle(document.documentElement);
    return {
      ink: style.getPropertyValue('--ink').trim() || '#111110',
      muted: style.getPropertyValue('--muted').trim() || '#57534E',
      accent: style.getPropertyValue('--accent').trim() || '#AF3E12',
      bg: style.getPropertyValue('--surface').trim() || '#ECE8DF',
    };
  }

  function resize(): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = rect.width < 420 ? 8.5 : rect.width < 560 ? 10 : 11;
    lineHeight = Math.round(fontSize * 1.24);
    const charWidth = fontSize * 0.61;
    cols = Math.max(30, Math.min(64, Math.floor((rect.width - 20) / charWidth)));
    rows = Math.max(16, Math.min(30, Math.floor((rect.height - 16) / lineHeight)));
    return true;
  }

  function drawFrame(): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const colors = readColors();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const frame = renderPlutoFrame({
      cols,
      rows,
      phase,
      pointerX: currentPointerX,
      pointerY: currentPointerY,
    });

    const lines = frame.split('\n');
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    const totalWidth = cols * charWidth;
    const totalHeight = lines.length * lineHeight;
    const startX = Math.max(8, (rect.width - totalWidth) / 2);
    const startY = Math.max(6, (rect.height - totalHeight) / 2);

    for (let rowIdx = 0; rowIdx < lines.length; rowIdx += 1) {
      const line = lines[rowIdx];
      const y = startY + rowIdx * lineHeight;

      // Batch main ink pass, then highlight moon 'O' and bright '+' stars in accent
      ctx.fillStyle = colors.ink;
      ctx.fillText(line, startX, y);

      for (let colIdx = 0; colIdx < line.length; colIdx += 1) {
        const ch = line[colIdx];
        if (ch === 'O' || ch === '+') {
          ctx.fillStyle = colors.accent;
          ctx.fillText(ch, startX + colIdx * charWidth, y);
        }
      }
    }
  }

  function scheduleLoop(): void {
    if (!controller.isRunning() || rafId !== 0) return;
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
    if (!controller.isRunning()) return;

    // Cap at ~28 FPS to stay well inside battery & frame budget
    if (now - lastDrawTime >= 35) {
      lastDrawTime = now;
      phase += 0.032;
      currentPointerX += (targetPointerX - currentPointerX) * 0.09;
      currentPointerY += (targetPointerY - currentPointerY) * 0.09;
      drawFrame();
    }
    scheduleLoop();
  }

  // Mount canvas cleanly over pre-rendered fallback with zero CLS
  if (resize()) {
    drawFrame();
    canvas.style.opacity = '1';
    if (fallbackPre) fallbackPre.style.visibility = 'hidden';
  }

  syncPauseControl();
  if (controller.isRunning()) {
    scheduleLoop();
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const running = controller.toggleUserPause();
      syncPauseControl();
      if (running) {
        scheduleLoop();
      } else {
        stopLoop();
        drawFrame();
      }
    });
  }

  if (finePointerQuery.matches) {
    root.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !controller.isRunning()) return;
      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPointerX = clampPointer(((event.clientX - rect.left) / rect.width - 0.5) * 2);
      targetPointerY = clampPointer(((event.clientY - rect.top) / rect.height - 0.5) * 2);
    });

    root.addEventListener('pointerleave', () => {
      targetPointerX = 0;
      targetPointerY = 0;
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      controller.setOffscreen(!entry.isIntersecting);
      if (controller.isRunning()) {
        scheduleLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 },
  );
  io.observe(root);

  document.addEventListener('visibilitychange', () => {
    controller.setTabHidden(document.hidden);
    if (controller.isRunning()) {
      scheduleLoop();
    } else {
      stopLoop();
    }
  });

  reducedQuery.addEventListener('change', (event) => {
    controller.setReducedMotion(event.matches);
    syncPauseControl();
    if (!controller.isRunning()) {
      stopLoop();
      drawFrame();
    }
  });

  // Always redraw on theme change or font load even while paused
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
  ro.observe(canvas);
}

initPlutoCanvas();
