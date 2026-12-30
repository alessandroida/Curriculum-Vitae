(() => {
  'use strict';
  const page = document.querySelector('.projects-page');
  if (!page) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = page.querySelector('#pjProjectDialog');
  const closeButton = dialog?.querySelector('.pj-dialog-close');
  const title = dialog?.querySelector('#pj-dialog-title');
  const category = dialog?.querySelector('#pj-dialog-category');
  const description = dialog?.querySelector('#pj-dialog-description');
  const parts = dialog?.querySelector('.pj-dialog-parts');
  const crmLink = dialog?.querySelector("#pj-crm-link");
  const placeholder = dialog?.querySelector('.pj-media-placeholder');
  const imageZoom = dialog?.querySelector('.pj-image-zoom');
  const media = dialog?.querySelector('.pj-dialog-media');
  const desktop = window.matchMedia('(min-width: 992px)');
  function arrangeDialog() {
    if (!parts || !media || !imageZoom) return;
    if (desktop.matches) media.before(parts);
    else imageZoom.after(parts);
  }
  arrangeDialog();
  desktop.addEventListener('change', arrangeDialog);
  let opener = null;
  let backdropPressed = false;

  if (dialog && typeof dialog.showModal === 'function') {
    page.querySelectorAll('.pj-details summary').forEach(trigger => {
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.addEventListener('click', event => {
        const card = trigger.closest('.pj-case');
        if (!card || dialog.open) return;
        const source = card.querySelector('.pj-parts');
        if (!source) return;
        title.textContent = card.querySelector('h3').textContent;
        category.textContent = card.querySelector('.pj-kicker').textContent;
        description.textContent = card.querySelector('.pj-case-summary').textContent;
        const sequence = source.cloneNode(true);
        const icons = ['bi-bullseye', 'bi-diagram-3', 'bi-graph-up-arrow'];
        sequence.querySelectorAll('.pj-part').forEach((part, index) => {
          const top = document.createElement('div');
          top.className = 'pj-part-top';
          const number = document.createElement('span');
          number.className = 'pj-part-number';
          number.textContent = String(index + 1).padStart(2, '0');
          number.setAttribute('aria-hidden', 'true');
          const icon = document.createElement('i');
          icon.className = 'bi ' + icons[index];
          icon.setAttribute('aria-hidden', 'true');
          top.append(number, icon);
          const oldHeading = part.querySelector('h4');
          const heading = document.createElement('h3');
          heading.textContent = oldHeading.textContent;
          oldHeading.replaceWith(heading);
          part.prepend(top);
        });
        parts.replaceChildren(sequence);
        if (crmLink) crmLink.hidden = card.id !== "crm-custom";

        // Each project can provide its own image using data-image and data-image-alt.
        const oldImage = dialog.querySelector('.pj-dialog-image');
        const image = document.createElement('img');
        image.className = 'pj-dialog-image';
        image.hidden = true;
        image.alt = card.dataset.imageAlt || 'Immagine del progetto ' + title.textContent;
        oldImage.replaceWith(image);
        placeholder.hidden = false;
        if (imageZoom) {
          imageZoom.hidden = true;
          imageZoom.removeAttribute('href');
        }
        if (card.dataset.image) {
          image.addEventListener('load', () => {
            if (!image.isConnected) return;
            image.hidden = false;
            placeholder.hidden = true;
            if (imageZoom) {
              imageZoom.href = card.dataset.image;
              imageZoom.hidden = false;
            }
          }, { once: true });
          image.addEventListener('error', () => {
            if (!image.isConnected) return;
            image.hidden = true;
            placeholder.hidden = false;
          }, { once: true });
          image.src = card.dataset.image;
        }
        try {
          dialog.showModal();
        } catch {
          return; // Native details remain available if the dialog cannot open.
        }
        event.preventDefault();
        opener = trigger;
        document.documentElement.classList.add('pj-dialog-open');
        dialog.scrollTop = 0;
        closeButton.focus({ preventScroll: true });
      });
    });
    let closeTimer;
    const requestClose = () => {
      if (!dialog.open || dialog.classList.contains('is-closing')) return;
      if (reduced.matches) { dialog.close(); return; }
      dialog.classList.add('is-closing');
      closeTimer = window.setTimeout(() => { if (dialog.open) dialog.close(); }, 230);
    };
    closeButton.addEventListener('click', requestClose);
    dialog.addEventListener('cancel', event => { event.preventDefault(); requestClose(); });
    dialog.addEventListener('animationend', event => {
      if (event.target === dialog && event.animationName === 'project-dialog-out' && dialog.open) dialog.close();
    });
    function outside(event) {
      const r = dialog.getBoundingClientRect();
      return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
    }
    dialog.addEventListener('pointerdown', event => { backdropPressed = event.target === dialog && outside(event); });
    dialog.addEventListener('click', event => {
      if (backdropPressed && event.target === dialog && outside(event)) requestClose();
      backdropPressed = false;
    });
    dialog.addEventListener('close', () => {
      window.clearTimeout(closeTimer);
      dialog.classList.remove('is-closing');
      document.documentElement.classList.remove('pj-dialog-open');
      if (opener) opener.focus({ preventScroll: true });
      opener = null;
    });
  }

  const topButton = page.querySelector('#scrollTopBtn');
  if (topButton) {
    const syncTopButton = () => topButton.classList.toggle('show', window.scrollY > 400);
    window.addEventListener('scroll', syncTopButton, { passive: true });
    window.addEventListener('pageshow', syncTopButton);
    syncTopButton();
  }

  // Keep section links and the browser history in sync.
  page.addEventListener('click', event => {
    const topLink = event.target.closest('.scroll-top-btn');
    if (topLink && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      event.stopPropagation();
      window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
      if (event.detail === 0) {
        const heading = page.querySelector('#pj-title');
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
      return;
    }
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    const mobileIndex = link.closest('.pj-mobile-index');
    if (mobileIndex) mobileIndex.open = false;
    if (location.hash !== hash) history.pushState(null, '', hash);
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    if (event.detail === 0) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  }, true);

  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('pj-step-pending');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    page.querySelectorAll('.pj-step').forEach(step => {
      if (step.getBoundingClientRect().top < window.innerHeight) return;
      step.classList.add('pj-step-pending');
      observer.observe(step);
    });
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      page.querySelectorAll('.pj-step-pending').forEach(step => step.classList.remove('pj-step-pending'));
      observer.disconnect();
    });
  }
})();

