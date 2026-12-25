import { createMotionController } from '../lib/pluto-motion';

const PAUSE_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5v14M16 5v14"/></svg>';
const PLAY_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5l12 7-12 7V5Z"/></svg>';

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const globalController = createMotionController({ reducedMotion: reducedQuery.matches });
const listeners = new Set<() => void>();

function notify(): void {
  syncMotionButtons();
  listeners.forEach((cb) => cb());
}

export function isGlobalMotionActive(): boolean {
  return globalController.isRunning();
}

export function isGlobalMotionPausedByUser(): boolean {
  return globalController.isUserPaused();
}

export function toggleGlobalMotion(): boolean {
  const running = globalController.toggleUserPause();
  notify();
  return running;
}

export function subscribeGlobalMotion(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function syncMotionButtons(): void {
  const paused = globalController.isUserPaused();
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]');
  buttons.forEach((btn) => {
    btn.hidden = false;
    btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    btn.setAttribute('aria-label', paused ? 'Play ASCII animations' : 'Pause ASCII animations');
    const icon = btn.querySelector<HTMLElement>('[data-motion-icon]');
    const label = btn.querySelector<HTMLElement>('[data-motion-label]');
    if (icon) icon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
    if (label) label.textContent = paused ? 'Play' : 'Pause';
  });
}

let initialized = false;

export function initGlobalMotion(): void {
  if (initialized) {
    syncMotionButtons();
    return;
  }
  initialized = true;

  syncMotionButtons();

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const toggleBtn = target?.closest<HTMLButtonElement>('[data-motion-toggle]');
    if (toggleBtn) {
      toggleGlobalMotion();
    }
  });

  document.addEventListener('visibilitychange', () => {
    globalController.setTabHidden(document.hidden);
    notify();
  });

  reducedQuery.addEventListener('change', (event) => {
    globalController.setReducedMotion(event.matches);
    notify();
  });
}
