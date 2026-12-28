(() => {
  'use strict';
  const years = ['2022', '2023', '2024', '2025', '2026'];
  const palette = ['#003f5b', '#1895b2', '#71b9c9', '#d47151', '#9baeba'];
  const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const number = new Intl.NumberFormat('it-IT');
  const decimalNumber = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const exactEuro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const metrics = {
    fatturatoChart: { labels: years, values: [215000, 351000, 259000, 163697, 438332.12], unit: '€', format: v => exactEuro.format(v) },
    clientiChart: { labels: years, values: [77, 73, 67, 61, 44], unit: 'Clienti', format: v => number.format(v) },
    contrattiChart: { labels: years, values: [80, 75, 69, 38, 74], unit: 'Contratti', format: v => number.format(v) },
    incidenzaChart: { labels: ['2022', '2023', '2024', '2025', '2026'], values: [21, 27, 23, 16, 32], forecastIndex: 4, unit: 'Incidenza', format: v => v + '%' },
    ticketChart: { labels: years, values: [5100, 4700, 3800, 4300, 5900], unit: '€', format: v => euro.format(v) },
    pagamentiChart: { labels: ['Alla firma', 'A 60 giorni', 'A 30 giorni', 'A 90 giorni', 'Altro'], values: [63, 23, 10, 2, 2], unit: 'Quota', format: v => v + '%' }
  };

  const descriptions = {
    fatturatoChart: ['Fatturato per anno', 'Importi individuali in euro.'],
    clientiChart: ['Clienti gestiti', 'Clienti attivi per anno.'],
    contrattiChart: ['Contratti chiusi', 'Contratti conclusi per anno.'],
    incidenzaChart: ['Incidenza sul fatturato', 'Quota individuale sul fatturato aziendale, per anno.'],
    ticketChart: ['Ticket medio', 'Valore medio del contratto in euro.'],
    pagamentiChart: ['Modalità di incasso', 'Distribuzione percentuale dei termini di pagamento.']
  };
  const dialog = document.getElementById('rpDataDialog');
  const dialogTitle = document.getElementById('rp-dialog-title');
  const dialogDescription = document.getElementById('rp-dialog-description');
  const dialogLabel = document.getElementById('rp-dialog-label');
  const dialogUnit = document.getElementById('rp-dialog-unit');
  const dialogRows = document.getElementById('rp-dialog-rows');
  let opener = null;
  let backdropPressed = false;

  document.querySelectorAll('.rp-data-trigger').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.chart;
      const metric = metrics[id];
      if (!metric || !descriptions[id]) return;
      opener = button;
      dialogTitle.textContent = descriptions[id][0];
      dialogDescription.textContent = descriptions[id][1];
      dialogLabel.textContent = id === 'pagamentiChart' ? 'Categoria' : 'Anno';
      dialogUnit.textContent = metric.unit === '€' ? 'Importo' : metric.unit;
      dialogRows.replaceChildren();
      const max = Math.max(...metric.values);
      metric.labels.forEach((label, index) => {
        const row = document.createElement('tr');
        const name = document.createElement('th');
        name.scope = 'row';
        const text = document.createElement('span');
        text.textContent = label;
        const track = document.createElement('span');
        track.className = 'rp-dialog-track';
        track.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('span');
        fill.style.width = (metric.values[index] / max * 100) + '%';
        track.append(fill);
        name.append(text, track);
        const value = document.createElement('td');
        value.textContent = metric.format(metric.values[index]);
        row.append(name, value);
        dialogRows.append(row);
      });
      dialog.showModal();
      document.documentElement.classList.add('rp-dialog-open');
    });
  });
  dialog.querySelector('.rp-dialog-close').addEventListener('click', () => dialog.close());
  function outsideDialog(event) {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }
  dialog.addEventListener('pointerdown', event => { backdropPressed = event.target === dialog && outsideDialog(event); });
  dialog.addEventListener('click', event => {
    if (backdropPressed && event.target === dialog && outsideDialog(event)) dialog.close();
    backdropPressed = false;
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('rp-dialog-open');
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  });

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealItems = document.querySelectorAll('.rp-section-head, .rp-card, .rp-disclaimer');
  if (!motionPreference.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('rp-motion');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('rp-will-reveal');
        entry.target.classList.add('rp-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    revealItems.forEach((item, index) => {
      if (item.getBoundingClientRect().top < window.innerHeight * 0.94) return;
      item.style.setProperty('--reveal-delay', ((index % 3) * 65) + 'ms');
      item.classList.add('rp-will-reveal');
      revealObserver.observe(item);
    });

    const value = document.querySelector('.rp-hero-value');
    if (value && value.firstChild && value.firstChild.nodeType === Node.TEXT_NODE) {
      const valueText = value.firstChild;
      value.setAttribute('role', 'img');
      value.setAttribute('aria-label', '1.427.029,12 euro');
      const start = performance.now();
      const count = now => {
        const progress = Math.min((now - start) / 850, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        valueText.nodeValue = decimalNumber.format(1427029.12 * eased) + ' ';
        if (progress < 1 && !motionPreference.matches) requestAnimationFrame(count);
        else valueText.nodeValue = '1.427.029,12 ';
      };
      requestAnimationFrame(count);
    }
  }

  // Grow the small bar charts as they enter the viewport.
  if (!motionPreference.matches && 'IntersectionObserver' in window) {
    const bars = document.querySelectorAll('.rp-mini-bars, .rp-bars, .rp-review-history');
    const barObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('rp-graph-pending');
        entry.target.classList.add('rp-graph-visible');
        barObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    bars.forEach(bar => {
      bar.classList.add('rp-graph-pending');
      barObserver.observe(bar);
    });
  }

  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.rp-chart').forEach(chart => { chart.hidden = true; });
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Chart.defaults.font.family = "'Varela Round', sans-serif";
  Chart.defaults.color = '#3e5365';
  const grid = 'rgba(0,63,91,.09)';
  const base = {
    responsive: true, maintainAspectRatio: false,
    animation: reducedMotion ? false : { duration: 1250, easing: 'easeOutQuart', animateRotate: true, animateScale: true },
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#002d42', padding: 12, cornerRadius: 6,
        displayColors: false
      }
    }
  };

  function axes(maxTicks, formatter, min) {
    return {
      x: { grid: { display: false }, border: { color: grid }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: maxTicks, font: { size: 10 } } },
      y: {
        ...(min === undefined ? { beginAtZero: true } : { min }),
        grid: { color: grid }, border: { display: false },
        ticks: { maxTicksLimit: 5, font: { size: 10 }, ...(formatter ? { callback: formatter } : {}) }
      }
    };
  }
  function optionsFor(id, scales) {
    const metric = metrics[id];
    return {
      ...base, scales,
      plugins: {
        ...base.plugins,
        tooltip: { ...base.plugins.tooltip, callbacks: { label: c => metric.format(c.raw) } }
      }
    };
  }
  // I grafici si disegnano quando entrano nell'area visibile.
  const chartObserver = !motionPreference.matches && 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const config = pendingCharts.get(entry.target);
        if (config) {
          new Chart(entry.target, config);
          pendingCharts.delete(entry.target);
        }
        chartObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 })
    : null;
  const pendingCharts = new Map();
  function makeChart(id, config) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    if (chartObserver) {
      pendingCharts.set(canvas, config);
      chartObserver.observe(canvas);
    } else {
      new Chart(canvas, config);
    }
  }
  function lineDataset(id, color, fill, extra = {}) {
    return {
      label: metrics[id].unit, data: metrics[id].values,
      borderColor: color, backgroundColor: fill, borderWidth: 2.5,
      pointBackgroundColor: c => c.dataIndex === 4 ? '#d47151' : color,
      pointRadius: 4, pointHoverRadius: 6, pointBorderColor: '#fff', pointBorderWidth: 1.5,
      ...extra
    };
  }
  makeChart('fatturatoChart', {
    type: 'line',
    data: { labels: years, datasets: [lineDataset('fatturatoChart', '#003f5b', 'rgba(24,149,178,.10)', { fill: true, tension: .22 })] },
    options: optionsFor('fatturatoChart', axes(5, v => number.format(v / 1000) + 'k €'))
  });
  makeChart('clientiChart', {
    type: 'line',
    data: { labels: years, datasets: [lineDataset('clientiChart', '#1895b2', 'rgba(24,149,178,.08)', { fill: true, tension: .2 })] },
    options: optionsFor('clientiChart', axes(5, null, 40))
  });
  makeChart('contrattiChart', {
    type: 'bar',
    data: { labels: years, datasets: [{
      label: 'Contratti', data: metrics.contrattiChart.values,
      backgroundColor: ['#003f5b', '#003f5b', '#003f5b', '#003f5b', '#d47151'],
      borderRadius: 3, maxBarThickness: 36
    }] },
    options: optionsFor('contrattiChart', { ...axes(5), y: { ...axes(5).y, max: 100 } })
  });
  makeChart('ticketChart', {
    type: 'line',
    data: { labels: years, datasets: [lineDataset('ticketChart', '#1895b2', 'rgba(24,149,178,.10)', { fill: true, stepped: true })] },
    options: optionsFor('ticketChart', axes(5, v => number.format(v) + ' €', 3000))
  });

  function distribution(id, type, colors) {
    const metric = metrics[id];
    const canvas = document.getElementById(id);
    if (!canvas) return;
    const legend = document.createElement('ul');
    legend.className = 'rp-chart-legend';
    legend.setAttribute('aria-label', 'Legenda');
    metric.labels.forEach((label, index) => {
      const item = document.createElement('li');
      const key = document.createElement('span');
      key.className = 'rp-legend-swatch';
      key.style.backgroundColor = colors[index];
      key.setAttribute('aria-hidden', 'true');
      const value = document.createElement('strong');
      value.textContent = metric.format(metric.values[index]);
      item.append(key, document.createTextNode(label), value);
      legend.append(item);
    });
    canvas.parentElement.after(legend);
    makeChart(id, {
      type,
      data: { labels: metric.labels, datasets: [{ data: metric.values, backgroundColor: colors, borderColor: '#fff', borderWidth: 2 }] },
      options: {
        ...base, interaction: { intersect: true, mode: 'nearest' },
        ...(type === 'doughnut' ? { cutout: '62%' } : { scales: { r: { ticks: { display: false }, grid: { color: grid } } } }),
        plugins: {
          ...base.plugins,
          tooltip: { ...base.plugins.tooltip, callbacks: { label: c => c.label + ': ' + metric.format(c.raw) } }
        }
      }
    });
  }
  distribution('incidenzaChart', 'polarArea', [...palette.slice(0, 4), '#d47151']);
  distribution('pagamentiChart', 'doughnut', palette);
})();


