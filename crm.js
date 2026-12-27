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
    const select = explorer.querySelector('[data-cx-select]');
    const areas = [...explorer.querySelectorAll('[data-cx-area]')];
    const groups = [...explorer.querySelectorAll('[data-cx-group]')];
    const lastByArea = new Map();
    const showArea = index => {
      areas.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      groups.forEach((group, i) => { group.hidden = i !== index; });
      const heading = explorer.querySelector('#cx-current-area');
      if (heading) heading.textContent = 'Sezioni · ' + areas[index].querySelector('strong').textContent;
    };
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
      const group = tab.closest('[data-cx-group]');
      if (group) {
        const area = Number(group.dataset.cxGroup);
        lastByArea.set(area, index);
        showArea(area);
      }
      if (select) select.value = tab.getAttribute('aria-controls').replace('cx-panel-', '');
      if (focus) tab.focus({ preventScroll: true });
    };
    areas.forEach((button, index) => button.addEventListener('click', () => {
      const firstTab = groups[index]?.querySelector('[role="tab"]');
      const tabIndex = lastByArea.get(index) ?? tabs.indexOf(firstTab);
      if (tabIndex >= 0) activate(tabIndex);
    }));
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(index));
      tab.addEventListener('keydown', event => {
        let next;
        const visible = tabs.filter(item => item.closest('[data-cx-group]') === tab.closest('[data-cx-group]'));
        const position = visible.indexOf(tab);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = tabs.indexOf(visible[(position + 1) % visible.length]);
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = tabs.indexOf(visible[(position + visible.length - 1) % visible.length]);
        else if (event.key === 'Home') next = tabs.indexOf(visible[0]);
        else if (event.key === 'End') next = tabs.indexOf(visible[visible.length - 1]);
        else return;
        event.preventDefault();
        activate(next, true);
      });
    });
    if (select) select.addEventListener('change', () => {
      const index = tabs.findIndex(tab => tab.getAttribute('aria-controls') === 'cx-panel-' + select.value);
      if (index >= 0) activate(index);
    });
    activate(0);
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
