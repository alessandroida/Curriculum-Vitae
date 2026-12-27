(() => {
  'use strict';
  const page = document.querySelector('.reviews-page');
  if (!page) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 767px)');
  const behavior = () => reduced.matches ? 'auto' : 'smooth';
  const format = number => String(number).padStart(2, '0');

  // Keep the final values available without JavaScript and to assistive technology.
  const metrics = page.querySelector('.rv-visual-metrics');
  if (metrics && !reduced.matches) {
    const values = [...metrics.querySelectorAll('[data-count-to]')];
    let frame = 0, started = false;
    function finish() {
      cancelAnimationFrame(frame);
      values.forEach(el => {
        el.textContent = (el.dataset.countPrefix || '') + el.dataset.countTo + (el.dataset.countSuffix || '');
      });
    }
    function start() {
      if (started || reduced.matches) return;
      started = true;
      const duration = 1350;
      let initial;
      function tick(time) {
        if (initial === undefined) initial = time;
        const progress = Math.min((time - initial) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        values.forEach(el => {
          const number = Math.round(Number(el.dataset.countTo) * eased);
          el.textContent = (el.dataset.countPrefix || '') + number + (el.dataset.countSuffix || '');
        });
        if (progress < 1) frame = requestAnimationFrame(tick);
        else finish();
      }
      frame = requestAnimationFrame(tick);
    }
    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        counterObserver.disconnect();
        start();
      }, { threshold: .2 });
      counterObserver.observe(metrics);
    } else start();
    reduced.addEventListener('change', () => { if (reduced.matches) finish(); });
  }

  page.querySelectorAll('.rv-mobile-jump a').forEach(link => {
    link.addEventListener('click', () => { link.closest('details').open = false; });
  });

  // Pause while the reader interacts, leaves the page, or requests less motion.
  function autoplay(root, pause, advance) {
    if (!root || !pause) return () => {};
    let paused = reduced.matches, visible = !('IntersectionObserver' in window);
    let hovering = false, focused = false, timer;
    function syncButton() {
      pause.setAttribute('aria-label', paused ? 'Avvia il carosello' : 'Metti in pausa il carosello');
      pause.setAttribute('aria-pressed', String(paused));
      const icon = pause.querySelector('i');
      if (icon) icon.className = 'bi ' + (paused ? 'bi-play-fill' : 'bi-pause-fill');
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || !visible || hovering || focused || document.hidden) return;
      timer = setTimeout(() => { advance(); schedule(); }, 6500);
    }
    pause.addEventListener('click', () => { paused = !paused; syncButton(); schedule(); });
    root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; schedule(); } });
    root.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') { hovering = false; schedule(); } });
    root.addEventListener('focusin', event => { focused = event.target.matches(':focus-visible'); schedule(); });
    root.addEventListener('focusout', event => {
      focused = !!event.relatedTarget && root.contains(event.relatedTarget) && event.relatedTarget.matches(':focus-visible');
      schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => { paused = reduced.matches; syncButton(); schedule(); });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        schedule();
      }, { threshold: .12 });
      observer.observe(root);
    }
    syncButton();
    schedule();
    return schedule;
  }

  const show = page.querySelector('.rv-show');
  if (show) {
    const slides = [...show.querySelectorAll('.rv-show-slide')];
    const controls = show.querySelector('.rv-show-controls');
    const indicator = show.querySelector('.rv-show-indicator');
    const progress = show.querySelector('.rv-show-progress span');
    const status = show.querySelector('.rv-sr-status');
    if (slides.length > 1 && controls && indicator && progress) {
      let index = 0;
      function select(next, announce = false) {
        index = (next + slides.length) % slides.length;
        slides.forEach((slide, i) => {
          const active = i === index;
          slide.classList.toggle('is-active', active);
          slide.setAttribute('aria-hidden', String(!active));
          slide.inert = !active;
        });
        indicator.textContent = format(index + 1) + ' / ' + format(slides.length);
        progress.style.setProperty('--progress', (index + 1) / slides.length);
        if (announce && status) status.textContent = 'Testimonianza ' + (index + 1) + ' di ' + slides.length;
      }
      select(0);
      show.classList.add('rv-show-ready');
      controls.hidden = false;
      const reset = autoplay(show, show.querySelector('.rv-show-pause'), () => select(index + 1));
      show.querySelector('.rv-show-prev').addEventListener('click', () => { select(index - 1, true); reset(); });
      show.querySelector('.rv-show-next').addEventListener('click', () => { select(index + 1, true); reset(); });
    }
  }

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
      const positions = stops(), index = nearest(positions);
      indicator.textContent = format(index + 1) + ' / ' + format(positions.length);
      indicator.setAttribute('aria-label', 'Pagina ' + (index + 1) + ' di ' + positions.length);
      progress.style.setProperty('--progress', (index + 1) / positions.length);
      controls.hidden = positions.length < 2;
    }
    function move(direction) {
      const positions = stops();
      const index = (nearest(positions) + direction + positions.length) % positions.length;
      track.scrollTo({ left: positions[index], behavior: behavior() });
    }
    indicator.setAttribute('aria-live', 'off');
    update();
    const reset = autoplay(track.closest('.rv-section'), controls.querySelector('.rv-pause'), () => {
      if (stops().length > 1) move(1);
    });
    prev.addEventListener('click', () => { move(-1); reset(); });
    next.addEventListener('click', () => { move(1); reset(); });
    track.addEventListener('keydown', event => {
      if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
      reset();
    });
    track.addEventListener('touchstart', reset, { passive: true });
    let frame = 0;
    track.addEventListener('scroll', () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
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

  // Reveal each section and testimonial as it enters the viewport.
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const targets = [...page.querySelectorAll(
      '.rv-section-head, .rv-show, .rv-tab-list, .rv-panel-stack, ' +
      '.rv-value-quote, .rv-track, .rv-private-quote, .rv-contact-inner'
    )];
    const reveal = element => {
      element.classList.remove('rv-enter-pending');
      element.classList.add('rv-entered');
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });
    page.classList.add('rv-motion');
    targets.forEach((element, index) => {
      if (element.matches(':focus-within, :target')) return;
      element.style.setProperty('--rv-enter-delay', (index % 2) * 55 + 'ms');
      element.classList.add('rv-enter-pending');
      observer.observe(element);
    });
    page.addEventListener('focusin', event => {
      const pending = event.target.closest('.rv-enter-pending');
      if (pending) { reveal(pending); observer.unobserve(pending); }
    });
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      page.querySelectorAll('.rv-enter-pending').forEach(reveal);
      observer.disconnect();
      page.classList.remove('rv-motion');
    });
  }
})();
