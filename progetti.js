(() => {
  'use strict';
  const page = document.querySelector('.projects-page');
  if (!page) return;
  const cards = [...page.querySelectorAll('.pj-case')];
  const filter = page.querySelector('.pj-filter');
  const buttons = [...page.querySelectorAll('[data-filter]')];
  const count = page.querySelector('.pj-count');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 'all';

  function applyFilter(value, updateHash = true) {
    selected = value;
    let visible = 0;
    cards.forEach(card => {
      const match = value === 'all' || card.dataset.category === value;
      card.hidden = !match;
      if (match) {
        visible++;
        card.classList.remove('pj-reveal');
      }
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
    if (count) count.textContent = visible + (visible === 1 ? ' progetto' : ' progetti');
    const target = document.getElementById(location.hash.slice(1));
    if (updateHash && target?.closest('.pj-case')?.hidden) {
      history.replaceState(null, '', '#progetti');
    }
  }

  if (filter && buttons.length) {
    buttons.forEach(button => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
    filter.hidden = false;
  }

  function prepareTarget(hash) {
    const target = document.getElementById(hash.replace(/^#/, ''));
    if (!target) return null;
    const card = target.closest('.pj-case');
    if (card) {
      if (card.hidden) applyFilter('all', false);
      card.classList.remove('pj-reveal');
      const details = card.querySelector('details');
      if (details) details.open = true;
    }
    return target;
  }

  // Keep the address and browser history in sync with section links.
  page.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    const target = prepareTarget(hash);
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    if (location.hash !== hash) history.pushState(null, '', hash);
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    if (event.detail === 0) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  }, true);
  window.addEventListener('hashchange', () => prepareTarget(location.hash));
  if (location.hash) prepareTarget(location.hash);

  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('pj-reveal');
        observer.unobserve(entry.target);
      });
    }, { threshold: .06 });
    cards.forEach(card => {
      // Keep initially visible cards and deep-linked content immediately readable.
      if (card.getBoundingClientRect().top < window.innerHeight || '#' + card.id === location.hash) return;
      card.classList.add('pj-reveal');
      observer.observe(card);
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        cards.forEach(card => card.classList.remove('pj-reveal'));
        observer.disconnect();
      }
    });
  }
})();
