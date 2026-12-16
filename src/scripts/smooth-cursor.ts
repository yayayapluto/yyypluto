import gsap from 'gsap';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

function initSmoothCursor(): void {
  initGlobalMotion();

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return;

  const cursorRoot = document.getElementById('smooth-cursor');
  const ring = document.getElementById('smooth-cursor-ring');
  const dot = document.getElementById('smooth-cursor-dot');
  const tag = document.getElementById('smooth-cursor-tag');

  if (!cursorRoot || !ring || !dot || !tag) return;
  const tagEl: HTMLElement = tag;

  const ringX = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });
  const tagX = gsap.quickTo(tagEl, 'x', { duration: 0.24, ease: 'power3.out' });
  const tagY = gsap.quickTo(tagEl, 'y', { duration: 0.24, ease: 'power3.out' });

  let visible = false;

  function setVisible(show: boolean): void {
    if (visible === show) return;
    visible = show;
    gsap.to(cursorRoot, {
      opacity: show && isGlobalMotionActive() ? 1 : 0,
      duration: 0.2,
      ease: 'power2.out',
    });
  }

  function resolveCursorHint(target: HTMLElement | null): { active: boolean; label: string } {
    if (!target) return { active: false, label: '' };
    const hintHost = target.closest<HTMLElement>('[data-cursor]');
    if (hintHost) {
      return { active: true, label: hintHost.dataset.cursor || '' };
    }
    const linkOrBtn = target.closest<HTMLElement>('a[href], button:not(:disabled)');
    if (linkOrBtn) {
      if (linkOrBtn.getAttribute('href')?.startsWith('https://github.com/')) {
        return { active: true, label: '[GITHUB]' };
      }
      return { active: true, label: '' };
    }
    return { active: false, label: '' };
  }

  let currentLabel = '';
  let currentActive = false;

  function updateHoverState(target: HTMLElement | null): void {
    const { active, label } = resolveCursorHint(target);
    if (active !== currentActive) {
      currentActive = active;
      gsap.to(ring, {
        scale: active ? 1.55 : 1,
        duration: 0.26,
        ease: 'expo.out',
      });
    }
    if (label !== currentLabel) {
      currentLabel = label;
      tagEl.textContent = label;
      gsap.to(tagEl, {
        opacity: label ? 1 : 0,
        scale: label ? 1 : 0.92,
        duration: 0.18,
        ease: 'power2.out',
      });
    }
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
    if (!visible) {
      gsap.set([ring, dot, tagEl], { x: event.clientX, y: event.clientY });
      setVisible(true);
    }
    ringX(event.clientX);
    ringY(event.clientY);
    dotX(event.clientX);
    dotY(event.clientY);
    tagX(event.clientX + 20);
    tagY(event.clientY - 16);

    updateHoverState(event.target as HTMLElement | null);
  });

  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
    gsap.to(ring, { scale: currentActive ? 1.2 : 0.78, duration: 0.12, ease: 'power2.out' });
  });

  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
    gsap.to(ring, { scale: currentActive ? 1.55 : 1, duration: 0.24, ease: 'expo.out' });
  });

  document.addEventListener('mouseleave', () => setVisible(false));
  window.addEventListener('blur', () => setVisible(false));

  subscribeGlobalMotion(() => {
    if (!isGlobalMotionActive()) {
      setVisible(false);
    }
  });
}

initSmoothCursor();
