import { animateDiagramFlow } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

interface WalkthroughPayload {
  lines: string[];
  stepLines: number[][];
}

function initWorkDetailWalkthrough(): void {
  initGlobalMotion();

  const pinWrap = document.getElementById('detail-walkthrough-pin');
  const linesHost = document.getElementById('detail-arch-lines');
  const stepBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-detail-step]'));
  const simulateBtn = document.getElementById('detail-simulate-btn') as HTMLButtonElement | null;

  if (!pinWrap || !linesHost || !stepBtns.length) return;
  const raw = pinWrap.dataset.walkthroughJson;
  if (!raw) return;

  let payload: WalkthroughPayload;
  try {
    payload = JSON.parse(raw) as WalkthroughPayload;
  } catch {
    return;
  }

  const baseAscii = payload.lines.join('\n');
  const lineEls = Array.from(linesHost.querySelectorAll<HTMLElement>('[data-arch-line]'));
  let activeStep = 0;
  let tick = 0;
  let isVisible = false;
  let rafId = 0;
  let lastTick = 0;
  let timers: number[] = [];

  function clearTimers(): void {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (simulateBtn) simulateBtn.disabled = false;
  }

  function renderDiagram(): void {
    const activeSet = new Set(payload.stepLines[activeStep] || []);
    const animatedLines = isGlobalMotionActive()
      ? animateDiagramFlow(baseAscii, tick).split('\n')
      : payload.lines;

    lineEls.forEach((el, idx) => {
      const lit = activeSet.has(idx);
      const text = lit ? animatedLines[idx] || '' : payload.lines[idx] || '';
      const hasFlow = lit && (text.includes('>') || text.includes('<') || text.includes('['));
      el.className = lit ? (hasFlow ? 'bp-line is-lit-accent' : 'bp-line is-lit') : 'bp-line';
      el.textContent = text;
    });
  }

  function setStep(idx: number): void {
    activeStep = Math.max(0, Math.min(stepBtns.length - 1, idx));
    stepBtns.forEach((btn, i) => {
      const active = i === activeStep;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('border-accent', active);
      btn.classList.toggle('bg-surface', active);
      btn.classList.toggle('border-line', !active);
      btn.classList.toggle('bg-transparent', !active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    renderDiagram();
  }

  stepBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      clearTimers();
      setStep(idx);
    });
  });

  if (simulateBtn) {
    simulateBtn.addEventListener('click', () => {
      clearTimers();
      simulateBtn.disabled = true;
      stepBtns.forEach((_, idx) => {
        timers.push(
          window.setTimeout(() => {
            setStep(idx);
            if (idx === stepBtns.length - 1 && simulateBtn) {
              simulateBtn.disabled = false;
            }
          }, idx * 560),
        );
      });
    });
  }

  function scheduleLoop(): void {
    if (!isVisible || document.hidden || !isGlobalMotionActive() || rafId !== 0) return;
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
    if (!isVisible || document.hidden || !isGlobalMotionActive()) return;
    if (now - lastTick >= 180) {
      lastTick = now;
      tick += 1;
      renderDiagram();
    }
    scheduleLoop();
  }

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
  io.observe(pinWrap);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (isVisible && isGlobalMotionActive()) scheduleLoop();
  });

  subscribeGlobalMotion(() => {
    if (isVisible && isGlobalMotionActive()) scheduleLoop();
    else {
      stopLoop();
      renderDiagram();
    }
  });

  renderDiagram();
}

initWorkDetailWalkthrough();
