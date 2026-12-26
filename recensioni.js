(() => {
  'use strict';
  const page = document.querySelector('.reviews-page');
  if (!page) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 767px)');
  const behavior = () => reduced.matches ? 'auto' : 'smooth';

  const track = page.querySelector('.rv-track');
  const controls = page.querySelector('.rv-carousel-controls');
  const prev = page.querySelector('.rv-prev');
  const next = page.querySelector('.rv-next');
  const indicator = page.querySelector('.rv-page-indicator');
  const progress = page.querySelector('.rv-progress span');
  if (track && controls && prev && next && indicator && progress) {
    const slides = [...track.querySelectorAll('.rv-slide')];
    function stops() {
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const start = slides[0]?.offsetLeft || 0;
      const positions = [0];
      slides.forEach(slide => {
        const value = Math.min(max, Math.max(0, slide.offsetLeft - start));
        if (value - positions[positions.length - 1] > 3) positions.push(value);
      });
      if (max - positions[positions.length - 1] > 3) positions.push(max);
      return positions;
    }
    function nearest(positions) {
      return positions.reduce((best, value, index) =>
        Math.abs(value - track.scrollLeft) < Math.abs(positions[best] - track.scrollLeft) ? index : best, 0);
    }
    function update() {
      const positions = stops();
      const index = nearest(positions);
      indicator.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(positions.length).padStart(2, '0');
      indicator.setAttribute('aria-label', 'Pagina ' + (index + 1) + ' di ' + positions.length);
      prev.disabled = track.scrollLeft < 3;
      next.disabled = track.scrollLeft >= positions[positions.length - 1] - 3;
      progress.style.setProperty('--progress', (index + 1) / positions.length);
      controls.hidden = positions.length < 2;
    }
    function move(direction) {
      const positions = stops();
      const index = Math.max(0, Math.min(positions.length - 1, nearest(positions) + direction));
      track.scrollTo({ left: positions[index], behavior: behavior() });
    }
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('keydown', event => {
      if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
    let frame = 0;
    track.addEventListener('scroll', () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  const layout = page.querySelector('.rv-tabs-layout');
  if (layout) {
    const list = layout.querySelector('.rv-tab-list');
    const tabs = [...layout.querySelectorAll('.rv-tab')];
    const panels = [...layout.querySelectorAll('.rv-panel')];
    if (list && tabs.length && tabs.length === panels.length) {
      function orientation() { list.setAttribute('aria-orientation', mobile.matches ? 'horizontal' : 'vertical'); }
      function select(index, focus) {
        tabs.forEach((tab, i) => {
          const active = i === index;
          tab.setAttribute('aria-selected', String(active));
          tab.tabIndex = active ? 0 : -1;
          panels[i].classList.toggle('is-active', active);
          panels[i].setAttribute('aria-hidden', String(!active));
          panels[i].inert = !active;
          panels[i].tabIndex = active ? 0 : -1;
        });
        if (focus) tabs[index].focus({ preventScroll: true });
        if (mobile.matches) {
          const bounds = list.getBoundingClientRect();
          const tab = tabs[index].getBoundingClientRect();
          if (tab.left < bounds.left || tab.right > bounds.right) {
            list.scrollTo({ left: list.scrollLeft + tab.left - bounds.left, behavior: behavior() });
          }
        }
      }
      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => select(index, false));
        tab.addEventListener('keydown', event => {
          let target;
          if (event.key === 'Home') target = 0;
          else if (event.key === 'End') target = tabs.length - 1;
          else if (event.key === (mobile.matches ? 'ArrowRight' : 'ArrowDown')) target = (index + 1) % tabs.length;
          else if (event.key === (mobile.matches ? 'ArrowLeft' : 'ArrowUp')) target = (index - 1 + tabs.length) % tabs.length;
          else return;
          event.preventDefault();
          select(target, true);
        });
      });
      orientation();
      mobile.addEventListener('change', orientation);
      select(0, false);
      layout.classList.add('rv-tabs-ready');
    }
  }

  if (!reduced.matches && 'IntersectionObserver' in window) {
    page.classList.add('rv-motion');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    page.querySelectorAll('.rv-timeline .rv-quote, .rv-slide .rv-quote, .rv-value-quote, .rv-private-quote')
      .forEach(quote => observer.observe(quote));
  }
})();
