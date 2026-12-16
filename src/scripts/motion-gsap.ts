import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { decodeGlyphText, scrambleAscii } from '../lib/pluto-ascii';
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
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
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
      lenis.scrollTo(dest, { offset: -84, duration: 1.1 });
      history.pushState(null, '', url.hash);
    });
  }

  // 2. Persistent Scroll Storytelling HUD (progress hairline + live chapter indicator)
  const progressBar = document.getElementById('story-progress-bar');
  const scrollPctEl = document.getElementById('story-scroll-pct');
  const chapterLabelEl = document.getElementById('story-chapter-label');

  if (progressBar || scrollPctEl) {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (progressBar) {
          gsap.set(progressBar, { scaleX: self.progress });
        }
        if (scrollPctEl) {
          scrollPctEl.textContent = `${String(Math.round(self.progress * 100)).padStart(3, '0')}%`;
        }
      },
    });
  }

  if (chapterLabelEl) {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    let activeChapter = chapterLabelEl.textContent?.trim() || '';
    let chapterTween: gsap.core.Tween | null = null;

    const setChapter = (label: string) => {
      if (!label || label === activeChapter) return;
      activeChapter = label;
      if (chapterTween) chapterTween.kill();
      if (!isGlobalMotionActive() || reducedMotion) {
        chapterLabelEl.textContent = label;
        return;
      }
      const obj = { p: 0 };
      chapterTween = gsap.to(obj, {
        p: 1,
        duration: 0.34,
        ease: 'power2.out',
        onUpdate: () => {
          chapterLabelEl.textContent = scrambleAscii(label, obj.p, 7);
        },
        onComplete: () => {
          chapterLabelEl.textContent = label;
        },
      });
    };

    chapters.forEach((section) => {
      const label = section.dataset.chapter || '';
      ScrollTrigger.create({
        trigger: section,
        start: 'top 48%',
        end: 'bottom 48%',
        onEnter: () => setChapter(label),
        onEnterBack: () => setChapter(label),
      });
    });
  }

  // 3. GSAP ScrollTrigger & storytelling choreography (disabled cleanly on reduced motion)
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const heroItems = gsap.utils.toArray<HTMLElement>('[data-gsap-hero]');
    if (heroItems.length > 0) {
      gsap.from(heroItems, {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });
    }

    // Hero scroll-scrubbed storytelling transition from Orbit -> Systems
    const heroStage = document.getElementById('pluto-stage-root');
    const heroCanvasWraps = gsap.utils.toArray<HTMLElement>('[data-gsap-hero-canvas]');
    const heroCopy = document.querySelector<HTMLElement>('[data-gsap-hero-copy]');
    if (heroStage && window.innerWidth >= 1024) {
      if (heroCanvasWraps.length > 0) {
        gsap.to(heroCanvasWraps, {
          yPercent: 14,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: heroStage,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => {
              window.dispatchEvent(
                new CustomEvent('pluto:scroll', { detail: { progress: self.progress } }),
              );
            },
          },
        });
      }
      if (heroCopy) {
        gsap.to(heroCopy, {
          y: -34,
          ease: 'none',
          scrollTrigger: {
            trigger: heroStage,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }

    // Yannick-style scroll-triggered glyph decode on chapter statements
    gsap.utils.toArray<HTMLElement>('[data-gsap-decode]').forEach((el, idx) => {
      const original = el.textContent?.trim() || '';
      if (!original) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom-=30',
        once: true,
        onEnter: () => {
          if (!isGlobalMotionActive()) return;
          const obj = { p: 0.15 };
          gsap.to(obj, {
            p: 1,
            duration: 0.72,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = decodeGlyphText(original, obj.p, idx + 3);
            },
            onComplete: () => {
              el.textContent = original;
            },
          });
        },
      });
    });

    // Section dividers draw across horizontally
    gsap.utils.toArray<HTMLElement>('[data-gsap-divider]').forEach((divider) => {
      gsap.from(divider, {
        scaleX: 0.15,
        opacity: 0,
        transformOrigin: 'left center',
        duration: 0.85,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: divider,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Editorial blocks fade & glide up
    gsap.utils.toArray<HTMLElement>('[data-gsap-fade]').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Staggered rows (Selected Work, Lab, Capabilities ledger, Timeline, How It Works)
    gsap.utils.toArray<HTMLElement>('[data-gsap-stagger]').forEach((group) => {
      const children = Array.from(group.children) as HTMLElement[];
      if (children.length === 0) return;
      gsap.from(children, {
        y: 24,
        opacity: 0,
        duration: 0.68,
        stagger: 0.065,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Sticky ASCII shader stage & detail architecture panels
    gsap.utils.toArray<HTMLElement>('[data-gsap-panel]').forEach((panel) => {
      gsap.from(panel, {
        y: 26,
        scale: 0.975,
        opacity: 0,
        duration: 0.78,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: panel,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Chapter 04 storytelling timeline rail scrubs downward as you read Shidiq's story
    const timelineWrap = document.querySelector<HTMLElement>('[data-gsap-timeline]');
    const timelineRail = document.getElementById('timeline-progress-rail');
    if (timelineWrap && timelineRail) {
      gsap.to(timelineRail, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timelineWrap,
          start: 'top 78%',
          end: 'bottom 68%',
          scrub: true,
        },
      });
    }

    // Giant edge-to-edge WRDLSS footer banner reveal
    const bannerWrap = document.querySelector<HTMLElement>('[data-gsap-banner]');
    if (bannerWrap) {
      gsap.from(bannerWrap, {
        y: 26,
        opacity: 0,
        duration: 0.88,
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

  // 4. Magnetic micro-pull on editorial CTAs & icon controls (desktop fine pointer only)
  if (!reducedMotion && finePointer) {
    const magnetics = document.querySelectorAll<HTMLElement>('.editorial-cta, .icon-control');
    magnetics.forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });

      el.addEventListener('pointermove', (event) => {
        if (!isGlobalMotionActive()) return;
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 8);
        yTo(relY * 5);
      });

      el.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }
}

initMotionSystem();
