document.addEventListener('DOMContentLoaded', () => {

    /* ── AOS init ── */
    if (window.AOS) AOS.init({
        duration: 800,
        easing: 'ease-out-cubic',
        once: true,
        mirror: false,
        offset: 60
    });

    /* ── Navbar scroll effect ── */
    const navbar = document.querySelector('.navbar-floating');
    if (navbar) {
        const onScroll = () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* Section navigation keeps URLs and browser history in sync. */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || this.id === 'scrollTopBtn') return;
            const hash = this.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.getElementById(decodeURIComponent(hash.slice(1)));
            if (!target) return;
            event.preventDefault();
            if (window.location.hash !== hash) history.pushState(null, '', hash);
            const offset = navbar ? navbar.offsetHeight + 30 : 80;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            closeMobileMenu({ restoreFocus: false });
            window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            if (event.detail === 0) {
                if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        });
    });

    /* ── Animate progress bars on scroll ── */
    const progressBars = document.querySelectorAll('.progress-bar-fill');
    const animateProgress = () => {
        progressBars.forEach(bar => {
            const rect = bar.getBoundingClientRect();
            if (rect.top < window.innerHeight - 50) {
                bar.style.width = bar.style.width; // trigger reflow
            }
        });
    };
    window.addEventListener('scroll', animateProgress, { passive: true });

    /* ── TASK Explorer Tabs ── */
    const taskTabs = document.querySelectorAll('.task-tab');
    const taskPanels = document.querySelectorAll('.task-panel');

    if (taskTabs.length > 0 && taskPanels.length > 0) {
        taskTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                taskTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
                taskPanels.forEach(p => p.classList.remove('active'));

                tab.classList.add('active');
                tab.setAttribute('aria-pressed', 'true');
                const targetId = 'panel-' + tab.getAttribute('data-tab');
                const targetPanel = document.getElementById(targetId);
                if (targetPanel) {
                    targetPanel.classList.add('active');
                }
            });
        });
    }
    /* ── Scroll to Top Button ── */
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateScrollTop = () => scrollTopBtn.classList.toggle('show', window.scrollY > 400);
        window.addEventListener('scroll', updateScrollTop, { passive: true });
        window.addEventListener('pageshow', updateScrollTop);
        updateScrollTop();

        scrollTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
            if (e.detail === 0) {
                const heading = document.querySelector('main h1') || document.querySelector('h1');
                if (heading) {
                    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
                    heading.focus({ preventScroll: true });
                }
            }
        });
    }

    /* ── Evoluzione Professionale — Interactive Evolution Hub ── */
    const evoHub = document.getElementById('evoHub');
    if (evoHub) {
        const evoData = [
            {
                num: '01 / 06',
                icon: 'bi-briefcase-fill',
                title: 'Area Commerciale',
                impact: 'Visione Strategica',
                before: 'Gestione delle attività commerciali focalizzata soprattutto sull’operatività quotidiana.',
                after: 'Approccio strategico: analisi dei trend, identificazione delle opportunità, pianificazione commerciale e gestione strutturata del portafoglio clienti.'
            },
            {
                num: '02 / 06',
                icon: 'bi-graph-up-arrow',
                title: 'KPI e Performance',
                impact: 'Data-Driven',
                before: 'Monitoraggio dei risultati limitato ai numeri principali, senza una vera lettura predittiva.',
                after: 'Gestione avanzata dei KPI: analisi dei dati, interpretazione dei segnali, definizione di obiettivi misurabili e ottimizzazione continua delle performance.'
            },
            {
                num: '03 / 06',
                icon: 'bi-people-fill',
                title: 'Gestione dei Clienti e Relazioni',
                impact: 'Partnership',
                before: 'Relazioni gestite in modo reattivo, con focus sulla singola trattativa.',
                after: 'Costruzione di partnership solide: ascolto attivo, visione di lungo periodo, gestione end‑to‑end e sviluppo di relazioni basate su fiducia e trasparenza.'
            },
            {
                num: '04 / 06',
                icon: 'bi-kanban-fill',
                title: 'Project Management',
                impact: 'End-to-End',
                before: 'Supporto operativo ai progetti, con responsabilità limitate alle fasi esecutive.',
                after: 'Gestione completa: dall’idea alla realizzazione, coordinamento dei team, definizione delle priorità, controllo dei tempi e dei risultati.'
            },
            {
                num: '05 / 06',
                icon: 'bi-diagram-3-fill',
                title: 'Team e Collaborazione',
                impact: 'Leadership',
                before: 'Collaborazione interna basata principalmente sullo scambio di informazioni.',
                after: 'Leadership collaborativa: coordinamento di piccoli team, condivisione di obiettivi, supporto alla crescita delle persone e gestione efficace delle dinamiche di gruppo.'
            },
            {
                num: '06 / 06',
                icon: 'bi-mortarboard-fill',
                title: 'Formazione e Crescita Personale',
                impact: 'Continuous Learning',
                before: 'Aggiornamento sporadico, legato alle necessità del momento.',
                after: 'Formazione continua: investo tempo e risorse per ampliare competenze commerciali, digitali e gestionali, portando valore concreto ai progetti che seguo.'
            }
        ];

        let currentIdx = 0;
        const tabs = evoHub.querySelectorAll('.evo-tab');
        const dots = evoHub.querySelectorAll('.evo-dot');
        const stageKicker = document.getElementById('evoStageKicker');
        const stageTitle = document.getElementById('evoStageTitle');
        const beforeText = document.getElementById('evoBeforeText');
        const afterText = document.getElementById('evoAfterText');
        const comparison = document.getElementById('evoComparison');
        const prevBtn = document.getElementById('evoPrevBtn');
        const nextBtn = document.getElementById('evoNextBtn');

        let switchTimer;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const mobilePrev = evoHub.querySelector('[data-evo-prev]');
        const mobileNext = evoHub.querySelector('[data-evo-next]');
        const pauseBtn = document.getElementById('evoPauseBtn');
        const autoDelay = 6500;
        const mobileViewport = window.matchMedia('(max-width: 767.98px)');
        let autoTimer, inView = !('IntersectionObserver' in window);
        let paused = reducedMotion.matches, keyboardFocus = false;

        function scheduleAuto() {
            clearTimeout(autoTimer);
            if (!mobileViewport.matches && !paused && inView && !document.hidden && !keyboardFocus) {
                autoTimer = setTimeout(() => renderEvolution(currentIdx + 1), autoDelay);
            }
        }
        function syncPause() {
            if (!pauseBtn) return;
            pauseBtn.setAttribute('aria-pressed', String(paused));
            pauseBtn.setAttribute('aria-label', paused ? 'Riprendi lo scorrimento automatico' : 'Metti in pausa lo scorrimento automatico');
            const icon = pauseBtn.querySelector('i');
            if (icon) icon.className = 'bi ' + (paused ? 'bi-play-fill' : 'bi-pause-fill');
            stageTitle.setAttribute('aria-live', paused ? 'polite' : 'off');
        }
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                paused = !paused;
                syncPause();
                scheduleAuto();
            });
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver(entries => {
                    inView = entries[0].isIntersecting;
                    scheduleAuto();
                }, { threshold: .12 });
                observer.observe(evoHub);
            }
            document.addEventListener('visibilitychange', scheduleAuto);
            mobileViewport.addEventListener('change', scheduleAuto);
            evoHub.addEventListener('focusin', event => {
                keyboardFocus = event.target.matches(':focus-visible');
                scheduleAuto();
            });
            evoHub.addEventListener('focusout', event => {
                keyboardFocus = !!event.relatedTarget && evoHub.contains(event.relatedTarget) && event.relatedTarget.matches(':focus-visible');
                scheduleAuto();
            });
            reducedMotion.addEventListener('change', () => {
                if (reducedMotion.matches) paused = true;
                syncPause();
                scheduleAuto();
            });
            syncPause();
            scheduleAuto();
        }

        function renderEvolution(index) {
            currentIdx = (index + evoData.length) % evoData.length;
            const item = evoData[currentIdx];

            tabs.forEach((tab, i) => {
                const active = i === currentIdx;
                tab.classList.toggle('active', active);
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
            });
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIdx);
                dot.setAttribute('aria-pressed', String(i === currentIdx));
            });

            clearTimeout(switchTimer);
            comparison.classList.toggle('is-switching', !reducedMotion.matches);
            const update = () => {
                stageKicker.textContent = 'Pilastro ' + item.num;
                stageTitle.textContent = item.title;
                beforeText.textContent = item.before;
                afterText.textContent = item.after;
                comparison.classList.remove('is-switching');
            };
            if (reducedMotion.matches) update();
            else switchTimer = setTimeout(update, 160);
            scheduleAuto();
        }

        tabs.forEach((tab, i) => {
            tab.tabIndex = i === 0 ? 0 : -1;
            tab.addEventListener('click', () => renderEvolution(i));
            tab.addEventListener('keydown', event => {
                let target;
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (currentIdx + 1) % tabs.length;
                else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (currentIdx + tabs.length - 1) % tabs.length;
                else if (event.key === 'Home') target = 0;
                else if (event.key === 'End') target = tabs.length - 1;
                else return;
                event.preventDefault();
                renderEvolution(target);
                tabs[target].focus();
            });
        });
        dots.forEach((dot, i) => dot.addEventListener('click', () => renderEvolution(i)));
        [prevBtn, mobilePrev].filter(Boolean).forEach(button => button.addEventListener('click', () => renderEvolution(currentIdx - 1)));
        [nextBtn, mobileNext].filter(Boolean).forEach(button => button.addEventListener('click', () => renderEvolution(currentIdx + 1)));
        evoHub.classList.add('evo-ready');
    }

    /* ── Vision Cards Mobile Scroll Highlight ── */
    const visionCards = document.querySelectorAll('#chi-sono .vision-card');
    if (visionCards.length > 0) {
        const updateActiveVisionCard = () => {
            if (window.innerWidth >= 768) {
                visionCards.forEach(card => card.classList.remove('mobile-active'));
                return;
            }
            const viewportCenter = window.innerHeight / 2;
            let closestCard = null;
            let closestDistance = Infinity;

            visionCards.forEach(card => {
                const rect = card.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < window.innerHeight) {
                    const cardCenter = rect.top + rect.height / 2;
                    const distance = Math.abs(cardCenter - viewportCenter);
                    if (distance < closestDistance) {
                        closestDistance = distance;
                        closestCard = card;
                    }
                }
            });

            visionCards.forEach(card => {
                card.classList.toggle('mobile-active', card === closestCard);
            });
        };

        window.addEventListener('scroll', updateActiveVisionCard, { passive: true });
        window.addEventListener('resize', updateActiveVisionCard, { passive: true });
        updateActiveVisionCard();
    }

    /* Navigazione mobile */
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileSidebar = document.getElementById('mobileSidebar');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    const sidebarBackdrop = document.getElementById('sidebarBackdrop');
    let menuOpen = false;
    let previousOverflow = '';

    function closeMobileMenu({ restoreFocus = true } = {}) {
        if (!menuOpen || !mobileSidebar || !mobileMenuBtn || !sidebarBackdrop) return;
        menuOpen = false;
        mobileSidebar.classList.remove('open');
        sidebarBackdrop.classList.remove('show');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileSidebar.inert = true;
        mobileSidebar.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = previousOverflow;
        document.documentElement.classList.remove('mobile-nav-open');
        if (restoreFocus && mobileMenuBtn.getClientRects().length) mobileMenuBtn.focus({ preventScroll: true });
    }

    if (mobileMenuBtn && mobileSidebar && mobileMenuClose && sidebarBackdrop) {
        mobileMenuBtn.setAttribute('aria-controls', 'mobileSidebar');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileMenuBtn.setAttribute('aria-label', 'Apri il menu');
        mobileMenuBtn.addEventListener('click', () => {
            if (menuOpen) return;
            menuOpen = true;
            previousOverflow = document.body.style.overflow;
            mobileSidebar.inert = false;
            mobileSidebar.removeAttribute('aria-hidden');
            mobileSidebar.classList.add('open');
            sidebarBackdrop.classList.add('show');
            mobileMenuBtn.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
            document.documentElement.classList.add('mobile-nav-open');
            mobileMenuClose.focus({ preventScroll: true });
        });
        mobileMenuClose.addEventListener('click', () => closeMobileMenu());
        sidebarBackdrop.addEventListener('click', () => closeMobileMenu());
        mobileSidebar.addEventListener('click', event => {
            if (event.target.closest('a')) closeMobileMenu({ restoreFocus: false });
        });
        document.addEventListener('keydown', event => {
            if (!menuOpen) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                closeMobileMenu();
            } else if (event.key === 'Tab') {
                const controls = [...mobileSidebar.querySelectorAll('a[href], button:not([disabled])')]
                    .filter(element => element.getClientRects().length);
                if (!controls.length) return;
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (event.shiftKey && (document.activeElement === first || !mobileSidebar.contains(document.activeElement))) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });
        window.matchMedia('(min-width: 992px)').addEventListener('change', event => {
            if (event.matches) closeMobileMenu({ restoreFocus: false });
        });
        window.addEventListener('pageshow', () => closeMobileMenu({ restoreFocus: false }));
    }

});

