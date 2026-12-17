import { clampPointer, type ShockwavePulse } from '../lib/pluto-ascii';
import { renderWarpFrame } from '../lib/pluto-warp';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';
import { playPulseSonar } from './warp-audio';
import { decayMicroWarp, getWarpState, subscribeWarpPulse, subscribeWarpState } from './warp-state';

function initWarpCanvas(): void {
  initGlobalMotion();

  const canvasNode = document.getElementById('pluto-warp-canvas') as HTMLCanvasElement | null;
  if (!canvasNode) return;
  const context = canvasNode.getContext('2d');
  if (!context) return;

  const canvas: HTMLCanvasElement = canvasNode;
  const ctx: CanvasRenderingContext2D = context;

  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const fallbackPre = document.getElementById('pluto-fallback-pre');
  const orbitReadout = document.getElementById('pluto-orbit-deg');
  const heroStage = document.getElementById('pluto-stage-root');
  const pulseBtn = document.getElementById('pluto-pulse-btn');

  let phase = 0.42;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let pointerGridX: number | undefined;
  let pointerGridY: number | undefined;

  let cols = 120;
  let rows = 42;
  let fontSize = 11.5;
  let lineHeight = 14;
  let lastDrawTime = 0;
  let rafId = 0;
  let cachedColors = { ink: '#111110', muted: '#57534E', accent: '#AF3E12' };
  const pulses: ShockwavePulse[] = [];

  function refreshColors(): void {
    const style = getComputedStyle(document.documentElement);
    cachedColors = {
      ink: style.getPropertyValue('--ink').trim() || '#111110',
      muted: style.getPropertyValue('--muted').trim() || '#57534E',
      accent: style.getPropertyValue('--accent').trim() || '#AF3E12',
    };
  }

  function isDesktopActive(): boolean {
    return desktopQuery.matches;
  }

  function shouldRun(): boolean {
    return isDesktopActive() && !document.hidden && (isGlobalMotionActive() || pulses.length > 0);
  }

  function resize(): boolean {
    if (!isDesktopActive()) return false;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = rect.width < 1200 ? 10.5 : 11.5;
    lineHeight = Math.round(fontSize * 1.24);
    const charWidth = fontSize * 0.61;
    cols = Math.max(60, Math.min(200, Math.floor((rect.width - 12) / charWidth)));
    rows = Math.max(24, Math.min(54, Math.floor((rect.height - 12) / lineHeight)));
    refreshColors();
    return true;
  }

  function drawFrame(): void {
    if (!isDesktopActive()) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const warp = getWarpState();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const frame = renderWarpFrame({
      cols,
      rows,
      phase,
      diveProgress: warp.diveProgress,
      wormholeWeight: warp.wormholeWeight,
      microBurst: warp.microBurst,
      velocity: warp.velocity,
      lateralDrift: warp.lateralDrift,
      zone: warp.zone,
      pointerX: currentPointerX,
      pointerY: currentPointerY,
      pointerGridX,
      pointerGridY,
      pulses,
    });

    const lines = frame.split('\n');
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    const totalWidth = cols * charWidth;
    const totalHeight = lines.length * lineHeight;
    const startX = Math.max(6, (rect.width - totalWidth) / 2);
    const startY = Math.max(6, (rect.height - totalHeight) / 2);

    const isWormhole = warp.zone === 'wormhole';
    const isWarpIntense = isWormhole || warp.microBurst > 0.25;

    // Dedicated Obsidian fill ONLY while inside the Wormhole portal chamber (zero theme-flip lag)
    if (isWormhole) {
      ctx.fillStyle = '#111110';
      ctx.fillRect(0, 0, rect.width, rect.height);
    }

    const baseOpacity =
      warp.zone === 'orbit' ? 0.86 : isWormhole ? 0.72 : warp.microBurst > 0.25 ? 0.38 : 0.24;

    const glyphPrimary = isWormhole ? '#EAE5DB' : cachedColors.ink;
    const glyphSecondary = isWormhole ? '#A8A29B' : cachedColors.muted;
    const glyphAccent = isWormhole ? '#F06A35' : cachedColors.accent;

    ctx.save();
    ctx.globalAlpha = baseOpacity;

    for (let rowIdx = 0; rowIdx < lines.length; rowIdx += 1) {
      const line = lines[rowIdx];
      const y = startY + rowIdx * lineHeight;

      ctx.fillStyle = warp.zone === 'orbit' || isWarpIntense ? glyphPrimary : glyphSecondary;
      ctx.fillText(line, startX, y);

      for (let colIdx = 0; colIdx < line.length; colIdx += 1) {
        const ch = line[colIdx];
        if (
          ch === 'O' ||
          ch === '+' ||
          ch === '*' ||
          ch === '@' ||
          ch === '#' ||
          (isWarpIntense && (ch === '/' || ch === '\\'))
        ) {
          ctx.fillStyle = glyphAccent;
          ctx.fillText(ch, startX + colIdx * charWidth, y);
        }
      }
    }

    ctx.restore();

    if (orbitReadout) {
      const deg = (((phase * 57.2958) % 360) + 360) % 360;
      orbitReadout.textContent = deg.toFixed(1).padStart(5, '0');
    }
  }

  function spawnPulse(nx: number, ny: number): void {
    if (!isDesktopActive()) return;
    if (pulses.length >= 3) pulses.shift();
    pulses.push({
      x: Math.max(0, Math.min(cols - 1, nx * cols)),
      y: Math.max(0, Math.min(rows - 1, ny * rows)),
      radius: 1.2,
      strength: 1,
    });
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

    if (now - lastDrawTime >= 32) {
      lastDrawTime = now;
      if (isGlobalMotionActive()) {
        const warp = getWarpState();
        const boost =
          1 + Math.min(2.4, Math.abs(warp.velocity) * 0.45) + warp.wormholeWeight * 0.65;
        phase += 0.032 * boost;
        currentPointerX += (targetPointerX - currentPointerX) * 0.1;
        currentPointerY += (targetPointerY - currentPointerY) * 0.1;
        decayMicroWarp(0.84);
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        pulses[i].radius += 1.55;
        pulses[i].strength *= 0.92;
        if (pulses[i].strength < 0.05 || pulses[i].radius > Math.max(cols, rows)) {
          pulses.splice(i, 1);
        }
      }

      drawFrame();
    }
    scheduleLoop();
  }

  function mountDesktop(): void {
    if (resize()) {
      drawFrame();
      canvas.style.opacity = '1';
      if (fallbackPre) fallbackPre.style.visibility = 'hidden';
      if (shouldRun()) scheduleLoop();
    }
  }

  mountDesktop();

  desktopQuery.addEventListener('change', (ev) => {
    if (ev.matches) {
      mountDesktop();
    } else {
      stopLoop();
      canvas.style.opacity = '0';
    }
  });

  if (finePointerQuery.matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (!isDesktopActive() || event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
        const nx = event.clientX / Math.max(1, window.innerWidth);
        const ny = event.clientY / Math.max(1, window.innerHeight);
        targetPointerX = clampPointer((nx - 0.5) * 2);
        targetPointerY = clampPointer((ny - 0.5) * 2);
        pointerGridX = nx * cols;
        pointerGridY = ny * rows;
      },
      { passive: true },
    );

    document.addEventListener('pointerleave', () => {
      targetPointerX = 0;
      targetPointerY = 0;
      pointerGridX = undefined;
      pointerGridY = undefined;
    });
  }

  // Hero stage click & Pulse button trigger 2.5D shockwave on unified desktop canvas
  if (heroStage) {
    heroStage.addEventListener('click', (event) => {
      if (!isDesktopActive()) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('a, button')) return;
      const nx = event.clientX / Math.max(1, window.innerWidth);
      const ny = event.clientY / Math.max(1, window.innerHeight);
      spawnPulse(nx, ny);
    });
  }

  if (pulseBtn) {
    pulseBtn.addEventListener('click', () => {
      if (!isDesktopActive()) return;
      spawnPulse(0.68, 0.44);
    });
  }

  subscribeWarpPulse((nx, ny) => {
    spawnPulse(nx, ny);
  });

  subscribeWarpState(() => {
    refreshColors();
    if (!isGlobalMotionActive()) {
      drawFrame();
    }
  });

  subscribeGlobalMotion(() => {
    if (shouldRun()) {
      scheduleLoop();
    } else {
      stopLoop();
      drawFrame();
    }
  });

  window.addEventListener('pluto:themechange', () => {
    refreshColors();
    drawFrame();
  });

  window.addEventListener('pluto:polaritychange', () => {
    refreshColors();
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

initWarpCanvas();
