(() => {
  const root = document.querySelector('.home-work-showcase');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  const list = root.querySelector('[role="tablist"]');
  const mobile = window.matchMedia('(max-width: 767.98px)');
  const syncOrientation = () => list.setAttribute('aria-orientation', mobile.matches ? 'horizontal' : 'vertical');
  syncOrientation();
  mobile.addEventListener('change', syncOrientation);
  function select(index, focus = false) {
    if (tabs[index].getAttribute('aria-selected') === 'true') {
      if (focus) tabs[index].focus();
      return;
    }
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      panels[i].classList.remove('is-entering');
    });
    panels[index].classList.add('is-entering');
    if (focus) tabs[index].focus();
    if (mobile.matches) {
      const tab = tabs[index];
      const left = tab.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
      if (left < list.scrollLeft || left + tab.offsetWidth > list.scrollLeft + list.clientWidth) {
        list.scrollTo({ left: Math.max(0, left - 12), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === (mobile.matches ? 'ArrowRight' : 'ArrowDown')) next = (i + 1) % tabs.length;
      else if (event.key === (mobile.matches ? 'ArrowLeft' : 'ArrowUp')) next = (i - 1 + tabs.length) % tabs.length;
      else return;
      event.preventDefault();
      select(next, true);
    });
  });
})();
