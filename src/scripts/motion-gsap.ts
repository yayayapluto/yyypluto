import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { decodeGlyphText, scrambleAscii } from '../lib/pluto-ascii';
import { clampVelocity, computeWarpTelemetry, type WarpZone } from '../lib/pluto-warp';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';
import { playTelemetryClick } from './warp-audio';
import { getWarpState, subscribeWarpState, triggerMicroWarp, updateWarpState } from './warp-state';

gsap.registerPlugin(ScrollTrigger);

function initMotionSystem(): void {
  initGlobalMotion();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Lenis smooth inertial scroll synced with GSAP ticker + velocity bus
  let lenis: Lenis | null = null;
  let dampedVelocity = 0;

  if (!reducedMotion) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.2,
    });

    (window as unknown as { __plutoLenis?: Lenis }).__plutoLenis = lenis;
    lenis.on('scroll', (instance: Lenis) => {
      ScrollTrigger.update();
      const rawVel = clampVelocity((instance.velocity || 0) * 0.065);
      dampedVelocity = dampedVelocity * 0.72 + rawVel * 0.28;
      updateWarpState({ velocity: dampedVelocity });
    });

    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
      // Smooth velocity decay when user rests on a reading plateau
      if (Math.abs(dampedVelocity) > 0.012) {
        dampedVelocity *= 0.9;
        updateWarpState({ velocity: dampedVelocity });
      } else if (dampedVelocity !== 0) {
        dampedVelocity = 0;
        updateWarpState({ velocity: 0 });
      }
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    if (!isGlobalMotionActive() || document.documentElement.dataset.preload === 'active') {
      lenis.stop();
    }

    subscribeGlobalMotion(() => {
      if (!lenis) return;
      if (isGlobalMotionActive()) lenis.start();
      else {
        lenis.stop();
        dampedVelocity = 0;
        updateWarpState({ velocity: 0 });
      }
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
      playTelemetryClick(820);
      triggerMicroWarp(0.65);
      lenis.scrollTo(dest, { offset: -72, duration: 0.95 });
      history.pushState(null, '', url.hash);
    });
  }

  // 2. Persistent Scroll Storytelling HUD (progress hairline + chapter + live warp telemetry)
  const progressBar = document.getElementById('story-progress-bar');
  const scrollPctEl = document.getElementById('story-scroll-pct');
  const chapterLabelEl = document.getElementById('story-chapter-label');
  const warpReadoutEl = document.getElementById('story-warp-readout');

  if (progressBar || scrollPctEl || warpReadoutEl) {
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
        const telemetry = computeWarpTelemetry(self.progress, getWarpState().velocity);
        if (warpReadoutEl) {
          warpReadoutEl.textContent = telemetry.readout;
        }
        updateWarpState({ scrollProgress: self.progress });
      },
    });
  }

  // Sync live zone + chapter label
  const zoneByChapter: Record<string, WarpZone> = {
    'CH.00 // ORBIT': 'orbit',
    'CH.01 // WORMHOLE': 'wormhole',
    'CH.02 // SYSTEMS': 'systems',
    'CH.03 // KUIPER': 'kuiper',
    'CH.04 // GRAVITY': 'gravity',
    'CH.05 // SIGNAL': 'signal',
  };

  if (chapterLabelEl) {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    let activeChapter = chapterLabelEl.textContent?.trim() || '';
    let chapterTween: gsap.core.Tween | null = null;

    const setChapter = (label: string) => {
      if (!label || label === activeChapter) return;
      activeChapter = label;
      const mappedZone = zoneByChapter[label];
      if (mappedZone) {
        updateWarpState({ zone: mappedZone });
      }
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

  // Waypoint Warp Rail sync & instant jump
  const railButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-warp-jump]'));
  if (railButtons.length > 0) {
    const syncRail = (activeZone: WarpZone) => {
      railButtons.forEach((btn) => {
        const match = btn.dataset.warpZone === activeZone;
        btn.classList.toggle('is-active', match);
        btn.classList.toggle('text-ink', match);
        btn.classList.toggle('text-muted', !match);
        btn.setAttribute('aria-current', match ? 'location' : 'false');
      });
    };

    subscribeWarpState((st) => syncRail(st.zone));

    railButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selector = btn.dataset.warpJump || '';
        const dest = selector ? document.querySelector<HTMLElement>(selector) : null;
        if (!dest) return;
        playTelemetryClick(840);
        triggerMicroWarp(0.72);
        if (lenis && isGlobalMotionActive()) {
          lenis.scrollTo(dest, { offset: -68, duration: 0.9 });
        } else {
          dest.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
    });
  }

  // 3. Multi-Mechanic GSAP ScrollTrigger Choreography
  const mm = gsap.matchMedia();

  // Shared entrance & reveal mechanics across all viewports (no reduced motion)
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

    // Dividers draw across horizontally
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

    // Clip-path mask reveals
    gsap.utils.toArray<HTMLElement>('[data-gsap-clip]').forEach((el) => {
      gsap.from(el, {
        clipPath: 'inset(0% 0% 18% 0%)',
        y: 24,
        opacity: 0,
        duration: 0.78,
        ease: 'expo.out',
        clearProps: 'clipPath,transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Standard editorial fade & rise blocks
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

    // Staggered groups (Timeline, Stack ledger)
    gsap.utils.toArray<HTMLElement>('[data-gsap-stagger]').forEach((group) => {
      const children = Array.from(group.children) as HTMLElement[];
      if (children.length === 0) return;
      gsap.from(children, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top bottom-=20',
          once: true,
        },
      });
    });

    // Capabilities scroll-scrubbed active focus band
    const capRows = gsap.utils.toArray<HTMLElement>('[data-cap-row]');
    if (capRows.length > 0) {
      capRows.forEach((row, idx) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 64%',
          end: 'bottom 36%',
          onEnter: () => capRows.forEach((r, i) => r.classList.toggle('is-focus', i === idx)),
          onEnterBack: () => capRows.forEach((r, i) => r.classList.toggle('is-focus', i === idx)),
        });
      });
    }

    // Chapter 04 storytelling timeline spine + milestone active focus
    const timelineWrap = document.querySelector<HTMLElement>('[data-gsap-timeline]');
    const timelineRail = document.getElementById('timeline-progress-rail');
    const timelineSteps = gsap.utils.toArray<HTMLElement>('[data-timeline-step]');
    if (timelineWrap && timelineRail) {
      gsap.to(timelineRail, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timelineWrap,
          start: 'top 76%',
          end: 'bottom 64%',
          scrub: true,
        },
      });
    }
    if (timelineSteps.length > 0) {
      timelineSteps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 66%',
          end: 'bottom 34%',
          onEnter: () =>
            timelineSteps.forEach((s, i) => s.classList.toggle('is-active', i === idx)),
          onEnterBack: () =>
            timelineSteps.forEach((s, i) => s.classList.toggle('is-active', i === idx)),
        });
      });
    }

    // Giant edge-to-edge WRDLSS footer banner scrubbed entrance
    const bannerWrap = document.querySelector<HTMLElement>('[data-gsap-banner]');
    if (bannerWrap) {
      gsap.from(bannerWrap, {
        y: 30,
        scale: 0.96,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: bannerWrap.closest('footer') || bannerWrap,
          start: 'top bottom-=16',
          once: true,
        },
      });
    }
  });

  // Desktop-only 2.5D Dive Into Pluto, Polar Wormhole & Orbital Corridor (>= 1024px)
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    // Scene 0: Hero 2.5D Orbit Dive into Pluto aperture
    const heroStage = document.getElementById('pluto-stage-root');
    const heroCopy = document.querySelector<HTMLElement>('[data-gsap-hero-copy]');
    if (heroStage) {
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroStage,
          start: 'top 68px',
          end: '+=90%',
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            updateWarpState({
              diveProgress: p * 0.52,
              wormholeWeight: Math.max(0, (p - 0.16) / 0.84) * 0.55,
              zone: p > 0.72 ? 'wormhole' : 'orbit',
            });
            window.dispatchEvent(new CustomEvent('pluto:scroll', { detail: { progress: p } }));
          },
        },
      });
      if (heroCopy) {
        // Clean non-blurry foreground separation as Pluto expands behind Hero
        heroTl.to(heroCopy, { y: -42, opacity: 0, ease: 'power1.in' }, 0.14);
      }
    }

    // Scene 1: Event Horizon / 2.5D Polar ASCII Wormhole passage
    const wormholePin = document.getElementById('wormhole-pin-frame');
    const wormholeTitle = document.querySelector<HTMLElement>('[data-wormhole-title]');
    const wormholeReadout = document.getElementById('wormhole-depth-readout');
    if (wormholePin) {
      const wormholeTl = gsap.timeline({
        scrollTrigger: {
          trigger: wormholePin,
          start: 'top 68px',
          end: '+=105%',
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          onEnter: () => {
            updateWarpState({ zone: 'wormhole', wormholeWeight: 0.85, coreActive: true });
          },
          onEnterBack: () => {
            updateWarpState({ zone: 'wormhole', wormholeWeight: 0.85, coreActive: true });
          },
          onLeave: () => {
            updateWarpState({ zone: 'systems', wormholeWeight: 0.06, coreActive: false });
          },
          onLeaveBack: () => {
            updateWarpState({
              zone: 'orbit',
              wormholeWeight: 0,
              diveProgress: 0,
              coreActive: false,
            });
          },
          onUpdate: (self) => {
            const p = self.progress;
            const weight =
              p < 0.8
                ? 0.65 + Math.sin(Math.min(1, p / 0.8) * Math.PI) * 0.35
                : ((1 - p) / 0.2) * 0.65;
            updateWarpState({
              diveProgress: 0.52 + p * 0.48,
              wormholeWeight: Math.max(0.08, Math.min(1, weight)),
              zone: p < 0.9 ? 'wormhole' : 'systems',
            });
            if (wormholeReadout) {
              const depth = Math.round(p * 420);
              const warpC = (
                2.4 +
                Math.sin(p * Math.PI) * 4.1 +
                Math.abs(getWarpState().velocity) * 0.8
              ).toFixed(1);
              wormholeReadout.textContent = `CORE -${String(depth).padStart(3, '0')}KM // WARP ${warpC}c`;
            }
          },
        },
      });

      if (wormholeTitle) {
        wormholeTl
          .fromTo(
            wormholeTitle,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out' },
            0,
          )
          .to(wormholeTitle, { y: 0, opacity: 1, duration: 0.44, ease: 'none' }, 0.28)
          .to(wormholeTitle, { y: -24, opacity: 0, duration: 0.28, ease: 'power2.in' }, 0.72);
      }
    }

    // Selected Work zone telemetry + subtle exit micro-warp into Lab
    const workSection = document.getElementById('work-story-section');
    if (workSection) {
      ScrollTrigger.create({
        trigger: workSection,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => {
          updateWarpState({ zone: 'systems', wormholeWeight: 0.04, coreActive: false });
        },
        onEnterBack: () => {
          updateWarpState({ zone: 'systems', wormholeWeight: 0.04, coreActive: false });
        },
        onLeave: () => {
          triggerMicroWarp(0.55);
          updateWarpState({ zone: 'kuiper', wormholeWeight: 0.04, coreActive: false });
        },
      });
    }

    // Scene 3: Lab Horizontal Orbital Track (crisp elevation without blurry rotateY)
    const labPinWrap = document.getElementById('lab-pin-wrap');
    const labTrack = document.getElementById('lab-horizontal-track');
    const labCards = gsap.utils.toArray<HTMLElement>('[data-lab-card]');
    if (labPinWrap && labTrack) {
      const getTravelDistance = () => {
        const containerWidth = labPinWrap.clientWidth;
        const paddingOffset = 96;
        return Math.max(0, labTrack.scrollWidth - containerWidth + paddingOffset);
      };

      const applyOrbitalFocus = () => {
        const centerX = window.innerWidth * 0.5;
        const halfW = Math.max(360, centerX);
        labCards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const cardCenter = rect.left + rect.width * 0.5;
          const dist = Math.min(1, Math.abs(cardCenter - centerX) / halfW);
          gsap.set(card, { y: Math.round(dist * 10), opacity: 1 - dist * 0.16 });
        });
      };

      gsap.to(labTrack, {
        x: () => -getTravelDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: labPinWrap,
          start: 'top 68px',
          end: () => `+=${Math.max(400, getTravelDistance())}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onEnter: () => {
            updateWarpState({ zone: 'kuiper', wormholeWeight: 0.04, coreActive: false });
            applyOrbitalFocus();
          },
          onEnterBack: () => {
            updateWarpState({ zone: 'kuiper', wormholeWeight: 0.04, coreActive: false });
            applyOrbitalFocus();
          },
          onUpdate: (self) => {
            updateWarpState({ lateralDrift: self.progress * 140 });
            applyOrbitalFocus();
          },
          onLeave: () => {
            labCards.forEach((card) => gsap.set(card, { clearProps: 'transform,opacity' }));
          },
        },
      });
    }

    // Detail page hero smooth scroll-out handoff
    const detailHeroStage = document.getElementById('detail-hero-stage');
    const detailHeroInner = document.querySelector<HTMLElement>('[data-gsap-detail-hero]');
    if (detailHeroStage && detailHeroInner) {
      gsap.to(detailHeroInner, {
        y: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: detailHeroStage,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    return () => {
      updateWarpState({ coreActive: false });
    };
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  } else {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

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
