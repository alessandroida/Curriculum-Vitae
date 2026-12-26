/* Skills page interactions */
(() => {
  const init = () => {
    const page = document.querySelector('.skills-editorial');
    if (!page) return;

    const explorer = document.getElementById('sp-soft-explorer');
    if (explorer) {
      const nav = explorer.querySelector('.sp-soft-nav');
      const tabs = [...explorer.querySelectorAll('.sp-soft-tab')];
      const panels = tabs.map(tab => document.getElementById(tab.dataset.panel));
      if (nav && tabs.length && panels.every(Boolean)) {
        nav.setAttribute('role', 'tablist');
        const mobile = window.matchMedia('(max-width: 767.98px)');
        const setOrientation = () => nav.setAttribute('aria-orientation', mobile.matches ? 'horizontal' : 'vertical');
        setOrientation();
        mobile.addEventListener('change', setOrientation);
        tabs.forEach((tab, index) => {
          tab.setAttribute('role', 'tab');
          panels[index].setAttribute('role', 'tabpanel');
          panels[index].setAttribute('aria-labelledby', tab.id);
          panels[index].tabIndex = 0;
        });
        const select = (index, focus = false, updateHash = false) => {
          tabs.forEach((tab, i) => {
            const active = i === index;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            panels[i].hidden = !active;
          });
          if (focus) tabs[index].focus();
          if (updateHash && window.history.replaceState) {
            window.history.replaceState(null, '', '#' + panels[index].id);
          }
        };
        const fromHash = () => panels.findIndex(panel => '#' + panel.id === window.location.hash);
        const initial = fromHash();
        select(initial >= 0 ? initial : 0);
        tabs.forEach((tab, index) => {
          tab.addEventListener('click', () => select(index, false, true));
          tab.addEventListener('keydown', event => {
            let next;
            if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = tabs.length - 1;
            else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
            else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
            else return;
            event.preventDefault();
            select(next, true, true);
          });
        });
        window.addEventListener('hashchange', () => {
          const index = fromHash();
          if (index >= 0) select(index);
        });
        explorer.classList.add('sp-enhanced');
      }
    }

    const menuButton = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('mobileSidebar');
    const closeButton = document.getElementById('mobileMenuClose');
    if (menuButton && sidebar && closeButton) {
      let wasOpen = false;
      const syncMenu = () => {
        const open = sidebar.classList.contains('open');
        menuButton.setAttribute('aria-expanded', String(open));
        sidebar.setAttribute('aria-hidden', String(!open));
        sidebar.inert = !open;
        if (open && !wasOpen) closeButton.focus();
        if (!open && wasOpen && sidebar.contains(document.activeElement)) menuButton.focus();
        wasOpen = open;
      };
      syncMenu();
      new MutationObserver(syncMenu).observe(sidebar, { attributes: true, attributeFilter: ['class'] });
      document.addEventListener('keydown', event => {
        if (!sidebar.classList.contains('open')) return;
        if (event.key === 'Escape') {
          closeButton.click();
          menuButton.focus();
        }
        if (event.key === 'Tab') {
          const focusable = [closeButton, ...sidebar.querySelectorAll('a[href]')];
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
      });
    }

    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const items = [...page.querySelectorAll('[data-sp-reveal]')];
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('sp-revealed');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.02, rootMargin: '0px 0px -24px 0px' });
      items.forEach(item => observer.observe(item));
      page.classList.add('sp-motion-ready');
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
