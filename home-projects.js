(() => {
  const root = document.querySelector('.home-work-showcase');
  if (!root) return;
  const feature = root.querySelector('.home-work-feature');
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('.home-work-panel')];
  const list = root.querySelector('[role="tablist"]');
  const prev = root.querySelector('.home-work-prev');
  const next = root.querySelector('.home-work-next');
  const count = root.querySelector('.home-work-count');
  const progress = root.querySelector('.home-work-progress > span');
  const mobile = window.matchMedia('(max-width: 767.98px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'));
  let carousel = false;
  let target = null;
  let settleTimer;
  let frame = 0;
  let resizeTimer;

  function updateSelection(index, animate = false) {
    current = Math.max(0, Math.min(panels.length - 1, index));
    tabs.forEach((tab, i) => {
      const active = i === current;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (!carousel) {
        panels[i].hidden = !active;
        panels[i].classList.remove('is-entering');
      }
    });
    if (animate && !carousel) panels[current].classList.add('is-entering');
    count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
    progress.style.width = ((current + 1) / panels.length * 100) + '%';
    prev.disabled = current === 0;
    next.disabled = current === panels.length - 1;
    panels.forEach((panel, i) => {
      const link = panel.querySelector('a');
      if (link) {
        if (carousel && i !== current) link.tabIndex = -1;
        else link.removeAttribute('tabindex');
      }
    });
  }

  function panelLeft(index) {
    return panels[index].getBoundingClientRect().left - feature.getBoundingClientRect().left + feature.scrollLeft;
  }
  function clearTarget() {
    target = null;
    window.clearTimeout(settleTimer);
  }
  function goTo(index, smooth = true) {
    index = Math.max(0, Math.min(panels.length - 1, index));
    if (!carousel) {
      if (index !== current) updateSelection(index, true);
      return;
    }
    clearTarget();
    target = index;
    updateSelection(index);
    feature.scrollTo({ left: panelLeft(index), behavior: smooth && !reduced.matches ? 'smooth' : 'instant' });
    settleTimer = window.setTimeout(() => {
      clearTarget();
      syncScroll();
    }, 850);
  }
  function syncScroll() {
    if (!carousel || !feature.clientWidth) return;
    if (target !== null) {
      if (Math.abs(feature.scrollLeft - panelLeft(target)) < 2) clearTarget();
      else return;
    }
    const index = Math.round(feature.scrollLeft / feature.clientWidth);
    if (index !== current) updateSelection(index);
  }
  feature.addEventListener('scroll', () => {
    if (!carousel || frame) return;
    frame = requestAnimationFrame(() => { frame = 0; syncScroll(); });
  }, { passive: true });
  feature.addEventListener('touchstart', clearTarget, { passive: true });
  feature.addEventListener('pointerdown', clearTarget, { passive: true });

  function configure() {
    clearTarget();
    carousel = mobile.matches;
    root.classList.toggle('is-carousel-ready', carousel);
    list.setAttribute('aria-orientation', 'vertical');
    if (carousel) {
      feature.setAttribute('role', 'region');
      feature.setAttribute('aria-roledescription', 'carosello');
      feature.setAttribute('aria-label', 'Ultimi progetti');
      feature.tabIndex = 0;
      panels.forEach((panel, i) => {
        panel.hidden = false;
        panel.setAttribute('role', 'group');
        panel.setAttribute('aria-roledescription', 'progetto');
        panel.removeAttribute('aria-labelledby');
        panel.setAttribute('aria-label', (i + 1) + ' di ' + panels.length + ', ' + panel.querySelector('h3').textContent);
        panel.removeAttribute('tabindex');
      });
      const selected = current;
      updateSelection(selected);
      requestAnimationFrame(() => { if (carousel) goTo(selected, false); });
    } else {
      feature.removeAttribute('role');
      feature.removeAttribute('aria-roledescription');
      feature.removeAttribute('aria-label');
      feature.removeAttribute('tabindex');
      feature.scrollLeft = 0;
      panels.forEach((panel, i) => {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tabs[i].id);
        panel.removeAttribute('aria-label');
        panel.removeAttribute('aria-roledescription');
        panel.tabIndex = 0;
      });
      updateSelection(current);
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => goTo(i));
    tab.addEventListener('keydown', event => {
      if (carousel) return;
      let index;
      if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = tabs.length - 1;
      else if (event.key === 'ArrowDown') index = (i + 1) % tabs.length;
      else if (event.key === 'ArrowUp') index = (i - 1 + tabs.length) % tabs.length;
      else return;
      event.preventDefault();
      goTo(index);
      tabs[index].focus();
    });
  });
  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  feature.addEventListener('keydown', event => {
    if (!carousel || event.target !== feature) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  mobile.addEventListener('change', configure);
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { if (carousel) goTo(current, false); }, 150);
  }, { passive: true });
  configure();
})();
