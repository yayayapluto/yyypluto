/**
 * Pure 7-bit printable ASCII generative visual shaders for the 4 Selected Work projects.
 * Each project renders a distinct kinetic artwork in the large sticky showcase stage:
 * - tixwar: surging request waves colliding with an atomic Redis Lua stock gate
 * - parkieee: sweeping gate radar scanline + optical license-plate lock reticle
 * - isyaratku: flowing 5-finger hand-wave landmark field + decoded BISINDO letter stream
 * - seporsi-terakhir: radial food-safety countdown arc + portion rescue gauge
 */

export type WorkShaderSlug = 'tixwar' | 'parkieee' | 'isyaratku' | 'seporsi-terakhir';

const RAMP = ' .:-=+*#%@';
const BISINDO_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function renderWorkShader(
  slug: WorkShaderSlug,
  cols: number,
  rows: number,
  phase: number,
): string {
  const c = Math.max(24, Math.floor(cols));
  const r = Math.max(12, Math.floor(rows));
  const t = Number.isFinite(phase) ? phase : 0;

  if (slug === 'tixwar') return renderTixWarShader(c, r, t);
  if (slug === 'parkieee') return renderParkieeeShader(c, r, t);
  if (slug === 'isyaratku') return renderIsyaratKuShader(c, r, t);
  return renderSeporsiShader(c, r, t);
}

function renderTixWarShader(cols: number, rows: number, t: number): string {
  const gateCol = Math.floor(cols * 0.56);
  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    const ny = (y / rows - 0.5) * 2;
    for (let x = 0; x < cols; x += 1) {
      if (x === gateCol || x === gateCol + 1) {
        const openSlot = Math.abs(ny) < 0.24;
        if (openSlot) {
          line += (y + Math.floor(t * 8)) % 2 === 0 ? '>' : '=';
        } else {
          line += x === gateCol ? '|' : '#';
        }
        continue;
      }

      if (x < gateCol) {
        // Dense surging flash-sale traffic wave pressing against the Lua stock gate
        const distToGate = (gateCol - x) / gateCol;
        const surge =
          Math.sin(x * 0.28 - t * 4.2 + Math.cos(y * 0.45 + t * 1.4) * 1.5) * 0.5 +
          Math.cos(ny * 4.5 - t * 2.1) * 0.25 +
          (1 - distToGate) * 0.45;
        const norm = Math.max(0, Math.min(0.99, surge * 0.68));
        const idx = Math.floor(norm * RAMP.length);
        line += idx > 1 ? RAMP[idx] : (x + y) % 5 === 0 ? '.' : ' ';
      } else {
        // Calm throttled deterministic queue lanes passing cleanly to Worker/QR
        const onLane =
          y === Math.floor(rows * 0.35) ||
          y === Math.floor(rows * 0.5) ||
          y === Math.floor(rows * 0.65);
        if (onLane) {
          const offset = (x - Math.floor(t * 7) + y * 3) % 7;
          if (offset === 0) line += '@';
          else if (offset === 1 || offset === -6) line += '>';
          else line += '-';
        } else {
          const ripple = Math.sin((x - gateCol) * 0.22 - t * 2.4 + Math.abs(ny) * 3.0);
          line += ripple > 0.78 ? ':' : ' ';
        }
      }
    }
    lines[y] = line;
  }
  return lines.join('\n');
}

function renderParkieeeShader(cols: number, rows: number, t: number): string {
  const scanY = Math.floor((Math.sin(t * 1.55) + 1) * 0.5 * (rows - 3)) + 1;
  const boxTop = Math.floor(rows * 0.3);
  const boxBottom = Math.floor(rows * 0.7);
  const driftX = Math.round(Math.sin(t * 0.9) * 3);
  const boxLeft = Math.max(4, Math.floor(cols * 0.22) + driftX);
  const boxRight = Math.min(cols - 5, Math.floor(cols * 0.78) + driftX);
  const plateRow = Math.floor((boxTop + boxBottom) / 2);
  const plateLabel = '[ B 1343 PLT // OCR 99% ]';
  const labelStart = Math.max(
    boxLeft + 2,
    Math.floor((boxLeft + boxRight - plateLabel.length) / 2),
  );

  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      // Plate text inside lock box
      if (y === plateRow && x >= labelStart && x < labelStart + plateLabel.length && x < boxRight) {
        line += plateLabel[x - labelStart];
        continue;
      }

      // Corner optical lock brackets
      const onTopOrBottom = y === boxTop || y === boxBottom;
      const onLeftOrRight = x === boxLeft || x === boxRight;
      if (onTopOrBottom && onLeftOrRight) {
        line += '+';
        continue;
      }
      if (onTopOrBottom && x > boxLeft && x < boxRight) {
        const nearCorner = x - boxLeft < 6 || boxRight - x < 6;
        line += nearCorner ? '=' : '-';
        continue;
      }
      if (onLeftOrRight && y > boxTop && y < boxBottom) {
        line += '|';
        continue;
      }

      // Sweeping optical LPR scanline
      if (y === scanY) {
        line += x % 3 === 0 ? '*' : '=';
        continue;
      }
      if (Math.abs(y - scanY) === 1 && x % 2 === 0) {
        line += ':';
        continue;
      }

      // Perspective gate grid lines
      const grid = (x % 8 === 0 && y % 3 === 0) || Math.sin(x * 0.16 + y * 0.28 - t * 1.4) > 0.86;
      line += grid ? '.' : ' ';
    }
    lines[y] = line;
  }
  return lines.join('\n');
}

