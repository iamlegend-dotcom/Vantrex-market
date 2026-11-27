/* ============================================================
   Vantrex Market — Auth page
   ------------------------------------------------------------
   !! NO REAL AUTHENTICATION HAPPENS HERE !!

   This file only:
     1. Switches between the Register and Login tabs
     2. Shows/hides password fields
     3. Renders a password strength meter
     4. Keeps the confirm-password field in sync

   Actual account creation and login belong server-side. When
   Django is wired up:
     - Remove the `novalidate` attribute from the <form> elements
       in auth.html so the browser can submit them normally.
     - Add `action="/accounts/register/"` (or /login/) and the
       CSRF token to each form.
     - Let the submit handler fall through to the browser instead
       of preventDefault()-ing (main.js already preventDefaults —
       either drop data-validate from the auth forms at that point,
       or update main.js to only preventDefault when there is no
       action attribute).
   ============================================================ */
(function () {
  'use strict';

  const tabs = document.querySelectorAll('[data-tab]');
  if (!tabs.length) return;

  const panels = {
    register: document.getElementById('panel-register'),
    login:    document.getElementById('panel-login')
  };

  /* ---------- Tab switching ------------------------------------ */
  const activate = (name, focus) => {
    tabs.forEach(t => {
      const isActive = t.dataset.tab === name;
      t.setAttribute('aria-selected', String(isActive));
      t.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive && focus) t.focus();
    });

    Object.entries(panels).forEach(([key, panel]) => {
      if (!panel) return;
      panel.hidden = key !== name;
    });

    // Reflect the active tab in the URL so the state is shareable
    // and the back button works as expected.
    const next = '#' + name;
    if (location.hash !== next) {
      history.replaceState(null, '', next);
    }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activate(tab.dataset.tab));

    // Left/right arrow keys move focus between tabs (ARIA pattern)
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const list = Array.from(tabs);
      const i = list.indexOf(tab);
      const next = e.key === 'ArrowRight'
        ? list[(i + 1) % list.length]
        : list[(i - 1 + list.length) % list.length];
      activate(next.dataset.tab, true);
    });
  });

  // Initial tab from URL hash — #login opens the login panel.
  const initial = location.hash.replace('#', '').toLowerCase();
  activate(panels[initial] ? initial : 'register');

  // Respond to browser back/forward.
  window.addEventListener('hashchange', () => {
    const name = location.hash.replace('#', '').toLowerCase();
    if (panels[name]) activate(name);
  });

  /* ---------- Password visibility toggles ---------------------- */
  document.querySelectorAll('[data-password-toggle]').forEach(btn => {
    const input = btn.parentElement.querySelector('input');
    if (!input) return;

    btn.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');

      // Swap the icon (eye / eye-off)
      btn.innerHTML = showing
        ? '<svg viewBox="0 0 16 16" aria-hidden="true">' +
            '<path d="M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8 12.1 12.2 8 12.2 1.5 8 1.5 8Z" ' +
                  'fill="none" stroke="currentColor" stroke-width="1.4"/>' +
            '<circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
          '</svg>'
        : '<svg viewBox="0 0 16 16" aria-hidden="true">' +
            '<path d="M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8 12.1 12.2 8 12.2 1.5 8 1.5 8Z" ' +
                  'fill="none" stroke="currentColor" stroke-width="1.4"/>' +
            '<circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
            '<path d="M3 3l10 10" fill="none" stroke="currentColor" stroke-width="1.4" ' +
                  'stroke-linecap="round"/>' +
          '</svg>';

      // Keep focus on the input so the user keeps typing where they were.
      input.focus();
    });
  });

  /* ---------- Password strength meter -------------------------- */
  const strengthInput = document.querySelector('[data-strength-input]');
  const strengthBox   = document.querySelector('[data-strength]');
  const strengthLabel = document.querySelector('[data-strength-label]');

  // Score 0–4. This is a UI heuristic, not a security guarantee —
  // the real strength check belongs server-side alongside the
  // password policy that Django will enforce at registration.
  const scorePassword = (value) => {
    if (!value) return 0;
    let score = 0;
    if (value.length >= 8)  score++;
    if (value.length >= 12) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    // Cap at 4
    return Math.min(4, score);
  };

  const describe = (score, value) => {
    if (!value) {
      return 'Use at least 8 characters with a mix of letters, numbers and symbols.';
    }
    switch (score) {
      case 0:
      case 1: return '<b>Weak</b> — try adding length and a mix of character types.';
      case 2: return '<b>Fair</b> — a longer passphrase would be stronger.';
      case 3: return '<b>Good</b> — add a symbol to make it stronger.';
      default: return '<b>Strong</b> — this meets the recommended policy.';
    }
  };

  if (strengthInput && strengthBox && strengthLabel) {
    strengthInput.addEventListener('input', () => {
      const value = strengthInput.value;
      const score = scorePassword(value);
      strengthBox.dataset.level = String(value ? score : 0);
      strengthLabel.innerHTML = describe(score, value);
    });
  }

  /* ---------- Confirm-password live feedback ------------------- */
  // main.js will still catch a mismatch on submit, but showing the
  // error as the user types is a better experience.
  const confirmInput = document.querySelector('[data-confirm-input]');
  if (strengthInput && confirmInput) {
    const check = () => {
      const err = confirmInput.parentElement.parentElement
        .querySelector('.field__error');
      if (!err) return;
      if (!confirmInput.value) {
        err.textContent = '';
        confirmInput.removeAttribute('aria-invalid');
        return;
      }
      if (confirmInput.value !== strengthInput.value) {
        err.textContent = 'Passwords do not match.';
        confirmInput.setAttribute('aria-invalid', 'true');
      } else {
        err.textContent = '';
        confirmInput.removeAttribute('aria-invalid');
      }
    };
    confirmInput.addEventListener('input', check);
    strengthInput.addEventListener('input', check);
  }

})();