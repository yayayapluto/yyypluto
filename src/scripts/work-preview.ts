import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animateDiagramFlow, scrambleAscii } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';
import { playTelemetryClick } from './warp-audio';
import { triggerMicroWarp } from './warp-state';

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
  year: string;
  context: string;
  tagline: string;
  stack: string[];
  previewTitle: string;
  previewAscii: string;
  storySteps: StoryStepData[];
  primaryRepoUrl: string;
  primaryRepoLabel: string;
}

function initWorkStoryDeck(): void {
  initGlobalMotion();

  const stage = document.getElementById('work-pin-stage');
  if (!stage) return;

  const rawJson = stage.dataset.projectsJson;
  if (!rawJson) return;

  let projects: StoryProjectData[] = [];
  try {
    projects = JSON.parse(rawJson) as StoryProjectData[];
  } catch {
    return;
  }
  if (!projects.length) return;

  const tabs = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-work-tab]'));
  const stepButtons = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-story-step]'));
  const counterEl = document.getElementById('work-story-counter');
  const barEl = document.getElementById('work-story-bar');
  const codeEl = document.getElementById('work-story-code');
  const metaEl = document.getElementById('work-story-meta');
  const nameEl = document.getElementById('work-story-name');
  const taglineEl = document.getElementById('work-story-tagline');
  const stackEl = document.getElementById('work-story-stack');
  const detailLink = document.getElementById('work-story-detail-link') as HTMLAnchorElement | null;
  const repoLink = document.getElementById('work-story-repo-link') as HTMLAnchorElement | null;
  const repoLabel = document.getElementById('work-story-repo-label');
  const bpTitleEl = document.getElementById('work-blueprint-title');
  const bpTelemetryEl = document.getElementById('work-blueprint-telemetry');
  const bpLinesHost = document.getElementById('work-blueprint-lines');
  const simulateBtn = document.getElementById('work-simulate-btn');
  const deck25d = document.getElementById('work-25d-deck');
  const blueprintPanel = document.getElementById('work-blueprint-panel');

  if (!bpLinesHost) return;
  const linesContainer: HTMLElement = bpLinesHost;

  let activeProjectIdx = 0;
  let activeStepIdx = 0;
  let flowTick = 0;
  let isVisible = false;
  let rafId = 0;
  let lastTick = 0;
  let simulateTimers: number[] = [];
  let pinTrigger: ScrollTrigger | null = null;
  let baseLines: string[] = projects[0].previewAscii.split('\n');

  function clearSimulation(): void {
    simulateTimers.forEach((id) => window.clearTimeout(id));
    simulateTimers = [];
  }

  function renderBlueprint(animateScramble = false): void {
    const project = projects[activeProjectIdx];
    const step = project.storySteps[activeStepIdx] || project.storySteps[0];
    const activeSet = new Set(step.activeLines);

    const animated = isGlobalMotionActive()
      ? animateDiagramFlow(project.previewAscii, flowTick)
      : project.previewAscii;
    const currentLines = animated.split('\n');
    baseLines = project.previewAscii.split('\n');

    // Rebuild line divs if project line count changed
    if (linesContainer.children.length !== baseLines.length) {
      linesContainer.innerHTML = '';
      for (let i = 0; i < baseLines.length; i += 1) {
        const div = document.createElement('div');
        div.dataset.bpLine = String(i);
        linesContainer.appendChild(div);
      }
    }

    const children = Array.from(linesContainer.children) as HTMLElement[];
    for (let i = 0; i < children.length; i += 1) {
      const div = children[i];
      const lit = activeSet.has(i);
      const rawLine = currentLines[i] || '';
      const hasFlowSignal =
        lit && (rawLine.includes('>') || rawLine.includes('<') || rawLine.includes('['));
      div.className = lit
        ? hasFlowSignal
          ? 'bp-line is-lit-accent'
          : 'bp-line is-lit'
        : 'bp-line';
      if (!animateScramble) {
        div.textContent = lit ? rawLine : baseLines[i] || '';
      }
    }

    if (animateScramble && isGlobalMotionActive()) {
      const obj = { p: 0 };
      gsap.to(obj, {
        p: 1,
        duration: 0.28,
        ease: 'power2.out',
        onUpdate: () => {
          const scrambled = scrambleAscii(project.previewAscii, obj.p, activeProjectIdx + 2).split(
            '\n',
          );
          for (let i = 0; i < children.length; i += 1) {
            children[i].textContent = scrambled[i] || '';
          }
        },
        onComplete: () => renderBlueprint(false),
      });
    }
  }

  function syncStepUI(stepIdx: number): void {
    activeStepIdx = Math.max(0, Math.min(2, stepIdx));
    const project = projects[activeProjectIdx];
    const step = project.storySteps[activeStepIdx];

    stepButtons.forEach((btn, idx) => {
      const isActive = idx === activeStepIdx;
      btn.classList.toggle('is-active', isActive);
      btn.classList.toggle('opacity-60', !isActive);
    });

    if (bpTelemetryEl && step) {
      bpTelemetryEl.textContent = step.telemetry;
    }

    playTelemetryClick(940);
    triggerMicroWarp(0.28);
    renderBlueprint(false);
  }

  function syncProjectUI(projIdx: number, stepIdx = 0, withScramble = true): void {
    const changedProject = projIdx !== activeProjectIdx;
    activeProjectIdx = Math.max(0, Math.min(projects.length - 1, projIdx));
    const project = projects[activeProjectIdx];

    if (changedProject) {
      tabs.forEach((tab, idx) => {
        const active = idx === activeProjectIdx;
        tab.classList.toggle('is-active', active);
        tab.classList.toggle('text-ink', active);
        tab.classList.toggle('text-muted', !active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (counterEl) counterEl.textContent = `0${activeProjectIdx + 1} / 0${projects.length}`;
      if (codeEl) codeEl.textContent = `[/${project.index}]`;
      if (metaEl) metaEl.textContent = `${project.year} / ${project.context}`;
      if (nameEl) nameEl.textContent = project.name;
      if (taglineEl) taglineEl.textContent = project.tagline;
      if (stackEl) stackEl.textContent = project.stack.join(' / ');
      if (detailLink) detailLink.href = `/work/${project.slug}`;
      if (repoLink) repoLink.href = project.primaryRepoUrl;
      if (repoLabel) repoLabel.textContent = `GitHub: ${project.primaryRepoLabel}`;
      if (bpTitleEl) bpTitleEl.textContent = project.previewTitle;

      stepButtons.forEach((btn, idx) => {
        const step = project.storySteps[idx];
        if (!step) return;
        const t = btn.querySelector<HTMLElement>('[data-step-title]');
        const d = btn.querySelector<HTMLElement>('[data-step-detail]');
        if (t) t.textContent = step.title;
        if (d) d.textContent = step.detail;
      });

      if (withScramble && isGlobalMotionActive()) {
        playTelemetryClick(740);
        triggerMicroWarp(0.92);
        if (deck25d) {
          gsap.fromTo(
            deck25d,
            { z: -110, scale: 0.96, opacity: 0.32 },
            {
              z: 0,
              scale: 1,
              opacity: 1,
              duration: 0.44,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            },
          );
        } else if (nameEl) {
          gsap.fromTo(
            [nameEl, taglineEl],
            { y: 12, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              duration: 0.36,
              stagger: 0.04,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            },
          );
        }
      }
    }

    activeStepIdx = Math.max(0, Math.min(2, stepIdx));
    const activeStep = project.storySteps[activeStepIdx];
    stepButtons.forEach((btn, idx) => {
      const active = idx === activeStepIdx;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('opacity-60', !active);
    });
    if (bpTelemetryEl && activeStep) {
      bpTelemetryEl.textContent = activeStep.telemetry;
    }

    renderBlueprint(changedProject && withScramble);
  }

  // Live packet animation on active blueprint lines
  function scheduleLoop(): void {
    if (!isVisible || !isGlobalMotionActive() || rafId !== 0) return;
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
    if (!isVisible || !isGlobalMotionActive()) return;
    if (now - lastTick >= 170) {
      lastTick = now;
      flowTick += 1;
      renderBlueprint(false);
    }
    scheduleLoop();
  }

  // Clickable tabs: smoothly scroll Lenis to that project's pinned slice (or switch immediately if paused)
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      clearSimulation();
      const lenis = (
        window as unknown as { __plutoLenis?: { scrollTo: (y: number, o?: object) => void } }
      ).__plutoLenis;
      if (pinTrigger && isGlobalMotionActive()) {
        const targetProgress = (idx + 0.06) / projects.length;
        const targetY = pinTrigger.start + (pinTrigger.end - pinTrigger.start) * targetProgress;
        if (lenis) lenis.scrollTo(targetY, { duration: 0.85 });
        else window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else {
        syncProjectUI(idx, 0, true);
      }
    });
  });

  // Clickable story steps 01..03
  stepButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      clearSimulation();
      syncStepUI(idx);
    });
  });

  // Interactive [ > Simulate flow ] button traces steps 01 -> 02 -> 03 cleanly
  if (simulateBtn) {
    simulateBtn.addEventListener('click', () => {
      clearSimulation();
      [0, 1, 2].forEach((stepIdx, seq) => {
        const timer = window.setTimeout(() => {
          syncStepUI(stepIdx);
        }, seq * 620);
        simulateTimers.push(timer);
      });
    });
  }

  // Pinned GSAP ScrollTrigger on desktop (>= 1024px) & no reduced motion
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const totalBeats = projects.length * 3;
    pinTrigger = ScrollTrigger.create({
      trigger: stage,
      start: 'top 68px',
      end: '+=340%',
      pin: true,
      scrub: 0.4,
      anticipatePin: 1,
      onUpdate: (self) => {
        if (barEl) {
          gsap.set(barEl, { scaleX: Math.max(0.06, self.progress) });
        }
        const beat = Math.min(totalBeats - 1, Math.floor(self.progress * totalBeats));
        const pIdx = Math.floor(beat / 3);
        const sIdx = beat % 3;
        if (pIdx !== activeProjectIdx || sIdx !== activeStepIdx) {
          clearSimulation();
          syncProjectUI(pIdx, sIdx, pIdx !== activeProjectIdx);
        }
      },
    });

    return () => {
      pinTrigger?.kill();
      pinTrigger = null;
    };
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
  io.observe(stage);

  subscribeGlobalMotion(() => {
    if (isVisible && isGlobalMotionActive()) scheduleLoop();
    else {
      stopLoop();
      renderBlueprint(false);
    }
  });

  // Subtle 2.5D pointer tilt on the right ASCII blueprint panel (desktop fine-pointer only)
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (blueprintPanel && finePointer && !reducedMotion) {
    const rotXTo = gsap.quickTo(blueprintPanel, 'rotationX', {
      duration: 0.36,
      ease: 'power3.out',
    });
    const rotYTo = gsap.quickTo(blueprintPanel, 'rotationY', {
      duration: 0.36,
      ease: 'power3.out',
    });

    blueprintPanel.addEventListener('pointermove', (event) => {
      if (!isGlobalMotionActive()) return;
      const rect = blueprintPanel.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      rotYTo(nx * 3.6);
      rotXTo(-ny * 3.2);
    });

    blueprintPanel.addEventListener('pointerleave', () => {
      rotXTo(0);
      rotYTo(0);
    });
  }

  renderBlueprint(false);
}

initWorkStoryDeck();
