/* ============================================================
   Vantrex Market — Dashboard navigation
   ------------------------------------------------------------
   Scoped to /dashboard/ pages only. Handles:
     1. The mobile sidebar drawer (open, close, Escape, backdrop,
        close-on-link, reset on desktop resize).
     2. The balance hide/show toggle on the dashboard home.

   The active sidebar link is set by main.js, which reads
   <body data-page> and matches it against [data-page-link] on
   each nav link. This file does not touch that.

   !! NO AUTH GATE !!
   There is no check here for whether a user is logged in.
   Anyone can open these URLs. Real gating belongs in a Django
   view that redirects unauthenticated requests before the page
   renders. Do not attempt to fake it with client-side JS — a
   client-side check would be trivially bypassable and give a
   false sense of security.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Sidebar drawer ---------------------------------- */
  const sidebar = document.getElementById('dashSidebar');
  if (!sidebar) return;

  const backdrop  = document.querySelector('[data-dash-backdrop]');
  const openBtn   = document.querySelector('[data-dash-open]');
  const closeBtns = document.querySelectorAll('[data-dash-close]');
  const navLinks  = sidebar.querySelectorAll('a');

  const setOpen = (open) => {
    sidebar.classList.toggle('is-open', open);
    if (backdrop) backdrop.hidden = !open;
    if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
    // Lock body scroll only while the drawer is open.
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (openBtn) {
    openBtn.addEventListener('click', () => setOpen(true));
  }

  closeBtns.forEach(el => el.addEventListener('click', () => setOpen(false)));

  // Tapping a nav link closes the drawer so the destination is
  // immediately visible.
  navLinks.forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Escape closes.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) {
      setOpen(false);
      if (openBtn) openBtn.focus();
    }
  });

  // Crossing into desktop width closes the drawer and clears the
  // body-scroll lock, so the layout resets cleanly.
  const mq = window.matchMedia('(min-width: 1024px)');
  mq.addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });

  /* ---------- Balance hide / show ----------------------------- */
  /* Persisted in sessionStorage so it survives navigation within
     the tab but is forgotten when the tab is closed. Nothing is
     stored on the server — this is a UI preference only. */
  const toggle = document.querySelector('[data-balance-toggle]');
  const value  = document.querySelector('[data-balance-value]');

  if (toggle && value) {
    const MASK = '••••••••';
    const STORE_KEY = 'vantrex:balanceHidden';

    // The real value is whatever the markup shipped with, read
    // once on load. If the markup changes at render time (from a
    // backend template), this will pick up the server value.
    const realValue = value.textContent.trim();

    const ICON_EYE =
      '<svg viewBox="0 0 16 16" aria-hidden="true">' +
        '<path d="M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8 12.1 12.2 8 12.2 1.5 8 1.5 8Z" ' +
              'fill="none" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
      '</svg>';

    const ICON_EYE_OFF =
      '<svg viewBox="0 0 16 16" aria-hidden="true">' +
        '<path d="M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8 12.1 12.2 8 12.2 1.5 8 1.5 8Z" ' +
              'fill="none" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
        '<path d="M3 3l10 10" fill="none" stroke="currentColor" stroke-width="1.4" ' +
              'stroke-linecap="round"/>' +
      '</svg>';

    const apply = (isHidden) => {
      value.textContent = isHidden ? MASK : realValue;
      value.classList.toggle('is-masked', isHidden);
      toggle.setAttribute('aria-pressed', String(isHidden));
      toggle.setAttribute('aria-label', isHidden ? 'Show balance' : 'Hide balance');
      toggle.innerHTML = (isHidden ? ICON_EYE : ICON_EYE_OFF) +
        '<span>' + (isHidden ? 'Show' : 'Hide') + '</span>';
    };

    // Initial state from sessionStorage.
    let initialHidden = false;
    try {
      initialHidden = sessionStorage.getItem(STORE_KEY) === '1';
    } catch (_) {
      // sessionStorage can throw in strict privacy modes. Fall back
      // silently to showing the balance.
      initialHidden = false;
    }
    apply(initialHidden);

    toggle.addEventListener('click', () => {
      const next = !value.classList.contains('is-masked');
      apply(next);
      try {
        sessionStorage.setItem(STORE_KEY, next ? '1' : '0');
      } catch (_) { /* ignore */ }
    });
  }

})();