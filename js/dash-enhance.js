/* Vantrex Market: dashboard glow, collapsible sidebar and chart range tabs (user and admin). */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SEL = '.card,.stat-card,.balance-card,.dp-card,.admin-ops-card,.vx-kpi';
  [].forEach.call(document.querySelectorAll(SEL), function (c) {
    var g = document.createElement('span'); g.className = 'dash-glow'; g.setAttribute('aria-hidden', 'true'); c.appendChild(g);
  });
  if (!reduce) document.addEventListener('pointermove', function (e) {
    var c = e.target.closest ? e.target.closest(SEL) : null; if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  var shell = document.querySelector('.dash-shell'), top = document.querySelector('.dash-topbar');
  if (shell && top) {
    [].forEach.call(document.querySelectorAll('.dash-nav a,.dash-sidebar__foot a'), function (a) {
      var label = '';
      [].slice.call(a.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.nodeValue.trim()) { label = n.nodeValue.trim(); var s = document.createElement('span'); s.className = 'dash-nav__txt'; s.textContent = label; a.replaceChild(s, n); }
      });
      if (!label) { var t = a.querySelector('.dash-nav__txt'); label = t ? t.textContent.trim() : ''; }
      if (label) { a.setAttribute('data-tip', label); if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', label); }
    });
    var KEY = 'vantrex:sidebarCollapsed', btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'dash-collapse';
    btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="2"/><path d="M8 4v12M13 8l-2 2 2 2"/></svg>';
    var apply = function (on) {
      shell.classList.toggle('is-collapsed', on);
      btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Expand sidebar' : 'Collapse sidebar'); btn.title = on ? 'Expand sidebar' : 'Collapse sidebar';
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    };
    var saved = false; try { saved = localStorage.getItem(KEY) === '1'; } catch (e) {}
    var menu = top.querySelector('.dash-menu-btn'); top.insertBefore(btn, menu ? menu.nextSibling : top.firstChild);
    apply(saved);
    btn.addEventListener('click', function () { apply(!shell.classList.contains('is-collapsed')); });
  }
  if (shell) {
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shell.classList.add('tips-off'); });
    ['mouseover', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.dash-nav a,.dash-sidebar__foot a')) shell.classList.remove('tips-off'); }); });
  }
})();
