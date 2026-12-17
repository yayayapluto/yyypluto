import { clampPointer, renderPlutoFrame, type ShockwavePulse } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';
import { playPulseSonar } from './warp-audio';

function initPlutoCanvas(): void {
  initGlobalMotion();

  const stageNode = document.getElementById('pluto-stage-root');
  const canvasNode = document.getElementById('pluto-ascii-canvas') as HTMLCanvasElement | null;
  const fallbackPre = document.getElementById('pluto-fallback-pre');
  const orbitReadout = document.getElementById('pluto-orbit-deg');
  const pulseBtn = document.getElementById('pluto-pulse-btn');

  if (!stageNode || !canvasNode) return;
  const context = canvasNode.getContext('2d');
  if (!context) return;

  const stage: HTMLElement = stageNode;
  const canvas: HTMLCanvasElement = canvasNode;
  const ctx: CanvasRenderingContext2D = context;

  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  let phase = 0.42;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let pointerGridX: number | undefined;
  let pointerGridY: number | undefined;
  let scrollProgress = 0;
  let isVisible = true;
  let cols = 96;
  let rows = 34;
  let fontSize = 11;
  let lineHeight = 13.5;
  let lastDrawTime = 0;
  let rafId = 0;
  const pulses: ShockwavePulse[] = [];

  function shouldRun(): boolean {
    return !desktopQuery.matches && isVisible && (isGlobalMotionActive() || pulses.length > 0);
  }

  function readColors(): { ink: string; muted: string; accent: string } {
    const style = getComputedStyle(document.documentElement);
    return {
      ink: style.getPropertyValue('--ink').trim() || '#111110',
      muted: style.getPropertyValue('--muted').trim() || '#57534E',
      accent: style.getPropertyValue('--accent').trim() || '#AF3E12',
    };
  }

  function resize(): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = rect.width < 460 ? 8.5 : rect.width < 900 ? 10 : 11.5;
    lineHeight = Math.round(fontSize * 1.24);
    const charWidth = fontSize * 0.61;
    cols = Math.max(36, Math.min(220, Math.floor((rect.width - 12) / charWidth)));
    rows = Math.max(18, Math.min(46, Math.floor((rect.height - 12) / lineHeight)));
    return true;
  }

  function getPlutoCenterRatio(width: number): { x: number; y: number } {
    if (width >= 960) return { x: 0.68, y: 0.44 };
    return { x: 0.5, y: 0.5 };
  }

  function drawFrame(): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const colors = readColors();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const center = getPlutoCenterRatio(rect.width);
    const frame = renderPlutoFrame({
      cols,
      rows,
      phase,
      pointerX: currentPointerX,
      pointerY: currentPointerY,
      centerXRatio: center.x,
      centerYRatio: center.y,
      pointerGridX,
      pointerGridY,
      scrollProgress,
      pulses,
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

      ctx.fillStyle = colors.ink;
      ctx.fillText(line, startX, y);

      for (let colIdx = 0; colIdx < line.length; colIdx += 1) {
        const ch = line[colIdx];
        if (ch === 'O' || ch === '+' || ch === '*' || ch === '@' || ch === '#') {
          ctx.fillStyle = colors.accent;
          ctx.fillText(ch, startX + colIdx * charWidth, y);
        }
      }
    }

    if (orbitReadout) {
      const deg = (((phase * 57.2958) % 360) + 360) % 360;
      orbitReadout.textContent = deg.toFixed(1).padStart(5, '0');
    }
  }

  function spawnPulse(gridX: number, gridY: number): void {
    if (desktopQuery.matches) return;
    if (pulses.length >= 3) pulses.shift();
    pulses.push({ x: gridX, y: gridY, radius: 1.2, strength: 1 });
    playPulseSonar();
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

    if (now - lastDrawTime >= 35) {
      lastDrawTime = now;
      if (isGlobalMotionActive()) {
        phase += 0.036;
        currentPointerX += (targetPointerX - currentPointerX) * 0.1;
        currentPointerY += (targetPointerY - currentPointerY) * 0.1;
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        pulses[i].radius += 1.45;
        pulses[i].strength *= 0.92;
        if (pulses[i].strength < 0.05 || pulses[i].radius > Math.max(cols, rows)) {
          pulses.splice(i, 1);
        }
      }

      drawFrame();
    }
    scheduleLoop();
  }

  if (!desktopQuery.matches && resize()) {
    drawFrame();
    canvas.style.opacity = '1';
    if (fallbackPre) fallbackPre.style.visibility = 'hidden';
  }

  desktopQuery.addEventListener('change', (ev) => {
    if (ev.matches) {
      stopLoop();
    } else if (resize()) {
      drawFrame();
      canvas.style.opacity = '1';
      if (shouldRun()) scheduleLoop();
    }
  });

  if (shouldRun()) {
    scheduleLoop();
  }

  subscribeGlobalMotion(() => {
    if (shouldRun()) {
      scheduleLoop();
    } else {
      stopLoop();
      drawFrame();
    }
  });

  if (finePointerQuery.matches) {
    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      targetPointerX = clampPointer((nx - 0.5) * 2);
      targetPointerY = clampPointer((ny - 0.5) * 2);
      pointerGridX = nx * cols;
      pointerGridY = ny * rows;
    });

    stage.addEventListener('pointerleave', () => {
      targetPointerX = 0;
      targetPointerY = 0;
      pointerGridX = undefined;
      pointerGridY = undefined;
    });
  }

  // Click anywhere on open hero stage to trigger an ASCII shockwave
  stage.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button')) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const gx = Math.max(0, Math.min(cols - 1, ((event.clientX - rect.left) / rect.width) * cols));
    const gy = Math.max(0, Math.min(rows - 1, ((event.clientY - rect.top) / rect.height) * rows));
    spawnPulse(gx, gy);
  });

  if (pulseBtn) {
    pulseBtn.addEventListener('click', () => {
      const center = getPlutoCenterRatio(canvas.getBoundingClientRect().width);
      spawnPulse(cols * center.x, rows * center.y);
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      isVisible = entry.isIntersecting;
      if (shouldRun()) {
        scheduleLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 },
  );
  io.observe(stage);

  window.addEventListener('pluto:themechange', () => {
    drawFrame();
  });

  window.addEventListener('pluto:scroll', (event) => {
    const custom = event as CustomEvent<{ progress?: number }>;
    scrollProgress = typeof custom.detail?.progress === 'number' ? custom.detail.progress : 0;
    if (!isGlobalMotionActive()) drawFrame();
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
