import { describe, expect, test } from 'bun:test';
import {
  clampVelocity,
  computeVoidMix,
  computeWarpTelemetry,
  renderCompactWormholeFrame,
  renderDepthRail,
  renderRadialJumpFrame,
  renderWarpFrame,
  type WarpZone,
} from '../src/lib/pluto-warp';

const PRINTABLE_7BIT_ASCII = /^[\x20-\x7E\n]*$/;

describe('pluto-warp 2.5D engine', () => {
  test('renders exact grid dimensions with strictly 7-bit printable ASCII and visible perimeter across all 6 zones', () => {
    const zones: WarpZone[] = ['orbit', 'wormhole', 'systems', 'kuiper', 'gravity', 'signal'];

    for (const zone of zones) {
      const frame = renderWarpFrame({
        cols: 64,
        rows: 24,
        phase: 1.25,
        diveProgress: zone === 'wormhole' ? 0.65 : zone === 'orbit' ? 0.1 : 1,
        wormholeWeight: zone === 'wormhole' ? 1 : zone === 'systems' ? 0.55 : 0.05,
        voidMix: zone === 'wormhole' || zone === 'systems' ? 1 : 0,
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
      const nonSpaceCount = frame.replace(/[\s]/g, '').length;
      expect(nonSpaceCount, `Zone ${zone} should render living ASCII glyphs`).toBeGreaterThan(20);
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

  test('keeps central reading aperture attenuated in wormhole & systems zones for readability', () => {
    const wormholeLines = renderWarpFrame({
      cols: 80,
      rows: 30,
      phase: 0.9,
      diveProgress: 0.8,
      wormholeWeight: 1,
      zone: 'wormhole',
      pointerX: 0,
      pointerY: 0,
    }).split('\n');

    let centerGlyphs = 0;
    let perimeterGlyphs = 0;
    for (let y = 0; y < 30; y += 1) {
      for (let x = 0; x < 80; x += 1) {
        const ch = wormholeLines[y][x];
        if (ch === ' ') continue;
        if (x >= 32 && x <= 48 && y >= 12 && y <= 18) centerGlyphs += 1;
        if (x < 14 || x > 66 || y < 5 || y > 24) perimeterGlyphs += 1;
      }
    }
    expect(perimeterGlyphs).toBeGreaterThan(centerGlyphs * 4);
  });

  test('computes smooth continuous voidMix across wormhole entry, subspace core, and kuiper exit', () => {
    expect(computeVoidMix(0)).toBe(0);
    expect(computeVoidMix(0.1)).toBe(0);
    const midEntry = computeVoidMix(0.15);
    expect(midEntry).toBeGreaterThan(0);
    expect(midEntry).toBeLessThan(1);
    expect(computeVoidMix(0.35)).toBe(1);
    const midExit = computeVoidMix(0.6);
    expect(midExit).toBeGreaterThan(0);
    expect(midExit).toBeLessThan(1);
    expect(computeVoidMix(0.75)).toBe(0);
    expect(computeVoidMix(1)).toBe(0);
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
      voidMix: Number.NaN,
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

  test('computes valid 7-bit ASCII telemetry and depth rail across the full scroll range', () => {
    const samples = [0, 0.08, 0.18, 0.4, 0.65, 0.82, 0.96, 1];
    const zonesSeen = new Set<WarpZone>();

    for (const p of samples) {
      const t = computeWarpTelemetry(p, 1.2);
      zonesSeen.add(t.zone);
      expect(PRINTABLE_7BIT_ASCII.test(t.chapterLabel)).toBe(true);
      expect(PRINTABLE_7BIT_ASCII.test(t.readout)).toBe(true);
      const rail = renderDepthRail(p, 14);
      expect(rail).toHaveLength(16);
      expect(PRINTABLE_7BIT_ASCII.test(rail)).toBe(true);
    }

    expect(zonesSeen.size).toBe(6);
  });

  test('renderCompactWormholeFrame produces fixed-width 7-bit ASCII for mobile portal', () => {
    const frame = renderCompactWormholeFrame({
      cols: 52,
      rows: 14,
      phase: 1.4,
      pointerX: 0.2,
      pointerY: -0.1,
    });
    const lines = frame.split('\n');
    expect(lines).toHaveLength(14);
    expect(lines[0].length).toBe(52);
    expect(PRINTABLE_7BIT_ASCII.test(frame)).toBe(true);
    expect(frame.replace(/[\s]/g, '').length).toBeGreaterThan(40);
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
