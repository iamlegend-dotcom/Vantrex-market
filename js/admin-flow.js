/* Admin "Deposits vs withdrawals" chart.
   Backend hook: window.vantrexFlow.set(7, [deposits per day, oldest first], [withdrawals per day]);
   call it again with 30 for the 30-day view. Amounts are in USD. */
(function () {
  'use strict';
  var root = document.querySelector('[data-flow]'); if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var bars = $('[data-flow-bars]'), yEl = $('[data-flow-y]'), xEl = $('[data-flow-x]'), canvas = $('[data-flow-canvas]'), empty = $('[data-flow-empty]'), tbody = $('[data-flow-table] tbody');
  var tabs = root.querySelectorAll('[data-range]'), state = { range: 7, data: {} };
  var money = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }); };
  var short = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(Math.round(n)); };
  var nice = function (m) { if (m <= 0) return 100; var p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function render() {
    var n = state.range, d = state.data[n] || {}, inn = [], out = [], i;
    for (i = 0; i < n; i++) { inn.push(+(d.in && d.in[i]) || 0); out.push(+(d.out && d.out[i]) || 0); }
    var tin = inn.reduce(function (a, b) { return a + b; }, 0), tout = out.reduce(function (a, b) { return a + b; }, 0);
    var max = nice(Math.max.apply(null, inn.concat(out))), has = tin + tout > 0;
    root.querySelector('[data-flow-total="in"]').textContent = money(tin);
    root.querySelector('[data-flow-total="out"]').textContent = money(tout);
    root.querySelector('[data-flow-total="net"]').textContent = (tin - tout < 0 ? '-' : '') + money(Math.abs(tin - tout));
    yEl.textContent = ''; [1, .75, .5, .25, 0].forEach(function (f) { yEl.appendChild(el('span', '', '$' + short(max * f))); });
    bars.textContent = ''; xEl.textContent = ''; tbody.textContent = '';
    bars.style.gridTemplateColumns = xEl.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
    var now = new Date();
    for (i = 0; i < n; i++) {
      var dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i));
      var full = dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      var g = el('div', 'flow-group'); g.tabIndex = has ? 0 : -1;
      var tip = full + ': deposits ' + money(inn[i]) + ', withdrawals ' + money(out[i]); g.setAttribute('data-tip', tip); g.setAttribute('aria-label', tip);
      [['in', inn[i]], ['out', out[i]]].forEach(function (b) {
        var bar = el('span', 'flow-bar flow-bar--' + b[0]); bar.style.height = (b[1] / max * 100) + '%'; if (b[1] > 0) bar.style.minHeight = '3px'; g.appendChild(bar);
      });
      bars.appendChild(g);
      xEl.appendChild(el('span', '', (n - 1 - i) % (n === 7 ? 1 : 5) === 0 ? (n === 7 ? dt.toLocaleDateString('en-US', { weekday: 'short' }) : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) : ''));
      var tr = el('tr'); [full, money(inn[i]), money(out[i])].forEach(function (t) { tr.appendChild(el('td', '', t)); }); tbody.appendChild(tr);
    }
    empty.hidden = has; bars.hidden = !has;
    canvas.setAttribute('aria-label', has ? 'Chart of deposits and withdrawals over the last ' + n + ' days. Deposits total ' + money(tin) + ' and withdrawals total ' + money(tout) + '.' : 'Deposits and withdrawals chart. No transactions yet.');
  }
  [].forEach.call(tabs, function (t) {
    t.addEventListener('click', function () {
      state.range = +t.dataset.range;
      [].forEach.call(tabs, function (o) { var on = o === t; o.classList.toggle('is-active', on); o.setAttribute('aria-pressed', String(on)); });
      render();
    });
  });
  window.vantrexFlow = { set: function (range, inn, out) { state.data[range] = { in: inn, out: out }; if (range === state.range) render(); } };
  render();
})();
