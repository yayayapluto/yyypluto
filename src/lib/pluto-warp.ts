/**
 * Pure 7-bit printable ASCII 2.5D Pluto -> Polar Wormhole -> Subspace shader engine.
 * Zero DOM dependencies and zero WebGL overhead; strictly deterministic and unit-tested.
 */

import { clampPointer, type ShockwavePulse } from './pluto-ascii';

export type WarpZone = 'orbit' | 'wormhole' | 'systems' | 'kuiper' | 'gravity' | 'signal';

export interface WarpFrameOptions {
  cols: number;
  rows: number;
  phase: number;
  /** 0 = pure Hero Orbit, 0..1 = Dive into Pluto through Wormhole */
  diveProgress: number;
  /** 0..1 intensity of polar wormhole tunnel */
  wormholeWeight: number;
  /** 0..1 brief warp surge on project/section transitions */
  microBurst?: number;
  /** Signed damped scroll velocity (-4..4) */
  velocity?: number;
  /** Horizontal travel offset during Kuiper / Lab corridor */
  lateralDrift?: number;
  /** Current narrative zone */
  zone: WarpZone;
  pointerX: number;
  pointerY: number;
  pointerGridX?: number;
  pointerGridY?: number;
  pulses?: ShockwavePulse[];
}

export interface RadialJumpOptions {
  cols: number;
  rows: number;
  progress: number;
  phase: number;
  direction: 'in' | 'out';
}

export interface WarpTelemetry {
  zone: WarpZone;
  chapterLabel: string;
  readout: string;
  altitudeKm: number;
  warpFactor: number;
}

const PLUTO_RAMP = ' .,-:=+*x#%@';
const FIELD_RAMP = '  ..,::--==++//xc';
const WORMHOLE_RAMP = ' .,:;-=+*x#%@';
const PULSE_GLYPHS = '.:+*#@';

function cellNoise(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function clampVelocity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-4, Math.min(4, value));
}

/** Smooth cubic ease */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

/**
 * Computes strictly 7-bit ASCII telemetry readout synced to scroll progress & velocity.
 */
export function computeWarpTelemetry(progress: number, velocity: number): WarpTelemetry {
  const p = clamp01(progress);
  const v = Math.abs(clampVelocity(velocity));

  let zone: WarpZone = 'orbit';
  let chapterLabel = 'CH.00 // ORBIT';
  let altitudeKm = Math.round(1188 * (1 - clamp01(p / 0.16)));
  let warpFactor = Number((v * 0.45).toFixed(1));

  if (p < 0.13) {
    zone = 'orbit';
    chapterLabel = 'CH.00 // ORBIT';
    altitudeKm = Math.round(1188 * (1 - p / 0.13));
    warpFactor = Number((0.1 + v * 0.5).toFixed(1));
  } else if (p < 0.24) {
    zone = 'wormhole';
    chapterLabel = 'CH.01 // WORMHOLE';
    const local = (p - 0.13) / 0.11;
    altitudeKm = Math.round(-420 * local);
    warpFactor = Number((2.4 + local * 3.8 + v * 1.1).toFixed(1));
  } else if (p < 0.58) {
    zone = 'systems';
    chapterLabel = 'CH.02 // SYSTEMS';
    altitudeKm = -420;
    warpFactor = Number((0.4 + v * 0.85).toFixed(1));
  } else if (p < 0.75) {
    zone = 'kuiper';
    chapterLabel = 'CH.03 // KUIPER';
    const local = (p - 0.58) / 0.17;
    altitudeKm = Math.round(320 + local * 640);
    warpFactor = Number((0.6 + v * 0.9).toFixed(1));
  } else if (p < 0.89) {
    zone = 'gravity';
    chapterLabel = 'CH.04 // GRAVITY';
    altitudeKm = 960;
    warpFactor = Number((0.2 + v * 0.4).toFixed(1));
  } else {
    zone = 'signal';
    chapterLabel = 'CH.05 // SIGNAL';
    altitudeKm = 1343;
    warpFactor = Number((0.1 + v * 0.35).toFixed(1));
  }

  const readout =
    zone === 'wormhole'
      ? `WARP ${warpFactor.toFixed(1)}c`
      : altitudeKm < 0
        ? `CORE ${String(Math.abs(altitudeKm)).padStart(3, '0')}KM`
        : `ALT ${String(altitudeKm).padStart(4, '0')}KM`;

  return {
    zone,
    chapterLabel,
    readout,
    altitudeKm,
    warpFactor,
  };
}

