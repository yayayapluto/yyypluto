import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';
import { getWarpState, subscribeWarpState } from './warp-state';

const AUDIO_STORAGE_KEY = 'pluto-audio';

const SOUND_ON_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9.5 9.5 0 0 1 0 13.6"/></svg>';
const SOUND_OFF_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let droneFilter: BiquadFilterNode | null = null;
let droneGain: GainNode | null = null;
let noiseFilter: BiquadFilterNode | null = null;
let noiseGain: GainNode | null = null;

let userEnabled = false;
let audioGraphReady = false;
let initialized = false;

function isReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canOutputAudio(): boolean {
  return userEnabled && !document.hidden && isGlobalMotionActive() && !isReducedMotion();
}

function createNoiseBuffer(audioCtx: AudioContext): AudioBuffer {
  const sampleRate = audioCtx.sampleRate;
  const length = sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Soft pink-weighted noise for warm deep-space warp air
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.05) * 2.2));
  }
  return buffer;
}

function ensureAudioGraph(): boolean {
  if (audioGraphReady && ctx) {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxCtor) return false;

  try {
    ctx = new AudioCtxCtor();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    // 1. Warm Orbit Sub-Drone (55 Hz sine + 82.41 Hz detuned triangle -> lowpass)
    droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 170;
    droneFilter.Q.value = 1.1;

    droneGain = ctx.createGain();
    droneGain.gain.value = 0.036;

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 55;

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 82.41;

    const oscBGain = ctx.createGain();
    oscBGain.gain.value = 0.28;

    oscA.connect(droneFilter);
    oscB.connect(oscBGain);
    oscBGain.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);

    oscA.start();
    oscB.start();

    // 2. Scroll-Velocity Warp Whoosh (looped pink noise -> bandpass)
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(ctx);
    noiseSource.loop = true;

    noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 240;
    noiseFilter.Q.value = 1.65;

    noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    audioGraphReady = true;
    return true;
  } catch {
    return false;
  }
}

function applyAudioModulation(): void {
  if (!ctx || !masterGain || !droneFilter || !noiseFilter || !noiseGain) return;
  const now = ctx.currentTime;
  const active = canOutputAudio();

  masterGain.gain.setTargetAtTime(active ? 1 : 0, now, 0.09);
  if (!active) return;

  const warp = getWarpState();
  const speed = Math.min(4, Math.abs(warp.velocity));
  const wormhole = Math.max(warp.wormholeWeight, warp.microBurst * 0.85);

  // Open drone filter gently as you dive into Pluto's wormhole
  const targetDroneFreq = 155 + wormhole * 340 + speed * 42;
  droneFilter.frequency.setTargetAtTime(targetDroneFreq, now, 0.14);

  // Modulate warp whoosh by scroll velocity & wormhole intensity
  const whooshLevel = Math.min(0.068, speed * 0.015 + wormhole * 0.018 + warp.microBurst * 0.032);
  const whooshFreq = 210 + wormhole * 360 + speed * 140;
  noiseGain.gain.setTargetAtTime(whooshLevel, now, 0.08);
  noiseFilter.frequency.setTargetAtTime(whooshFreq, now, 0.1);
}

export function syncAudioButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-audio-toggle]');
  const soundSep = document.getElementById('pluto-sound-sep');
  if (soundSep) soundSep.hidden = false;

  buttons.forEach((btn) => {
    btn.hidden = false;
    btn.setAttribute('aria-pressed', userEnabled ? 'true' : 'false');
    const icon = btn.querySelector<HTMLElement>('[data-audio-icon]');
    const label = btn.querySelector<HTMLElement>('[data-audio-label]');
    if (icon) icon.innerHTML = userEnabled ? SOUND_ON_SVG : SOUND_OFF_SVG;
    if (label) {
      label.textContent = userEnabled ? 'Sound: On' : 'Sound: Off';
      btn.removeAttribute('aria-label');
    } else {
      btn.setAttribute(
        'aria-label',
        userEnabled ? 'Mute ambient space audio' : 'Enable ambient space audio',
      );
    }
  });
}

export function playTelemetryClick(freq = 760): void {
  if (!canOutputAudio() || !ctx || !masterGain) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.022);

  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.03);
}

export function playPulseSonar(): void {
  if (!canOutputAudio() || !ctx || !masterGain) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(210, now + 0.42);

  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.46);
}

export function playWarpJump(direction: 'in' | 'out'): void {
  if (!canOutputAudio() || !ctx || !masterGain) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  filter.type = 'lowpass';
  filter.Q.value = 3.2;

  if (direction === 'in') {
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.34);
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.34);
  } else {
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.38);
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.38);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.042, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.42);
}

export function toggleWarpAudio(): boolean {
  userEnabled = !userEnabled;
  try {
    sessionStorage.setItem(AUDIO_STORAGE_KEY, userEnabled ? 'on' : 'off');
  } catch {
    // ignore restricted storage
  }

  if (userEnabled && ensureAudioGraph()) {
    applyAudioModulation();
    playTelemetryClick(920);
  } else {
    applyAudioModulation();
  }
  syncAudioButtons();
  return userEnabled;
}

export function initWarpAudio(): void {
  if (initialized) {
    syncAudioButtons();
    return;
  }
  initialized = true;
  initGlobalMotion();

  // Restore session preference only after a real user gesture unlocks Web Audio
  let wantedOn = false;
  try {
    wantedOn = sessionStorage.getItem(AUDIO_STORAGE_KEY) === 'on';
  } catch {
    wantedOn = false;
  }
  userEnabled = wantedOn;
  syncAudioButtons();

  if (wantedOn) {
    const unlockOnce = () => {
      if (userEnabled && ensureAudioGraph()) {
        applyAudioModulation();
      }
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
  }

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>('[data-audio-toggle]');
    if (btn) {
      toggleWarpAudio();
    }
  });

  subscribeWarpState(() => {
    applyAudioModulation();
  });

  subscribeGlobalMotion(() => {
    applyAudioModulation();
  });

  document.addEventListener('visibilitychange', () => {
    applyAudioModulation();
  });
}

initWarpAudio();
