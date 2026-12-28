(() => {
  'use strict';
  const page = document.querySelector('.crm-page');
  if (!page) return;

  const year = page.querySelector('#crm-year');
  if (year) year.textContent = new Date().getFullYear();

  // Fit complete badges to the screenshot, keeping the most important first.
  let fitFrame = 0;
  const fitBadges = () => {
    fitFrame = 0;
    page.querySelectorAll('.cx-view:not([hidden])').forEach(view => {
      const screen = view.querySelector('.cx-screen');
      const chips = view.querySelector('.cx-feature-chips');
      if (!screen || !chips) return;
      const badges = [...chips.children];
      badges.forEach(badge => { badge.hidden = false; });
      chips.classList.add('is-fitted');
      if (window.matchMedia('(max-width: 760px)').matches) {
        badges.forEach((badge, index) => { badge.hidden = index >= 6; });
        return;
      }
      const bottom = screen.getBoundingClientRect().bottom;
      if (!screen.getBoundingClientRect().height) return;
      badges.forEach(badge => {
        if (badge.getBoundingClientRect().bottom > bottom + 1) badge.hidden = true;
      });
    });
  };
  function scheduleBadgeFit() {
    if (!fitFrame) fitFrame = requestAnimationFrame(fitBadges);
  }
  window.addEventListener('resize', scheduleBadgeFit, { passive: true });
  page.querySelectorAll('.cx-screen img').forEach(img => img.addEventListener('load', scheduleBadgeFit));
  if ('ResizeObserver' in window) {
    const screenObserver = new ResizeObserver(scheduleBadgeFit);
    page.querySelectorAll('.cx-screen').forEach(screen => screenObserver.observe(screen));
  }
  scheduleBadgeFit();

  const library = page.querySelector('[data-cx-library]');
  if (library) {
    const areas = [...library.querySelectorAll('[data-library-area]')];
    const sections = [...library.querySelectorAll('[data-library-section]')];
    const views = [...library.querySelectorAll('[data-library-view]')];
    const groups = areas.map(button => document.getElementById(button.getAttribute('aria-controls')));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const groupAnimations = new Map();
    const lastSection = new Map();
    let openArea = 0, selected = views[0]?.dataset.libraryView, viewAnimation, revision = 0;

    const setGroup = (index, open, animate = true) => {
      const group = groups[index];
      const old = groupAnimations.get(index);
      if (old) { old.cancel(); groupAnimations.delete(index); }
      areas[index].setAttribute('aria-expanded', String(open));
      if (!animate || reduced.matches || !group.animate) { group.hidden = !open; return; }
      const start = group.hidden ? 0 : group.getBoundingClientRect().height;
      group.hidden = false;
      const end = open ? group.scrollHeight : 0;
      const motion = group.animate([
        { height: start + 'px', opacity: open ? .4 : 1, overflow: 'hidden' },
        { height: end + 'px', opacity: open ? 1 : 0, overflow: 'hidden' }
      ], { duration: 250, easing: 'cubic-bezier(.22,1,.36,1)' });
      groupAnimations.set(index, motion);
      motion.finished.then(() => {
        if (groupAnimations.get(index) !== motion) return;
        group.hidden = !open;
        groupAnimations.delete(index);
      }).catch(() => {});
    };
    const scrollToView = view => {
      if (!window.matchMedia('(max-width: 760px)').matches) return;
      requestAnimationFrame(() => {
        if (view.hidden) return;
        const navbar = document.querySelector('.navbar');
        const rect = navbar?.getBoundingClientRect();
        const header = navbar && getComputedStyle(navbar).position;
        const offset = rect && (header === 'fixed' || header === 'sticky') && rect.top < 40
          ? Math.max(0, rect.bottom) + 12 : 18;
        window.scrollTo({
          top: Math.max(0, window.scrollY + view.getBoundingClientRect().top - offset),
          behavior: reduced.matches ? 'auto' : 'smooth'
        });
      });
    };
    const showSection = (id, area, animate = true, shouldScroll = false) => {
      const next = views.find(view => view.dataset.libraryView === id);
      if (!next) return;
      lastSection.set(area, id);
      sections.forEach(button => button.setAttribute('aria-current', String(button.dataset.librarySection === id)));
      if (selected === id && !viewAnimation) {
        if (shouldScroll) scrollToView(next);
        return;
      }
      selected = id;
      const currentRevision = ++revision;
      if (viewAnimation) { viewAnimation.cancel(); viewAnimation = null; }
      const current = views.find(view => !view.hidden);
      const reveal = () => {
        if (currentRevision !== revision) return;
        views.forEach(view => { view.hidden = view !== next; });
        scheduleBadgeFit();
        if (shouldScroll) scrollToView(next);
        if (animate && !reduced.matches && next.animate) {
          viewAnimation = next.animate([
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
          viewAnimation.finished.then(() => { if (currentRevision === revision) viewAnimation = null; }).catch(() => {});
        }
      };
      if (current && current !== next && animate && !reduced.matches && current.animate) {
        viewAnimation = current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' });
        viewAnimation.finished.then(() => {
          if (currentRevision !== revision) return;
          viewAnimation.cancel(); viewAnimation = null; reveal();
        }).catch(() => {});
      } else reveal();
    };
    const showArea = index => {
      if (openArea === index) {
        setGroup(index, false); openArea = null; return;
      }
      if (openArea !== null) setGroup(openArea, false);
      openArea = index;
      setGroup(index, true);
      const id = lastSection.get(index) || groups[index].querySelector('[data-library-section]')?.dataset.librarySection;
      if (id) showSection(id, index);
    };
    groups.forEach((group, index) => setGroup(index, index === 0, false));
    if (selected) lastSection.set(0, selected);
    areas.forEach((button, index) => button.addEventListener('click', () => showArea(index)));
    sections.forEach(button => button.addEventListener('click', () => {
      const area = groups.findIndex(group => group.contains(button));
      showSection(button.dataset.librarySection, area, true, true);
    }));
  }

  const zoom = page.querySelector('.cx-zoom-dialog');
  if (zoom && typeof zoom.showModal === 'function') {
    const zoomImage = zoom.querySelector('[data-cx-zoom-image]');
    const zoomTitle = zoom.querySelector('[data-cx-zoom-title]');
    let trigger = null;
    page.querySelectorAll('[data-cx-zoom]').forEach(button => button.addEventListener('click', () => {
      const image = button.querySelector('img');
      trigger = button;
      zoomImage.src = image.currentSrc || image.src;
      zoomImage.alt = image.alt;
      zoomTitle.textContent = image.alt;
      zoom.showModal();
    }));
    zoom.querySelector('[data-cx-zoom-close]').addEventListener('click', () => zoom.close());
    zoom.addEventListener('click', event => { if (event.target === zoom) zoom.close(); });
    zoom.addEventListener('close', () => {
      zoomImage.removeAttribute('src');
      if (trigger) trigger.focus({ preventScroll: true });
    });
  }

  const videoFrame = page.querySelector('[data-cx-video]');
  const launch = videoFrame?.querySelector('.cx-video-launch');
  const videoStatus = videoFrame?.querySelector('.cx-video-status');
  if (launch && videoFrame.dataset.videoSrc.trim()) {
    launch.addEventListener('click', () => {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('aria-label', 'Video dimostrativo del CRM');
      if (videoFrame.dataset.videoPoster.trim()) video.poster = videoFrame.dataset.videoPoster.trim();
      if (videoStatus) videoStatus.hidden = true;
      launch.hidden = true;
      videoFrame.append(video);
      video.addEventListener('error', () => {
        video.remove();
        launch.hidden = false;
        if (videoStatus) {
          videoStatus.textContent = 'Impossibile caricare il video. Riprova.';
          videoStatus.hidden = false;
        }
      }, { once: true });
      video.src = videoFrame.dataset.videoSrc.trim();
      video.play().catch(() => { /* The native controls remain available. */ });
    });
  }

  const counters = [...page.querySelectorAll('[data-cx-count]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const countUp = node => {
    const target = Number(node.dataset.cxCount);
    const suffix = node.dataset.suffix || '';
    const start = performance.now();
    const frame = now => {
      const t = Math.min(1, (now - start) / 850);
      node.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  if (!reduced && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    counters.forEach(node => countObserver.observe(node));
  }
  if (reduced || !('IntersectionObserver' in window)) return;
  const items = [...page.querySelectorAll('[data-cx-reveal]')];
  const show = item => item.classList.remove('cx-pending');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -2% 0px' });
  items.forEach(item => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;
    item.classList.add('cx-pending');
    observer.observe(item);
  });
  page.addEventListener('focusin', event => {
    const item = event.target.closest('[data-cx-reveal]');
    if (item) show(item);
  });
})();
