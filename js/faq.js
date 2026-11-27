/* ============================================================
   Vantrex Market — Accordion behaviour
   ------------------------------------------------------------
   The FAQ markup uses native <details>/<summary>, so it works
   with JavaScript disabled. This file adds two enhancements
   on top:
     1. Single-open: opening one item closes any other open item
        within the same [data-accordion] container.
     2. Height animation: the browser's default jump is replaced
        with a smooth expand/collapse.

   It is intentionally defensive — if an item has no
   .accordion__body, it still opens and closes correctly, just
   without animation.
   ============================================================ */
(function () {
  'use strict';

  const containers = document.querySelectorAll('[data-accordion]');
  if (!containers.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = prefersReduced ? 0 : 240;

  const openItem = (item) => {
    const body = item.querySelector('.accordion__body');
    if (!body || DURATION === 0) {
      item.open = true;
      return;
    }

    item.open = true;

    const targetHeight = body.scrollHeight;
    body.style.height = '0px';
    body.style.opacity = '0';
    body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      body.style.height = targetHeight + 'px';
      body.style.opacity = '1';
    });

    setTimeout(() => {
      body.style.height = '';
      body.style.opacity = '';
      body.style.overflow = '';
    }, DURATION);
  };

  const closeItem = (item) => {
    const body = item.querySelector('.accordion__body');
    if (!body || DURATION === 0) {
      item.open = false;
      return;
    }

    const startHeight = body.scrollHeight;
    body.style.height = startHeight + 'px';
    body.style.opacity = '1';
    body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      body.style.height = '0px';
      body.style.opacity = '0';
    });

    setTimeout(() => {
      item.open = false;
      body.style.height = '';
      body.style.opacity = '';
      body.style.overflow = '';
    }, DURATION);
  };

  containers.forEach(container => {
    const items = Array.from(container.querySelectorAll('.accordion__item'));

    items.forEach(item => {
      const summary = item.querySelector('summary');
      if (!summary) return;

      summary.addEventListener('click', (e) => {
        // Prevent the browser's default instant toggle so we
        // can animate and enforce single-open.
        e.preventDefault();

        if (item.open) {
          closeItem(item);
          return;
        }

        // Close any sibling that's currently open.
        items.forEach(other => {
          if (other !== item && other.open) closeItem(other);
        });

        openItem(item);
      });
    });
  });

})();