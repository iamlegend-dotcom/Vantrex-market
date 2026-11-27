/* ============================================================
   Vantrex Market — simulated market ticker
   ------------------------------------------------------------
   Every element with [data-ticker] contains one or more
   [data-coin] rows carrying data-price and data-change.
   We render an initial price, draw a sparkline, then jitter
   both values on a timer. Nothing here touches a real API.
   ============================================================ */
(function () {
  'use strict';

  const root = document.querySelectorAll('[data-ticker]');
  if (!root.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const formatPrice = (v) => {
    if (v >= 1000) return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    if (v >= 1)    return '$' + v.toFixed(2);
    return '$' + v.toFixed(4);
  };

  const formatChange = (v) => (v >= 0 ? '+' : '') + v.toFixed(2) + '%';

  /* ---- Sparkline ------------------------------------------------
     Build a small polyline from a rolling price series.
  ---------------------------------------------------------------- */
  const drawSpark = (svg, series, isDown) => {
    if (!svg || series.length < 2) return;
    const w = 80, h = 24, pad = 2;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const range = max - min || 1;

    const points = series.map((v, i) => {
      const x = (i / (series.length - 1)) * (w - pad * 2) + pad;
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return x.toFixed(2) + ',' + y.toFixed(2);
    }).join(' ');

    // Replace any existing polyline
    svg.innerHTML = '<polyline points="' + points + '" />';
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  };

  /* ---- Init one row -------------------------------------------- */
  const initRow = (row) => {
    const priceEl  = row.querySelector('[data-price]');
    const changeEl = row.querySelector('[data-change]');
    const sparkEl  = row.querySelector('.ticker__spark');

    let price  = parseFloat(row.dataset.price)  || 0;
    let change = parseFloat(row.dataset.change) || 0;

    // Seed a plausible-looking price series for the sparkline
    const series = [];
    let seed = price;
    for (let i = 0; i < 24; i++) {
      seed = seed * (1 + (Math.random() - 0.5) * 0.012);
      series.push(seed);
    }
    series.push(price);

    const render = (flash) => {
      const isDown = change < 0;

      if (priceEl) {
        priceEl.textContent = formatPrice(price);
        if (flash) {
          priceEl.classList.remove('is-up', 'is-down');
          // force reflow so the class re-applies if same value
          void priceEl.offsetWidth;
          priceEl.classList.add(flash > 0 ? 'is-up' : 'is-down');
          setTimeout(() => priceEl.classList.remove('is-up', 'is-down'), 500);
        }
      }
      if (changeEl) {
        changeEl.textContent = formatChange(change);
        changeEl.classList.toggle('is-up',   !isDown);
        changeEl.classList.toggle('is-down', isDown);
      }
      row.classList.toggle('is-down', isDown);
      drawSpark(sparkEl, series, isDown);
    };

    render(false);

    return {
      tick() {
        // Random walk
        const drift = (Math.random() - 0.5) * 0.004;
        const next  = price * (1 + drift);
        const delta = next - price;
        price = next;

        // Nudge the 24h change in the direction of the walk
        change = change + drift * 60;
        // Keep it within believable bounds for a demo
        change = Math.max(-9.9, Math.min(9.9, change));

        // Roll the series
        series.push(price);
        if (series.length > 24) series.shift();

        render(delta);
      }
    };
  };

  const rows = [];
  root.forEach(container => {
    container.querySelectorAll('[data-coin]').forEach(row => {
      rows.push(initRow(row));
    });
  });

  if (!rows.length) return;

  // Respect reduced-motion: render once, never tick.
  if (reduced) return;

  // Stagger ticks so the whole panel doesn't update in lockstep.
  rows.forEach((r, i) => {
    setTimeout(() => r.tick(), 600 + i * 180);
  });

  setInterval(() => {
    // Update one random row every ~2.4s
    const pick = rows[Math.floor(Math.random() * rows.length)];
    pick.tick();
  }, 2400);

})();