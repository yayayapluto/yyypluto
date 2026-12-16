/**
 * Pure 7-bit printable ASCII generator for planet Pluto, tilted Charon orbit,
 * subtle WRDLSS-style starfield, and Yannick-style glyph scramble transitions.
 */

export interface PlutoFrameOptions {
  cols: number;
  rows: number;
  phase: number;
  pointerX: number;
  pointerY: number;
}

const SHADE_RAMP = ' .:-=+*#%@';
const SCRAMBLE_GLYPHS = '.:-=+*#/@%';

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

  const cx = cols * 0.5 + px * (cols * 0.045);
  const cy = rows * 0.5 + py * (rows * 0.045);
  // Character cells are taller than wide (~2:1), so rx is ~2x ry to render a crisp circle
  const ry = Math.min(rows * 0.31, cols * 0.145);
  const rx = ry * 2.02;

  const tilt = -0.34;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const orbitRx = rx * 1.72;
  const orbitRy = ry * 0.68;

  const moonAngle = phase * 0.85;
  const rawMoonX = Math.cos(moonAngle) * orbitRx;
  const rawMoonY = Math.sin(moonAngle) * orbitRy;
  const moonX = cx + rawMoonX * cosT - rawMoonY * sinT;
  const moonY = cy + rawMoonX * sinT + rawMoonY * cosT;
  const moonInFront = Math.sin(moonAngle) >= 0;

  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const r2 = dx * dx + dy * dy;

      const mdx = (x - moonX) / 1.45;
      const mdy = (y - moonY) / 0.82;
      const onMoon = mdx * mdx + mdy * mdy <= 1;

      if (onMoon && (moonInFront || r2 > 1)) {
        line += 'O';
        continue;
      }

      // Check tilted elliptical orbit track
      const ox = x - cx;
      const oy = y - cy;
      const u = (ox * cosT + oy * sinT) / orbitRx;
      const v = (-ox * sinT + oy * cosT) / orbitRy;
      const orbitDist = Math.abs(Math.sqrt(u * u + v * v) - 1);
      const orbitInFront = v >= 0;

      if (orbitDist < 0.062 && orbitInFront && r2 <= 1) {
        line += (x + y) % 2 === 0 ? '-' : '.';
        continue;
      }

      if (r2 <= 1) {
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const lon = Math.atan2(dx, z) + phase * 0.42;
        const lat = Math.asin(Math.max(-1, Math.min(1, dy)));

        // Wrapped longitude around [-PI, PI] for Pluto's bright Tombaugh Regio heart patch
        const wrappedLon =
          ((((lon + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
        const hx = wrappedLon * 1.45;
        const hy = -(lat + 0.05) * 1.85;
        const heartEq = Math.pow(hx * hx + hy * hy - 0.22, 3) - hx * hx * hy * hy * hy;
        const heartBoost = heartEq < 0 ? 0.24 : 0;

        // Subtle surface bands & crater variation
        const band = Math.sin(lat * 6.5 + Math.cos(lon * 2.0) * 0.6) * 0.07;

        // Directional top-left key light + limb floor so sphere silhouette stays legible
        const keyLight = dx * -0.44 + dy * -0.36 + z * 0.82;
        const intensity = Math.max(0.14, Math.min(0.99, keyLight + heartBoost + band));
        const idx = Math.min(SHADE_RAMP.length - 1, Math.floor(intensity * SHADE_RAMP.length));
        line += SHADE_RAMP[idx];
      } else if (orbitDist < 0.06) {
        line += (x + y) % 2 === 0 ? '-' : '.';
      } else {
        // Quiet, sparse WRDLSS-inspired starfield with gentle twinkle
        const n = cellNoise(x, y);
        if (n > 0.991) {
          const twinkle = Math.sin(phase * 1.6 + n * 40);
          line += twinkle > 0.2 ? '+' : '.';
        } else if (n > 0.976) {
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
