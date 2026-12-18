import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll navigation, exact anchor alignment, and site-wide GSAP + ScrollTrigger motion.
 * - Transform, opacity, and clip-path only (zero layout shift).
 * - Content remains visible by default if JS fails (uses gsap.from with immediateRender: false where off-screen).
 * - Pause and prefers-reduced-motion disable scrub/parallax/stagger and settle cleanly to final readable state.
 */
function initScrollAndMotion(): void {
  initGlobalMotion();

  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('story-progress-bar');
  const scrollPctEl = document.getElementById('story-scroll-pct');
  const chapterLabelEl = document.getElementById('story-chapter-label');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-section]'));
  const waypointLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-waypoint-id]'),
  );
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getHeaderOffset(): number {
    return header ? Math.ceil(header.getBoundingClientRect().height) : 64;
  }

  function scrollToElement(dest: HTMLElement, smooth: boolean): void {
    const top =
      dest.id === 'top'
        ? 0
        : Math.max(
            0,
            Math.round(dest.getBoundingClientRect().top + window.scrollY - getHeaderOffset()),
          );
    window.scrollTo({
      top,
      behavior: smooth && !reducedMotion ? 'smooth' : 'auto',
    });
  }

  // Exact same-page hash link navigation (zero off-by-pin drift)
  document.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!anchor) return;
    if (anchor.classList.contains('skip-link')) return;

    let url: URL;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
    if (!url.hash || url.hash === '#') return;

    const id = decodeURIComponent(url.hash.slice(1));
    const dest = document.getElementById(id);
    if (!dest) return;

    event.preventDefault();
    scrollToElement(dest, true);
    if (window.location.hash !== url.hash) {
      history.pushState(null, '', url.hash);
    }
  });

  function alignInitialHash(): void {
    if (!window.location.hash || window.location.hash === '#') return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const dest = document.getElementById(id);
    if (!dest) return;
    scrollToElement(dest, false);
  }

  window.addEventListener('hashchange', () => {
    window.setTimeout(() => {
      alignInitialHash();
      syncProgressAndSection();
    }, 0);
  });

  let rafPending = false;
  let lastActiveKey = '';

  function syncProgressAndSection(): void {
    rafPending = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    if (scrollPctEl) {
      scrollPctEl.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
    }

    if (sections.length === 0) return;

    const headerOffset = getHeaderOffset();
    const probeY = headerOffset + Math.min(110, window.innerHeight * 0.16);
    let activeSection = sections[0];

    if (window.scrollY >= maxScroll - 24) {
      activeSection = sections[sections.length - 1];
    } else {
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeSection = sec;
        }
      }
    }

    // Never leave the header stuck on "Overview" once Work is already framing the viewport
    const workEl = document.getElementById('work');
    if (workEl && activeSection.id === 'wormhole-bridge') {
      const workTop = workEl.getBoundingClientRect().top;
      if (workTop <= headerOffset + window.innerHeight * 0.35) {
        activeSection = workEl;
      }
    }

    const activeId = activeSection.id === 'wormhole-bridge' ? 'hero' : activeSection.id || '';
    const activeName = activeSection.dataset.section || '';
    const activeKey = `${activeId}|${activeName}`;

    if (chapterLabelEl && activeName && chapterLabelEl.textContent !== activeName) {
      chapterLabelEl.textContent = activeName;
    }

    if (activeKey !== lastActiveKey) {
      lastActiveKey = activeKey;

      const isWorkSubpage = window.location.pathname.startsWith('/work/');
      navLinks.forEach((link) => {
        const match =
          link.dataset.navSection === activeId ||
          (isWorkSubpage && activeId === 'work-case-study' && link.dataset.navSection === 'work');
        link.classList.toggle('text-ink', match);
        link.classList.toggle('text-muted', !match);
        if (match) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });

      waypointLinks.forEach((link) => {
        const match = link.dataset.waypointId === activeId;
        link.classList.toggle('is-active', match);
        link.classList.toggle('text-ink', match);
        link.classList.toggle('text-muted', !match);
        if (match) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }

  function scheduleSync(): void {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(syncProgressAndSection);
  }

  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });

  if (window.location.hash) {
    window.requestAnimationFrame(() => {
      alignInitialHash();
      syncProgressAndSection();
    });
  } else {
    syncProgressAndSection();
  }

  // Reduced motion: show final settled states for all scroll indicators and skip GSAP timelines
  const orbitFill = document.getElementById('orbit-rail-fill');
  const timelineFill = document.getElementById('about-timeline-fill');
  const timelineDots = Array.from(document.querySelectorAll<HTMLElement>('[data-timeline-dot]'));

  if (reducedMotion) {
    if (orbitFill) orbitFill.style.transform = 'scaleY(1)';
    if (timelineFill) timelineFill.style.transform = 'scaleY(1)';
    timelineDots.forEach((dot) => dot.classList.add('is-lit'));
    return;
  }

  const triggers: ScrollTrigger[] = [];

  // 1. Global vertical orbit line filled with ScrollTrigger scrub
  if (orbitFill) {
    const t = gsap.to(orbitFill, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
      },
    });
    if (t.scrollTrigger) triggers.push(t.scrollTrigger);
  }

  // 2. Hero -> Work transition: Pluto morphs/shifts with scrub; beat copy appears then clears before Work title
  const heroEl = document.getElementById('hero');
  const bridgeEl = document.getElementById('wormhole-bridge');
  const beatCopy = document.getElementById('orbit-beat-copy');
  if (heroEl && bridgeEl) {
    const heroSt = ScrollTrigger.create({
      trigger: heroEl,
      start: 'top top',
      endTrigger: bridgeEl,
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        if (!isGlobalMotionActive()) return;
        window.dispatchEvent(new CustomEvent('pluto:morph', { detail: self.progress }));
      },
    });
    triggers.push(heroSt);
  }

  if (bridgeEl && beatCopy) {
    const beatTl = gsap.timeline({
      scrollTrigger: {
        trigger: bridgeEl,
        start: 'top 92%',
        end: 'bottom 22%',
        scrub: 0.3,
      },
    });
    beatTl
      .fromTo(
        beatCopy,
        { opacity: 0.25, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
      )
      .to(beatCopy, { opacity: 0.15, y: -12, duration: 0.55, ease: 'power2.in' });
    if (beatTl.scrollTrigger) triggers.push(beatTl.scrollTrigger);
  }

  // 3. Every section divider line (scaleX) + heading (y: 24px, fade once) + intro (+80ms)
  document
    .querySelectorAll<HTMLElement>('section[data-section], footer[data-section]')
    .forEach((sec) => {
      const dividerLine = sec.querySelector<HTMLElement>('[data-divider-line]');
      const title = sec.querySelector<HTMLElement>('[data-section-title]');
      const intro = sec.querySelector<HTMLElement>('[data-section-intro]');

      if (dividerLine) {
        const t = gsap.from(dividerLine, {
          scaleX: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: sec, start: 'top 86%', once: true },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }

      if (title) {
        const t = gsap.from(title, {
          y: 24,
          opacity: 0,
          duration: 0.52,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: sec, start: 'top 86%', once: true },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }

      if (intro) {
        const t = gsap.from(intro, {
          y: 16,
          opacity: 0,
          delay: 0.08,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: sec, start: 'top 86%', once: true },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }
    });

  // 5. Lab: row stagger 60ms (y: 16px, fade) + tag rule scaleX + Charon gliding ~240px right -> left & <= 24px vertical
  const labEl = document.getElementById('lab');
  if (labEl) {
    const labRows = Array.from(labEl.querySelectorAll<HTMLElement>('[data-lab-row]'));
    const labTagRules = Array.from(labEl.querySelectorAll<HTMLElement>('[data-lab-tag-rule]'));
    if (labRows.length > 0) {
      const t = gsap.from(labRows, {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: labEl, start: 'top 80%', once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    if (labTagRules.length > 0) {
      const t = gsap.from(labTagRules, {
        scaleX: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: labEl, start: 'top 80%', once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    const labCharon = document.getElementById('lab-charon-bg');
    if (labCharon) {
      const t = gsap.fromTo(
        labCharon,
        { x: 0, y: -12 },
        {
          x: -240,
          y: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: labEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.35,
          },
        },
      );
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }
  }

  // 6. Craft: subtle heading signal scrub (<= 80px), top accent rules scaleX, 4 cards stagger 70ms, active marker shift
  const craftEl = document.getElementById('craft');
  if (craftEl) {
    const craftSignal = document.getElementById('craft-signal-bg');
    if (craftSignal) {
      const t = gsap.fromTo(
        craftSignal,
        { x: 0 },
        {
          x: -72,
          ease: 'none',
          scrollTrigger: {
            trigger: craftEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.4,
          },
        },
      );
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    const craftCards = Array.from(craftEl.querySelectorAll<HTMLElement>('[data-craft-card]'));
    const craftRules = Array.from(craftEl.querySelectorAll<HTMLElement>('[data-craft-rule]'));

    if (craftCards.length > 0) {
      const t = gsap.from(craftCards, {
        y: 18,
        opacity: 0,
        duration: 0.46,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: craftEl, start: 'top 80%', once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);

      craftCards.forEach((card) => {
        const st = ScrollTrigger.create({
          trigger: card,
          start: 'top 72%',
          end: 'bottom 28%',
          toggleClass: { targets: card, className: 'is-active-card' },
        });
        triggers.push(st);
      });
    }

    if (craftRules.length > 0) {
      const t = gsap.from(craftRules, {
        scaleX: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: craftEl, start: 'top 80%', once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }
  }

  // 7. About & Now: vertical timeline scrub fills cleanly to 3rd dot + 3 sequential dot lights + Now parallax (<= 12px)
  const timelineWrap = document.getElementById('about-timeline');
  if (timelineWrap && timelineFill) {
    const t = gsap.to(timelineFill, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: timelineWrap,
        start: 'top 82%',
        end: 'bottom 76%',
        scrub: 0.25,
        onUpdate: (self) => {
          const p = self.progress;
          timelineDots.forEach((dot, idx) => {
            const threshold = idx === 0 ? 0.04 : idx === 1 ? 0.46 : 0.85;
            dot.classList.toggle('is-lit', p >= threshold);
          });
        },
      },
    });
    if (t.scrollTrigger) triggers.push(t.scrollTrigger);
  }

  const nowPanel = document.getElementById('about-now-panel');
  const aboutEl = document.getElementById('about');
  if (nowPanel && aboutEl && window.matchMedia('(min-width: 1024px)').matches) {
    const t = gsap.fromTo(
      nowPanel,
      { y: 6 },
      {
        y: -6,
        ease: 'none',
        scrollTrigger: {
          trigger: aboutEl,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.35,
        },
      },
    );
    if (t.scrollTrigger) triggers.push(t.scrollTrigger);
  }

  // 8. Contact & Footer: email underline self-draw, slow scroll signal strip, banner wave stagger
  const contactEl = document.getElementById('contact');
  const emailLine = document.getElementById('contact-email-line');
  if (contactEl && emailLine) {
    const t = gsap.from(emailLine, {
      scaleX: 0,
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: contactEl, start: 'top 80%', once: true },
    });
    if (t.scrollTrigger) triggers.push(t.scrollTrigger);
  }

  const signalStrip = document.getElementById('footer-signal-strip');
  if (contactEl && signalStrip) {
    const t = gsap.fromTo(
      signalStrip,
      { xPercent: 0 },
      {
        xPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: contactEl,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.4,
        },
      },
    );
    if (t.scrollTrigger) triggers.push(t.scrollTrigger);
  }

  const bannerWrap = document.getElementById('footer-banner-wrap');
  if (bannerWrap) {
    const bannerLines = Array.from(bannerWrap.querySelectorAll<HTMLElement>('[data-banner-line]'));
    if (bannerLines.length > 0) {
      const t = gsap.from(bannerLines, {
        y: 12,
        opacity: 0,
        duration: 0.42,
        stagger: 0.055,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: bannerWrap, start: 'top 92%', once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }
  }

  // Pause disables GSAP scrub/ambient motion cleanly while keeping all visible content settled
  subscribeGlobalMotion(() => {
    const active = isGlobalMotionActive();
    triggers.forEach((st) => {
      if (active) st.enable(false);
      else st.disable(false);
    });
  });

  // Subtle magnetic micro-pull (desktop mouse only; off on touch, Pause, reduced-motion; zero CLS)
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) {
    const magnetics = document.querySelectorAll<HTMLElement>(
      '.btn-primary, .btn-secondary, .icon-control',
    );
    magnetics.forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

      el.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse' || !isGlobalMotionActive()) return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 5);
        yTo(relY * 4);
      });

      el.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }
}

initScrollAndMotion();
