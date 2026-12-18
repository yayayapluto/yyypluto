/**
 * Pure 7-bit printable ASCII full-screen 2.5D Pluto -> Polar Wormhole -> Subspace -> Kuiper -> Gravity -> Signal engine.
 * Flicker-free: uses monotonically integrated tunnelOffset (never phase * velocity) and continuous floating-point parallax.
 */

import { clampPointer, type ShockwavePulse } from './pluto-ascii';

export type WarpZone = 'orbit' | 'wormhole' | 'systems' | 'kuiper' | 'gravity' | 'signal';

export interface WarpFrameOptions {
  cols: number;
  rows: number;
  phase: number;
  /** Monotonically integrated wormhole travel offset (prevents velocity-change strobe/flicker) */
  tunnelOffset?: number;
  /** 0 = pure Hero Orbit, 0..1 = Dive into Pluto through Wormhole */
  diveProgress: number;
  /** 0..1 intensity of polar wormhole tunnel */
  wormholeWeight: number;
  /** 0..1 smooth polarity blend from theme ground to Obsidian Void */
  voidMix?: number;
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

export interface CompactWormholeOptions {
  cols: number;
  rows: number;
  phase: number;
  pointerX?: number;
  pointerY?: number;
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
const GRAVITY_RAMP = ' .,-:=+';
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

/** Smooth cubic Hermite interpolation */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

/**
 * Computes continuous [0..1] Obsidian Void polarity mix across scroll progress.
 */
export function computeVoidMix(progress: number): number {
  const p = clamp01(progress);
  if (p <= 0.11 || p >= 0.64) return 0;
  if (p < 0.19) return smoothstep(0.11, 0.19, p);
  if (p <= 0.56) return 1;
  return 1 - smoothstep(0.56, 0.64, p);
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
  } else if (p < 0.25) {
    zone = 'wormhole';
    chapterLabel = 'CH.01 // WORMHOLE';
    const local = (p - 0.13) / 0.12;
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
 * Formats a compact 7-bit ASCII depth progress rail (e.g. "[====>.......]").
 */
export function renderDepthRail(progress: number, width = 16): string {
  const p = clamp01(progress);
  const len = Math.max(6, Math.floor(width));
  const pos = Math.min(len - 1, Math.floor(p * len));
  let inner = '';
  for (let i = 0; i < len; i += 1) {
    if (i < pos) inner += '=';
    else if (i === pos) inner += '>';
    else inner += '.';
  }
  return `[${inner}]`;
}

/**
 * Renders a flicker-free full-screen 7-bit ASCII frame across 100% of the viewport in every chapter.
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

  const wormholeWeight = clamp01(Math.max(options.wormholeWeight, microBurst * 0.9));
  const plutoVisible = options.zone === 'orbit' || (options.zone === 'wormhole' && dive < 0.9);

  // Mid-plane Pluto center glides from hero right (0.68, 0.44) into dead-center (0.50, 0.50) during dive
  const diveCenterEase = smoothstep(0.02, 0.56, dive);
  const baseCxRatio = 0.68 + (0.5 - 0.68) * diveCenterEase;
  const baseCyRatio = 0.44 + (0.5 - 0.44) * diveCenterEase;
  const cx = cols * baseCxRatio + px * (cols * 0.042);
  const cy = rows * baseCyRatio + py * (rows * 0.048);

  // 2.5D Pluto sphere expansion during dive into Tombaugh Regio portal
  const zoomScale = 1 + diveCenterEase * 2.95;
  const baseRy = Math.min(rows * 0.36, cols * 0.148);
  const ry = baseRy * zoomScale;
  const rx = ry * 2.02;

  // Inner event-horizon aperture opening inside Pluto as dive passes 0.18
  const portalAperture = smoothstep(0.18, 0.76, dive);

  // 3D tilted Charon orbital ring (flattens into circular portal gate during dive)
  const tilt = -0.3 * (1 - diveCenterEase * 0.78);
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const orbitRx = rx * (1.72 - diveCenterEase * 0.22);
  const orbitRy = ry * (0.64 + diveCenterEase * 0.5);
  const outerRx = rx * 2.35;
  const outerRy = ry * (0.94 + diveCenterEase * 0.44);

  const moonAngle = phase * 0.85 + dive * 2.2;
  const rawMoonX = Math.cos(moonAngle) * orbitRx;
  const rawMoonY = Math.sin(moonAngle) * orbitRy;
  const moonX = cx + rawMoonX * cosT - rawMoonY * sinT;
  const moonY = cy + rawMoonX * sinT + rawMoonY * cosT;
  const moonInFront = Math.sin(moonAngle) >= 0;

  const beaconAngle = -phase * 0.48 + 2.1;
  const rawBX = Math.cos(beaconAngle) * outerRx;
  const rawBY = Math.sin(beaconAngle) * outerRy;
  const beaconX = cx + rawBX * cosT - rawBY * sinT;
  const beaconY = cy + rawBX * sinT + rawBY * cosT;

  // Monotonically integrated wormhole travel (NEVER phase * speed -> zero strobe/reversal flicker!)
  const vanishBaseX = options.zone === 'systems' ? 0.54 : 0.5;
  const vanishX = cols * (vanishBaseX + px * 0.065);
  const vanishY = rows * (0.5 + py * 0.065);
  const baseTunnelOffset =
    typeof options.tunnelOffset === 'number' && Number.isFinite(options.tunnelOffset)
      ? options.tunnelOffset
      : phase * 2.2;
  const tunnelTravel = baseTunnelOffset + dive * 10.0;
  const holeRadius = Math.max(
    1.8,
    Math.min(rows, cols * 0.5) * (options.zone === 'systems' ? 0.08 : 0.11),
  );
  const maxR = Math.hypot(cols * 0.28, rows * 0.52) || 1;

  // Deep-space Signal radar origin
  const radarCx = cols * (0.5 + px * 0.035);
  const radarCy = rows * (0.56 + py * 0.035);

  const lines: string[] = new Array(rows);

  for (let y = 0; y < rows; y += 1) {
    let line = '';
    const ny = y / rows;

    for (let x = 0; x < cols; x += 1) {
      const nx = x / cols;

      // Layer 3 (Near-plane): Expanding click shockwave ring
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

      // Compute 2.5D wormhole polar coordinates with smooth continuous pointer bend
      const rawDx = (x - vanishX) * 0.5;
      const rawDy = y - vanishY;
      const rawR = Math.hypot(rawDx, rawDy);
      const depthNorm = clamp01(rawR / maxR);

      const bendX = px * depthNorm * 4.5;
      const bendY = py * depthNorm * 2.8;
      const wdx = rawDx - bendX;
      const wdy = rawDy - bendY;
      const wr = Math.hypot(wdx, wdy);
      const wTheta = Math.atan2(wdy, wdx);

      // Layer 3 (Near-plane): Smooth continuous radial hyperspace streaks
      const streakEnergy = wormholeWeight * 0.9 + microBurst * 0.95;
      if (
        streakEnergy > 0.36 &&
        wr > holeRadius * 1.55 &&
        (options.zone === 'wormhole' || options.zone === 'systems' || microBurst > 0.22)
      ) {
        const raySlot = Math.floor(((wTheta + Math.PI) / (Math.PI * 2)) * 28);
        const raySeed = cellNoise(raySlot, 19.7);
        const rayDist = (wr * 0.4 - tunnelTravel * (0.75 + raySeed * 0.45)) % 8.0;
        const wrappedDist = ((rayDist % 8.0) + 8.0) % 8.0;
        const threshold = options.zone === 'systems' ? 0.76 : 0.66;
        if (raySeed > threshold && wrappedDist < 0.72 * Math.min(1.3, streakEnergy)) {
          const absCos = Math.abs(Math.cos(wTheta));
          const absSin = Math.abs(Math.sin(wTheta));
          if (absCos > 0.84) line += '-';
          else if (absSin > 0.84) line += '|';
          else line += wdx * wdy >= 0 ? '\\' : '/';
          continue;
        }
      }

      // Layer 2A: Full-Screen Polar 2.5D Wormhole Tunnel (Event Horizon, Pluto aperture, and Subspace Core)
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const r2 = dx * dx + dy * dy;
      const insidePortalAperture =
        portalAperture > 0.04 && r2 < portalAperture * portalAperture * 0.92;

      const isSubspaceChamber = options.zone === 'systems';
      const effectiveTunnelWeight = isSubspaceChamber
        ? Math.max(0.74, wormholeWeight, microBurst * 0.95)
        : wormholeWeight;

      if (
        effectiveTunnelWeight > 0.08 &&
        (options.zone === 'wormhole' ||
          isSubspaceChamber ||
          insidePortalAperture ||
          (options.zone === 'orbit' && dive > 0.42) ||
          microBurst > 0.22)
      ) {
        if (wr < holeRadius) {
          line += ' ';
          continue;
        }

        const chamberSpeed = isSubspaceChamber ? 0.24 : 0.44;
        const tunnelZ = 15.5 / (wr + 1.1) + tunnelTravel * chamberSpeed;
        // Smooth constant twist (no instantaneous velocity multiplier!)
        const twist = wTheta + Math.sin(tunnelZ * 0.5) * 0.52;
        const ribs = Math.sin(twist * 8.0 + phase * (isSubspaceChamber ? 0.5 : 1.1));
        const rings = Math.cos(tunnelZ * 2.1 - phase * (isSubspaceChamber ? 0.65 : 1.4));
        const horizonRim = Math.exp(-Math.pow((wr - holeRadius * 1.45) / 2.2, 2));

        let signal = (ribs * 0.42 + rings * 0.58 + 1) * 0.5;
        signal = signal * effectiveTunnelWeight + horizonRim * 0.5 * wormholeWeight;

        const depthCue = 0.34 + 0.66 * depthNorm;
        signal *= depthCue;

        if (options.zone === 'wormhole') {
          const titleEye = Math.hypot((nx - 0.5) / 0.26, (ny - 0.5) / 0.2);
          signal *= 0.3 + 0.7 * smoothstep(0.45, 1.15, titleEye);
        }

        const minCutoff = isSubspaceChamber ? 0.23 : 0.21;
        if (signal > minCutoff) {
          const rampIdx = Math.min(
            WORMHOLE_RAMP.length - 1,
            Math.max(1, Math.floor(signal * WORMHOLE_RAMP.length)),
          );
          line += WORMHOLE_RAMP[rampIdx];
          continue;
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
          line += (x + y) % 3 === 0 ? '=' : '-';
          continue;
        }

        if (r2 <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - r2));
          const lon = Math.atan2(dx, z) + phase * 0.42 + dive * 1.1;
          const lat = Math.asin(Math.max(-1, Math.min(1, dy)));

          const wrappedLon =
            ((((lon + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
          const hx = wrappedLon * 1.45;
          const hy = -(lat + 0.05) * 1.85;
          const heartEq = Math.pow(hx * hx + hy * hy - 0.22, 3) - hx * hx * hy * hy * hy;
          const heartBoost = heartEq < 0 ? 0.28 : 0;

          const rimDelta = Math.abs(Math.sqrt(r2) - portalAperture * 0.96);
          const apertureRimBoost = portalAperture > 0.05 && rimDelta < 0.14 ? 0.44 : 0;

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
          line += (x + y) % 2 === 0 ? '=' : '.';
          continue;
        }

        const ou = (ox * cosT + oy * sinT) / outerRx;
        const ov = (-ox * sinT + oy * cosT) / outerRy;
        const outerDist = Math.abs(Math.sqrt(ou * ou + ov * ov) - 1);
        if (outerDist < 0.042 && x % 2 === 0) {
          line += ':';
          continue;
        }

        // Pointer liquid wake ripple in Hero Orbit
        if (hasPointerGrid && options.zone === 'orbit') {
          const pdx = (x - (options.pointerGridX as number)) * 0.52;
          const pdy = y - (options.pointerGridY as number);
          const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pdist < 6.0) {
            const ripple = Math.sin(pdist * 1.4 - phase * 4.5);
            if (pdist < 2.0) {
              line += ripple > 0 ? '+' : 'x';
              continue;
            }
            if (ripple > 0.25) {
              line += pdist < 3.8 ? '/' : ':';
              continue;
            }
          }
        }
      }

      // Layer 1 (Far-plane): Smooth, flicker-free full-screen living ASCII worlds
      // Stars stay anchored to integer (x, y) so mouse movement NEVER causes random noise strobe!
      if (options.zone === 'orbit') {
        const copyDist = Math.hypot((nx - 0.22) / 0.26, (ny - 0.74) / 0.3);
        const copyAtten = dive > 0.35 ? 1 : 0.22 + 0.78 * smoothstep(0.55, 1.15, copyDist);
        const farX = x + px * 2.0;
        const farY = y + py * 1.3;
        const fieldA = Math.sin(
          farX * 0.085 - phase * 0.78 + Math.cos(farY * 0.19 + phase * 0.38) * 1.6,
        );
        const fieldB = Math.cos(
          Math.sqrt(dx * dx + dy * dy) * 2.15 - phase * 0.95 + Math.sin(farX * 0.05) * 0.9,
        );
        const combined = (fieldA * 0.55 + fieldB * 0.45 + 1) * 0.5;
        const n = cellNoise(x, y);

        if (n > 0.993 && copyAtten > 0.45) {
          const twinkle = Math.sin(phase * 1.4 + n * 52);
          line += twinkle > 0.3 ? '+' : '*';
        } else if (combined * copyAtten > 0.63) {
          const mapped = Math.min(
            FIELD_RAMP.length - 1,
            Math.floor(((combined * copyAtten - 0.63) / 0.37) * FIELD_RAMP.length),
          );
          line += FIELD_RAMP[mapped];
        } else if (n > 0.978) {
          line += '.';
        } else {
          line += ' ';
        }
      } else if (options.zone === 'kuiper') {
        // Full-screen 3-layer horizontal parallax Kuiper belt (no pointer integer jitter!)
        const nearX = Math.floor(x + lateralDrift * 0.75 + phase * 1.2);
        const midX = Math.floor(x + lateralDrift * 0.35 + phase * 0.5);
        const farX = Math.floor(x + lateralDrift * 0.14);
        const nNear = cellNoise(nearX, y * 2 + 3);
        const nMid = cellNoise(midX, y + 11);
        const nFar = cellNoise(farX, y);
        const beltA = Math.sin(nx * 8.5 + lateralDrift * 0.035 + phase * 0.45) * 0.07;
        const beltB = Math.cos(nx * 6.0 - lateralDrift * 0.025 + phase * 0.35) * 0.06;
        const onOrbitalRibbon =
          Math.abs(ny - (0.18 + beltA)) < 0.02 ||
          Math.abs(ny - (0.52 + beltB)) < 0.016 ||
          Math.abs(ny - (0.86 - beltA)) < 0.02;

        if (onOrbitalRibbon && (x + Math.floor(lateralDrift * 0.45)) % 3 === 0) {
          line += speed > 0.6 ? '=' : '-';
        } else if (nNear > 0.979) {
          line += nNear > 0.992 ? '*' : '+';
        } else if (nMid > 0.964) {
          line += ':';
        } else if (nFar > 0.948) {
          line += '.';
        } else {
          line += ' ';
        }
      } else if (options.zone === 'gravity') {
        // Full-screen smooth topographic gravity contour waves (anchored markers -> zero jitter)
        const pPullX = (nx - (0.5 + px * 0.3)) * 2.2;
        const pPullY = (ny - (0.5 + py * 0.3)) * 1.8;
        const pDist = Math.hypot(pPullX, pPullY);
        const lens = Math.exp(-pDist * pDist * 1.35) * 1.5;

        const wave =
          Math.sin(nx * 10.5 + Math.cos(ny * 7.2 + phase * 0.32) * 1.45 + lens - phase * 0.28) *
            0.55 +
          Math.cos(ny * 9.5 - nx * 4.5 + phase * 0.22 + lens * 0.8) * 0.45;
        const contour = Math.abs(Math.sin(wave * 3.0));

        if (x % 16 === 0 && y % 7 === 0) {
          line += '+';
        } else if (contour > 0.8) {
          const strength = clamp01((contour - 0.8) / 0.2);
          const idx = Math.min(
            GRAVITY_RAMP.length - 1,
            Math.max(1, Math.floor(strength * GRAVITY_RAMP.length)),
          );
          line += GRAVITY_RAMP[idx];
        } else if (cellNoise(x, y) > 0.988) {
          line += '.';
        } else {
          line += ' ';
        }
      } else if (options.zone === 'signal') {
        // Full-screen smooth pulsing concentric radar rings + anchored twinkling stars
        const rdx = (x - radarCx) * 0.5;
        const rdy = y - radarCy;
        const rr = Math.hypot(rdx, rdy);
        const radarWave = Math.sin(rr * 0.58 - phase * 1.15);
        const radarEnvelope = Math.exp(-rr * 0.026) * smoothstep(1.8, 6.0, rr);
        const n = cellNoise(x, y);

        if (radarWave > 0.8 && radarEnvelope > 0.2) {
          line += radarWave > 0.93 ? '+' : (x + y) % 2 === 0 ? ':' : '.';
        } else if (n > 0.985) {
          const twinkle = Math.sin(phase * 1.4 + n * 48);
          line += twinkle > 0.45 ? '*' : twinkle > -0.1 ? '+' : '.';
        } else {
          line += ' ';
        }
      } else {
        // Anchored subtle deep-space sparks
        const n = cellNoise(x, y);
        if (n > 0.985) {
          line += Math.sin(phase * 1.2 + n * 40) > 0.35 ? '+' : '.';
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
 * Renders a lightweight, crisp 7-bit ASCII polar wormhole portal for mobile & tablet (<1024px).
 */
export function renderCompactWormholeFrame(options: CompactWormholeOptions): string {
  const cols = Math.max(24, Math.floor(options.cols));
  const rows = Math.max(10, Math.floor(options.rows));
  const phase = Number.isFinite(options.phase) ? options.phase : 0;
  const px = clampPointer(options.pointerX ?? 0);
  const py = clampPointer(options.pointerY ?? 0);

  const cx = cols * (0.5 + px * 0.05);
  const cy = rows * (0.5 + py * 0.05);
  const maxR = Math.hypot(cols * 0.25, rows * 0.5) || 1;
  const holeR = Math.max(1.6, Math.min(rows * 0.22, cols * 0.08));

  const lines: string[] = new Array(rows);
  for (let y = 0; y < rows; y += 1) {
    let line = '';
    for (let x = 0; x < cols; x += 1) {
      const dx = (x - cx) * 0.5;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const theta = Math.atan2(dy, dx);

      if (r < holeR) {
        line += ' ';
        continue;
      }

      const tunnelZ = 10.5 / (r + 1.0) + phase * 1.55;
      const twist = theta + Math.sin(tunnelZ * 0.55) * 0.55;
      const ribs = Math.sin(twist * 7.0 + phase * 1.1);
      const rings = Math.cos(tunnelZ * 2.0 - phase * 1.6);
      const rim = Math.exp(-Math.pow((r - holeR * 1.35) / 1.7, 2));

      const signal =
        ((ribs * 0.42 + rings * 0.58 + 1) * 0.5 + rim * 0.5) * (0.42 + 0.58 * (r / maxR));
      if (signal > 0.26) {
        const idx = Math.min(
          WORMHOLE_RAMP.length - 1,
          Math.max(1, Math.floor(signal * WORMHOLE_RAMP.length)),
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
