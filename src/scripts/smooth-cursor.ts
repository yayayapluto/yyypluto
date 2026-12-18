import gsap from 'gsap';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

/**
 * Minimal unobtrusive cursor accent (ring + dot only, zero floating label tags that obscure controls).
 * Automatically hides over native text inputs or when motion is paused / reduced.
 */
function initSmoothCursor(): void {
  initGlobalMotion();

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return;

  const cursorRoot = document.getElementById('smooth-cursor');
  const ring = document.getElementById('smooth-cursor-ring');
  const dot = document.getElementById('smooth-cursor-dot');

  if (!cursorRoot || !ring || !dot) return;

  const ringX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.04, ease: 'none' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.04, ease: 'none' });

  let visible = false;
  let currentActive = false;

  function setVisible(show: boolean): void {
    const active = show && isGlobalMotionActive();
    if (visible === active) return;
    visible = active;
    gsap.to(cursorRoot, {
      opacity: active ? 1 : 0,
      duration: 0.16,
      ease: 'power2.out',
    });
  }

  function updateHoverState(target: HTMLElement | null): void {
    const isInteractive = Boolean(target?.closest('a[href], button:not(:disabled)'));
    if (isInteractive !== currentActive) {
      currentActive = isInteractive;
      gsap.to(ring, {
        scale: isInteractive ? 1.38 : 1,
        duration: 0.22,
        ease: 'expo.out',
      });
    }
  }

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
      if (!visible) {
        gsap.set([ring, dot], { x: event.clientX, y: event.clientY });
        setVisible(true);
      }
      ringX(event.clientX);
      ringY(event.clientY);
      dotX(event.clientX);
      dotY(event.clientY);
      updateHoverState(event.target as HTMLElement | null);
    },
    { passive: true },
  );

  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
    gsap.to(ring, { scale: currentActive ? 1.08 : 0.78, duration: 0.12, ease: 'power2.out' });
  });

  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
    gsap.to(ring, { scale: currentActive ? 1.38 : 1, duration: 0.2, ease: 'expo.out' });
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
