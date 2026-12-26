(() => {
  'use strict';
  const years = ['2022', '2023', '2024', '2025', '2026 (prev.)'];
  const palette = ['#003f5b', '#1895b2', '#71b9c9', '#d47151', '#9baeba'];
  const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const number = new Intl.NumberFormat('it-IT');
  const metrics = {
    fatturatoChart: { labels: years, values: [215000, 351000, 259000, 163697, 354000], unit: '€', format: v => euro.format(v) },
    clientiChart: { labels: years, values: [77, 73, 67, 61, 65], unit: 'Clienti', format: v => number.format(v) },
    contrattiChart: { labels: years, values: [80, 75, 69, 38, 49], unit: 'Contratti', format: v => number.format(v) },
    incidenzaChart: { labels: ['2022', '2023', '2024', '2025', '2026'], values: [21, 27, 23, 20, 25], unit: 'Incidenza', format: v => v + '%' },
    ticketChart: { labels: years, values: [5100, 4700, 3800, 4300, 7200], unit: '€', format: v => euro.format(v) },
    pagamentiChart: { labels: ['Alla firma', 'A 60 giorni', 'A 30 giorni', 'A 90 giorni', 'Altro'], values: [63, 23, 10, 2, 2], unit: 'Quota', format: v => v + '%' }
  };

  // Le tabelle rimangono disponibili anche quando il grafico non viene caricato.
  document.querySelectorAll('.rp-data[data-chart]').forEach(details => {
    const metric = metrics[details.dataset.chart];
    if (!metric) return;
    const table = document.createElement('table');
    const head = table.createTHead().insertRow();
    const labelHeading = document.createElement('th');
    labelHeading.scope = 'col';
    labelHeading.textContent = 'Periodo o categoria';
    head.append(labelHeading);
    const valueHeading = document.createElement('th');
    valueHeading.scope = 'col';
    valueHeading.textContent = metric.unit;
    head.append(valueHeading);
    const body = table.createTBody();
    metric.labels.forEach((label, index) => {
      const row = body.insertRow();
      const cell = document.createElement('th');
      cell.scope = 'row';
      cell.textContent = label;
      row.append(cell);
      row.insertCell().textContent = metric.format(metric.values[index]);
    });
    details.querySelector('.rp-table').append(table);
  });

  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.rp-data').forEach(details => { details.open = true; });
    document.querySelectorAll('.rp-chart').forEach(chart => { chart.hidden = true; });
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Chart.defaults.font.family = "'Varela Round', sans-serif";
  Chart.defaults.color = '#3e5365';
  const grid = 'rgba(0,63,91,.09)';
  const base = {
    responsive: true, maintainAspectRatio: false,
    animation: reducedMotion ? false : { duration: 650 },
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
  function makeChart(id, config) {
    const canvas = document.getElementById(id);
    if (canvas) new Chart(canvas, config);
  }
  function lineDataset(id, color, fill, extra = {}) {
    return {
      label: metrics[id].unit, data: metrics[id].values,
      borderColor: color, backgroundColor: fill, borderWidth: 2.5,
      pointBackgroundColor: c => c.dataIndex === 4 ? '#d47151' : color,
      pointRadius: 4, pointHoverRadius: 6, pointBorderColor: '#fff', pointBorderWidth: 1.5,
      segment: { borderDash: c => c.p1DataIndex === 4 ? [5, 5] : undefined, borderColor: c => c.p1DataIndex === 4 ? '#d47151' : color },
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
  distribution('incidenzaChart', 'polarArea', palette);
  distribution('pagamentiChart', 'doughnut', palette);
})();
