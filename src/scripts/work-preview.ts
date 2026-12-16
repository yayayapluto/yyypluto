import { scrambleAscii } from '../lib/pluto-ascii';

function initWorkPreview(): void {
  const rows = document.querySelectorAll<HTMLAnchorElement>('[data-work-row]');
  const titleNode = document.getElementById('work-preview-title');
  const contextNode = document.getElementById('work-preview-context');
  const asciiNode = document.getElementById('work-preview-ascii');

  if (!rows.length || !titleNode || !contextNode || !asciiNode) return;

  const titleEl: HTMLElement = titleNode;
  const contextEl: HTMLElement = contextNode;
  const asciiEl: HTMLElement = asciiNode;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = '0';
  let animRaf = 0;

  function showPreview(row: HTMLAnchorElement, instant: boolean): void {
    const idx = row.dataset.projectIndex ?? '0';
    if (idx === activeIndex) return;
    activeIndex = idx;

    const nextTitle = row.dataset.previewTitle ?? '';
    const nextContext = row.dataset.previewContext ?? '';
    const nextAscii = row.dataset.previewAscii ?? '';

    titleEl.textContent = nextTitle;
    contextEl.textContent = nextContext;

    if (animRaf !== 0) {
      window.cancelAnimationFrame(animRaf);
      animRaf = 0;
    }

    // Keyboard focus and reduced-motion switch immediately without scramble delay
    if (instant || reducedMotion.matches) {
      asciiEl.textContent = nextAscii;
      return;
    }

    const start = performance.now();
    const duration = 180;
    const seed = Number(idx) + 3;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      asciiEl.textContent = scrambleAscii(nextAscii, progress, seed);
      if (progress < 1) {
        animRaf = window.requestAnimationFrame(step);
      } else {
        animRaf = 0;
      }
    };

    animRaf = window.requestAnimationFrame(step);
  }

  rows.forEach((row) => {
    row.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') {
        showPreview(row, false);
      }
    });
    row.addEventListener('focus', () => {
      showPreview(row, true);
    });
  });
}

initWorkPreview();
