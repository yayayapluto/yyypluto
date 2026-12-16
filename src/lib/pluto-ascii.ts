/**
 * Pure 7-bit printable ASCII animation engine:
 * - Full-bleed rotating Pluto + Charon + orbital rings + click shockwaves
 * - Live signal divider rails
 * - Animated architecture diagram packet flow
 * - Interactive footer banner glint & hover ripple
 * - Fixed-length glyph scramble transitions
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
  pulses?: ShockwavePulse[];
}

const SHADE_RAMP = ' .:-=+*#%@';
const SCRAMBLE_GLYPHS = '.:-=+*#/@%';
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
  const centerXRatio = options.centerXRatio ?? 0.5;
  const centerYRatio = options.centerYRatio ?? 0.5;
  const pulses = options.pulses ?? [];
  const hasPointerGrid =
    typeof options.pointerGridX === 'number' &&
    typeof options.pointerGridY === 'number' &&
    Number.isFinite(options.pointerGridX) &&
    Number.isFinite(options.pointerGridY);

  const cx = cols * centerXRatio + px * (cols * 0.032);
  const cy = rows * centerYRatio + py * (rows * 0.042);

  // Character cells are taller than wide (~2:1), so rx is ~2x ry to render a crisp circle
  const ry = Math.min(rows * 0.34, cols * 0.145);
  const rx = ry * 2.02;

  const tilt = -0.32;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const orbitRx = rx * 1.72;
  const orbitRy = ry * 0.66;
  const outerRx = rx * 2.24;
  const outerRy = ry * 0.92;

  const moonAngle = phase * 0.92;
  const rawMoonX = Math.cos(moonAngle) * orbitRx;
  const rawMoonY = Math.sin(moonAngle) * orbitRy;
  const moonX = cx + rawMoonX * cosT - rawMoonY * sinT;
  const moonY = cy + rawMoonX * sinT + rawMoonY * cosT;
  const moonInFront = Math.sin(moonAngle) >= 0;

  // Secondary tiny orbital beacon (Styx/Nix nod) on outer ring
  const beaconAngle = -phase * 0.54 + 1.8;
  const rawBX = Math.cos(beaconAngle) * outerRx;
  const rawBY = Math.sin(beaconAngle) * outerRy;
  const beaconX = cx + rawBX * cosT - rawBY * sinT;
  const beaconY = cy + rawBX * sinT + rawBY * cosT;

  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      // Interactive shockwave ring takes priority in open space and modulates surface
      let pulseGlyph = '';
      for (let pIdx = 0; pIdx < pulses.length; pIdx += 1) {
        const p = pulses[pIdx];
        if (p.strength <= 0.02) continue;
        const pdx = (x - p.x) * 0.52;
        const pdy = y - p.y;
        const dist = Math.sqrt(pdx * pdx + pdy * pdy);
        const band = Math.abs(dist - p.radius);
        if (band < 1.15) {
          const intensity = (1 - band / 1.15) * p.strength;
          const idx = Math.min(
            PULSE_GLYPHS.length - 1,
            Math.max(0, Math.floor(intensity * PULSE_GLYPHS.length)),
          );
          pulseGlyph = PULSE_GLYPHS[idx];
          break;
        }
      }

      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const r2 = dx * dx + dy * dy;

      const mdx = (x - moonX) / 1.5;
      const mdy = (y - moonY) / 0.85;
      if (mdx * mdx + mdy * mdy <= 1 && (moonInFront || r2 > 1)) {
        line += 'O';
        continue;
      }

      if (Math.abs(x - beaconX) < 0.85 && Math.abs(y - beaconY) < 0.65 && r2 > 1) {
        line += '*';
        continue;
      }

      const ox = x - cx;
      const oy = y - cy;
      const u = (ox * cosT + oy * sinT) / orbitRx;
      const v = (-ox * sinT + oy * cosT) / orbitRy;
      const orbitDist = Math.abs(Math.sqrt(u * u + v * v) - 1);
      const orbitInFront = v >= 0;

      if (orbitDist < 0.065 && orbitInFront && r2 <= 1) {
        line += (x + y + Math.floor(phase * 4)) % 3 === 0 ? '=' : '-';
        continue;
      }

      if (r2 <= 1) {
        if (pulseGlyph === '@' || pulseGlyph === '#') {
          line += pulseGlyph;
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const lon = Math.atan2(dx, z) + phase * 0.48;
        const lat = Math.asin(Math.max(-1, Math.min(1, dy)));

        // Tombaugh Regio heart patch
        const wrappedLon =
          ((((lon + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
        const hx = wrappedLon * 1.45;
        const hy = -(lat + 0.05) * 1.85;
        const heartEq = Math.pow(hx * hx + hy * hy - 0.22, 3) - hx * hx * hy * hy * hy;
        const heartBoost = heartEq < 0 ? 0.26 : 0;

        const band = Math.sin(lat * 6.5 + Math.cos(lon * 2.1) * 0.65) * 0.08;
        const keyLight = dx * -0.44 + dy * -0.36 + z * 0.82;
        const intensity = Math.max(0.15, Math.min(0.99, keyLight + heartBoost + band));
        const idx = Math.min(SHADE_RAMP.length - 1, Math.floor(intensity * SHADE_RAMP.length));
        line += SHADE_RAMP[idx];
        continue;
      }

      if (pulseGlyph) {
        line += pulseGlyph;
        continue;
      }

      if (orbitDist < 0.062) {
        line += (x + y) % 2 === 0 ? '-' : '.';
        continue;
      }

      // Faint outer orbital arc
      const ou = (ox * cosT + oy * sinT) / outerRx;
      const ov = (-ox * sinT + oy * cosT) / outerRy;
      const outerDist = Math.abs(Math.sqrt(ou * ou + ov * ov) - 1);
      if (outerDist < 0.036 && (x + Math.floor(phase * 3)) % 3 === 0) {
        line += '.';
        continue;
      }

      // Pointer localized shimmer field
      if (hasPointerGrid) {
        const pdx = (x - (options.pointerGridX as number)) * 0.55;
        const pdy = y - (options.pointerGridY as number);
        const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
        if (pdist < 4.4 && (x + y + Math.floor(phase * 8)) % 3 === 0) {
          line += pdist < 1.9 ? '+' : ':';
          continue;
        }
      }

      // Drifting ambient field wave + twinkling starfield
      const n = cellNoise(x, y);
      if (n > 0.988) {
        const twinkle = Math.sin(phase * 2.1 + n * 48);
        line += twinkle > 0.35 ? '+' : twinkle > -0.25 ? ':' : '.';
      } else if (n > 0.968) {
        line += '.';
      } else {
        const wave = Math.sin(x * 0.14 - phase * 1.15 + Math.cos(y * 0.25 + phase * 0.45));
        if (wave > 0.955 && (x + y) % 2 === 0) {
          line += '.';
        } else {
          line += ' ';
        }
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
          // Find bounds of this contiguous '-' run; skip solid box borders (+---+)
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
          if (dist < 2.2) {
            out += (col + rowIdx + tick) % 2 === 0 ? '#' : '*';
            continue;
          }
          if (dist < 4.2 && (col + tick) % 2 === 0) {
            out += '+';
            continue;
          }
        }

        const diag = col - rowIdx * 1.8;
        const delta = Math.abs(diag - sweep);
        if (delta < 1.1) {
          out += '*';
        } else if (delta < 2.3 && ch === '_') {
          out += '=';
        } else {
          out += ch;
        }
      }
      return out;
    })
    .join('\n');
}