/* Reveal project sections as they enter the viewport. */
(() => {
  'use strict';
  const page = document.querySelector('.projects-page');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!page || motion.matches || !('IntersectionObserver' in window)) return;
  const targets = [...page.querySelectorAll('.pj-section-head, .pj-case, .pj-step, .pj-contact-panel')];
  const reveal = element => {
    element.classList.remove('pj-reveal-pending');
    element.classList.add('pj-reveal-visible');
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px 24px 0px' });
  targets.forEach(element => {
    if (element.getBoundingClientRect().top < window.innerHeight || element.matches(':target')) return;
    element.classList.add('pj-reveal-pending');
    observer.observe(element);
  });
  const revealFocused = event => {
    const pending = event.target.closest('.pj-reveal-pending');
    if (pending) { reveal(pending); observer.unobserve(pending); }
  };
  page.addEventListener('focusin', revealFocused);
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    page.querySelectorAll('.pj-reveal-pending').forEach(reveal);
    observer.disconnect();
  });
})();


/* Animate the project indicators once, keeping the final values available without JavaScript. */
(() => {
  const values = [...document.querySelectorAll('.pj-hero-kpis [data-pj-count]')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!values.length || motion.matches || !('IntersectionObserver' in window)) return;
  const finish = el => {
    el.textContent = (el.dataset.prefix || '') + el.dataset.pjCount + (el.dataset.suffix || '');
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      const target = Number(el.dataset.pjCount);
      let start;
      const tick = time => {
        if (motion.matches) { finish(el); return; }
        if (start === undefined) start = time;
        const progress = Math.min((time - start) / 850, 1);
        const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        el.textContent = (el.dataset.prefix || '') + value + (el.dataset.suffix || '');
        if (progress < 1) window.requestAnimationFrame(tick);
        else finish(el);
      };
      window.requestAnimationFrame(tick);
    });
  }, { threshold: .35 });
  values.forEach(el => observer.observe(el));
})();
