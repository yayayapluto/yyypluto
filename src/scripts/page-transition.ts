import gsap from 'gsap';
import { renderSignalDivider, scrambleAscii } from '../lib/pluto-ascii';
import { renderRadialJumpFrame } from '../lib/pluto-warp';
import { initGlobalMotion, isGlobalMotionActive } from './motion-state';
import { playWarpJump } from './warp-audio';

const TRANSIT_KEY = 'pluto-transit';

function computeVortexDims(): { cols: number; rows: number } {
  const cols = Math.max(44, Math.min(130, Math.floor(window.innerWidth / 8.5)));
  const rows = Math.max(18, Math.min(44, Math.floor(window.innerHeight / 16)));
  return { cols, rows };
}

function initPageTransition(): void {
  initGlobalMotion();

  const curtain = document.getElementById('ascii-curtain');
  const routeEl = document.getElementById('ascii-curtain-route');
  const railEl = document.getElementById('ascii-curtain-rail');
  const vortexEl = document.getElementById('ascii-curtain-vortex');
  if (!curtain) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  function hideCurtain(): void {
    delete root.dataset.transit;
    gsap.set(curtain, { autoAlpha: 0, scale: 1, yPercent: 0 });
    if (vortexEl) vortexEl.textContent = '';
  }

  let pendingRoute = '';
  try {
    pendingRoute = sessionStorage.getItem(TRANSIT_KEY) || '';
    sessionStorage.removeItem(TRANSIT_KEY);
  } catch {
    pendingRoute = '';
  }

  if (root.dataset.transit === 'enter' || pendingRoute) {
    const label = `[ WARP // -> ${(pendingRoute || window.location.pathname || '/').toUpperCase()} ]`;
    if (routeEl) routeEl.textContent = label;
    if (railEl) railEl.textContent = renderSignalDivider(64, 18);

    if (reducedMotion) {
      hideCurtain();
    } else {
      const dims = computeVortexDims();
      gsap.set(curtain, { autoAlpha: 1, scale: 1, yPercent: 0 });
      playWarpJump('out');

      const obj = { p: 0 };
      gsap.to(obj, {
        p: 1,
        duration: 0.56,
        ease: 'power2.out',
        onUpdate: () => {
          if (routeEl) routeEl.textContent = scrambleAscii(label, obj.p, 11);
          if (railEl) railEl.textContent = renderSignalDivider(64, Math.floor(18 + obj.p * 32));
          if (vortexEl) {
            vortexEl.textContent = renderRadialJumpFrame({
              cols: dims.cols,
              rows: dims.rows,
              progress: obj.p,
              phase: obj.p * 3.2,
              direction: 'out',
            });
          }
        },
        onComplete: () => {
          if (routeEl) routeEl.textContent = label;
        },
      });

      gsap.to(curtain, {
        autoAlpha: 0,
        scale: 1.09,
        duration: 0.52,
        delay: 0.18,
        ease: 'expo.inOut',
        onComplete: hideCurtain,
      });
    }
  } else {
    hideCurtain();
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      hideCurtain();
    }
  });

  let navigating = false;
  document.addEventListener('click', (event) => {
    if (navigating || reducedMotion || !isGlobalMotionActive()) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const link = target?.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    const rawHref = link.getAttribute('href') || '';
    if (rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('#')) {
      return;
    }

    let url: URL;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.hash) return;
    if (url.pathname === window.location.pathname && !url.hash) return;

    event.preventDefault();
    navigating = true;

    const targetLabel = `[ WARP // -> ${(url.pathname || '/').toUpperCase()} ]`;
    if (routeEl) routeEl.textContent = targetLabel;
    try {
      sessionStorage.setItem(TRANSIT_KEY, url.pathname);
    } catch {
      // ignore restricted storage
    }

    playWarpJump('in');
    const dims = computeVortexDims();

    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      duration: 0.44,
      ease: 'power2.in',
      onUpdate: () => {
        if (routeEl) routeEl.textContent = scrambleAscii(targetLabel, state.p, 5);
        if (railEl) railEl.textContent = renderSignalDivider(64, Math.floor(state.p * 42));
        if (vortexEl) {
          vortexEl.textContent = renderRadialJumpFrame({
            cols: dims.cols,
            rows: dims.rows,
            progress: state.p,
            phase: state.p * 3.8,
            direction: 'in',
          });
        }
      },
      onComplete: () => {
        if (routeEl) routeEl.textContent = targetLabel;
      },
    });

    gsap
      .timeline({
        onComplete: () => {
          window.location.href = url.toString();
        },
      })
      .fromTo(
        curtain,
        { autoAlpha: 0, scale: 1.07, yPercent: 0 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.36,
          ease: 'expo.out',
        },
      )
      .to(curtain, { duration: 0.12 });
  });
}

initPageTransition();
