/* Vantrex Market admin tools: investor accounts (suspend / status), login activity, email centre.
   Backend hooks: vantrexAdmin.setUsers([...]), setLogins([...]), setEmails([...]);
   callbacks: onStatusChange(id,status,reason), onForceLogout(row), onLockAccount(row, reason). */
(function () {
  'use strict';
  var A = window.vantrexAdmin = window.vantrexAdmin || {};
  var money = function (n) { return (+n || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' }); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var chip = function (s) { return el('span', 'vx-status vx-status--' + s, cap(s)); };
  function empty(tb, cols, msg) { var tr = el('tr'), td = el('td', 'vx-empty', msg); td.colSpan = cols; tr.appendChild(td); tb.appendChild(tr); }
  function tabs(root, cb) {
    var b = root.querySelectorAll('[data-filter]');
    [].forEach.call(b, function (x) { x.addEventListener('click', function () {
      [].forEach.call(b, function (o) { var on = o === x; o.classList.toggle('is-active', on); o.setAttribute('aria-pressed', String(on)); });
      cb(x.dataset.filter);
    }); });
  }
  function ask(d, cfg, done) {
    d.querySelector('[data-d-title]').textContent = cfg.title; d.querySelector('[data-d-text]').textContent = cfg.text;
    var r = d.querySelector('[data-d-reason]'), ok = d.querySelector('[data-d-ok]');
    r.value = ''; r.removeAttribute('aria-invalid'); r.closest('.field').hidden = !cfg.reason; ok.textContent = cfg.ok;
    ok.onclick = function (e) {
      e.preventDefault();
      if (cfg.reason && !r.value.trim()) { r.setAttribute('aria-invalid', 'true'); r.focus(); return; }
      d.close(); done(r.value.trim());
    };
    d.querySelector('[data-d-cancel]').onclick = function (e) { e.preventDefault(); d.close(); };
    d.showModal();
  }
  function act(label, fn) { var b = el('button', 'btn btn--ghost btn--sm', label); b.type = 'button'; b.addEventListener('click', fn); return b; }

  var ut = document.querySelector('[data-users]');
  if (ut) {
    var users = [], filter = 'all', q = '', dlg = document.getElementById('statusDialog');
    var set = function (k, v) { var n = document.querySelector('[data-kpi="' + k + '"]'); if (n) n.textContent = v; };
    var change = function (u, status, cfg) {
      ask(dlg, cfg, function (reason) {
        u.status = status; if (typeof A.onStatusChange === 'function') A.onStatusChange(u.id, status, reason); render();
      });
    };
    var render = function () {
      ut.textContent = '';
      var list = users.filter(function (u) { return (filter === 'all' || u.status === filter) && (!q || (u.name + ' ' + u.email).toLowerCase().indexOf(q) > -1); });
      list.forEach(function (u) {
        var tr = el('tr'), c1 = el('td'), n = el('strong', '', u.name); c1.appendChild(n); c1.appendChild(el('div', 'vx-sub', u.email)); tr.appendChild(c1);
        var c2 = el('td'); c2.appendChild(chip({ verified: 'active', pending: 'pending', rejected: 'suspended' }[u.kyc] ? u.kyc === 'verified' ? 'active' : u.kyc === 'pending' ? 'pending' : 'suspended' : 'closed')); c2.lastChild.textContent = cap(u.kyc || 'none'); tr.appendChild(c2);
        [money(u.balance), String(u.packages || 0), u.registered || ''].forEach(function (t, i) { tr.appendChild(el('td', i === 0 ? 'num' : '', t)); });
        var c6 = el('td'); c6.appendChild(chip(u.status)); tr.appendChild(c6);
        var c7 = el('td', 'vx-actions');
        if (u.status === 'active') { c7.appendChild(act('Suspend', function () { change(u, 'suspended', { title: 'Suspend ' + u.name + '?', text: 'They will not be able to sign in or move funds until you reactivate the account.', reason: true, ok: 'Suspend account' }); })); }
        if (u.status === 'suspended') { c7.appendChild(act('Reactivate', function () { change(u, 'active', { title: 'Reactivate ' + u.name + '?', text: 'They will be able to sign in and use the platform again.', reason: false, ok: 'Reactivate' }); })); }
        if (u.status === 'pending') { c7.appendChild(act('Activate', function () { change(u, 'active', { title: 'Activate ' + u.name + '?', text: 'This lets them sign in and use the platform.', reason: false, ok: 'Activate' }); })); }
        if (u.status !== 'closed') { c7.appendChild(act('Close', function () { change(u, 'closed', { title: 'Close ' + u.name + '\u2019s account?', text: 'Closing is permanent. Records are kept for compliance.', reason: true, ok: 'Close account' }); })); }
        tr.appendChild(c7); ut.appendChild(tr);
      });
      if (!list.length) empty(ut, 7, users.length ? 'No accounts match this filter.' : 'No investor accounts yet. New sign-ups will appear here.');
      var cnt = function (s) { return users.filter(function (u) { return u.status === s; }).length; };
      set('total', users.length); set('active', cnt('active')); set('suspended', cnt('suspended')); set('kyc', users.filter(function (u) { return u.kyc === 'pending'; }).length);
    };
    tabs(document.querySelector('[data-user-tabs]'), function (f) { filter = f; render(); });
    var si = document.querySelector('[data-user-search]'); if (si) si.addEventListener('input', function () { q = si.value.trim().toLowerCase(); render(); });
    A.setUsers = function (l) { users = l || []; render(); }; render();
  }

  var lt = document.querySelector('[data-logins]');
  if (lt) {
    var logs = [], lf = 'all', ld = document.getElementById('loginDialog');
    var lrender = function () {
      lt.textContent = '';
      var list = logs.filter(function (r) { return lf === 'all' || r.status === lf; });
      list.forEach(function (r) {
        var tr = el('tr'), c = el('td'); c.appendChild(el('strong', '', r.user)); c.appendChild(el('div', 'vx-sub', r.email)); tr.appendChild(c);
        [r.ip, (r.device || '') + (r.browser ? ' \u00b7 ' + r.browser : ''), r.location, r.time].forEach(function (t) { tr.appendChild(el('td', '', t || '')); });
        var s = el('td'); s.appendChild(chip(r.status)); tr.appendChild(s);
        var a = el('td', 'vx-actions');
        if (r.status !== 'failed') a.appendChild(act('Force logout', function () { ask(ld, { title: 'Force logout?', text: r.user + ' will be signed out of this session immediately.', reason: false, ok: 'Force logout' }, function () { if (typeof A.onForceLogout === 'function') A.onForceLogout(r); }); }));
        a.appendChild(act('Lock account', function () { ask(ld, { title: 'Lock ' + r.user + '\u2019s account?', text: 'They will not be able to sign in until you unlock it.', reason: true, ok: 'Lock account' }, function (why) { if (typeof A.onLockAccount === 'function') A.onLockAccount(r, why); }); }));
        tr.appendChild(a); lt.appendChild(tr);
      });
      if (!list.length) empty(lt, 7, logs.length ? 'No sessions match this filter.' : 'No sign-in activity yet. Sessions will appear here.');
      var seen = {}; logs.forEach(function (r) { seen[r.email] = 1; });
      [['total', logs.length], ['unique', Object.keys(seen).length], ['failed', logs.filter(function (r) { return r.status === 'failed'; }).length], ['flagged', logs.filter(function (r) { return r.status === 'flagged'; }).length]].forEach(function (p) { var n = document.querySelector('[data-kpi="' + p[0] + '"]'); if (n) n.textContent = p[1]; });
    };
    tabs(document.querySelector('[data-login-tabs]'), function (f) { lf = f; lrender(); });
    A.setLogins = function (l) { logs = l || []; lrender(); }; lrender();
  }

  var ef = document.querySelector('[data-email-form]');
  if (ef) {
    var T = { deposit: ['Your deposit has been received', 'Hello,\n\nWe have received your deposit. It will appear in your balance once the network confirmations are complete.\n\nThe Vantrex Market team'], withdrawal: ['Your withdrawal request', 'Hello,\n\nWe have received your withdrawal request and are processing it. New withdrawal addresses are subject to a 24-hour security lock.\n\nThe Vantrex Market team'], security: ['Security alert for your account', 'Hello,\n\nWe noticed a sign-in to your account from a new device. If this was not you, change your password and contact support right away.\n\nThe Vantrex Market team'], announcement: ['An update from Vantrex Market', 'Hello,\n\n'] };
    var mode = function () { return ef.querySelector('input[name="mode"]:checked').value; };
    var sync = function () { var m = mode(); ef.querySelector('[data-to-single]').hidden = m !== 'single'; ef.querySelector('[data-to-group]').hidden = m !== 'group'; ef.querySelector('[data-to-all]').hidden = m !== 'all'; ef.querySelector('#em-to').required = m === 'single'; };
    [].forEach.call(ef.querySelectorAll('input[name="mode"]'), function (r) { r.addEventListener('change', sync); }); sync();
    ef.querySelector('#em-template').addEventListener('change', function () { var t = T[this.value]; if (t) { ef.querySelector('#em-subject').value = t[0]; ef.querySelector('#em-body').value = t[1]; } });
    var eb = document.querySelector('[data-emails]');
    var erender = function (l) { eb.textContent = ''; (l || []).forEach(function (r) { var tr = el('tr'); [r.date, r.subject, r.recipients].forEach(function (t) { tr.appendChild(el('td', '', t || '')); }); var s = el('td'); s.appendChild(chip(r.status || 'success')); s.lastChild.textContent = cap(r.status === 'success' || !r.status ? 'sent' : r.status); tr.appendChild(s); eb.appendChild(tr); }); if (!l || !l.length) empty(eb, 4, 'No emails sent yet. Sent messages will be listed here.'); };
    A.setEmails = erender; erender([]);
  }
})();
