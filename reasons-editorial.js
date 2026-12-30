(() => {
  const root = document.querySelector('.reasons-editorial');
  if (!root) return;
  const items = [...root.querySelectorAll('.reason-item')];
  const animations = new WeakMap();
  const expanded = new WeakMap();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setExpanded(item, open) {
    const body = item.querySelector('.reason-body');
    const summary = item.querySelector('summary');
    const start = item.open ? body.getBoundingClientRect().height : 0;
    const old = animations.get(item);
    if (old) old.cancel();
    expanded.set(item, open);
    summary.setAttribute('aria-expanded', String(open));
    if (open) item.open = true;
    const finish = () => {
      item.open = open;
      animations.delete(item);
    };
    if (reduced.matches || typeof body.animate !== 'function') { finish(); return; }
    const end = open ? body.scrollHeight : 0;
    const animation = body.animate(
      [{ height: start + 'px', overflow: 'hidden' }, { height: end + 'px', overflow: 'hidden' }],
      { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    );
    animations.set(item, animation);
    animation.onfinish = () => { if (animations.get(item) === animation) finish(); };
  }
  items.forEach(item => {
    const summary = item.querySelector('summary');
    expanded.set(item, item.open);
    summary.setAttribute('aria-expanded', String(item.open));
    summary.addEventListener('click', event => {
      event.preventDefault();
      const open = !expanded.get(item);
      if (open) items.forEach(other => {
        if (other !== item && expanded.get(other)) setExpanded(other, false);
      });
      setExpanded(item, open);
    });
  });
})();
