import { describe, expect, test } from 'bun:test';
import { clampPointer, renderPlutoFrame, scrambleAscii } from '../src/lib/pluto-ascii';

const PRINTABLE_7BIT_ASCII = /^[\x20-\x7E\n]*$/;

describe('pluto-ascii engine', () => {
  test('renders exact grid dimensions with strictly 7-bit printable ASCII', () => {
    const frame = renderPlutoFrame({
      cols: 54,
      rows: 24,
      phase: 0,
      pointerX: 0,
      pointerY: 0,
    });

    const lines = frame.split('\n');
    expect(lines).toHaveLength(24);
    for (const line of lines) {
      expect(line.length).toBe(54);
    }
    expect(PRINTABLE_7BIT_ASCII.test(frame)).toBe(true);
  });

  test('advances orbital and rotational glyphs across different phases', () => {
    const frameA = renderPlutoFrame({ cols: 48, rows: 22, phase: 0, pointerX: 0, pointerY: 0 });
    const frameB = renderPlutoFrame({ cols: 48, rows: 22, phase: 1.5, pointerX: 0, pointerY: 0 });
    expect(frameA).not.toBe(frameB);
  });

  test('clamps out-of-range pointer coordinates safely without NaN', () => {
    expect(clampPointer(5)).toBe(1);
    expect(clampPointer(-5)).toBe(-1);
    expect(clampPointer(Number.NaN)).toBe(0);
    expect(clampPointer(0.35)).toBeCloseTo(0.35, 5);

    const frame = renderPlutoFrame({
      cols: 40,
      rows: 18,
      phase: 0.4,
      pointerX: 99,
      pointerY: -99,
    });
    expect(frame.split('\n')).toHaveLength(18);
    expect(PRINTABLE_7BIT_ASCII.test(frame)).toBe(true);
  });

  test('scrambleAscii preserves line structure and settles to target at progress=1', () => {
    const target = '+---+\n| A |\n+---+';
    const mid = scrambleAscii(target, 0.5, 42);
    const done = scrambleAscii(target, 1, 42);

    expect(mid.split('\n').map((l) => l.length)).toEqual([5, 5, 5]);
    expect(PRINTABLE_7BIT_ASCII.test(mid)).toBe(true);
    expect(done).toBe(target);
  });
});
