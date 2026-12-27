(() => {
  'use strict';
  const infos = [...document.querySelectorAll('.forecast-info')];
  if (!infos.length) return;
  function close(info, dismiss = false) {
    delete info.dataset.open;
    info.querySelector('button').setAttribute('aria-expanded', 'false');
    if (dismiss) info.dataset.dismissed = 'true';
  }
  infos.forEach(info => {
    const button = info.querySelector('button');
    button.addEventListener('click', () => {
      const wasOpen = info.dataset.open === 'true';
      infos.forEach(other => close(other));
      if (wasOpen) close(info, true);
      else {
        delete info.dataset.dismissed;
        info.dataset.open = 'true';
        button.setAttribute('aria-expanded', 'true');
      }
    });
    info.addEventListener('pointerleave', () => { delete info.dataset.dismissed; });
    info.addEventListener('focusout', event => {
      if (!info.contains(event.relatedTarget)) {
        close(info);
        delete info.dataset.dismissed;
      }
    });
  });
  document.addEventListener('click', event => {
    infos.forEach(info => { if (!info.contains(event.target)) close(info); });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') infos.forEach(info => close(info, true));
  });
})();
