(() => {
  'use strict';
  const page = document.querySelector('.reviews-page');
  const toolbar = document.querySelector('.rv-toolbar');
  const cards = [...document.querySelectorAll('.rv-card')];
  const filters = [...document.querySelectorAll('.rv-filters button')];
  const search = document.querySelector('.rv-search input');
  const count = document.querySelector('.rv-count');
  const moreWrap = document.querySelector('.rv-more-wrap');
  const more = document.querySelector('.rv-more');
  const empty = document.querySelector('.rv-empty');
  const reset = document.querySelector('.rv-reset');
  if (!page || !toolbar || !cards.length || !search || !count || !more || !empty) return;

  const normalize = value => value.toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const indexed = cards.map(card => ({
    card,
    kind: card.dataset.kind,
    name: normalize(card.querySelector('.rv-author').textContent)
  }));
  const pageSize = 6;
  let filter = 'tutte';
  let limit = pageSize;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer = null;
  if (!motion.matches && 'IntersectionObserver' in window) {
    page.classList.add('rv-motion');
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: .08 });
  }

  function render() {
    const query = normalize(search.value);
    const matches = indexed.filter(item =>
      (filter === 'tutte' || item.kind === filter) && (!query || item.name.includes(query))
    );
    const visible = new Set(matches.slice(0, limit).map(item => item.card));
    cards.forEach(card => {
      const wasHidden = card.hidden;
      card.hidden = !visible.has(card);
      if (observer && card.hidden) {
        observer.unobserve(card);
        card.classList.remove('is-revealed');
      } else if (observer && (wasHidden || !card.classList.contains('is-revealed'))) {
        observer.observe(card);
      }
    });
    const shown = visible.size;
    count.textContent = matches.length === 1
      ? '1 testimonianza disponibile'
      : shown < matches.length
        ? shown + ' di ' + matches.length + ' testimonianze'
        : matches.length + ' testimonianze disponibili';
    empty.hidden = matches.length !== 0;
    moreWrap.hidden = shown >= matches.length;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  }
  filters.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    limit = pageSize;
    render();
  }));
  search.addEventListener('input', () => {
    limit = pageSize;
    render();
  });
  more.addEventListener('click', () => {
    const previous = new Set(cards.filter(card => !card.hidden));
    limit += pageSize;
    render();
    const firstNew = cards.find(card => !card.hidden && !previous.has(card));
    if (firstNew) firstNew.focus({ preventScroll: true });
  });
  reset.addEventListener('click', () => {
    filter = 'tutte';
    search.value = '';
    limit = pageSize;
    render();
    filters[0].focus();
  });
  toolbar.hidden = false;
  render();
})();
