import { describe, expect, test } from 'bun:test';
import {
  animateDiagramFlow,
  clampPointer,
  decodeGlyphText,
  renderBannerWave,
  renderPlutoFrame,
  renderSignalDivider,
  scrambleAscii,
} from '../src/lib/pluto-ascii';
import { renderWorkShader, type WorkShaderSlug } from '../src/lib/work-shaders';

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

  test('advances orbital and rotational glyphs across different phases and shockwave pulses', () => {
    const frameA = renderPlutoFrame({ cols: 48, rows: 22, phase: 0, pointerX: 0, pointerY: 0 });
    const frameB = renderPlutoFrame({ cols: 48, rows: 22, phase: 1.5, pointerX: 0, pointerY: 0 });
    const framePulse = renderPlutoFrame({
      cols: 48,
      rows: 22,
      phase: 0,
      pointerX: 0,
      pointerY: 0,
      pulses: [{ x: 12, y: 10, radius: 5, strength: 0.9 }],
    });

    expect(frameA).not.toBe(frameB);
    expect(framePulse).not.toBe(frameA);
    expect(PRINTABLE_7BIT_ASCII.test(framePulse)).toBe(true);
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

  test('renderSignalDivider produces exact fixed-width 7-bit animated rail', () => {
    const a = renderSignalDivider(48, 0);
    const b = renderSignalDivider(48, 7);
    expect(a.length).toBe(48);
    expect(b.length).toBe(48);
    expect(a).not.toBe(b);
    expect(PRINTABLE_7BIT_ASCII.test(a)).toBe(true);
    expect(PRINTABLE_7BIT_ASCII.test(b)).toBe(true);
  });

  test('animateDiagramFlow preserves exact character geometry while animating connectors', () => {
    const sample = [
      '+--------+         +--------+',
      '|  USER  |-------->|  API   |',
      '+--------+         +---+----+',
      '                       |     ',
      '                       v     ',
    ].join('\n');

    const t0 = animateDiagramFlow(sample, 0);
    const t3 = animateDiagramFlow(sample, 3);
    expect(t0.split('\n').map((l) => l.length)).toEqual(sample.split('\n').map((l) => l.length));
    expect(t0).not.toBe(t3);
    // Solid box borders (+--------+) and box walls (|  USER  |) must remain untouched
    expect(t0.split('\n')[0]).toBe('+--------+         +--------+');
    expect(t3.split('\n')[0]).toBe('+--------+         +--------+');
    expect(t0.split('\n')[1].startsWith('|  USER  |')).toBe(true);
    expect(PRINTABLE_7BIT_ASCII.test(t0)).toBe(true);
  });

  test('renderBannerWave preserves dimensions and responds to sweep and hover', () => {
    const banner = '__  __\n\\ \\/ /\n \\  / ';
    const sweepA = renderBannerWave(banner, 2);
    const hover = renderBannerWave(banner, 2, 2, 1);

    expect(sweepA.split('\n').map((l) => l.length)).toEqual(
      banner.split('\n').map((l) => l.length),
    );
    expect(hover).not.toBe(sweepA);
    expect(PRINTABLE_7BIT_ASCII.test(hover)).toBe(true);
  });

  test('decodeGlyphText starts obfuscated and resolves identically at progress=1', () => {
    const target = 'Four systems built to hold up under load.';
    const start = decodeGlyphText(target, 0, 5);
    const done = decodeGlyphText(target, 1, 5);

    expect(start.length).toBe(target.length);
    expect(start).not.toBe(target);
    expect(done).toBe(target);
    expect(PRINTABLE_7BIT_ASCII.test(start)).toBe(true);
  });

  test('renderWorkShader produces exact 7-bit grids for all 4 Selected Work projects', () => {
    const slugs: WorkShaderSlug[] = ['tixwar', 'parkieee', 'isyaratku', 'seporsi-terakhir'];
    for (const slug of slugs) {
      const a = renderWorkShader(slug, 52, 22, 0.2);
      const b = renderWorkShader(slug, 52, 22, 1.8);
      const lines = a.split('\n');
      expect(lines).toHaveLength(22);
      for (const l of lines) expect(l.length).toBe(52);
      expect(a).not.toBe(b);
      expect(PRINTABLE_7BIT_ASCII.test(a)).toBe(true);
    }
  });
});
