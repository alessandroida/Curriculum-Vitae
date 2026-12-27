(() => {
  'use strict';
  const page = document.querySelector('.crm-page');
  if (!page) return;

  const year = page.querySelector('#crm-year');
  if (year) year.textContent = new Date().getFullYear();

  const library = page.querySelector('[data-cx-library]');
  if (library) {
    const areas = [...library.querySelectorAll('[data-library-area]')];
    const sections = [...library.querySelectorAll('[data-library-section]')];
    const views = [...library.querySelectorAll('[data-library-view]')];
    const areaSelect = library.querySelector('[data-library-area-select]');
    const sectionSelect = library.querySelector('[data-library-section-select]');
    const lastSection = new Map();
    const groupSections = index => [...library.querySelector('#cx-library-group-' + index).querySelectorAll('[data-library-section]')];
    const showSection = (id, area) => {
      if (!views.some(view => view.dataset.libraryView === id)) return;
      lastSection.set(area, id);
      areas.forEach((button, index) => {
        button.setAttribute('aria-expanded', String(index === area));
        library.querySelector('#cx-library-group-' + index).hidden = index !== area;
      });
      sections.forEach(button => button.setAttribute('aria-current', String(button.dataset.librarySection === id)));
      views.forEach(view => { view.hidden = view.dataset.libraryView !== id; });
      areaSelect.value = String(area);
      sectionSelect.replaceChildren(...groupSections(area).map(button => {
        const option = document.createElement('option');
        option.value = button.dataset.librarySection;
        option.textContent = button.textContent.trim();
        return option;
      }));
      sectionSelect.value = id;
    };
    const showArea = index => {
      const first = groupSections(index)[0];
      if (first) showSection(lastSection.get(index) || first.dataset.librarySection, index);
    };
    areas.forEach((button, index) => button.addEventListener('click', () => showArea(index)));
    sections.forEach(button => button.addEventListener('click', () => {
      const area = Number(button.closest('.cx-library-group').querySelector('[data-library-area]').dataset.libraryArea);
      showSection(button.dataset.librarySection, area);
    }));
    areaSelect.addEventListener('change', () => showArea(Number(areaSelect.value)));
    sectionSelect.addEventListener('change', () => showSection(sectionSelect.value, Number(areaSelect.value)));
    showArea(0);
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
