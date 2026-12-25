import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clampPointer } from '../lib/pluto-ascii';
import { renderCompactWormholeFrame, renderWarpFrame } from '../lib/pluto-warp';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

/**
 * Igloo-inspired Pluto dive transition:
 * - Desktop (>=1024px, motion allowed): pins for 1.5 viewport heights while scrubbing into the ASCII wormhole.
 * - Mobile/Tablet (<1024px) & reduced-motion: unpinned compact portal band with readable copy and zero scroll tax.
 * - Pause halts animation loops cleanly without collapsing pin spacers (prevents scroll jumps).
 */
function initPlutoDive(): void {
  initGlobalMotion();

  const host = document.getElementById('pluto-dive');
  const canvasNode = document.getElementById('pluto-dive-canvas') as HTMLCanvasElement | null;
  const fallbackPre = document.getElementById('pluto-dive-fallback');
  const stepLabel = document.getElementById('pluto-dive-step');
  const beatOne = document.getElementById('pluto-dive-beat-one');
  const beatTwo = document.getElementById('pluto-dive-beat-two');
  const progressFill = document.getElementById('pluto-dive-progress');
  const heroCopy = document.querySelector<HTMLElement>('[data-hero-copy]');
  const heroCanvasWrap = document.querySelector<HTMLElement>('[data-hero-canvas-wrap]');
  const heroEl = document.getElementById('hero');

  if (!host || !canvasNode) return;
  const context = canvasNode.getContext('2d');
  if (!context) return;

  const canvas: HTMLCanvasElement = canvasNode;
  const ctx: CanvasRenderingContext2D = context;
  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let isVisible = false;
  let phase = 0.6;
  let scrollProgress = 0;
  let tunnelOffset = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let cols = 80;
  let rows = 18;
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

    if (desktopQuery.matches) {
      fontSize = Math.max(10.5, Math.min(15, rect.width / 112));
    } else {
      fontSize = Math.max(9.5, Math.min(13, rect.width / 82));
    }
    lineHeight = Math.max(12, Math.round(fontSize * 1.24));
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    cols = Math.max(36, Math.ceil(rect.width / charWidth) + 2);
    rows = Math.max(12, Math.ceil(rect.height / lineHeight) + 2);
    return true;
  }

  function drawFrame(): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const frame = desktopQuery.matches
      ? renderWarpFrame({
          cols,
          rows,
          phase: phase + scrollProgress * 1.2,
          tunnelOffset: tunnelOffset + scrollProgress * 10,
          diveProgress: Math.min(1, 0.1 + scrollProgress * 0.9),
          wormholeWeight: Math.min(1, 0.25 + scrollProgress * 0.75),
          voidMix: 1,
          microBurst: scrollProgress > 0.45 && scrollProgress < 0.7 ? 0.35 : 0,
          velocity: 0.9 + scrollProgress * 1.4,
          zone: scrollProgress < 0.18 ? 'orbit' : 'wormhole',
          pointerX,
          pointerY,
        })
      : renderCompactWormholeFrame({ cols, rows, phase, pointerX, pointerY });

    const lines = frame.split('\n');
    const charWidth = ctx.measureText('M').width || fontSize * 0.61;
    const startX = -charWidth * 0.5;
    const startY = -lineHeight * 0.25;

    ctx.save();
    ctx.globalAlpha = desktopQuery.matches ? 0.72 : 0.76;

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

  function applyBeatVisuals(p: number): void {
    scrollProgress = Math.max(0, Math.min(1, p));
    if (progressFill) {
      progressFill.style.transform = `scaleX(${scrollProgress.toFixed(4)})`;
    }
    const inSecondBeat = scrollProgress >= 0.5;
    if (stepLabel) {
      stepLabel.textContent = inSecondBeat ? '02 / 02' : '01 / 02';
    }
    if (beatOne && beatTwo && desktopQuery.matches) {
      // Keep both statements readable; emphasize the active beat clearly
      beatOne.style.opacity = inSecondBeat ? '0.62' : '1';
      beatTwo.style.opacity = inSecondBeat ? '1' : '0.72';
      beatTwo.style.transform = inSecondBeat ? 'translateY(0px)' : 'translateY(4px)';
    }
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
      phase += dt * 0.9;
      tunnelOffset += dt * 1.65;
      pointerX += (targetX - pointerX) * Math.min(1, dt * 6);
      pointerY += (targetY - pointerY) * Math.min(1, dt * 6);
      drawFrame();
    }
    scheduleLoop();
  }

  if (resize()) {
    applyBeatVisuals(0);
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

  // Desktop zoom-through handoff on Hero -> Pluto dive + short 1.5vh pin
  if (!reducedMotionQuery.matches) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      if (heroEl && heroCanvasWrap) {
        gsap.to(heroCanvasWrap, {
          scale: 1.38,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.3,
            onUpdate: (self) => {
              if (!isGlobalMotionActive()) return;
              window.dispatchEvent(new CustomEvent('pluto:morph', { detail: self.progress }));
            },
          },
        });
      }

      if (heroEl && heroCopy) {
        gsap.to(heroCopy, {
          y: -28,
          opacity: 0.72,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.3,
          },
        });
      }

      ScrollTrigger.create({
        id: 'pin-pluto-dive',
        trigger: host,
        start: 'top 58px',
        end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyBeatVisuals(self.progress);
          if (!rafId) drawFrame();
        },
      });
    });
  } else {
    applyBeatVisuals(1);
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

initPlutoDive();