/**
 * Renders a unified 2.5D 3-layer 7-bit ASCII frame:
 * - Far plane (z=0.22): slow parallax starfield & gravity ticks
 * - Mid plane (z=0.65): 3D Pluto sphere morphing into a pointer-steered Polar Wormhole
 * - Near plane (z=1.38): fast foreground parallax dust & radial hyperspace streaks
 */
export function renderWarpFrame(options: WarpFrameOptions): string {
  const cols = Math.max(20, Math.floor(options.cols));
  const rows = Math.max(12, Math.floor(options.rows));
  const phase = Number.isFinite(options.phase) ? options.phase : 0;
  const dive = clamp01(options.diveProgress);
  const microBurst = clamp01(options.microBurst ?? 0);
  const vel = clampVelocity(options.velocity ?? 0);
  const speed = Math.abs(vel);
  const lateralDrift = Number.isFinite(options.lateralDrift) ? (options.lateralDrift as number) : 0;
  const px = clampPointer(options.pointerX);
  const py = clampPointer(options.pointerY);
  const pulses = options.pulses ?? [];
  const hasPointerGrid =
    typeof options.pointerGridX === 'number' &&
    typeof options.pointerGridY === 'number' &&
    Number.isFinite(options.pointerGridX) &&
    Number.isFinite(options.pointerGridY);

  const wormholeWeight = clamp01(Math.max(options.wormholeWeight, microBurst * 0.85));
  const plutoVisible = options.zone === 'orbit' || (options.zone === 'wormhole' && dive < 0.92);

  // Mid-plane Pluto center moves from hero right (0.68, 0.44) into viewport center (0.50, 0.50) during dive
  const diveCenterEase = smoothstep(0.02, 0.58, dive);
  const baseCxRatio = 0.68 + (0.5 - 0.68) * diveCenterEase;
  const baseCyRatio = 0.44 + (0.5 - 0.44) * diveCenterEase;
  const cx = cols * baseCxRatio + px * (cols * 0.048);
  const cy = rows * baseCyRatio + py * (rows * 0.056);

  // 2.5D Pluto sphere expansion during dive into Tombaugh Regio portal
  const zoomScale = 1 + diveCenterEase * 2.85;
  const baseRy = Math.min(rows * 0.36, cols * 0.148);
  const ry = baseRy * zoomScale;
  const rx = ry * 2.02;

  // Inner event-horizon aperture opening inside Pluto as dive passes 0.22
  const portalAperture = smoothstep(0.2, 0.78, dive);

  // 3D tilted Charon orbital ring (tilts flatter into a circular gate as you dive in)
  const tilt = -0.3 * (1 - diveCenterEase * 0.75);
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const orbitRx = rx * (1.72 - diveCenterEase * 0.22);
  const orbitRy = ry * (0.64 + diveCenterEase * 0.48);
  const outerRx = rx * 2.35;
  const outerRy = ry * (0.94 + diveCenterEase * 0.42);

  const moonAngle = phase * 0.88 + dive * 2.4;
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

  // 2.5D Wormhole vanishing point steered by mouse (far center vs near ring offset)
  const vanishX = cols * (0.5 + px * 0.085);
  const vanishY = rows * (0.5 + py * 0.085);
  const tunnelTravel = phase * (2.6 + speed * 1.45) + dive * 11.5 + microBurst * 4.5;
  const holeRadius = Math.max(1.8, Math.min(rows, cols * 0.5) * (0.14 - microBurst * 0.03));

  const lines: string[] = new Array(rows);
  const isCalmZone =
    options.zone === 'systems' ||
    options.zone === 'kuiper' ||
    options.zone === 'gravity' ||
    options.zone === 'signal';

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    const ny = y / rows;

    for (let x = 0; x < cols; x += 1) {
      const nx = x / cols;

      // Layer 3 (Near-plane z=1.38): Expanding click shockwave ring
      let pulseGlyph = '';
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

      if (pulseGlyph) {
        line += pulseGlyph;
        continue;
      }

      // Compute 2.5D wormhole polar coordinates with depth-dependent pointer parallax
      const rawDx = (x - vanishX) * 0.5;
      const rawDy = y - vanishY;
      const rawR = Math.hypot(rawDx, rawDy);
      const maxR = Math.hypot(cols * 0.28, rows * 0.52);
      const depthNorm = clamp01(rawR / (maxR || 1));

      // Near rings shift further with pointer than deep rings -> genuine 2.5D tunnel bend
      const bendX = px * depthNorm * 5.2;
      const bendY = py * depthNorm * 3.1;
      const wdx = rawDx - bendX;
      const wdy = rawDy - bendY;
      const wr = Math.hypot(wdx, wdy);
      const wTheta = Math.atan2(wdy, wdx);

      // Layer 3 (Near-plane z=1.38): Foreground radial hyperspace streaks when moving fast or inside wormhole
      const streakEnergy = wormholeWeight * 0.85 + Math.min(1, speed * 0.45) + microBurst;
      if (streakEnergy > 0.35 && wr > holeRadius * 1.45) {
        const raySlot = Math.floor(((wTheta + Math.PI) / (Math.PI * 2)) * 28);
        const raySeed = cellNoise(raySlot, 19.7);
        const rayDist = (wr * 0.42 - tunnelTravel * (0.9 + raySeed * 0.7)) % 7.5;
        const wrappedDist = ((rayDist % 7.5) + 7.5) % 7.5;
        if (raySeed > 0.62 && wrappedDist < 0.72 * Math.min(1.5, streakEnergy)) {
          const absCos = Math.abs(Math.cos(wTheta));
          const absSin = Math.abs(Math.sin(wTheta));
          if (absCos > 0.84) line += '-';
          else if (absSin > 0.84) line += '|';
          else line += wdx * wdy >= 0 ? '\\' : '/';
          continue;
        }
      }

      // Layer 2A: Full / Morphing Polar 2.5D Wormhole Tunnel
      // Inside Hero dive, wormhole first opens inside the expanding Pluto aperture before taking over full screen
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const r2 = dx * dx + dy * dy;
      const insidePortalAperture =
        portalAperture > 0.04 && r2 < portalAperture * portalAperture * 0.92;

      if (
        wormholeWeight > 0.08 &&
        (options.zone !== 'orbit' || insidePortalAperture || dive > 0.45)
      ) {
        // Keep central reading zone clean when resting in calm subspace zones (Reading Plateau Rule)
        const readingPocket =
          isCalmZone &&
          microBurst < 0.15 &&
          speed < 0.5 &&
          nx > 0.12 &&
          nx < 0.88 &&
          ny > 0.12 &&
          ny < 0.88;

        if (!readingPocket) {
          if (wr < holeRadius && options.zone === 'wormhole') {
            // Event horizon dark singularity with subtle pulsing center reticle
            if (wr < 0.85) {
              line += '+';
            } else {
              line += ' ';
            }
            continue;
          }

          const tunnelZ = 15.0 / (wr + 1.15) + tunnelTravel * 0.46;
          const twist = wTheta + Math.sin(tunnelZ * 0.52) * (0.55 + speed * 0.18);
          const ribs = Math.sin(twist * 8.0 + phase * 1.4);
          const rings = Math.cos(tunnelZ * 2.15 - phase * 1.8);
          const horizonRim = Math.exp(-Math.pow((wr - holeRadius * 1.25) / 1.9, 2));

          let signal = (ribs * 0.42 + rings * 0.58 + 1) * 0.5;
          signal = signal * wormholeWeight + horizonRim * 0.55 * wormholeWeight;

          // Fade slightly toward far center depth for atmospheric 2.5D fog
          const depthCue = 0.45 + 0.55 * depthNorm;
          signal *= depthCue;

          if (signal > 0.26) {
            const rampIdx = Math.min(
              WORMHOLE_RAMP.length - 1,
              Math.max(1, Math.floor(signal * WORMHOLE_RAMP.length)),
            );
            line += WORMHOLE_RAMP[rampIdx];
            continue;
          }
        }
      }

      // Layer 2B: 3D Pluto Sphere + Charon + Orbital Rings (Hero Orbit -> Dive)
      if (plutoVisible && !insidePortalAperture) {
        const mdx = (x - moonX) / 1.55;
        const mdy = (y - moonY) / 0.86;
        if (mdx * mdx + mdy * mdy <= 1 && (moonInFront || r2 > 1)) {
          line += 'O';
          continue;
        }

        if (Math.abs(x - beaconX) < 0.9 && Math.abs(y - beaconY) < 0.7 && r2 > 1) {
          line += '*';
          continue;
        }

        const ox = x - cx;
        const oy = y - cy;
        const u = (ox * cosT + oy * sinT) / orbitRx;
        const v = (-ox * sinT + oy * cosT) / orbitRy;
        const orbitDist = Math.abs(Math.sqrt(u * u + v * v) - 1);
        const orbitInFront = v >= 0;

        if (orbitDist < 0.068 && orbitInFront && r2 <= 1) {
          line += (x + y + Math.floor(phase * 5)) % 3 === 0 ? '=' : '-';
          continue;
        }

        if (r2 <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - r2));
          const lon = Math.atan2(dx, z) + phase * 0.45 + dive * 1.1;
          const lat = Math.asin(Math.max(-1, Math.min(1, dy)));

          const wrappedLon =
            ((((lon + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
          const hx = wrappedLon * 1.45;
          const hy = -(lat + 0.05) * 1.85;
          const heartEq = Math.pow(hx * hx + hy * hy - 0.22, 3) - hx * hx * hy * hy * hy;
          const heartBoost = heartEq < 0 ? 0.28 : 0;

          // Bright rim glow right around the opening wormhole aperture
          const rimDelta = Math.abs(Math.sqrt(r2) - portalAperture * 0.96);
          const apertureRimBoost = portalAperture > 0.05 && rimDelta < 0.14 ? 0.42 : 0;

          const band = Math.sin(lat * 7.0 + Math.cos(lon * 2.2) * 0.7) * 0.09;
          const keyLight = dx * -0.45 + dy * -0.35 + z * 0.82;
          const intensity = Math.max(
            0.16,
            Math.min(0.99, keyLight + heartBoost + band + apertureRimBoost),
          );
          const idx = Math.min(PLUTO_RAMP.length - 1, Math.floor(intensity * PLUTO_RAMP.length));
          line += PLUTO_RAMP[idx];
          continue;
        }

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

        // Pointer liquid wake ripple in Hero Orbit
        if (hasPointerGrid && options.zone === 'orbit') {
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
      }

      // Layer 1 (Far-plane z=0.22): Zone-tailored ambient 2.5D depth field
      if (options.zone === 'orbit') {
        const inCopyPocket = cols >= 90 && nx < 0.44 && ny > 0.48 && dive < 0.25;
        const farX = x + px * 2.2;
        const farY = y + py * 1.4;
        const fieldA = Math.sin(
          farX * 0.085 - phase * 0.9 + Math.cos(farY * 0.19 + phase * 0.42) * 1.6,
        );
        const fieldB = Math.cos(
          Math.sqrt(dx * dx + dy * dy) * 2.15 - phase * 1.15 + Math.sin(farX * 0.05) * 0.9,
        );
        const combined = (fieldA * 0.55 + fieldB * 0.45 + 1) * 0.5;
        const n = cellNoise(Math.floor(farX), Math.floor(farY));

        if (n > 0.992 && !inCopyPocket) {
          const twinkle = Math.sin(phase * 2.2 + n * 52);
          line += twinkle > 0.25 ? '+' : '*';
        } else if (inCopyPocket) {
          line += combined > 0.86 && (x + y) % 3 === 0 ? '.' : ' ';
        } else if (combined > 0.65) {
          const mapped = Math.min(
            FIELD_RAMP.length - 1,
            Math.floor(((combined - 0.65) / 0.35) * FIELD_RAMP.length),
          );
          line += FIELD_RAMP[mapped];
        } else if (n > 0.976) {
          line += '.';
        } else {
          line += ' ';
        }
      } else if (options.zone === 'kuiper') {
        // Horizontal 2.5D multi-layer starfield drifting opposite to Lab track scroll
        const nearX = Math.floor(x + lateralDrift * 0.55 + px * 4.5);
        const farX = Math.floor(x + lateralDrift * 0.18 + px * 1.6);
        const nNear = cellNoise(nearX, y * 2);
        const nFar = cellNoise(farX, y);
        const isEdgeBand = ny < 0.14 || ny > 0.86 || nx < 0.06 || nx > 0.94;
        if (nNear > (isEdgeBand ? 0.978 : 0.994)) {
          line += speed > 0.6 ? '-' : '+';
        } else if (nFar > (isEdgeBand ? 0.968 : 0.99)) {
          line += '.';
        } else {
          line += ' ';
        }
      } else if (options.zone === 'gravity') {
        // Ultra-calm architectural gravity coordinate ticks around perimeter
        const gx = Math.floor(x + px * 2);
        const gy = Math.floor(y + py * 1.4);
        const isPerimeter = nx < 0.08 || nx > 0.92;
        if (isPerimeter && gx % 10 === 0 && gy % 5 === 0) {
          line += '+';
        } else if (isPerimeter && cellNoise(gx, gy) > 0.985) {
          line += '.';
        } else {
          line += ' ';
        }
      } else {
        // Systems Subspace Core & Signal open space: sparse perimeter stars so content stays razor sharp
        const isPerimeter = nx < 0.1 || nx > 0.9 || ny < 0.12 || ny > 0.88;
        const farX = Math.floor(x + px * 2.4);
        const farY = Math.floor(y + py * 1.6);
        const n = cellNoise(farX, farY);
        if (isPerimeter && n > 0.982) {
          line += Math.sin(phase * 1.8 + n * 40) > 0.3 ? '+' : '.';
        } else if (!isPerimeter && n > 0.9965) {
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

/**
 * Renders a compact radial 2.5D ASCII wormhole vortex for page-to-page jumps (#ascii-curtain).
 */
export function renderRadialJumpFrame(options: RadialJumpOptions): string {
  const cols = Math.max(20, Math.floor(options.cols));
  const rows = Math.max(10, Math.floor(options.rows));
  const p = clamp01(options.progress);
  const phase = Number.isFinite(options.phase) ? options.phase : 0;
  const cx = cols * 0.5;
  const cy = rows * 0.5;
  const maxR = Math.hypot(cx * 0.5, cy);

  // 'in' pulls rings tightly inward toward singularity; 'out' bursts rings open from center
  const aperture =
    options.direction === 'in'
      ? Math.max(0.8, maxR * (1 - p * 0.82))
      : Math.max(0.8, maxR * (0.12 + p * 1.05));

  const travel = options.direction === 'in' ? p * 8.5 + phase : -p * 7.5 + phase;
  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      const dx = (x - cx) * 0.5;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const theta = Math.atan2(dy, dx);

      // Clear central typography lane so route path & rail remain legible
      const inCenterBand = Math.abs(y - cy) < 2.5 && Math.abs(x - cx) < cols * 0.34;
      if (inCenterBand) {
        line += ' ';
        continue;
      }

      const ringDist = Math.abs(r - aperture);
      if (ringDist < 1.35) {
        line += ringDist < 0.55 ? '#' : '*';
        continue;
      }

      const tunnelZ = 12.0 / (r + 1.0) + travel;
      const wave = Math.cos(tunnelZ * 2.1 + Math.sin(theta * 6) * 0.8);
      const streak = Math.sin(theta * 14 + tunnelZ * 0.6);
      const energy = (wave * 0.55 + streak * 0.45 + 1) * 0.5;

      if (energy > 0.56) {
        const idx = Math.min(
          WORMHOLE_RAMP.length - 1,
          Math.max(1, Math.floor(((energy - 0.56) / 0.44) * WORMHOLE_RAMP.length)),
        );
        line += WORMHOLE_RAMP[idx];
      } else {
        line += ' ';
      }
    }
    lines[y] = line;
  }

  return lines.join('\n');
}
