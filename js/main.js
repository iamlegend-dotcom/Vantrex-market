/* ============================================================
   Vantrex Market — global behaviour
   Nav toggle · year stamp · reveal-on-scroll · counters
   Smooth anchor scroll · tiny form-validation helper
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Transparent to Scrolled Navbar ---------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    let ticking = false;
    const threshold = 20;

    const onScroll = () => {
      const scrolled = window.scrollY > threshold;
      header.classList.toggle('is-scrolled', scrolled);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    // Run on load in case page is refreshed or restored with scroll position
    onScroll();
  }

  /* ---------- Mobile nav ---------- */
  const toggle = document.getElementById('navToggle');
  const nav    = document.getElementById('primaryNav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      if (header) header.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // Close when a link is tapped
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        if (header) header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Escape closes
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        if (header) header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });

    // Reset on desktop resize
    const mq = window.matchMedia('(min-width: 1024px)');
    mq.addEventListener('change', e => {
      if (e.matches) {
        nav.classList.remove('is-open');
        if (header) header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Reveal on scroll (opt-in via [data-reveal]) ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Animated counters ----------
     Markup: <span data-counter="2.4" data-decimals="1"
                   data-prefix="$" data-suffix="B">$0B</span>
  */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length && 'IntersectionObserver' in window) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const format = (value, decimals, prefix, suffix) => {
      const fixed = value.toFixed(decimals);
      // Add thousands separators to the integer part
      const [int, dec] = fixed.split('.');
      const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return prefix + withCommas + (dec ? '.' + dec : '') + suffix;
    };

    const animate = (el) => {
      const target   = parseFloat(el.dataset.counter);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const prefix   = el.dataset.prefix || '';
      const suffix   = el.dataset.suffix || '';

      if (prefersReduced) {
        el.textContent = format(target, decimals, prefix, suffix);
        return;
      }

      const duration = 1400;
      const start    = performance.now();

      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - t, 3);
        const value = target * eased;
        el.textContent = format(value, decimals, prefix, suffix);
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = format(target, decimals, prefix, suffix);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(el => io.observe(el));
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Update the hash without triggering a jump
      history.pushState(null, '', '#' + id);
    });
  });

  /* ---------- Sidebar active state (dashboard/admin pages) ----------
     Each sidebar link carries data-page="dashboard" etc.
     <body> carries data-page="deposit" — matching link gets aria-current.
  */
  const bodyPage = document.body.dataset.page;
  if (bodyPage) {
    document.querySelectorAll('[data-page-link]').forEach(link => {
      if (link.dataset.pageLink === bodyPage) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- Minimal client-side form validation ----------
     Any <form data-validate> gets:
       - required-field check
       - inline error messages
       - a fake "success" state (no network call)
  */
  document.querySelectorAll('form[data-validate]').forEach(form => {
    const clearError = (field) => {
      field.removeAttribute('aria-invalid');
      const container = field.closest('.field') || field.parentElement;
      const msg = container ? container.querySelector('.field__error') : null;
      if (msg) msg.textContent = '';
    };

    const setError = (field, message) => {
      field.setAttribute('aria-invalid', 'true');
      const container = field.closest('.field') || field.parentElement;
      let msg = container ? container.querySelector('.field__error') : null;
      if (!msg && container) {
        msg = document.createElement('span');
        msg.className = 'field__error';
        msg.setAttribute('role', 'alert');
        container.appendChild(msg);
      }
      if (msg) msg.textContent = message;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;

      form.querySelectorAll('input, select, textarea').forEach(field => {
        clearError(field);
        if (field.hasAttribute('required') && !field.value.trim()) {
          setError(field, 'This field is required.');
          firstInvalid = firstInvalid || field;
          return;
        }
        if (field.type === 'email' && field.value) {
          const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
          if (!ok) {
            setError(field, 'Enter a valid email address.');
            firstInvalid = firstInvalid || field;
          }
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Prevent accidental repeated submissions while processing
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn && submitBtn.disabled) return;
      if (submitBtn) {
        submitBtn.disabled = true;
      }

      // Frontend-only demonstration: display configured message or default notice
      const note = form.querySelector('[data-form-note]');
      if (note) {
        const customNote = form.getAttribute('data-form-note-text');
        note.textContent = customNote || 'Demonstration mode: Your submission was validated successfully.';
        note.classList.add('is-success');
      }
      form.reset();

      if (submitBtn) {
        setTimeout(() => {
          submitBtn.disabled = false;
        }, 1500);
      }
    });
  });

  /* ---------- Scroll to Top Button ---------- */
  (function initScrollToTop() {
    let btn = document.getElementById('scrollToTop');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'scrollToTop';
      btn.className = 'scroll-to-top';
      btn.setAttribute('aria-label', 'Scroll to top');
      btn.setAttribute('title', 'Scroll to top');
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7"/>
        </svg>
      `;
      document.body.appendChild(btn);
    }

    const checkScroll = () => {
      if (window.scrollY > 300) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    };

    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();

    btn.addEventListener('click', () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    });
  })();

})();
