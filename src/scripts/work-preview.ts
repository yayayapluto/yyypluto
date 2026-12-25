import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animateDiagramFlow, scrambleAscii } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

interface StoryStepData {
  code: string;
  title: string;
  detail: string;
  telemetry: string;
  activeLines: number[];
}

interface StoryProjectData {
  index: string;
  slug: string;
  name: string;
  previewTitle: string;
  previewAscii: string;
  storySteps: StoryStepData[];
}

/**
 * Accessible Selected Work showcase:
 * - Desktop (>=1024px, motion allowed): short 1.8vh GSAP ScrollTrigger pin steps through projects 01..04 one by one.
 * - Clicking a tab selects that project immediately (and jumps scroll inside the pin range when pinned).
 * - Pause and prefers-reduced-motion stop loops cleanly while keeping manual tabs and steps unlocked.
 */
function initWorkShowcase(): void {
  initGlobalMotion();

  const root = document.getElementById('work-showcase');
  const section = document.getElementById('work');
  if (!root) return;

  const rawJson = root.dataset.projectsJson;
  if (!rawJson) return;

  let projects: StoryProjectData[] = [];
  try {
    projects = JSON.parse(rawJson) as StoryProjectData[];
  } catch {
    return;
  }
  if (!projects.length) return;

  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-work-tab]'));
  const tabMarker = document.getElementById('work-tab-marker');
  const tablist = document.getElementById('work-tablist');
  const counterEl = document.getElementById('work-project-counter');
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-work-panel]'));
  const previewPanels = projects.map((_, idx) =>
    root.querySelector<HTMLElement>(`[data-diagram-preview="${idx}"]`),
  );
  const blueprintHosts = projects.map((_, idx) =>
    root.querySelector<HTMLElement>(`[data-scene-blueprint="${idx}"]`),
  );
  const telemetryEls = projects.map((_, idx) =>
    root.querySelector<HTMLElement>(`[data-scene-telemetry="${idx}"]`),
  );
  const traceButtons = projects.map((_, idx) =>
    root.querySelector<HTMLButtonElement>(`[data-scene-trace="${idx}"]`),
  );
  const stepButtonsByScene = projects.map((_, pIdx) =>
    Array.from(root.querySelectorAll<HTMLButtonElement>(`[data-scene-step^="${pIdx}:"]`)),
  );

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeProjectIdx = 0;
  const activeStepByScene = projects.map(() => 0);
  let flowTick = 0;
  let isVisible = false;
  let rafId = 0;
  let scrambleRaf = 0;
  let scrambling = false;
  let lastTick = 0;
  let simulateTimers: number[] = [];
  let workPinTrigger: ScrollTrigger | null = null;
  let ignorePinScrollUntil = 0;

  function moveTabMarker(idx: number, instant = false): void {
    const tab = tabs[idx];
    if (!tabMarker || !tablist || !tab) return;
    const listRect = tablist.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    if (tabRect.width <= 0) return;
    const targetX = Math.round(tabRect.left - listRect.left + 8);
    const targetY = Math.round(tabRect.top - listRect.top);
    if (instant || reducedMotion || !isGlobalMotionActive()) {
      gsap.set(tabMarker, { x: targetX, y: targetY });
    } else {
      gsap.to(tabMarker, { x: targetX, y: targetY, duration: 0.28, ease: 'power3.out' });
    }
  }

  function clearSimulation(): void {
    simulateTimers.forEach((id) => window.clearTimeout(id));
    simulateTimers = [];
    traceButtons.forEach((btn) => {
      if (!btn) return;
      btn.disabled = false;
      const lbl = btn.querySelector<HTMLElement>('[data-trace-label]');
      if (lbl) lbl.textContent = 'Trace flow';
    });
  }

  function stopScramble(): void {
    if (scrambleRaf !== 0) {
      window.cancelAnimationFrame(scrambleRaf);
      scrambleRaf = 0;
    }
    scrambling = false;
  }

  function renderBlueprint(pIdx: number): void {
    if (scrambling) return;
    const project = projects[pIdx];
    const host = blueprintHosts[pIdx];
    if (!project || !host) return;

    const sIdx = activeStepByScene[pIdx] ?? 0;
    const step = project.storySteps[sIdx] || project.storySteps[0];
    const activeSet = new Set(step.activeLines);
    const baseLines = project.previewAscii.split('\n');
    const animatedLines = isGlobalMotionActive()
      ? animateDiagramFlow(project.previewAscii, flowTick).split('\n')
      : baseLines;

    const children = Array.from(host.children) as HTMLElement[];
    for (let i = 0; i < children.length; i += 1) {
      const div = children[i];
      const lit = activeSet.has(i);
      const rawLine = animatedLines[i] || '';
      const hasFlowSignal =
        lit && (rawLine.includes('>') || rawLine.includes('<') || rawLine.includes('['));
      div.className = lit
        ? hasFlowSignal
          ? 'bp-line is-lit-accent'
          : 'bp-line is-lit'
        : 'bp-line';
      div.textContent = lit ? rawLine : baseLines[i] || '';
    }
  }

  function transitionPreviewDiagram(pIdx: number, prevIdx = pIdx): void {
    if (reducedMotion || !isGlobalMotionActive()) {
      renderBlueprint(pIdx);
      return;
    }

    const prevProject = projects[prevIdx] || projects[pIdx];
    const project = projects[pIdx];
    const host = blueprintHosts[pIdx];
    if (!project || !host) return;

    stopScramble();
    scrambling = true;
    const children = Array.from(host.children) as HTMLElement[];
    const start = performance.now();
    const dissolveMs = prevIdx === pIdx ? 0 : 120;
    const rebuildMs = 220;
    const totalMs = dissolveMs + rebuildMs;
    const seed = pIdx + 3;

    const stepFrame = (now: number) => {
      const elapsed = now - start;
      if (elapsed < dissolveMs) {
        const p = 1 - elapsed / dissolveMs;
        const lines = scrambleAscii(prevProject.previewAscii, p, seed + 1).split('\n');
        for (let i = 0; i < children.length; i += 1) {
          children[i].textContent = lines[i] || '';
        }
      } else {
        const p = Math.min(1, (elapsed - dissolveMs) / rebuildMs);
        const lines = scrambleAscii(project.previewAscii, p, seed).split('\n');
        for (let i = 0; i < children.length; i += 1) {
          children[i].textContent = lines[i] || '';
        }
      }

      if (elapsed < totalMs && isGlobalMotionActive()) {
        scrambleRaf = window.requestAnimationFrame(stepFrame);
      } else {
        scrambleRaf = 0;
        scrambling = false;
        renderBlueprint(pIdx);
      }
    };

    scrambleRaf = window.requestAnimationFrame(stepFrame);
  }

  function setStep(pIdx: number, sIdx: number): void {
    const clamped = Math.max(0, Math.min(2, sIdx));
    if (activeStepByScene[pIdx] === clamped && !scrambling) return;
    activeStepByScene[pIdx] = clamped;

    const project = projects[pIdx];
    const step = project?.storySteps[clamped];
    const buttons = stepButtonsByScene[pIdx] || [];
    buttons.forEach((btn, idx) => {
      const active = idx === clamped;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('border-accent', active);
      btn.classList.toggle('bg-surface', active);
      btn.classList.toggle('border-line', !active);
      btn.classList.toggle('bg-transparent', !active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const tel = telemetryEls[pIdx];
    if (tel && step) tel.textContent = step.telemetry;

    renderBlueprint(pIdx);
  }

  function selectProject(pIdx: number, focusTab = false, syncScroll = false): void {
    const nextIdx = Math.max(0, Math.min(projects.length - 1, pIdx));
    if (nextIdx === activeProjectIdx && !syncScroll) return;

    clearSimulation();
    stopScramble();
    const prevIdx = activeProjectIdx;
    activeProjectIdx = nextIdx;

    if (counterEl) {
      counterEl.textContent = `0${activeProjectIdx + 1} / 0${projects.length}`;
    }

    tabs.forEach((tab, idx) => {
      const active = idx === activeProjectIdx;
      tab.classList.toggle('is-active', active);
      tab.classList.toggle('border-accent', active);
      tab.classList.toggle('bg-surface', active);
      tab.classList.toggle('text-ink', active);
      tab.classList.toggle('border-line', !active);
      tab.classList.toggle('bg-transparent', !active);
      tab.classList.toggle('text-muted', !active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (!active && document.activeElement === tab) {
        tab.blur();
      }
      if (active && focusTab) tab.focus();
    });

    panels.forEach((panel, idx) => {
      panel.hidden = idx !== activeProjectIdx;
    });

    moveTabMarker(activeProjectIdx);
    transitionPreviewDiagram(activeProjectIdx, prevIdx);

    if (syncScroll && workPinTrigger && workPinTrigger.isActive && isGlobalMotionActive()) {
      const segment = (workPinTrigger.end - workPinTrigger.start) / projects.length;
      const targetY = workPinTrigger.start + segment * (activeProjectIdx + 0.35);
      ignorePinScrollUntil = performance.now() + 500;
      window.scrollTo({ top: Math.round(targetY), behavior: 'auto' });
    }
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectProject(idx, false, true));
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        selectProject((idx + 1) % projects.length, true, false);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        selectProject((idx - 1 + projects.length) % projects.length, true, false);
      } else if (event.key === 'Home') {
        event.preventDefault();
        selectProject(0, true, false);
      } else if (event.key === 'End') {
        event.preventDefault();
        selectProject(projects.length - 1, true, false);
      }
    });
  });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
    previewPanels.forEach((panel, pIdx) => {
      const region = panel?.querySelector<HTMLElement>('[role="region"]');
      if (!region) return;
      region.addEventListener('pointerenter', () => {
        if (pIdx === activeProjectIdx) {
          transitionPreviewDiagram(pIdx, pIdx);
        }
      });
    });
  }

  stepButtonsByScene.forEach((buttons, pIdx) => {
    buttons.forEach((btn, sIdx) => {
      btn.addEventListener('click', () => {
        clearSimulation();
        stopScramble();
        setStep(pIdx, sIdx);
      });
    });
  });

  traceButtons.forEach((btn, pIdx) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      clearSimulation();
      stopScramble();
      btn.disabled = true;
      const lbl = btn.querySelector<HTMLElement>('[data-trace-label]');
      if (lbl) lbl.textContent = 'Tracing...';

      [0, 1, 2].forEach((stepIdx, seq) => {
        const timer = window.setTimeout(() => {
          setStep(pIdx, stepIdx);
          if (seq === 2) {
            btn.disabled = false;
            if (lbl) lbl.textContent = 'Trace flow';
          }
        }, seq * 560);
        simulateTimers.push(timer);
      });
    });
  });

  // Igloo-style desktop pin (1.8vh max): scroll reveals projects 01..04 one by one
  if (section && !reducedMotion) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      workPinTrigger = ScrollTrigger.create({
        id: 'pin-work',
        trigger: section,
        start: 'top 58px',
        end: () => `+=${Math.round(window.innerHeight * 1.8)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.25,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (!isGlobalMotionActive() || performance.now() < ignorePinScrollUntil) return;
          const idx = Math.min(projects.length - 1, Math.floor(self.progress * projects.length));
          if (idx !== activeProjectIdx) {
            selectProject(idx, false, false);
          }
        },
      });
      return () => {
        workPinTrigger = null;
      };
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
      flowTick += 1;
      renderBlueprint(activeProjectIdx);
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
  io.observe(root);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
      stopScramble();
    } else if (isVisible && isGlobalMotionActive()) {
      scheduleLoop();
    }
  });

  subscribeGlobalMotion(() => {
    if (isVisible && isGlobalMotionActive()) {
      scheduleLoop();
    } else {
      stopLoop();
      stopScramble();
      renderBlueprint(activeProjectIdx);
    }
  });

  window.addEventListener('resize', () => moveTabMarker(activeProjectIdx, true), { passive: true });
  moveTabMarker(0, true);
  projects.forEach((_, idx) => renderBlueprint(idx));
}

initWorkShowcase();