/* Animate the hero metrics once, when they enter the viewport. */
(() => {
    const init = () => {
        const metrics = document.querySelectorAll('.signature-metric');
        if (!metrics.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const format = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 });
        const animate = metric => {
            const number = metric.querySelector('[data-count]');
            if (!number) return;
            const target = Number(number.dataset.count);
            const start = performance.now();
            metric.classList.add('is-counted');
            const frame = now => {
                const progress = Math.min((now - start) / 1400, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const value = target < 10 && !Number.isInteger(target)
                    ? Math.round(target * eased * 10) / 10
                    : Math.round(target * eased);
                number.textContent = format.format(value);
                if (progress < 1) requestAnimationFrame(frame);
            };
            requestAnimationFrame(frame);
        };
        if (!('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animate(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        metrics.forEach(metric => observer.observe(metric));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();


/* Reveal Panoramica content once, including in desktop view on touch devices. */
(() => {
    const init = () => {
        const home = document.querySelector('.home-page');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (!home || reducedMotion.matches || !('IntersectionObserver' in window)) return;
        const items = [...home.querySelectorAll('[data-reveal]')];
        if (!items.length) return;

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0, rootMargin: '0px 0px -5% 0px' });

        items.forEach(item => {
            const delay = Math.min(200, Math.max(0, Number(item.dataset.revealDelay) || 0));
            if (delay) item.style.setProperty('--reveal-delay', delay + 'ms');
            const nested = item.parentElement.closest('[data-reveal]');
            const rect = item.getBoundingClientRect();
            if (nested || (rect.top < window.innerHeight && rect.bottom > 0)) {
                item.classList.add('is-revealed');
            } else {
                observer.observe(item);
            }
        });
        home.classList.add('reveal-ready');
        home.addEventListener('focusin', event => {
            let item = event.target.closest('[data-reveal]');
            while (item && home.contains(item)) {
                item.classList.add('is-revealed');
                observer.unobserve(item);
                item = item.parentElement.closest('[data-reveal]');
            }
        });
        reducedMotion.addEventListener('change', event => {
            if (!event.matches) return;
            observer.disconnect();
            home.classList.remove('reveal-ready');
        });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();


/* Reveal each project card independently in Panoramica. */
(() => {
    const init = () => {
        const grid = document.querySelector('.home-page #progetti .projects-bento-grid');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (!grid || reduced.matches || !('IntersectionObserver' in window)) return;
        const cards = [...grid.querySelectorAll('.pb-card')];
        if (!cards.length) return;
        const enter = card => {
            card.classList.remove('project-pending');
            card.classList.add('project-entered');
        };
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                enter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0, rootMargin: '0px 0px -3% 0px' });
        cards.forEach((card, index) => {
            card.style.setProperty('--project-entry-delay', (index % 3) * 65 + 'ms');
            const rect = card.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) enter(card);
            else {
                card.classList.add('project-pending');
                observer.observe(card);
            }
        });
        grid.classList.add('project-reveal-ready');
        grid.addEventListener('focusin', event => {
            const card = event.target.closest('.pb-card');
            if (card) { enter(card); observer.unobserve(card); }
        });
        reduced.addEventListener('change', () => {
            if (!reduced.matches) return;
            observer.disconnect();
            grid.classList.remove('project-reveal-ready');
            cards.forEach(card => card.classList.remove('project-pending', 'project-entered'));
        });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();


/* Shared profile PDF panel */
(() => {
  const assetBase = new URL('.', document.currentScript?.src || document.baseURI);
  const init = () => {
    const key = 'profile-pdf-dismissed';
    try { if (sessionStorage.getItem(key)) return; } catch (_) {}
    if (document.getElementById('profilePdfPanel')) return;
    const panel = document.createElement('aside');
    panel.id = 'profilePdfPanel';
    panel.className = 'profile-pdf';
    panel.setAttribute('aria-label', 'Spin-off PDF');
    panel.innerHTML = `
      <div class="profile-pdf-bar">
        <button type="button" class="profile-pdf-toggle" aria-expanded="false" aria-controls="profilePdfContent">
          <span class="profile-pdf-icon" aria-hidden="true"><i class="bi bi-file-earmark-pdf"></i><b><i class="bi bi-download"></i></b></span>
          <span>Spin-off PDF</span>
        </button>
        <button type="button" class="profile-pdf-close" aria-label="Chiudi il pannello PDF"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
      </div>
      <div id="profilePdfContent" class="profile-pdf-content" inert aria-hidden="true">
        <div class="profile-pdf-inner">
          <div class="profile-pdf-step" data-step="intro">
            <p>Il mio portfolio, in formato PDF</p>
            <button type="button" class="profile-pdf-action">Scarica lo spin-off <i class="bi bi-download" aria-hidden="true"></i></button>
          </div>
          <div class="profile-pdf-step" data-step="confirm" hidden>
            <p>Vuoi scaricare il PDF?</p>
            <div><button type="button" class="profile-pdf-accept">Conferma</button><button type="button" class="profile-pdf-cancel">Annulla</button></div>
          </div>
          <div class="profile-pdf-step" data-step="status" hidden>
            <p role="status">Download avviato.</p>
            <button type="button" class="profile-pdf-cancel">Chiudi avviso</button>
          </div>
        </div>
      </div>`;
    document.body.append(panel);
    const toggle = panel.querySelector('.profile-pdf-toggle');
    const content = panel.querySelector('.profile-pdf-content');
    const inner = panel.querySelector('.profile-pdf-inner');
    const steps = [...panel.querySelectorAll('.profile-pdf-step')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let step = 'intro', generation = 0, busy = false;
    const reset = () => {
      generation++; busy = false;
      inner.getAnimations().forEach(animation => animation.cancel());
      steps.forEach(node => { node.getAnimations().forEach(animation => animation.cancel()); node.hidden = node.dataset.step !== 'intro'; });
      step = 'intro';
    };
    const expand = open => {
      toggle.setAttribute('aria-expanded', String(open));
      content.inert = !open;
      content.setAttribute('aria-hidden', String(!open));
      panel.classList.toggle('is-open', open);
      if (!open) reset();
    };
    const changeStep = async target => {
      if (busy || target === step) return;
      busy = true;
      const ticket = ++generation;
      const old = steps.find(node => node.dataset.step === step);
      const next = steps.find(node => node.dataset.step === target);
      const height = inner.getBoundingClientRect().height;
      if (!reduced.matches && old.animate) {
        const exit = old.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-5px)' }], { duration: 120, fill: 'forwards', easing: 'ease-in' });
        try { await exit.finished; } catch (_) { return; }
        if (ticket !== generation) return;
        exit.cancel();
      }
      old.hidden = true; next.hidden = false; step = target;
      if (!reduced.matches && next.animate) {
        const end = inner.getBoundingClientRect().height;
        inner.animate([{ height: height + 'px', overflow: 'hidden' }, { height: end + 'px', overflow: 'hidden' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
        const enter = next.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
        try { await enter.finished; } catch (_) { return; }
      }
      if (ticket !== generation) return;
      busy = false;
      (next.querySelector('button') || toggle).focus({ preventScroll: true });
    };
    const closeOnOutside = event => {
      if (panel.classList.contains('is-open') && !panel.contains(event.target)) expand(false);
    };
    document.addEventListener('pointerdown', closeOnOutside, true);
    toggle.addEventListener('click', () => expand(toggle.getAttribute('aria-expanded') !== 'true'));
    panel.querySelector('.profile-pdf-close').addEventListener('click', () => {
      try { sessionStorage.setItem(key, '1'); } catch (_) {}
      document.removeEventListener('pointerdown', closeOnOutside, true);
      panel.classList.add('is-dismissed'); panel.inert = true;
      if (reduced.matches) panel.remove(); else setTimeout(() => panel.remove(), 220);
    });
    panel.querySelector('.profile-pdf-action').addEventListener('click', () => changeStep('confirm'));
    panel.querySelector('.profile-pdf-accept').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = new URL('downloads/Dietro-le-quinte-Il-backstage-della-mia-crescita.pdf?v=20261228', assetBase).href;
      link.download = 'Dietro le quinte - Il backstage della mia crescita.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      changeStep('status');
    });
    panel.querySelectorAll('.profile-pdf-cancel').forEach(button => button.addEventListener('click', () => changeStep('intro')));
    panel.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (step !== 'intro') changeStep('intro');
      else { expand(false); toggle.focus(); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();


/* Animate overview results when each group enters the viewport. */
(() => {
  const init = () => {
    const section = document.querySelector('.home-page #risultati.results-refined');
    if (!section || !('IntersectionObserver' in window)) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;
    const animate = element => {
      const original = element.textContent;
      const match = original.match(/[\d.]+(?:,\d+)?/);
      if (!match) return;
      const number = match[0];
      const decimals = (number.split(',')[1] || '').length;
      const target = Number(number.replace(/\./g, '').replace(',', '.'));
      if (!Number.isFinite(target)) return;
      const prefix = original.slice(0, match.index);
      const suffix = original.slice(match.index + number.length);
      const format = new Intl.NumberFormat('it-IT', {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      });
      const value = document.createElement('span');
      value.setAttribute('aria-hidden', 'true');
      const accessible = document.createElement('span');
      accessible.className = 'visually-hidden';
      accessible.textContent = original;
      element.replaceChildren(value, accessible);
      const start = performance.now();
      const frame = now => {
        const progress = Math.min((now - start) / 1350, 1);
        if (progress === 1 || reduced.matches) {
          element.textContent = original;
          return;
        }
        const eased = 1 - Math.pow(1 - progress, 3);
        value.textContent = prefix + format.format(target * eased) + suffix;
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.querySelectorAll(
          '.results-current-main > strong, .results-current-metrics strong, .results-incidence > span:first-child b, .history-value, .history-panel dd'
        ).forEach(animate);
      });
    }, { threshold: 0.12 });
    section.querySelectorAll('.results-current, .history-panel').forEach(group => observer.observe(group));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
