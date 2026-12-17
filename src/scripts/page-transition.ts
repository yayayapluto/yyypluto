import gsap from 'gsap';
import { renderSignalDivider, scrambleAscii } from '../lib/pluto-ascii';
import { initGlobalMotion, isGlobalMotionActive } from './motion-state';

const TRANSIT_KEY = 'pluto-transit';

function initPageTransition(): void {
  initGlobalMotion();

  const curtain = document.getElementById('ascii-curtain');
  const routeEl = document.getElementById('ascii-curtain-route');
  const railEl = document.getElementById('ascii-curtain-rail');
  if (!curtain) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  function hideCurtain(): void {
    delete root.dataset.transit;
    gsap.set(curtain, { autoAlpha: 0, yPercent: 100 });
  }

  let pendingRoute = '';
  try {
    pendingRoute = sessionStorage.getItem(TRANSIT_KEY) || '';
    sessionStorage.removeItem(TRANSIT_KEY);
  } catch {
    pendingRoute = '';
  }

  if (root.dataset.transit === 'enter' || pendingRoute) {
    const label = pendingRoute || window.location.pathname || '/';
    if (routeEl) routeEl.textContent = label;
    if (railEl) railEl.textContent = renderSignalDivider(72, 18);

    if (reducedMotion) {
      hideCurtain();
    } else {
      gsap.set(curtain, { autoAlpha: 1, yPercent: 0 });
      const obj = { p: 0 };
      gsap.to(obj, {
        p: 1,
        duration: 0.48,
        ease: 'power2.out',
        onUpdate: () => {
          if (routeEl) routeEl.textContent = scrambleAscii(label, obj.p, 11);
          if (railEl) railEl.textContent = renderSignalDivider(72, Math.floor(18 + obj.p * 32));
        },
        onComplete: () => {
          if (routeEl) routeEl.textContent = label;
        },
      });
      gsap.to(curtain, {
        yPercent: -100,
        duration: 0.88,
        delay: 0.28,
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

    const targetLabel = url.pathname || '/';
    if (routeEl) routeEl.textContent = targetLabel;
    try {
      sessionStorage.setItem(TRANSIT_KEY, url.pathname);
    } catch {
      // ignore restricted storage
    }

    const railState = { t: 0 };
    gsap.to(railState, {
      t: 48,
      duration: 0.72,
      ease: 'none',
      onUpdate: () => {
        if (routeEl) routeEl.textContent = scrambleAscii(targetLabel, railState.t / 48, 5);
        if (railEl) railEl.textContent = renderSignalDivider(72, Math.floor(railState.t));
      },
      onComplete: () => {
        if (routeEl) routeEl.textContent = targetLabel;
      },
    });

    const tl = gsap.timeline({
      onComplete: () => {
        window.location.href = url.toString();
      },
    });

    tl.fromTo(
      curtain,
      { autoAlpha: 1, yPercent: 100 },
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.68,
        ease: 'expo.inOut',
      },
    ).to(curtain, { duration: 0.22 });
  });
}

initPageTransition();
