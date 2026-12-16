import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrambleAscii } from '../lib/pluto-ascii';
import { renderWorkShader, type WorkShaderSlug } from '../lib/work-shaders';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

function initWorkStage(): void {
  initGlobalMotion();

  const rows = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-work-row]'));
  const canvasNode = document.getElementById('work-stage-canvas') as HTMLCanvasElement | null;
  const wrapNode = document.getElementById('work-stage-wrap');
  const fallbackPre = document.getElementById('work-stage-fallback');
  const titleEl = document.getElementById('work-stage-title');
  const contextEl = document.getElementById('work-stage-context');
  const indexEl = document.getElementById('work-stage-index');

  if (!rows.length || !canvasNode || !wrapNode || !titleEl || !contextEl || !indexEl) return;

  const ctx = canvasNode.getContext('2d');
  if (!ctx) return;

  const canvas: HTMLCanvasElement = canvasNode;
  const wrap: HTMLElement = wrapNode;
  const context: CanvasRenderingContext2D = ctx;
  const stageTitle: HTMLElement = titleEl;
  const stageContext: HTMLElement = contextEl;
  const stageIndex: HTMLElement = indexEl;

  let activeIndex = 0;
  let activeSlug: WorkShaderSlug = (rows[0].dataset.projectSlug as WorkShaderSlug) || 'tixwar';
  let phase = 0.35;
  let cols = 58;
  let rowsGrid = 26;
  let fontSize = 10.5;
  let lineHeight = 14;
  let isVisible = false;
  let lastDraw = 0;
  let rafId = 0;
  let morphProgress = 1;
  let morphSeed = 1;

  function resize(): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = rect.width < 460 ? 9.5 : 10.5;
    lineHeight = Math.round(fontSize * 1.32);
    const charWidth = fontSize * 0.61;
    cols = Math.max(34, Math.min(72, Math.floor((rect.width - 24) / charWidth)));
    rowsGrid = Math.max(18, Math.min(34, Math.floor((rect.height - 20) / lineHeight)));
    return true;
  }

  function draw(): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    context.clearRect(0, 0, rect.width, rect.height);
    context.font = `500 ${fontSize}px "Chivo Mono Variable", "Chivo Mono Fallback", ui-monospace, monospace`;
    context.textBaseline = 'top';

    let frame = renderWorkShader(activeSlug, cols, rowsGrid, phase);
    if (morphProgress < 1) {
      frame = scrambleAscii(frame, morphProgress, morphSeed);
    }

    const lines = frame.split('\n');
    const charWidth = context.measureText('M').width || fontSize * 0.61;
    const startX = Math.max(10, (rect.width - cols * charWidth) / 2);
    const startY = Math.max(10, (rect.height - lines.length * lineHeight) / 2);

    for (let y = 0; y < lines.length; y += 1) {
      const line = lines[y];
      const py = startY + y * lineHeight;
      context.fillStyle = '#EAE5DB';
      context.fillText(line, startX, py);

      for (let x = 0; x < line.length; x += 1) {
        const ch = line[x];
        if (ch === '@' || ch === '#' || ch === '*' || ch === '>') {
          context.fillStyle = '#F06A35';
          context.fillText(ch, startX + x * charWidth, py);
        }
      }
    }
  }

  function activateRow(index: number): void {
    if (index === activeIndex || !rows[index]) return;
    activeIndex = index;

    rows.forEach((r, i) => r.classList.toggle('is-active', i === index));
    const row = rows[index];
    activeSlug = (row.dataset.projectSlug as WorkShaderSlug) || 'tixwar';
    stageTitle.textContent = row.dataset.previewTitle || '';
    stageContext.textContent = row.dataset.previewContext || '';
    stageIndex.textContent = `0${index + 1} / 0${rows.length}`;

    if (isGlobalMotionActive()) {
      morphSeed = index + 3;
      morphProgress = 0;
      const morphObj = { p: 0 };
      gsap.to(morphObj, {
        p: 1,
        duration: 0.34,
        ease: 'power2.out',
        onUpdate: () => {
          morphProgress = morphObj.p;
          if (!isVisible) draw();
        },
        onComplete: () => {
          morphProgress = 1;
          draw();
        },
      });
      gsap.fromTo(
        stageTitle,
        { y: 6, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.28, ease: 'expo.out', clearProps: 'transform,opacity' },
      );
    } else {
      morphProgress = 1;
      draw();
    }
  }

  function scheduleLoop(): void {
    if (!isVisible || !isGlobalMotionActive() || rafId !== 0) return;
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
    if (!isVisible || !isGlobalMotionActive()) return;
    if (now - lastDraw >= 36) {
      lastDraw = now;
      phase += 0.042;
      draw();
    }
    scheduleLoop();
  }

  if (resize()) {
    draw();
    canvas.style.opacity = '1';
    if (fallbackPre) fallbackPre.style.visibility = 'hidden';
  }

  // Hover/focus overrides active project immediately
  rows.forEach((row, index) => {
    row.addEventListener('pointerenter', () => activateRow(index));
    row.addEventListener('focus', () => activateRow(index));

    // Scroll storytelling: scrolling past each project advances the live shader automatically
    ScrollTrigger.create({
      trigger: row,
      start: 'top 56%',
      end: 'bottom 44%',
      onEnter: () => activateRow(index),
      onEnterBack: () => activateRow(index),
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      isVisible = entry.isIntersecting;
      if (isVisible && isGlobalMotionActive()) scheduleLoop();
      else stopLoop();
    },
    { threshold: 0.05 },
  );
  io.observe(wrap);

  subscribeGlobalMotion(() => {
    if (isVisible && isGlobalMotionActive()) scheduleLoop();
    else {
      stopLoop();
      draw();
    }
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (resize()) draw();
    });
  }

  const ro = new ResizeObserver(() => {
    if (resize()) draw();
  });
  ro.observe(canvas);
}

initWorkStage();
