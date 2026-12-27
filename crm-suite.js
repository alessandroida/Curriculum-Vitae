(() => {
  'use strict';
  const page = document.querySelector('.crm-page');
  if (!page) return;
  const year = page.querySelector('#crm-year');
  if (year) year.textContent = new Date().getFullYear();

  const tabs = [...page.querySelectorAll('.crm-tabs [role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const activate = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (panels[i]) panels[i].hidden = !selected;
    });
    if (focus) tabs[index].focus();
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

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const items = [...page.querySelectorAll('[data-crm-reveal]')];
  const show = item => {
    item.classList.remove('crm-pending');
    item.classList.add('crm-visible');
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -3% 0px' });
  items.forEach(item => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;
    item.classList.add('crm-pending');
    observer.observe(item);
  });
  page.classList.add('crm-reveal-ready');
  page.addEventListener('focusin', event => {
    const item = event.target.closest('[data-crm-reveal]');
    if (item) { show(item); observer.unobserve(item); }
  });
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    observer.disconnect();
    page.classList.remove('crm-reveal-ready');
    items.forEach(item => item.classList.remove('crm-pending', 'crm-visible'));
  });
})();
