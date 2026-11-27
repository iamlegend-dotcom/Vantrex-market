/* Vantrex Market help launcher: opens a small panel that routes people to the contact form. */
(function () {
  var btn = document.createElement('button');
  btn.className = 'sw-btn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'sw-panel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h14v9H9l-4 4z"/></svg><span>Need help?</span>';
  var panel = document.createElement('div');
  panel.className = 'sw-panel'; panel.id = 'sw-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Vantrex Market support');
  panel.innerHTML = '<div class="sw-head"><span class="chat-av" aria-hidden="true">V</span><div><b>Vantrex Support</b><small>Weekdays &middot; replies within one business day</small></div><button type="button" class="sw-close" aria-label="Close help panel">&times;</button></div>' +
    '<div class="chat-bubble"><p>Hi there. What do you need help with?</p></div>' +
    '<div class="sw-chips"><a href="contact.html?topic=deposit">Deposits &amp; withdrawals</a><a href="contact.html?topic=kyc">Identity verification</a><a href="contact.html?topic=plans">Plans &amp; pricing</a><a href="contact.html?topic=account">Account &amp; security</a></div>' +
    '<a class="sw-mail" href="mailto:support@vantrexmarket.com">Or email support@vantrexmarket.com</a>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  function open(o) {
    panel.hidden = !o; btn.setAttribute('aria-expanded', String(o));
    if (o) panel.querySelector('.sw-close').focus(); else btn.focus();
  }
  btn.addEventListener('click', function () { open(panel.hidden); });
  panel.querySelector('.sw-close').addEventListener('click', function () { open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) open(false); });
  document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) open(false); });
})();
