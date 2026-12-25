import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE } from '../data/site';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-linked 4-layer system anatomy inside #journal:
 * - Desktop (>=1024px, motion allowed): pins #journal-stage for 1.5vh and unfolds layers 01..04 with scrub.
 * - Mobile/tablet/reduced-motion: unpinned, all 4 layers remain legible and selectable.
 * - Clicking any topic or layer button highlights that layer directly without scroll lock.
 */
function initJournalAnatomy(): void {
  initGlobalMotion();

  const stage = document.getElementById('journal-stage');
  const section = document.getElementById('journal');
  const indicator = document.getElementById('journal-layer-indicator');
  const noteEl = document.getElementById('journal-layer-note');
  const topicBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-journal-topic]'),
  );
  const layerBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-journal-layer-btn]'),
  );
  const layerBlocks = Array.from(
    document.querySelectorAll<HTMLElement>('[data-journal-layer-block]'),
  );

  if (!stage || !section || layerBlocks.length === 0) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const notes = SITE.journal.layers.map((l) => l.note);
  let activeLayer = 0;
  let userSelected = false;

  function applyLayerState(idx: number, unfoldedCount = idx + 1, settledAll = false): void {
    activeLayer = Math.max(0, Math.min(layerBlocks.length - 1, idx));

    if (indicator) {
      indicator.textContent = `LAYER 0${activeLayer + 1} / 0${layerBlocks.length}`;
    }
    if (noteEl && notes[activeLayer]) {
      noteEl.textContent = notes[activeLayer];
    }

    topicBtns.forEach((btn) => {
      const target = Number(btn.dataset.journalTopic || '0');
      const active = target === activeLayer;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('bg-surface', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    layerBtns.forEach((btn, i) => {
      const active = i === activeLayer;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('border-[#F06A35]', active);
      btn.classList.toggle('bg-[#211F1D]', active);
      btn.classList.toggle('text-[#F3EFE6]', active);
      btn.classList.toggle('border-[#3A3732]', !active);
      btn.classList.toggle('bg-transparent', !active);
      btn.classList.toggle('text-[#B5AFA6]', !active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    layerBlocks.forEach((block, i) => {
      const unfolded = settledAll || i < unfoldedCount;
      const focused = i === activeLayer;
      block.classList.toggle('is-unfolded', unfolded);
      block.classList.toggle('is-focused', focused);
      if (settledAll) {
        block.style.opacity = focused ? '1' : '0.78';
        block.style.transform = 'translateY(0px)';
      } else {
        block.style.opacity = focused ? '1' : unfolded ? '0.82' : '0.46';
        block.style.transform = unfolded ? 'translateY(0px)' : 'translateY(8px)';
      }
    });
  }

  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      userSelected = true;
      const idx = Number(btn.dataset.journalTopic || '0');
      applyLayerState(idx, layerBlocks.length, true);
    });
  });

  layerBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      userSelected = true;
      applyLayerState(idx, layerBlocks.length, true);
    });
  });

  const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;

  if (!reducedMotion) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      ScrollTrigger.create({
        id: 'pin-journal',
        trigger: section,
        start: 'top 58px',
        end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.3,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (userSelected || !isGlobalMotionActive()) return;
          const p = self.progress;
          const idx = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
          applyLayerState(idx, idx + 1, false);
        },
        onLeave: () => {
          if (!isGlobalMotionActive()) return;
          applyLayerState(activeLayer, layerBlocks.length, true);
        },
      });
    });

    if (!isDesktop()) {
      applyLayerState(0, layerBlocks.length, true);
    } else {
      applyLayerState(0, 1, false);
    }
  } else {
    applyLayerState(0, layerBlocks.length, true);
  }

  subscribeGlobalMotion(() => {
    if (!isGlobalMotionActive()) {
      applyLayerState(activeLayer, layerBlocks.length, true);
    }
  });
}

initJournalAnatomy();
