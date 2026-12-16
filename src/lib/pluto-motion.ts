/**
 * Four-source pause state machine for the hero ASCII canvas (WCAG 2.2.2).
 * Explicit user pause survives offscreen scroll and tab-visibility cycles.
 */

export interface MotionController {
  isRunning: () => boolean;
  isUserPaused: () => boolean;
  toggleUserPause: () => boolean;
  setOffscreen: (offscreen: boolean) => void;
  setTabHidden: (hidden: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
}

export function createMotionController(initial: { reducedMotion: boolean }): MotionController {
  let userPaused = initial.reducedMotion;
  let offscreen = false;
  let tabHidden = false;

  function isRunning(): boolean {
    return !userPaused && !offscreen && !tabHidden;
  }

  return {
    isRunning,
    isUserPaused: () => userPaused,
    toggleUserPause: () => {
      userPaused = !userPaused;
      return isRunning();
    },
    setOffscreen: (next: boolean) => {
      offscreen = next;
    },
    setTabHidden: (next: boolean) => {
      tabHidden = next;
    },
    setReducedMotion: (reduced: boolean) => {
      if (reduced) {
        userPaused = true;
      }
    },
  };
}
