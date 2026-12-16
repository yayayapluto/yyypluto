import { describe, expect, test } from 'bun:test';
import { createMotionController } from '../src/lib/pluto-motion';

describe('pluto-motion pause controller (WCAG 2.2.2)', () => {
  test('starts running when reducedMotion is false and visible', () => {
    const ctrl = createMotionController({ reducedMotion: false });
    expect(ctrl.isRunning()).toBe(true);
    expect(ctrl.isUserPaused()).toBe(false);
  });

  test('starts paused when reducedMotion is true', () => {
    const ctrl = createMotionController({ reducedMotion: true });
    expect(ctrl.isRunning()).toBe(false);
    expect(ctrl.isUserPaused()).toBe(true);
  });

  test('userPaused persists across offscreen and tabHidden cycles', () => {
    const ctrl = createMotionController({ reducedMotion: false });

    ctrl.toggleUserPause();
    expect(ctrl.isUserPaused()).toBe(true);
    expect(ctrl.isRunning()).toBe(false);

    // Scroll off-screen and back into view must NOT unpause an explicit user pause
    ctrl.setOffscreen(true);
    ctrl.setOffscreen(false);
    expect(ctrl.isRunning()).toBe(false);

    // Switching browser tabs and returning must NOT unpause either
    ctrl.setTabHidden(true);
    ctrl.setTabHidden(false);
    expect(ctrl.isRunning()).toBe(false);
  });

  test('resumes automatically when returning on-screen if user did not pause', () => {
    const ctrl = createMotionController({ reducedMotion: false });

    ctrl.setOffscreen(true);
    expect(ctrl.isRunning()).toBe(false);

    ctrl.setOffscreen(false);
    expect(ctrl.isRunning()).toBe(true);
  });

  test('allows manual play override under reducedMotion and re-pauses if system toggles to reduce', () => {
    const ctrl = createMotionController({ reducedMotion: true });
    expect(ctrl.isRunning()).toBe(false);

    ctrl.toggleUserPause();
    expect(ctrl.isUserPaused()).toBe(false);
    expect(ctrl.isRunning()).toBe(true);

    ctrl.setReducedMotion(true);
    expect(ctrl.isRunning()).toBe(false);
  });
});
