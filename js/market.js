/* ============================================================
   Vantrex Market — Market Overview page
   ------------------------------------------------------------
   !! ILLUSTRATIVE DATA — NOT A LIVE FEED !!

   Everything below is generated in the browser. There is NO
   call to CoinGecko, Binance, CoinMarketCap, or any other
   price source. The point is to demonstrate the interaction
   pattern (sortable table, row selection, live-ish updates,
   chart) so a real feed can be dropped in later.

   To wire in a real data source:
     1. Replace the ASSETS array with a fetch to your backend.
        Your backend should proxy the upstream API so the key
        isn't exposed in the browser.
     2. Keep the same object shape: { sym, name, price, change,
        volume, cap, color } — the rest of this file reads those
        fields by name.
     3. Delete the `jitter()` timer, or repurpose it to poll
        your backend every N seconds instead of mutating locally.
   ============================================================ */
(function () {
  'use strict';

  const table = document.querySelector('[data-market-table]');
  if (!table) return;

  /* ---------- Asset catalogue ---------------------------------
     Prices, volumes, caps and colour accents are indicative
     placeholders. `color` is a muted brand-adjacent accent used
     for the symbol badge only — it is not a data field.
  ------------------------------------------------------------- */
  const ASSETS = [
    { sym: 'BTC',   name: 'Bitcoin',    price:  67412.50, change:  1.84, volume: 32.4e9, cap: 1.33e12, color: '#C77B22' },
    { sym: 'ETH',   name: 'Ethereum',   price:   3512.80, change:  0.62, volume: 18.7e9, cap: 422.1e9, color: '#5A6FB5' },
    { sym: 'SOL',   name: 'Solana',     price:    164.22, change: -0.94, volume:  4.1e9, cap:  76.3e9, color: '#6B4FBF' },
    { sym: 'ADA',   name: 'Cardano',    price:    0.6124, change:  2.31, volume:  1.8e9, cap:  21.9e9, color: '#2E4E9E' },
    { sym: 'USDC',  name: 'USD Coin',   price:    1.0021, change:  0.01, volume:  8.9e9, cap:  34.2e9, color: '#3D72B5' },
    { sym: 'MATIC', name: 'Polygon',    price:    0.8814, change: -1.42, volume: 892e6,  cap:   8.7e9, color: '#6E4BB0' },
    { sym: 'DOT',   name: 'Polkadot',   price:    7.2140, change:  0.88, volume: 421e6,  cap:   9.8e9, color: '#B84A80' },
    { sym: 'AVAX',  name: 'Avalanche',  price:   36.8500, change: -2.16, volume: 638e6,  cap:  14.1e9, color: '#B85450' },
    { sym: 'LINK',  name: 'Chainlink',  price:   17.4200, change:  1.05, volume: 512e6,  cap:  10.4e9, color: '#3D5FA8' },
    { sym: 'XRP',   name: 'Ripple',     price:    0.5188, change: -0.37, volume:  1.4e9, cap:  28.9e9, color: '#3A4550' }
  ];

  /* ---------- Official Asset Logos (Crisp Vector SVGs) ------- */
  const COIN_ICONS = {
    BTC: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#F7931A"/><path fill="#FFF" d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783-1.728-.431-.709 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.535 2.15-4.156.988-5.328.696l.95-3.813c1.172.292 4.929.872 4.378 3.117zm.536-5.57c-.487 1.953-3.495.96-4.47.717l.86-3.45c.976.244 4.114.7 3.61 2.733z"/></svg>',
    ETH: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#627EEA"/><g fill="#FFF" fill-rule="nonzero"><path fill-opacity=".6" d="M16 4v8.87l7.495 3.35z"/><path d="M16 4L8.5 16.22l7.5-3.35z"/><path fill-opacity=".6" d="M16 21.968v6.027L23.5 17.616z"/><path d="M16 27.995v-6.028L8.5 17.616z"/><path fill-opacity=".2" d="M16 20.573l7.495-4.353L16 12.87z"/><path fill-opacity=".6" d="M8.5 16.22l7.5 4.353V12.87z"/></g></svg>',
    SOL: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="solGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#00FFA3"/><stop offset="100%" stop-color="#DC1FFF"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="#13131A"/><path fill="url(#solGrad)" d="M8.7 18.7a.8.8 0 0 1 .57-.24h13.9a.4.4 0 0 1 .29.68l-2.4 2.4a.8.8 0 0 1-.57.24H6.6a.4.4 0 0 1-.29-.68l2.4-2.4zm0-8.2a.8.8 0 0 1 .57-.24h13.9a.4.4 0 0 1 .29.68l-2.4 2.4a.8.8 0 0 1-.57.24H6.6a.4.4 0 0 1-.29-.68l2.4-2.4zm14.6 4.1a.8.8 0 0 1-.57.24H8.8a.4.4 0 0 1-.29-.68l2.4-2.4a.8.8 0 0 1 .57-.24h13.9a.4.4 0 0 1 .29.68l-2.4 2.4z"/></svg>',
    USDC: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#2775CA"/><path fill="#FFF" d="M16 6a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18.333A8.333 8.333 0 1 1 16 7.667a8.333 8.333 0 0 1 0 16.666z"/><path fill="#FFF" d="M17.25 10.5v1.28c1.65.25 2.65 1.25 2.7 2.62h-1.7c-.05-.8-.65-1.3-1.6-1.3-.95 0-1.5.5-1.5 1.15 0 .7.5 1 1.6 1.3 1.95.55 3.1 1.2 3.1 2.95 0 1.5-1.15 2.5-2.6 2.7v1.3h-1.5v-1.3c-1.8-.25-2.85-1.35-2.9-2.75h1.75c.05.9.75 1.45 1.75 1.45 1.05 0 1.65-.55 1.65-1.25 0-.75-.55-1.1-1.75-1.4-1.9-.5-2.95-1.25-2.95-2.85 0-1.4 1.1-2.4 2.45-2.65V10.5h1.5z"/></svg>',
    XRP: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#23292F"/><path fill="#FFF" d="M24.7 8h2.3l-5.8 5.7c-1.8 1.8-4.8 1.8-6.6 0L8.8 8h2.3l4.7 4.6c1.1 1.1 2.8 1.1 3.9 0L24.7 8zm-17.4 16H5l5.8-5.7c1.8-1.8 4.8-1.8 6.6 0l5.8 5.7h-2.3l-4.7-4.6c-1.1-1.1-2.8-1.1-3.9 0L7.3 24z"/></svg>',
    ADA: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#0033AD"/><circle cx="16" cy="16" r="2.5" fill="#FFF"/><circle cx="16" cy="9.5" r="1.3" fill="#FFF"/><circle cx="16" cy="22.5" r="1.3" fill="#FFF"/><circle cx="9.5" cy="16" r="1.3" fill="#FFF"/><circle cx="22.5" cy="16" r="1.3" fill="#FFF"/><circle cx="11.4" cy="11.4" r="1.3" fill="#FFF"/><circle cx="20.6" cy="11.4" r="1.3" fill="#FFF"/><circle cx="11.4" cy="20.6" r="1.3" fill="#FFF"/><circle cx="20.6" cy="20.6" r="1.3" fill="#FFF"/><circle cx="16" cy="6.2" r=".9" fill="#FFF"/><circle cx="16" cy="25.8" r=".9" fill="#FFF"/><circle cx="6.2" cy="16" r=".9" fill="#FFF"/><circle cx="25.8" cy="16" r=".9" fill="#FFF"/><circle cx="9.1" cy="9.1" r=".9" fill="#FFF"/><circle cx="22.9" cy="9.1" r=".9" fill="#FFF"/><circle cx="9.1" cy="22.9" r=".9" fill="#FFF"/><circle cx="22.9" cy="22.9" r=".9" fill="#FFF"/></svg>',
    AVAX: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#E84142"/><path fill="#FFF" d="M20.9 22.8a1.3 1.3 0 0 1-1.1-.6l-8-14a1.3 1.3 0 0 1 1.1-1.9h2.8c.5 0 .9.3 1.1.7l6.8 12.1a1.3 1.3 0 0 1-1.1 1.9h-1.6zm-8.8 0a1.3 1.3 0 0 1-1.1-.7l-2.7-4.7a1.3 1.3 0 0 1 1.1-2h2.2c.5 0 .9.3 1.1.7l1.5 2.7a1.3 1.3 0 0 1-1.1 2h-1zm10.7-3.8c-.5 0-.9-.3-1.1-.7l-.9-1.6a1.3 1.3 0 0 1 1.1-2h1.8a1.3 1.3 0 0 1 1.1.7l1 1.8a1.3 1.3 0 0 1-1.1 1.8h-1.9z"/></svg>',
    MATIC: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#8247E5"/><path fill="#FFF" d="M20.6 13.7c-.5-.3-1.1-.3-1.6 0l-3.3 1.9-2.2 1.3-3.3 1.9c-.5.3-.8.9-.8 1.4v3.8c0 .6.3 1.1.8 1.4.5.3 1.1.3 1.6 0l3.3-1.9v-3.8l2.2-1.3 3.3 1.9v3.8l3.3-1.9c.5-.3.8-.9.8-1.4v-3.8c0-.6-.3-1.1-.8-1.4l-3.3-1.9zm-9.2 4.6l-2.2-1.3v-2.5c0-.6.3-1.1.8-1.4.5-.3 1.1-.3 1.6 0l3.3 1.9 2.2 1.3-3.3 1.9-2.4.1zm11.2-5.7l-3.3-1.9c-.5-.3-1.1-.3-1.6 0l-3.3 1.9v2.5l2.2 1.3 3.3-1.9 2.2-1.3.5-.6z"/></svg>',
    DOT: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#E6007A"/><ellipse cx="16" cy="16" rx="6.5" ry="9.5" fill="none" stroke="#FFF" stroke-width="2.8"/><circle cx="16" cy="6" r="1.8" fill="#FFF"/><circle cx="16" cy="26" r="1.8" fill="#FFF"/></svg>',
    LINK: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#375BD2"/><path fill="#FFF" d="M16 7.5L9.5 11.2v9.6L16 24.5l6.5-3.7v-9.6L16 7.5zm4.2 11.8L16 21.7l-4.2-2.4v-6.6L16 10.3l4.2 2.4v6.6z"/></svg>'
  };

  const getBadgeHtml = (a, extraClass) => {
    const cls = extraClass ? ' ' + extraClass : '';
    if (COIN_ICONS[a.sym]) {
      return '<span class="asset-badge' + cls + '" aria-label="' + a.name + '">' + COIN_ICONS[a.sym] + '</span>';
    }
    return '<span class="asset-badge' + cls + '" style="background:' + a.color + '">' + a.sym.slice(0, 2) + '</span>';
  };

  /* ---------- State ------------------------------------------- */
  let sortKey     = 'cap';
  let sortDir     = 'desc';
  let filter      = '';

  const hashSym = (location.hash || '').replace('#', '').toUpperCase();
  let selectedSym = ASSETS.some(a => a.sym === hashSym) ? hashSym : 'BTC';

  let rangeDays = 30;
  let chart     = null;

  /* ---------- DOM refs ---------------------------------------- */
  const tbody        = table.querySelector('tbody');
  const countEl      = document.querySelector('[data-market-count]');
  const emptyEl      = document.querySelector('[data-market-empty]');
  const searchEl     = document.querySelector('[data-market-search]');
  const detailEl     = document.querySelector('[data-asset-detail]');
  const chartTitleEl = document.querySelector('[data-chart-title]');
  const chartSubEl   = document.querySelector('[data-chart-sub]');
  const chartPriceEl = document.querySelector('[data-chart-price]');
  const chartChangeEl= document.querySelector('[data-chart-change]');
  const chartCanvas  = document.getElementById('marketChart');

  /* ---------- Format helpers ---------------------------------- */
  const formatPrice = (v) => {
    if (v >= 1000) return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (v >= 1)    return '$' + v.toFixed(2);
    return '$' + v.toFixed(4);
  };

  const formatAxisPrice = (v) => {
    if (v >= 1000) return '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k';
    if (v >= 1)    return '$' + v.toFixed(0);
    return '$' + v.toFixed(2);
  };

  const formatChange = (v) => (v >= 0 ? '+' : '') + v.toFixed(2) + '%';

  const formatVolume = (v) => {
    if (v >= 1e9) return '$' + (v / 1e9).toFixed(1) + 'B';
    if (v >= 1e6) return '$' + (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return '$' + (v / 1e3).toFixed(1) + 'K';
    return '$' + Math.round(v);
  };

  const formatCap = (v) => {
    if (v >= 1e12) return '$' + (v / 1e12).toFixed(2) + 'T';
    if (v >= 1e9)  return '$' + (v / 1e9).toFixed(1) + 'B';
    if (v >= 1e6)  return '$' + (v / 1e6).toFixed(1) + 'M';
    return '$' + Math.round(v);
  };

  const changePill = (v) => {
    const dir = v < 0 ? 'is-down' : 'is-up';
    return '<span class="change-pill ' + dir + '">' + formatChange(v) + '</span>';
  };

  /* ---------- Sorting ----------------------------------------- */
  const getSorted = () => {
    let rows = ASSETS.slice();

    if (filter) {
      const q = filter.toLowerCase();
      rows = rows.filter(a =>
        a.sym.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q)
      );
    }

    rows.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string') {
        return sortDir === 'asc'
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });

    return rows;
  };

  const updateSortIndicators = () => {
    table.querySelectorAll('thead th').forEach(th => {
      th.removeAttribute('aria-sort');
      if (th.dataset.sortKey === sortKey) {
        th.setAttribute('aria-sort', sortDir === 'asc' ? 'ascending' : 'descending');
      }
    });
  };

  /* ---------- Table rendering --------------------------------- */
  const renderTable = () => {
    const rows = getSorted();

    tbody.innerHTML = rows.map(a => {
      const selected = a.sym === selectedSym ? ' is-selected' : '';
      return '<tr data-sym="' + a.sym + '" tabindex="0" class="' + selected.trim() + '">' +
        '<td>' +
          '<div class="asset-cell">' +
            getBadgeHtml(a) +
            '<span class="asset-cell__meta">' +
              '<span class="asset-cell__sym">' + a.sym + '</span>' +
              '<span class="asset-cell__name">' + a.name + '</span>' +
            '</span>' +
          '</div>' +
        '</td>' +
        '<td class="num" data-price>' + formatPrice(a.price) + '</td>' +
        '<td class="num" data-change>' + changePill(a.change) + '</td>' +
        '<td class="num" data-volume>' + formatVolume(a.volume) + '</td>' +
        '<td class="num" data-cap>' + formatCap(a.cap) + '</td>' +
      '</tr>';
    }).join('');

    if (countEl) {
      countEl.textContent = rows.length + (rows.length === 1 ? ' asset' : ' assets');
    }
    if (emptyEl) emptyEl.hidden = rows.length > 0;

    tbody.querySelectorAll('tr').forEach(tr => {
      tr.addEventListener('click', () => selectAsset(tr.dataset.sym));
      tr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAsset(tr.dataset.sym);
        }
      });
    });
  };

  /* ---------- Row selection ----------------------------------- */
  const selectAsset = (sym) => {
    if (sym === selectedSym) return;
    selectedSym = sym;

    // Update URL without triggering a jump — makes the selection shareable.
    history.replaceState(null, '', '#' + sym.toLowerCase());

    tbody.querySelectorAll('tr').forEach(tr => {
      tr.classList.toggle('is-selected', tr.dataset.sym === sym);
    });

    renderDetail();
  };

  /* ---------- Chart series ------------------------------------ */
  // Random walk backwards from the current price. Seeded per render
  // so the shape is stable until the range or asset changes.
  const buildSeries = (endPrice, points) => {
    const out = [endPrice];
    let p = endPrice;
    for (let i = 1; i < points; i++) {
      const drift = (Math.random() - 0.5) * 0.05;
      p = p / (1 + drift);
      out.unshift(p);
    }
    return out;
  };

  const buildLabels = (points, stepDays) => {
    const now = Date.now();
    const labels = [];
    for (let i = 0; i < points; i++) {
      const d = new Date(now - (points - 1 - i) * stepDays * 86400000);
      labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return labels;
  };

  const renderChart = (asset) => {
    if (!chartCanvas) return;

    // Chart.js failed to load — fall back to a plain message.
    if (typeof window.Chart === 'undefined') {
      const wrap = chartCanvas.parentElement;
      if (wrap && !wrap.querySelector('.chart-fallback')) {
        wrap.innerHTML =
          '<p class="chart-fallback">' +
            'Chart library unavailable. The price table above is unaffected.' +
          '</p>';
      }
      return;
    }

    const points   = rangeDays <= 30 ? rangeDays : 30;
    const stepDays = rangeDays / points;
    const labels   = buildLabels(points, stepDays);
    const values   = buildSeries(asset.price, points);

    const first = values[0];
    const last  = values[values.length - 1];
    const up    = last >= first;
    const line  = up ? '#1C7A6E' : '#C0432F';
    const fill  = up ? 'rgba(28,122,110,0.09)' : 'rgba(192,67,47,0.07)';

    if (!chart) {
      chart = new window.Chart(chartCanvas, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            data: values,
            borderColor: line,
            backgroundColor: fill,
            borderWidth: 2,
            fill: true,
            tension: 0.25,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: line,
            pointHoverBorderColor: '#FFFFFF',
            pointHoverBorderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 400 },
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0B1E3D',
              titleColor: 'rgba(255,255,255,0.7)',
              titleFont: { family: "'IBM Plex Sans', sans-serif", size: 11, weight: '500' },
              bodyColor: '#FFFFFF',
              bodyFont: { family: "'Space Grotesk', sans-serif", size: 14, weight: '600' },
              padding: 10,
              cornerRadius: 6,
              displayColors: false,
              callbacks: {
                label: (ctx) => formatPrice(ctx.parsed.y)
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: {
                color: '#5B6B85',
                font: { family: "'IBM Plex Sans', sans-serif", size: 11 },
                maxRotation: 0,
                autoSkipPadding: 24
              }
            },
            y: {
              position: 'right',
              grid: { color: 'rgba(11,30,61,0.06)', drawTicks: false },
              border: { display: false },
              ticks: {
                color: '#5B6B85',
                font: { family: "'IBM Plex Sans', sans-serif", size: 11 },
                padding: 8,
                callback: (v) => formatAxisPrice(v)
              }
            }
          }
        }
      });
    } else {
      chart.data.labels = labels;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].borderColor = line;
      chart.data.datasets[0].backgroundColor = fill;
      chart.data.datasets[0].pointHoverBackgroundColor = line;
      chart.update();
    }
  };

  // Keeps the chart's most recent point in step with the jitter timer
  const syncChartLastPoint = () => {
    if (!chart) return;
    const a = ASSETS.find(x => x.sym === selectedSym);
    if (!a) return;
    const data = chart.data.datasets[0].data;
    if (!data.length) return;
    data[data.length - 1] = a.price;
    chart.update('none');
  };

  /* ---------- Detail card ------------------------------------- */
  const renderDetail = () => {
    const a = ASSETS.find(x => x.sym === selectedSym);
    if (!a) return;

    // Derived placeholders — consistent with the catalogue values.
    const circulating = a.cap / a.price;
    const spread      = Math.abs(a.change) / 100 + 0.008;
    const low24       = a.price * (1 - spread);
    const high24      = a.price * (1 + spread);

    if (chartTitleEl) chartTitleEl.textContent = a.name;
    if (chartSubEl)   chartSubEl.textContent = a.sym + ' · indicative price trend';
    if (chartPriceEl) chartPriceEl.textContent = formatPrice(a.price);
    if (chartChangeEl) {
      chartChangeEl.textContent = formatChange(a.change);
      chartChangeEl.className = 'chart-panel__change ' + (a.change < 0 ? 'is-down' : 'is-up');
    }

    if (detailEl) {
      detailEl.innerHTML =
        '<div class="detail-card__head">' +
          getBadgeHtml(a, 'asset-badge--lg') +
          '<span>' +
            '<span class="detail-card__name">' + a.name + '</span>' +
            '<span class="detail-card__sym">' + a.sym + '</span>' +
          '</span>' +
        '</div>' +
        '<div>' +
          row('Price',            formatPrice(a.price)) +
          row('24h change',       formatChange(a.change)) +
          row('24h range',        formatPrice(low24) + ' – ' + formatPrice(high24)) +
          row('24h volume',       formatVolume(a.volume)) +
          row('Market cap',       formatCap(a.cap)) +
          row('Circulating supply', Math.round(circulating).toLocaleString('en-US') + ' ' + a.sym) +
        '</div>';
    }

    renderChart(a);
  };

  const row = (label, value) =>
    '<div class="detail-row">' +
      '<span class="detail-row__label">' + label + '</span>' +
      '<span class="detail-row__value">' + value + '</span>' +
    '</div>';

  /* ---------- Stat band --------------------------------------- */
  const updateStats = () => {
    const totalCap = ASSETS.reduce((s, a) => s + a.cap, 0);
    const totalVol = ASSETS.reduce((s, a) => s + a.volume, 0);
    const capEl = document.querySelector('[data-stat-cap]');
    const volEl = document.querySelector('[data-stat-vol]');
    if (capEl) capEl.textContent = formatCap(totalCap);
    if (volEl) volEl.textContent = formatVolume(totalVol);
  };

  /* ---------- Jitter ------------------------------------------ */
  // Small random walk on one asset per tick. Prices and caps scale
  // together so the derived figures stay internally consistent.
  const jitter = () => {
    const a = ASSETS[Math.floor(Math.random() * ASSETS.length)];
    const drift = (Math.random() - 0.5) * 0.003;

    a.price *= (1 + drift);
    a.cap   *= (1 + drift);
    a.change = Math.max(-9.9, Math.min(9.9, a.change + drift * 60));

    const tr = tbody.querySelector('tr[data-sym="' + a.sym + '"]');
    if (tr) {
      const priceEl  = tr.querySelector('[data-price]');
      const changeEl = tr.querySelector('[data-change]');
      const capEl    = tr.querySelector('[data-cap]');

      if (priceEl) {
        priceEl.textContent = formatPrice(a.price);
        priceEl.classList.remove('is-up', 'is-down');
        void priceEl.offsetWidth; // restart the transition
        priceEl.classList.add(drift > 0 ? 'is-up' : 'is-down');
        setTimeout(() => priceEl.classList.remove('is-up', 'is-down'), 500);
      }
      if (changeEl) changeEl.innerHTML = changePill(a.change);
      if (capEl)    capEl.textContent = formatCap(a.cap);
    }

    if (a.sym === selectedSym) {
      if (chartPriceEl) chartPriceEl.textContent = formatPrice(a.price);
      if (chartChangeEl) {
        chartChangeEl.textContent = formatChange(a.change);
        chartChangeEl.className = 'chart-panel__change ' + (a.change < 0 ? 'is-down' : 'is-up');
      }
      syncChartLastPoint();

      // Refresh the detail card so range and cap stay current.
      const detail = ASSETS.find(x => x.sym === selectedSym);
      if (detail && detailEl) {
        const spread = Math.abs(detail.change) / 100 + 0.008;
        const vals = detailEl.querySelectorAll('.detail-row__value');
        if (vals.length === 6) {
          vals[0].textContent = formatPrice(detail.price);
          vals[1].textContent = formatChange(detail.change);
          vals[2].textContent =
            formatPrice(detail.price * (1 - spread)) + ' – ' +
            formatPrice(detail.price * (1 + spread));
          vals[4].textContent = formatCap(detail.cap);
        }
      }
    }

    updateStats();
  };

  /* ---------- Event wiring ------------------------------------ */

  // Sort headers
  table.querySelectorAll('thead th[data-sort-key]').forEach(th => {
    const btn = th.querySelector('[data-sort]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const key = th.dataset.sortKey;
      if (sortKey === key) {
        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        sortKey = key;
        sortDir = key === 'name' ? 'asc' : 'desc';
      }
      updateSortIndicators();
      renderTable();
    });
  });

  // Search filter
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      filter = e.target.value.trim();
      renderTable();
    });
  }

  // Range toggle
  document.querySelectorAll('[data-range]').forEach(btn => {
    btn.addEventListener('click', () => {
      rangeDays = parseInt(btn.dataset.range, 10);
      document.querySelectorAll('[data-range]').forEach(b => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      const a = ASSETS.find(x => x.sym === selectedSym);
      if (a) renderChart(a);
    });
  });

  // Deep link: respond to hash changes made elsewhere (e.g. back button)
  window.addEventListener('hashchange', () => {
    const sym = (location.hash || '').replace('#', '').toUpperCase();
    if (ASSETS.some(a => a.sym === sym) && sym !== selectedSym) {
      selectAsset(sym);
    }
  });

  /* ---------- Init -------------------------------------------- */
  renderTable();
  updateSortIndicators();
  renderDetail();
  updateStats();

  /* ---------- Timer ------------------------------------------- */
  // Respect reduced-motion: render once, don't churn the UI.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(jitter, 3000);
  }

})();