function renderIsyaratKuShader(cols: number, rows: number, t: number): string {
  const cx = cols * 0.5;
  const cy = rows * 0.54;
  // 5 orbiting hand-landmark harmonic nodes
  const nodes = [0, 1, 2, 3, 4].map((i) => {
    const angle = -Math.PI * 0.82 + i * 0.34 + Math.sin(t * 1.35 + i * 0.8) * 0.16;
    const dist = 0.32 + (i === 2 ? 0.08 : 0) + Math.cos(t * 1.8 + i) * 0.04;
    return {
      x: cx + Math.cos(angle) * cols * dist,
      y: cy + Math.sin(angle) * rows * (dist * 1.15),
    };
  });

  const letterIdx = Math.floor(t * 1.6) % BISINDO_ALPHA.length;
  const activeLetter = BISINDO_ALPHA[letterIdx];
  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      let field = 0;
      let hitNode = false;
      for (let i = 0; i < nodes.length; i += 1) {
        const dx = (x - nodes[i].x) * 0.52;
        const dy = y - nodes[i].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 1.1) hitNode = true;
        field += 1 / (1 + d * d * 0.16);
      }

      // Palm core node
      const pdx = (x - cx) * 0.52;
      const pdy = y - (cy + rows * 0.14);
      const pd = Math.sqrt(pdx * pdx + pdy * pdy);
      field += 1.4 / (1 + pd * pd * 0.11);

      if (Math.abs(x - cx) < 0.7 && Math.abs(y - Math.floor(cy + rows * 0.14)) < 0.7) {
        line += activeLetter;
      } else if (hitNode) {
        line += '@';
      } else if (field > 1.8) {
        line += '#';
      } else if (field > 1.25) {
        line += '+';
      } else if (field > 0.82) {
        line += ':';
      } else if (Math.sin(x * 0.14 + y * 0.22 - t * 2.0) > 0.84) {
        line += '.';
      } else {
        line += ' ';
      }
    }
    lines[y] = line;
  }
  return lines.join('\n');
}

function renderSeporsiShader(cols: number, rows: number, t: number): string {
  const cx = cols * 0.5;
  const cy = rows * 0.48;
  const ry = Math.min(rows * 0.36, cols * 0.17);
  const rx = ry * 2.0;
  const sweepAngle = ((t * 1.1) % (Math.PI * 2)) - Math.PI;
  const barRow = rows - 3;
  const barLeft = Math.floor(cols * 0.16);
  const barRight = Math.floor(cols * 0.84);
  const fillPos = barLeft + Math.floor((barRight - barLeft) * (0.45 + Math.sin(t * 0.8) * 0.2));

  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      if (y === barRow && x >= barLeft && x <= barRight) {
        if (x === barLeft) line += '[';
        else if (x === barRight) line += ']';
        else line += x <= fillPos ? '=' : '.';
        continue;
      }

      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const r = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      if (Math.abs(r - 1.0) < 0.09) {
        const diff = Math.abs(angle - sweepAngle);
        line += diff < 0.55 ? '@' : angle < sweepAngle ? '#' : '-';
      } else if (Math.abs(r - 0.62) < 0.08) {
        line += (x + y + Math.floor(t * 4)) % 2 === 0 ? '+' : ':';
      } else if (r < 0.62) {
        const pulse = Math.sin(r * 9 - t * 3.0);
        line += pulse > 0.55 ? '*' : pulse > 0.1 ? '.' : ' ';
      } else {
        const ring = Math.sin(r * 5 - t * 1.4);
        line += ring > 0.88 && (x + y) % 2 === 0 ? '.' : ' ';
      }
    }
    lines[y] = line;
  }
  return lines.join('\n');
}
