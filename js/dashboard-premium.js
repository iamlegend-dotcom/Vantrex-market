(function () {
  'use strict';
  var h = new Date().getHours();
  var g = document.querySelector('[data-greeting]');
  if (g) g.textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  var t = document.querySelector('[data-today]');
  if (t) t.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  [].forEach.call(document.querySelectorAll('.dp-card'), function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  var steps = document.querySelectorAll('.dp-steps a'), done = document.querySelectorAll('.dp-steps a[data-done="true"]').length;
  var fg = document.querySelector('.dp-ring__fg'), rt = document.querySelector('[data-ring-text]');
  [].forEach.call(steps, function (a) { var d = a.getAttribute('data-done') === 'true', s = document.createElement('span'); s.className = 'sr-only'; s.textContent = d ? 'Completed. ' : 'Not completed. '; a.insertBefore(s, a.firstChild); });
  var ringBox = document.querySelector('.dp-ring'); if (ringBox) ringBox.setAttribute('aria-label', done + ' of ' + steps.length + ' setup steps complete');
  if (fg && rt) { rt.textContent = done + '/' + steps.length; setTimeout(function () { fg.style.setProperty('--v', (done / steps.length * 100).toFixed(0)); }, 100); }
  var amt = document.getElementById('cv-amount'), sel = document.getElementById('cv-asset');
  var out = document.querySelector('[data-cv-out]'), rate = document.querySelector('[data-cv-rate]');
  if (amt && sel) {
    var price = function (sym) {
      var rows = document.querySelectorAll('[data-coin]');
      for (var i = 0; i < rows.length; i++) {
        var s = rows[i].querySelector('.ticker__sym');
        if (s && s.textContent.trim() === sym) {
          var p = parseFloat((rows[i].querySelector('.ticker__price').textContent || '').replace(/[^0-9.]/g, ''));
          return p || parseFloat(rows[i].dataset.price) || 0;
        }
      }
      return 0;
    };
    var run = function () {
      var p = price(sel.value), x = parseFloat(amt.value);
      if (!p) { out.textContent = '--'; rate.textContent = 'Rate unavailable'; return; }
      rate.textContent = '1 ' + sel.value + ' = $' + p.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' (indicative)';
      out.textContent = x > 0 ? (x / p).toLocaleString('en-US', { maximumFractionDigits: p > 1000 ? 6 : 4 }) + ' ' + sel.value : '0 ' + sel.value;
    };
    amt.addEventListener('input', run); sel.addEventListener('change', run);
    setInterval(run, 2500); setTimeout(run, 400); run();
  }
})();
