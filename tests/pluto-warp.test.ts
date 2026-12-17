import { describe, expect, test } from 'bun:test';
import {
  clampVelocity,
  computeWarpTelemetry,
  renderRadialJumpFrame,
  renderWarpFrame,
  type WarpZone,
} from '../src/lib/pluto-warp';

const PRINTABLE_7BIT_ASCII = /^[\x20-\x7E\n]*$/;

describe('pluto-warp 2.5D engine', () => {
  test('renders exact grid dimensions with strictly 7-bit printable ASCII across all 6 zones', () => {
    const zones: WarpZone[] = ['orbit', 'wormhole', 'systems', 'kuiper', 'gravity', 'signal'];

    for (const zone of zones) {
      const frame = renderWarpFrame({
        cols: 64,
        rows: 24,
        phase: 1.25,
        diveProgress: zone === 'wormhole' ? 0.65 : zone === 'orbit' ? 0.1 : 1,
        wormholeWeight: zone === 'wormhole' ? 1 : zone === 'systems' ? 0.25 : 0.05,
        microBurst: zone === 'systems' ? 0.6 : 0,
        velocity: 1.8,
        lateralDrift: 12,
        zone,
        pointerX: 0.4,
        pointerY: -0.3,
      });

      const lines = frame.split('\n');
      expect(lines).toHaveLength(24);
      for (const line of lines) {
        expect(line.length).toBe(64);
      }
      expect(PRINTABLE_7BIT_ASCII.test(frame)).toBe(true);
    }
  });

  test('morphs visibly from Hero Pluto Orbit into Polar Wormhole as diveProgress increases', () => {
    const orbitFrame = renderWarpFrame({
      cols: 60,
      rows: 22,
      phase: 0.4,
      diveProgress: 0,
      wormholeWeight: 0,
      zone: 'orbit',
      pointerX: 0,
      pointerY: 0,
    });

    const wormholeFrame = renderWarpFrame({
      cols: 60,
      rows: 22,
      phase: 0.4,
      diveProgress: 0.85,
      wormholeWeight: 1,
      velocity: 2.2,
      zone: 'wormhole',
      pointerX: 0,
      pointerY: 0,
    });

    expect(orbitFrame).not.toBe(wormholeFrame);
    expect(PRINTABLE_7BIT_ASCII.test(wormholeFrame)).toBe(true);
  });

  test('bends 2.5D wormhole vanishing point in response to pointer movement', () => {
    const leftTilt = renderWarpFrame({
      cols: 56,
      rows: 22,
      phase: 1.1,
      diveProgress: 0.8,
      wormholeWeight: 1,
      zone: 'wormhole',
      pointerX: -0.85,
      pointerY: 0.2,
    });

    const rightTilt = renderWarpFrame({
      cols: 56,
      rows: 22,
      phase: 1.1,
      diveProgress: 0.8,
      wormholeWeight: 1,
      zone: 'wormhole',
      pointerX: 0.85,
      pointerY: -0.2,
    });

    expect(leftTilt).not.toBe(rightTilt);
  });

  test('handles extreme velocity, NaN, and Infinity safely without crashes', () => {
    expect(clampVelocity(999)).toBe(4);
    expect(clampVelocity(-999)).toBe(-4);
    expect(clampVelocity(Number.NaN)).toBe(0);
    expect(clampVelocity(Number.POSITIVE_INFINITY)).toBe(0);

    const frame = renderWarpFrame({
      cols: 44,
      rows: 18,
      phase: Number.NaN,
      diveProgress: 99,
      wormholeWeight: -12,
      microBurst: Number.NaN,
      velocity: Number.POSITIVE_INFINITY,
      lateralDrift: Number.NaN,
      zone: 'wormhole',
      pointerX: 42,
      pointerY: -42,
    });

    expect(frame.split('\n')).toHaveLength(18);
    expect(PRINTABLE_7BIT_ASCII.test(frame)).toBe(true);
  });

  test('computes valid 7-bit ASCII telemetry across the full scroll range', () => {
    const samples = [0, 0.08, 0.18, 0.4, 0.65, 0.82, 0.96, 1];
    const zonesSeen = new Set<WarpZone>();

    for (const p of samples) {
      const t = computeWarpTelemetry(p, 1.2);
      zonesSeen.add(t.zone);
      expect(PRINTABLE_7BIT_ASCII.test(t.chapterLabel)).toBe(true);
      expect(PRINTABLE_7BIT_ASCII.test(t.readout)).toBe(true);
    }

    expect(zonesSeen.size).toBe(6);
  });

  test('renderRadialJumpFrame produces fixed-width 7-bit ASCII for both in and out directions', () => {
    const jumpIn = renderRadialJumpFrame({
      cols: 52,
      rows: 18,
      progress: 0.5,
      phase: 0.8,
      direction: 'in',
    });
    const jumpOut = renderRadialJumpFrame({
      cols: 52,
      rows: 18,
      progress: 0.5,
      phase: 0.8,
      direction: 'out',
    });

    expect(jumpIn.split('\n')).toHaveLength(18);
    expect(jumpOut.split('\n')).toHaveLength(18);
    expect(jumpIn.split('\n')[0].length).toBe(52);
    expect(jumpIn).not.toBe(jumpOut);
    expect(PRINTABLE_7BIT_ASCII.test(jumpIn)).toBe(true);
    expect(PRINTABLE_7BIT_ASCII.test(jumpOut)).toBe(true);
  });
});
