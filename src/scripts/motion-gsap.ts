import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

function initMotionSystem(): void {
  initGlobalMotion();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Lenis smooth inertial scroll synced with GSAP ticker
  let lenis: Lenis | null = null;
  if (!reducedMotion) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });

    (window as unknown as { __plutoLenis?: Lenis }).__plutoLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    if (!isGlobalMotionActive()) {
      lenis.stop();
    }

    subscribeGlobalMotion(() => {
      if (!lenis) return;
      if (isGlobalMotionActive()) lenis.start();
      else lenis.stop();
    });

    // Smooth anchor jumps on same-page hash links
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!anchor || !lenis || !isGlobalMotionActive()) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const dest = document.querySelector<HTMLElement>(url.hash);
      if (!dest) return;

      event.preventDefault();
      lenis.scrollTo(dest, { offset: -84, duration: 1.05 });
      history.pushState(null, '', url.hash);
    });
  }

  // 2. GSAP ScrollTrigger & entrance choreography (auto-disabled on reduced motion)
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const heroItems = gsap.utils.toArray<HTMLElement>('[data-gsap-hero]');
    if (heroItems.length > 0) {
      gsap.from(heroItems, {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.075,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });
    }

    // Full-bleed hero scroll-linked parallax (keeps hero copy crisp at full opacity)
    const heroStage = document.getElementById('pluto-stage-root');
    const heroCanvasWrap = document.querySelector<HTMLElement>('[data-gsap-hero-canvas]');
    const heroCopy = document.querySelector<HTMLElement>('[data-gsap-hero-copy]');
    if (heroStage && heroCanvasWrap && window.innerWidth >= 1024) {
      gsap.to(heroCanvasWrap, {
        yPercent: 10,
        scale: 1.03,
        ease: 'none',
        scrollTrigger: {
          trigger: heroStage,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
    if (heroStage && heroCopy && window.innerWidth >= 1024) {
      gsap.to(heroCopy, {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: heroStage,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // Section dividers sweep horizontally into view
    gsap.utils.toArray<HTMLElement>('[data-gsap-divider]').forEach((divider) => {
      gsap.from(divider, {
        scaleX: 0.25,
        opacity: 0,
        transformOrigin: 'left center',
        duration: 0.75,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: divider,
          start: 'top bottom-=24',
          once: true,
        },
      });
    });

    // Individual section headings & blocks
    gsap.utils.toArray<HTMLElement>('[data-gsap-fade]').forEach((el) => {
      gsap.from(el, {
        y: 22,
        opacity: 0,
        duration: 0.68,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Staggered groups (Selected Work rows, Lab rows, Capabilities, Timeline, How-It-Works)
    gsap.utils.toArray<HTMLElement>('[data-gsap-stagger]').forEach((group) => {
      const children = Array.from(group.children) as HTMLElement[];
      if (children.length === 0) return;
      gsap.from(children, {
        y: 20,
        opacity: 0,
        duration: 0.62,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Dark architecture panels & Now card rise smoothly
    gsap.utils.toArray<HTMLElement>('[data-gsap-panel]').forEach((panel) => {
      gsap.from(panel, {
        y: 22,
        scale: 0.98,
        opacity: 0,
        duration: 0.72,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: panel,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Footer ASCII banner entrance triggered by footer container so bottom-of-page always reveals
    const bannerWrap = document.querySelector<HTMLElement>('[data-gsap-banner]');
    if (bannerWrap) {
      gsap.from(bannerWrap, {
        y: 18,
        opacity: 0,
        duration: 0.78,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: bannerWrap.closest('footer') || bannerWrap,
          start: 'top bottom-=16',
          once: true,
        },
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  });

  // 3. Magnetic micro-pull on buttons & icon controls (desktop fine pointer only)
  if (!reducedMotion && finePointer) {
    const magnetics = document.querySelectorAll<HTMLElement>(
      '.btn-primary, .btn-secondary, .icon-control',
    );
    magnetics.forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

      el.addEventListener('pointermove', (event) => {
        if (!isGlobalMotionActive()) return;
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 8);
        yTo(relY * 6);
      });

      el.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }
}

initMotionSystem();
