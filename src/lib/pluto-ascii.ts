/**
 * Pure 7-bit printable ASCII generative shader engine:
 * - High-density Yannick/Aino-inspired Pluto + flowing gravity-field hero shader
 * - Interactive pointer liquid wake + expanding click shockwave rings
 * - Scroll-linked glyph decode (Yannick "_a_m _ve_ ch__s" -> resolved text)
 * - Animated signal divider rails, diagram flow packets, and edge-to-edge banner wave
 */

export interface ShockwavePulse {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

export interface PlutoFrameOptions {
  cols: number;
  rows: number;
  phase: number;
  pointerX: number;
  pointerY: number;
  centerXRatio?: number;
  centerYRatio?: number;
  pointerGridX?: number;
  pointerGridY?: number;
  scrollProgress?: number;
  pulses?: ShockwavePulse[];
  clearLeftRatio?: number;
}

const PLUTO_RAMP = ' .,-:=+*x#%@';
const FIELD_RAMP = '  ..,::--==++//xc';
const SCRAMBLE_GLYPHS = '.:-=+*#/@%';
const DECODE_NOISE = '_/:+.-=';
const PULSE_GLYPHS = '.:+*#@';

export function clampPointer(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

function cellNoise(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function renderPlutoFrame(options: PlutoFrameOptions): string {
  const cols = Math.max(16, Math.floor(options.cols));
  const rows = Math.max(10, Math.floor(options.rows));
  const px = clampPointer(options.pointerX);
  const py = clampPointer(options.pointerY);
  const phase = Number.isFinite(options.phase) ? options.phase : 0;
  const scrollShift = Number.isFinite(options.scrollProgress)
    ? (options.scrollProgress as number)
    : 0;
  const clearLeftRatio =
    typeof options.clearLeftRatio === 'number' && Number.isFinite(options.clearLeftRatio)
      ? Math.max(0, Math.min(0.75, options.clearLeftRatio))
      : 0;
  const centerXRatio = options.centerXRatio ?? 0.66;
  const centerYRatio = (options.centerYRatio ?? 0.44) - scrollShift * 0.14;
  const pulses = options.pulses ?? [];
  const hasPointerGrid =
    typeof options.pointerGridX === 'number' &&
    typeof options.pointerGridY === 'number' &&
    Number.isFinite(options.pointerGridX) &&
    Number.isFinite(options.pointerGridY);

  const cx = cols * centerXRatio + px * (cols * (clearLeftRatio > 0 ? 0.018 : 0.036));
  const cy = rows * centerYRatio + py * (rows * 0.044);

  // Larger dramatic Pluto sphere with aspect-corrected circular radius
  const orbitFactor = clearLeftRatio > 0 ? 1.46 : 1.72;
  const outerFactor = clearLeftRatio > 0 ? 1.74 : 2.35;
  const maxRyForClearLeft =
    clearLeftRatio > 0 ? (cols * (1 - clearLeftRatio) * 0.49) / (2.02 * orbitFactor) : Infinity;
  const ry = Math.max(4, Math.min(rows * 0.36, cols * 0.148, maxRyForClearLeft));
  const rx = ry * 2.02;

  const tilt = -0.3;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const orbitRx = rx * orbitFactor;
  const orbitRy = ry * 0.64;
  const outerRx = rx * outerFactor;
  const outerRy = ry * (clearLeftRatio > 0 ? 0.84 : 0.94);

  const moonAngle = phase * 0.88;
  const rawMoonX = Math.cos(moonAngle) * orbitRx;
  const rawMoonY = Math.sin(moonAngle) * orbitRy;
  const moonX = cx + rawMoonX * cosT - rawMoonY * sinT;
  const moonY = cy + rawMoonX * sinT + rawMoonY * cosT;
  const moonInFront = Math.sin(moonAngle) >= 0;

  const beaconAngle = -phase * 0.52 + 2.1;
  const rawBX = Math.cos(beaconAngle) * outerRx;
  const rawBY = Math.sin(beaconAngle) * outerRy;
  const beaconX = cx + rawBX * cosT - rawBY * sinT;
  const beaconY = cy + rawBX * sinT + rawBY * cosT;

  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      const nx = x / cols;
      const inClearLeft = clearLeftRatio > 0 && nx < clearLeftRatio;

      // 1. Expanding click shockwave ring
      let pulseGlyph = '';
      if (!inClearLeft) {
        for (let pIdx = 0; pIdx < pulses.length; pIdx += 1) {
          const p = pulses[pIdx];
          if (p.strength <= 0.02) continue;
          const pdx = (x - p.x) * 0.52;
          const pdy = y - p.y;
          const dist = Math.sqrt(pdx * pdx + pdy * pdy);
          const band = Math.abs(dist - p.radius);
          if (band < 1.35) {
            const intensity = (1 - band / 1.35) * p.strength;
            const idx = Math.min(
              PULSE_GLYPHS.length - 1,
              Math.max(0, Math.floor(intensity * PULSE_GLYPHS.length)),
            );
            pulseGlyph = PULSE_GLYPHS[idx];
            break;
          }
        }
      }

      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const r2 = dx * dx + dy * dy;

      // 2. Charon moon
      const mdx = (x - moonX) / 1.55;
      const mdy = (y - moonY) / 0.86;
      if (!inClearLeft && mdx * mdx + mdy * mdy <= 1 && (moonInFront || r2 > 1)) {
        line += 'O';
        continue;
      }

      // 3. Outer orbital beacon
      if (!inClearLeft && Math.abs(x - beaconX) < 0.9 && Math.abs(y - beaconY) < 0.7 && r2 > 1) {
        line += '*';
        continue;
      }

      const ox = x - cx;
      const oy = y - cy;
      const u = (ox * cosT + oy * sinT) / orbitRx;
      const v = (-ox * sinT + oy * cosT) / orbitRy;
      const orbitDist = Math.abs(Math.sqrt(u * u + v * v) - 1);
      const orbitInFront = v >= 0;

      // 4. Foreground orbital ring crossing Pluto
      if (orbitDist < 0.068 && orbitInFront && r2 <= 1) {
        line += (x + y + Math.floor(phase * 5)) % 3 === 0 ? '=' : '-';
        continue;
      }

      // 5. Pluto sphere with Tombaugh Regio heart + geological strata
      if (r2 <= 1) {
        if (pulseGlyph === '@' || pulseGlyph === '#') {
          line += pulseGlyph;
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const lon = Math.atan2(dx, z) + phase * 0.45;
        const lat = Math.asin(Math.max(-1, Math.min(1, dy)));

        const wrappedLon =
          ((((lon + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
        const hx = wrappedLon * 1.45;
        const hy = -(lat + 0.05) * 1.85;
        const heartEq = Math.pow(hx * hx + hy * hy - 0.22, 3) - hx * hx * hy * hy * hy;
        const heartBoost = heartEq < 0 ? 0.28 : 0;

        const band = Math.sin(lat * 7.0 + Math.cos(lon * 2.2) * 0.7) * 0.09;
        const keyLight = dx * -0.45 + dy * -0.35 + z * 0.82;
        const intensity = Math.max(0.16, Math.min(0.99, keyLight + heartBoost + band));
        const idx = Math.min(PLUTO_RAMP.length - 1, Math.floor(intensity * PLUTO_RAMP.length));
        line += PLUTO_RAMP[idx];
        continue;
      }

      if (inClearLeft) {
        line += ' ';
        continue;
      }

      if (pulseGlyph) {
        line += pulseGlyph;
        continue;
      }

      // 6. Inner & outer orbital tracks
      if (orbitDist < 0.064) {
        line += (x + y + Math.floor(phase * 3)) % 2 === 0 ? '=' : '.';
        continue;
      }

      const ou = (ox * cosT + oy * sinT) / outerRx;
      const ov = (-ox * sinT + oy * cosT) / outerRy;
      const outerDist = Math.abs(Math.sqrt(ou * ou + ov * ov) - 1);
      if (outerDist < 0.042 && (x + Math.floor(phase * 4)) % 2 === 0) {
        line += ':';
        continue;
      }

      // 7. Pointer liquid wake ripple (Yannick/Bierman feel)
      if (hasPointerGrid) {
        const pdx = (x - (options.pointerGridX as number)) * 0.52;
        const pdy = y - (options.pointerGridY as number);
        const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
        if (pdist < 6.2) {
          const ripple = Math.sin(pdist * 1.5 - phase * 6.5);
          if (pdist < 2.1) {
            line += ripple > 0 ? '+' : 'x';
            continue;
          }
          if (ripple > 0.2) {
            line += pdist < 4.0 ? '/' : ':';
            continue;
          }
        }
      }

      // 8. Quiet safe-zone around bottom-left editorial copy on desktop so zero glyphs collide with headline/CTAs
      const ny = y / rows;
      const inCopyPocket = cols >= 90 && nx < 0.54 && ny > 0.24;

      const fieldA = Math.sin(x * 0.085 - phase * 0.9 + Math.cos(y * 0.19 + phase * 0.42) * 1.6);
      const fieldB = Math.cos(
        Math.sqrt(dx * dx + dy * dy) * 2.15 - phase * 1.15 + Math.sin(x * 0.05) * 0.9,
      );
      const combined = (fieldA * 0.55 + fieldB * 0.45 + 1) * 0.5;

      const n = cellNoise(x, y);
      if (inCopyPocket) {
        line += ' ';
      } else if (n > 0.992) {
        const twinkle = Math.sin(phase * 2.2 + n * 52);
        line += twinkle > 0.25 ? '+' : '*';
      } else if (combined > 0.64) {
        const mapped = Math.min(
          FIELD_RAMP.length - 1,
          Math.floor(((combined - 0.64) / 0.36) * FIELD_RAMP.length),
        );
        line += FIELD_RAMP[mapped];
      } else if (n > 0.974) {
        line += '.';
      } else {
        line += ' ';
      }
    }
    lines[y] = line;
  }

  return lines.join('\n');
}

export function scrambleAscii(target: string, progress: number, seed = 1): string {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) return target;

  let out = '';
  for (let i = 0; i < target.length; i += 1) {
    const ch = target[i];
    if (ch === '\n' || ch === ' ') {
      out += ch;
      continue;
    }
    const threshold = cellNoise(i + seed * 17, seed * 31);
    if (threshold <= clamped) {
      out += ch;
    } else {
      const idx = Math.floor(
        cellNoise(i * 3 + seed, Math.floor(clamped * 20)) * SCRAMBLE_GLYPHS.length,
      );
      out += SCRAMBLE_GLYPHS[idx];
    }
  }
  return out;
}

/** Yannick-style progressive character decode ("_a_m _ve_ ch__s" -> resolved text) */
export function decodeGlyphText(target: string, progress: number, seed = 3): string {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) return target;

  let out = '';
  for (let i = 0; i < target.length; i += 1) {
    const ch = target[i];
    if (ch === ' ' || ch === '\n' || ch === '.' || ch === ',' || ch === "'" || ch === '-') {
      out += ch;
      continue;
    }
    const lockPoint =
      (i / Math.max(1, target.length)) * 0.55 + cellNoise(i + seed, seed * 7) * 0.45;
    if (clamped >= lockPoint) {
      out += ch;
    } else if (clamped >= lockPoint - 0.22) {
      const idx = Math.floor(
        cellNoise(i * 5 + seed, Math.floor(clamped * 24)) * DECODE_NOISE.length,
      );
      out += DECODE_NOISE[idx];
    } else {
      out += '_';
    }
  }
  return out;
}

export function renderSignalDivider(length: number, tick: number): string {
  const len = Math.max(12, Math.floor(length));
  const posA = ((tick % len) + len) % len;
  const posB = (((len - 1 - Math.floor(tick * 0.5)) % len) + len) % len;
  let out = '';

  for (let i = 0; i < len; i += 1) {
    const distA = Math.abs(i - posA);
    const distB = Math.abs(i - posB);
    if (distA === 0) out += '*';
    else if (distA === 1) out += '+';
    else if (distA === 2) out += '=';
    else if (distA === 3) out += ':';
    else if (distB === 0) out += '+';
    else if (distB === 1) out += ':';
    else out += '-';
  }
  return out;
}

export function animateDiagramFlow(diagram: string, tick: number): string {
  const lines = diagram.split('\n');
  const step = Math.floor(tick);

  return lines
    .map((line, rowIdx) => {
      const chars = line.split('');
      const hasBoxTextWall = /\|\s+[A-Za-z0-9(~]/.test(line);

      for (let col = 0; col < chars.length; col += 1) {
        const ch = chars[col];
        const prev = col > 0 ? chars[col - 1] : '';
        const next = col + 1 < chars.length ? chars[col + 1] : '';

        if (ch === '-' && prev === '-' && next === '-') {
          let left = col;
          while (left > 0 && line[left - 1] === '-') left -= 1;
          let right = col;
          while (right < line.length - 1 && line[right + 1] === '-') right += 1;
          const leftBound = left > 0 ? line[left - 1] : '';
          const rightBound = right < line.length - 1 ? line[right + 1] : '';
          const isBoxBorder = leftBound === '+' && rightBound === '+';
          const isReverseArrow = leftBound === '<';

          if (!isBoxBorder) {
            const phase = isReverseArrow ? col + step + rowIdx : col - step + rowIdx;
            if (((phase % 5) + 5) % 5 === 0) {
              chars[col] = isReverseArrow ? '<' : '>';
            } else if ((((phase + 1) % 5) + 5) % 5 === 0) {
              chars[col] = '=';
            }
          }
        } else if (ch === '|' && !hasBoxTextWall && prev === ' ' && next === ' ') {
          if ((((rowIdx - step + col) % 3) + 3) % 3 === 0) {
            chars[col] = ':';
          }
        }
      }
      return chars.join('');
    })
    .join('\n');
}

export function renderBannerWave(
  banner: string,
  tick: number,
  hoverCol = -1,
  hoverRow = -1,
): string {
  const lines = banner.split('\n');
  const maxWidth = Math.max(1, ...lines.map((l) => l.length));
  const sweep = ((tick * 1.4) % (maxWidth + 24)) - 12;

  return lines
    .map((line, rowIdx) => {
      let out = '';
      for (let col = 0; col < line.length; col += 1) {
        const ch = line[col];
        if (ch === ' ') {
          out += ' ';
          continue;
        }

        if (hoverCol >= 0 && hoverRow >= 0) {
          const dist = Math.hypot((col - hoverCol) * 0.65, rowIdx - hoverRow);
          if (dist < 2.4) {
            out += (col + rowIdx + tick) % 2 === 0 ? '#' : '*';
            continue;
          }
          if (dist < 4.5 && (col + tick) % 2 === 0) {
            out += '+';
            continue;
          }
        }

        const diag = col - rowIdx * 1.8;
        const delta = Math.abs(diag - sweep);
        const isCompact = maxWidth <= 42;
        if (delta < (isCompact ? 0.65 : 1.2) && (!isCompact || ch === '_' || ch === '|')) {
          out += '*';
        } else if (delta < (isCompact ? 1.5 : 2.4) && ch === '_') {
          out += '=';
        } else {
          out += ch;
        }
      }
      return out;
    })
    .join('\n');
}
