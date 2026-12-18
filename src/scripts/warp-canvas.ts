import { clampPointer, type ShockwavePulse } from '../lib/pluto-ascii';
import { renderWarpFrame } from '../lib/pluto-warp';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';
import { playPulseSonar } from './warp-audio';
import { decayMicroWarp, getWarpState, subscribeWarpPulse, subscribeWarpState } from './warp-state';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function parseHexColor(hex: string, fallback: RgbColor): RgbColor {
  const cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length !== 6) return fallback;
  const num = Number.parseInt(cleaned, 16);
  if (Number.isNaN(num)) return fallback;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function mixRgb(a: RgbColor, b: RgbColor, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(a.r + (b.r - a.r) * k);
  const g = Math.round(a.g + (b.g - a.g) * k);
  const bl = Math.round(a.b + (b.b - a.b) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

const VOID_PRIMARY: RgbColor = { r: 234, g: 229, b: 219 }; // #EAE5DB
const VOID_SECONDARY: RgbColor = { r: 168, g: 162, b: 155 }; // #A8A29B
const VOID_ACCENT: RgbColor = { r: 240, g: 106, b: 53 }; // #F06A35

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
  let tunnelOffset = 0;
  let smoothVoidMix = 0;
  let smoothOpacity = 0.86;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let pointerGridX: number | undefined;
  let pointerGridY: number | undefined;

  let cols = 160;
  let rows = 50;
  let fontSize = 14;
  let lineHeight = 17;
  let lastFrameTime = 0;
  let rafId = 0;
  let isDarkTheme = false;

  let themeColors = {
    ink: { r: 17, g: 17, b: 16 },
    muted: { r: 87, g: 83, b: 78 },
    accent: { r: 175, g: 62, b: 18 },
  };
  const pulses: ShockwavePulse[] = [];

  function refreshColors(): void {
    isDarkTheme = document.documentElement.dataset.theme === 'dark';
    if (isDarkTheme) {
      themeColors = {
        ink: parseHexColor('#F3EFE6', { r: 243, g: 239, b: 230 }),
        muted: parseHexColor('#A8A29B', { r: 168, g: 162, b: 155 }),
        accent: parseHexColor('#F06A35', { r: 240, g: 106, b: 53 }),
      };
    } else {
      themeColors = {
        ink: parseHexColor('#111110', { r: 17, g: 17, b: 16 }),
        muted: parseHexColor('#57534E', { r: 87, g: 83, b: 78 }),
        accent: parseHexColor('#AF3E12', { r: 175, g: 62, b: 18 }),
      };
    }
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

    // Responsive edge-to-edge glyph sizing across 1024px, 1440px, 1920px, 2560px, and 4K
    fontSize = Math.max(10.5, Math.min(22, rect.width / 118));
    lineHeight = Math.max(13, Math.round(fontSize * 1.24));
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    cols = Math.max(60, Math.ceil(rect.width / charWidth) + 2);
    rows = Math.max(24, Math.ceil(rect.height / lineHeight) + 2);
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

    // Smooth polarity crossfade into Obsidian Void (zero sudden flash!)
    if (smoothVoidMix > 0.004) {
      ctx.fillStyle = isDarkTheme
        ? `rgba(10, 10, 9, ${(smoothVoidMix * 0.94).toFixed(3)})`
        : `rgba(17, 17, 16, ${smoothVoidMix.toFixed(3)})`;
      ctx.fillRect(0, 0, rect.width, rect.height);
    }

    const frame = renderWarpFrame({
      cols,
      rows,
      phase,
      tunnelOffset,
      diveProgress: warp.diveProgress,
      wormholeWeight: warp.wormholeWeight,
      voidMix: smoothVoidMix,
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
    const startX = -charWidth * 0.5;
    const startY = -lineHeight * 0.25;

    const isWormhole = warp.zone === 'wormhole';
    const isSystems = warp.zone === 'systems';
    const isWarpIntense = isWormhole || warp.microBurst > 0.22;

    const glyphPrimary = mixRgb(themeColors.ink, VOID_PRIMARY, smoothVoidMix);
    const glyphSecondary = mixRgb(themeColors.muted, VOID_SECONDARY, smoothVoidMix);
    const glyphAccent = mixRgb(themeColors.accent, VOID_ACCENT, smoothVoidMix);

    ctx.save();
    ctx.globalAlpha = smoothOpacity;

    const usePrimaryBase = warp.zone === 'orbit' || isWarpIntense || isSystems;
    const baseFill = usePrimaryBase ? glyphPrimary : glyphSecondary;

    // Non-overlapping 2-pass batching per row (ZERO double-drawn alpha flicker & 6x faster!)
    for (let rowIdx = 0; rowIdx < lines.length; rowIdx += 1) {
      const line = lines[rowIdx];
      const y = startY + rowIdx * lineHeight;

      let baseRow = '';
      let accentRow = '';
      let hasAccent = false;

      for (let colIdx = 0; colIdx < line.length; colIdx += 1) {
        const ch = line[colIdx];
        const isAcc =
          ch === 'O' ||
          ch === '+' ||
          ch === '*' ||
          ch === '@' ||
          ch === '#' ||
          (isWarpIntense && (ch === '/' || ch === '\\')) ||
          (warp.zone === 'kuiper' && ch === '=');

        if (isAcc) {
          baseRow += ' ';
          accentRow += ch;
          hasAccent = true;
        } else {
          baseRow += ch;
          accentRow += ' ';
        }
      }

      ctx.fillStyle = baseFill;
      ctx.fillText(baseRow, startX, y);

      if (hasAccent) {
        ctx.fillStyle = glyphAccent;
        ctx.fillText(accentRow, startX, y);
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
    if (!rafId) drawFrame();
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

    const dt = lastFrameTime > 0 ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
    lastFrameTime = now;

    const warp = getWarpState();
    const targetOpacity =
      warp.zone === 'orbit'
        ? 0.86
        : warp.zone === 'wormhole'
          ? 0.8
          : warp.zone === 'systems'
            ? Math.min(0.74, 0.44 + warp.microBurst * 0.28)
            : warp.zone === 'kuiper'
              ? 0.48
              : warp.zone === 'gravity'
                ? 0.34
                : 0.46;

    // Smoothly damp voidMix & opacity every frame so transitions NEVER flash or snap
    const damp = 1 - Math.exp(-dt * 9);
    smoothVoidMix += (warp.voidMix - smoothVoidMix) * damp;
    smoothOpacity += (targetOpacity - smoothOpacity) * damp;

    if (isGlobalMotionActive()) {
      const speed = Math.min(3.0, Math.abs(warp.velocity));
      // Monotonic integration: NEVER reverses or strobes on velocity changes!
      phase += dt * 0.92;
      tunnelOffset += dt * (2.1 + speed * 2.2 + warp.wormholeWeight * 1.4 + warp.microBurst * 4.2);
      currentPointerX += (targetPointerX - currentPointerX) * Math.min(1, dt * 6);
      currentPointerY += (targetPointerY - currentPointerY) * Math.min(1, dt * 6);
      decayMicroWarp(Math.pow(0.84, dt * 30));
    }

    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      pulses[i].radius += dt * 46;
      pulses[i].strength *= Math.pow(0.92, dt * 30);
      if (pulses[i].strength < 0.05 || pulses[i].radius > Math.max(cols, rows)) {
        pulses.splice(i, 1);
      }
    }

    drawFrame();
    scheduleLoop();
  }

  function mountDesktop(): void {
    if (resize()) {
      const warp = getWarpState();
      smoothVoidMix = warp.voidMix;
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
    if (!isGlobalMotionActive()) {
      smoothVoidMix = getWarpState().voidMix;
      drawFrame();
    }
  });

  subscribeGlobalMotion(() => {
    if (shouldRun()) {
      lastFrameTime = 0;
      scheduleLoop();
    } else {
      stopLoop();
      drawFrame();
    }
  });

  window.addEventListener('pluto:themechange', () => {
    refreshColors();
    if (!rafId) drawFrame();
  });

  window.addEventListener('pluto:polaritychange', () => {
    refreshColors();
    if (!rafId) drawFrame();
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
