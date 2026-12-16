import { scrambleAscii } from '../lib/pluto-ascii';
import { isGlobalMotionActive } from './motion-state';

function initWorkPreview(): void {
  const rows = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-work-row]'));
  const asciiEl = document.getElementById('work-preview-ascii');
  const titleEl = document.getElementById('work-preview-title');
  const contextEl = document.getElementById('work-preview-context');

  if (!rows.length || !asciiEl || !titleEl || !contextEl) return;

  const previewAsciiEl: HTMLElement = asciiEl;
  const previewTitleEl: HTMLElement = titleEl;
  const previewContextEl: HTMLElement = contextEl;

  let activeIndex = 0;
  let rafId = 0;

  function showProject(row: HTMLAnchorElement, index: number): void {
    if (index === activeIndex) return;
    activeIndex = index;

    const targetAscii = row.dataset.previewAscii || '';
    const targetTitle = row.dataset.previewTitle || '';
    const targetContext = row.dataset.previewContext || '';

    previewTitleEl.textContent = targetTitle;
    previewContextEl.textContent = targetContext;
    previewAsciiEl.dataset.baseAscii = targetAscii;

    window.cancelAnimationFrame(rafId);

    if (!isGlobalMotionActive()) {
      previewAsciiEl.dataset.scrambling = '0';
      previewAsciiEl.textContent = targetAscii;
      return;
    }

    previewAsciiEl.dataset.scrambling = '1';
    const startTime = performance.now();
    const duration = 220;
    const seed = index + 1;

    function step(now: number): void {
      const progress = Math.min(1, (now - startTime) / duration);
      previewAsciiEl.textContent = scrambleAscii(targetAscii, progress, seed);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        previewAsciiEl.textContent = targetAscii;
        previewAsciiEl.dataset.scrambling = '0';
        rafId = 0;
      }
    }

    rafId = window.requestAnimationFrame(step);
  }

  rows.forEach((row, index) => {
    row.addEventListener('pointerenter', () => showProject(row, index));
    row.addEventListener('focus', () => showProject(row, index));
  });
}

initWorkPreview();
