import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initGlobalMotion, isGlobalMotionActive, subscribeGlobalMotion } from './motion-state';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll navigation, exact anchor alignment, and site-wide GSAP + ScrollTrigger motion.
 * - Skips section-spy highlighting on 404 pages so Contact never highlights at scroll 0.
 * - Keeps pinned scenes intact on Pause (never collapses pin-spacers mid-scroll).
 * - Under prefers-reduced-motion, renders final readable states immediately with zero scrub/pin overhead.
 */
function initScrollAndMotion(): void {
  initGlobalMotion();

  const is404Page = document.body.dataset.page === '404';
  const isWorkSubpage = document.body.dataset.page === 'work';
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
  const manifestoWords = Array.from(
    document.querySelectorAll<HTMLElement>('[data-manifesto-word]'),
  );

  function getHeaderOffset(): number {
    return header ? Math.ceil(header.getBoundingClientRect().height) : 58;
  }

  function clearNavActive(): void {
    navLinks.forEach((link) => {
      link.classList.remove('text-ink');
      link.classList.add('text-muted');
      link.removeAttribute('aria-current');
    });
    waypointLinks.forEach((link) => {
      link.classList.remove('is-active', 'text-ink');
      link.classList.add('text-muted');
      link.removeAttribute('aria-current');
    });
  }

  function scrollToElement(dest: HTMLElement, smooth: boolean): void {
    // If destination itself is pinned by ScrollTrigger, use its trigger start so we never land mid-pin
    const matchingPin = ScrollTrigger.getAll().find((st) => st.trigger === dest && st.pin);
    const top =
      dest.id === 'top'
        ? 0
        : matchingPin
          ? Math.max(0, Math.round(matchingPin.start))
          : Math.max(
              0,
              Math.round(dest.getBoundingClientRect().top + window.scrollY - getHeaderOffset()),
            );
    window.scrollTo({
      top,
      behavior: smooth && !reducedMotion ? 'smooth' : 'auto',
    });
  }

  // Exact same-page hash link navigation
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

    // Bug #5 fix: never run section-spy on 404 pages
    if (is404Page) {
      if (chapterLabelEl) chapterLabelEl.textContent = '404';
      clearNavActive();
      return;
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

    const rawId = activeSection.id || '';
    const activeId = rawId === 'pluto-dive' ? 'hero' : rawId === 'lab' ? 'how-i-work' : rawId;
    const activeName = activeSection.dataset.section || '';
    const activeKey = `${activeId}|${activeName}`;

    if (chapterLabelEl && activeName && chapterLabelEl.textContent !== activeName) {
      chapterLabelEl.textContent = activeName;
    }

    if (activeKey !== lastActiveKey) {
      lastActiveKey = activeKey;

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

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
      if (window.location.hash) alignInitialHash();
      syncProgressAndSection();
    });
  }

  if (window.location.hash) {
    window.requestAnimationFrame(() => {
      alignInitialHash();
      syncProgressAndSection();
    });
  } else {
    syncProgressAndSection();
  }

  const orbitFill = document.getElementById('orbit-rail-fill');

  if (reducedMotion || is404Page) {
    if (orbitFill) orbitFill.style.transform = 'scaleY(1)';
    manifestoWords.forEach((word) => word.classList.add('is-filled'));
    return;
  }

  const nonPinnedTriggers: ScrollTrigger[] = [];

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
    if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
  }

  // 2. Lando Norris manifesto: words fill progressively with color as you scroll
  const manifestoWrap = document.getElementById('story-manifesto');
  if (manifestoWrap && manifestoWords.length > 0) {
    const updateManifesto = (progress: number) => {
      const litCount = Math.ceil(progress * manifestoWords.length);
      manifestoWords.forEach((word, idx) => {
        word.classList.toggle('is-filled', idx < litCount);
      });
    };
    const st = ScrollTrigger.create({
      trigger: manifestoWrap,
      start: 'top 82%',
      end: 'bottom 46%',
      scrub: 0.25,
      onUpdate: (self) => {
        if (!isGlobalMotionActive()) return;
        updateManifesto(self.progress);
      },
      onLeave: () => updateManifesto(1),
    });
    nonPinnedTriggers.push(st);
  }

  // 3. MOTION/LAB stacking cards: subtle scale depth on earlier cards as the next stacks over them
  const pillarCards = Array.from(document.querySelectorAll<HTMLElement>('[data-pillar-card]'));
  if (pillarCards.length > 1 && window.matchMedia('(min-width: 768px)').matches) {
    pillarCards.forEach((card, idx) => {
      if (idx === pillarCards.length - 1) return;
      const nextCard = pillarCards[idx + 1];
      const t = gsap.to(card, {
        scale: 0.97,
        ease: 'none',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 72%',
          end: 'top 20%',
          scrub: 0.25,
        },
      });
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    });
  }

  // 4. Section divider lines + headings + intros
  document
    .querySelectorAll<HTMLElement>('section[data-section], footer[data-section]')
    .forEach((sec) => {
      const dividerLine = sec.querySelector<HTMLElement>('[data-divider-line]');
      const title = sec.querySelector<HTMLElement>('[data-section-title]');
      const intro = sec.querySelector<HTMLElement>('[data-section-intro]');

      if (dividerLine) {
        const t = gsap.from(dividerLine, {
          scaleX: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: sec, start: 'top 88%', once: true },
        });
        if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
      }

      if (title) {
        const t = gsap.from(title, {
          y: 20,
          opacity: 0,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: sec, start: 'top 88%', once: true },
        });
        if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
      }

      if (intro) {
        const t = gsap.from(intro, {
          y: 12,
          opacity: 0,
          delay: 0.06,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: sec, start: 'top 88%', once: true },
        });
        if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
      }
    });

  // 5. How I work workflow cards
  const howEl = document.getElementById('how-i-work');
  if (howEl) {
    const cards = Array.from(howEl.querySelectorAll<HTMLElement>('[data-workflow-card]'));
    const rules = Array.from(howEl.querySelectorAll<HTMLElement>('[data-workflow-rule]'));
    if (cards.length > 0) {
      const t = gsap.from(cards, {
        y: 16,
        opacity: 0,
        duration: 0.44,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: howEl, start: 'top 84%', once: true },
      });
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    }
    if (rules.length > 0) {
      const t = gsap.from(rules, {
        scaleX: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: howEl, start: 'top 84%', once: true },
      });
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    }
  }

  // 6. Small tools (Lab) rows + desktop-only Charon glide
  const labEl = document.getElementById('lab');
  if (labEl) {
    const labRows = Array.from(labEl.querySelectorAll<HTMLElement>('[data-lab-row]'));
    const labTagRules = Array.from(labEl.querySelectorAll<HTMLElement>('[data-lab-tag-rule]'));
    if (labRows.length > 0) {
      const t = gsap.from(labRows, {
        y: 14,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: labEl, start: 'top 84%', once: true },
      });
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    }
    if (labTagRules.length > 0) {
      const t = gsap.from(labTagRules, {
        scaleX: 0,
        duration: 0.42,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: labEl, start: 'top 84%', once: true },
      });
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    }
    const labCharon = document.getElementById('lab-charon-bg');
    if (labCharon && window.matchMedia('(min-width: 1024px)').matches) {
      const t = gsap.fromTo(
        labCharon,
        { x: 0, y: -10 },
        {
          x: -160,
          y: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: labEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.35,
          },
        },
      );
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    }
  }

  // 7. Contact email underline & banner entrance
  const contactEl = document.getElementById('contact');
  const emailLine = document.getElementById('contact-email-line');
  if (contactEl && emailLine) {
    const t = gsap.from(emailLine, {
      scaleX: 0,
      duration: 0.6,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: contactEl, start: 'top 84%', once: true },
    });
    if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
  }

  const signalStrip = document.getElementById('footer-signal-strip');
  if (contactEl && signalStrip) {
    const t = gsap.fromTo(
      signalStrip,
      { xPercent: 0 },
      {
        xPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: contactEl,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.4,
        },
      },
    );
    if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
  }

  const bannerWrap = document.getElementById('footer-banner-wrap');
  if (bannerWrap) {
    const bannerLines = Array.from(bannerWrap.querySelectorAll<HTMLElement>('[data-banner-line]'));
    if (bannerLines.length > 0) {
      const t = gsap.from(bannerLines, {
        y: 10,
        opacity: 0,
        duration: 0.38,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: bannerWrap, start: 'top 94%', once: true },
      });
      if (t.scrollTrigger) nonPinnedTriggers.push(t.scrollTrigger);
    }
  }

  // Pause disables ONLY non-pinned scrub/ambient motion and settles manifesto words to readable full contrast
  subscribeGlobalMotion(() => {
    const active = isGlobalMotionActive();
    nonPinnedTriggers.forEach((st) => {
      if (active) st.enable(false);
      else st.disable(false);
    });
    if (!active) {
      manifestoWords.forEach((word) => word.classList.add('is-filled'));
      pillarCards.forEach((card) => {
        card.style.transform = '';
      });
    }
  });
}

initScrollAndMotion();
