import type { WarpZone } from '../lib/pluto-warp';

export interface WarpRuntimeState {
  scrollProgress: number;
  diveProgress: number;
  wormholeWeight: number;
  /** 0..1 continuous crossfade between active theme ground (0) and Obsidian Core (1) */
  voidMix: number;
  /** 0 or 1 narrative beat inside Event Horizon */
  wormholeBeat: number;
  velocity: number;
  microBurst: number;
  lateralDrift: number;
  zone: WarpZone;
  coreActive: boolean;
}

type StateListener = (state: WarpRuntimeState) => void;
type PulseListener = (nx: number, ny: number) => void;

const state: WarpRuntimeState = {
  scrollProgress: 0,
  diveProgress: 0,
  wormholeWeight: 0,
  voidMix: 0,
  wormholeBeat: 0,
  velocity: 0,
  microBurst: 0,
  lateralDrift: 0,
  zone: 'orbit',
  coreActive: false,
};

const stateListeners = new Set<StateListener>();
const pulseListeners = new Set<PulseListener>();

export function getWarpState(): Readonly<WarpRuntimeState> {
  return state;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function updateWarpState(patch: Partial<WarpRuntimeState>): void {
  let changed = false;
  let polarityChanged = false;

  if (patch.scrollProgress !== undefined && patch.scrollProgress !== state.scrollProgress) {
    state.scrollProgress = patch.scrollProgress;
    changed = true;
  }
  if (patch.diveProgress !== undefined && patch.diveProgress !== state.diveProgress) {
    state.diveProgress = patch.diveProgress;
    changed = true;
  }
  if (patch.wormholeWeight !== undefined && patch.wormholeWeight !== state.wormholeWeight) {
    state.wormholeWeight = patch.wormholeWeight;
    changed = true;
  }
  if (patch.voidMix !== undefined) {
    const nextMix = clamp01(patch.voidMix);
    if (Math.abs(nextMix - state.voidMix) > 0.002) {
      state.voidMix = nextMix;
      changed = true;
    }
  }
  if (patch.wormholeBeat !== undefined && patch.wormholeBeat !== state.wormholeBeat) {
    state.wormholeBeat = patch.wormholeBeat;
    changed = true;
  }
  if (patch.velocity !== undefined && patch.velocity !== state.velocity) {
    state.velocity = patch.velocity;
    changed = true;
  }
  if (patch.microBurst !== undefined && patch.microBurst !== state.microBurst) {
    state.microBurst = patch.microBurst;
    changed = true;
  }
  if (patch.lateralDrift !== undefined && patch.lateralDrift !== state.lateralDrift) {
    state.lateralDrift = patch.lateralDrift;
    changed = true;
  }
  if (patch.zone !== undefined && patch.zone !== state.zone) {
    state.zone = patch.zone;
    changed = true;
  }
  if (patch.coreActive !== undefined && patch.coreActive !== state.coreActive) {
    state.coreActive = patch.coreActive;
    changed = true;
    polarityChanged = true;
  }

  if (polarityChanged && typeof document !== 'undefined') {
    document.documentElement.classList.toggle('warp-core-active', state.coreActive);
    window.dispatchEvent(
      new CustomEvent('pluto:polaritychange', { detail: { coreActive: state.coreActive } }),
    );
  }

  if (changed) {
    stateListeners.forEach((fn) => fn(state));
  }
}

export function triggerMicroWarp(strength = 0.85): void {
  const clamped = clamp01(strength);
  if (clamped > state.microBurst) {
    state.microBurst = clamped;
    stateListeners.forEach((fn) => fn(state));
  }
}

export function decayMicroWarp(factor = 0.86): void {
  if (state.microBurst <= 0.01) {
    state.microBurst = 0;
    return;
  }
  state.microBurst *= factor;
  if (state.microBurst < 0.015) state.microBurst = 0;
}

export function emitWarpPulse(nx: number, ny: number): void {
  pulseListeners.forEach((fn) => fn(nx, ny));
}

export function subscribeWarpState(cb: StateListener): () => void {
  stateListeners.add(cb);
  return () => stateListeners.delete(cb);
}

export function subscribeWarpPulse(cb: PulseListener): () => void {
  pulseListeners.add(cb);
  return () => pulseListeners.delete(cb);
}
