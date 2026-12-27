(() => {
  'use strict';
  const page = document.querySelector('.crm-page');
  if (!page) return;

  const year = page.querySelector('#crm-year');
  if (year) year.textContent = new Date().getFullYear();

  const explorer = page.querySelector('[data-cx-explorer]');
  if (explorer) {
    const tabs = [...explorer.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    const activate = (index, focus = false) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (panels[i]) {
          panels[i].hidden = !selected;
          panels[i].classList.remove('is-entering');
        }
      });
      if (panels[index]) panels[index].classList.add('is-entering');
      const tab = tabs[index];
      const strip = tab.parentElement;
      if (strip && strip.scrollWidth > strip.clientWidth) {
        const tabRect = tab.getBoundingClientRect();
        const stripRect = strip.getBoundingClientRect();
        if (tabRect.left < stripRect.left || tabRect.right > stripRect.right) {
          strip.scrollTo({ left: strip.scrollLeft + tabRect.left - stripRect.left - 4,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        }
      }
      if (focus) tab.focus({ preventScroll: true });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(index));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        activate(next, true);
      });
    });
    activate(0);
  }


  // Anteprime configurabili in crm.html. In caso di errore rimane il segnaposto.
  page.querySelectorAll('.cx-panel[data-image]').forEach(panel => {
    const src = panel.dataset.image.trim();
    const visual = panel.querySelector('.cx-panel-visual');
    if (!src || !visual) return;
    const image = new Image();
    image.alt = panel.dataset.imageAlt || 'Schermata del CRM';
    image.addEventListener('load', () => {
      visual.replaceChildren(image);
      visual.classList.add('has-image');
      visual.removeAttribute('aria-hidden');
    }, { once: true });
    image.src = src;
  });

  const videoFrame = page.querySelector('[data-cx-video]');
  if (videoFrame && videoFrame.dataset.videoSrc.trim()) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'Video dimostrativo del CRM');
    if (videoFrame.dataset.videoPoster.trim()) video.poster = videoFrame.dataset.videoPoster.trim();
    const placeholder = videoFrame.querySelector('.cx-video-placeholder');
    video.addEventListener('error', () => {
      video.remove();
      if (placeholder) {
        placeholder.querySelector('p').textContent = 'Il video non è al momento disponibile.';
        videoFrame.append(placeholder);
      }
    }, { once: true });
    if (placeholder) placeholder.remove();
    video.src = videoFrame.dataset.videoSrc.trim();
    videoFrame.append(video);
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
