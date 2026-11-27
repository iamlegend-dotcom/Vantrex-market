/* Vantrex Market: live ticker tape powered by TradingView's free widget.
   Edit SYMBOLS to change the markets. The widget loads after the page, can be hidden by the
   visitor, and is skipped for visitors who prefer reduced motion.
   Auto-hides on scroll down; reappears when back at the top. */
(function () {
  'use strict';
  var SYMBOLS = [
    { proName: 'BINANCE:BTCUSDT', description: 'Bitcoin' },
    { proName: 'BINANCE:ETHUSDT', description: 'Ethereum' },
    { proName: 'BINANCE:SOLUSDT', description: 'Solana' },
    { proName: 'BINANCE:ADAUSDT', description: 'Cardano' },
    { proName: 'FOREXCOM:SPXUSD', description: 'S&P 500' },
    { proName: 'OANDA:XAUUSD', description: 'Gold' }
  ];
  var bar = document.querySelector('[data-market-tape]');
  if (!bar) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, off = false;
  try { off = sessionStorage.getItem('vxTapeHidden') === '1'; } catch (e) {}
  if (reduce || off) { bar.hidden = true; return; }

  /* ── Close button (permanent dismiss) ── */
  bar.querySelector('.vx-tape__close').addEventListener('click', function () {
    bar.hidden = true;
    try { sessionStorage.setItem('vxTapeHidden', '1'); } catch (e) {}
  });

  /* ── Hide on scroll-down, reveal on scroll back to top ── */
  var lastY = 0, ticking = false;
  var SCROLL_THRESHOLD = 60; // px scrolled before tape hides
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (y > SCROLL_THRESHOLD) {
        bar.classList.add('vx-tape--hidden');
      } else {
        bar.classList.remove('vx-tape--hidden');
      }
      lastY = y;
      ticking = false;
    });
  }, { passive: true });

  function load() {
    var box = bar.querySelector('.tradingview-widget-container'), s = document.createElement('script');
    s.type = 'text/javascript'; s.async = true;
    s.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
    s.innerHTML = JSON.stringify({ symbols: SYMBOLS, showSymbolLogo: true, colorTheme: 'dark', isTransparent: true, displayMode: 'adaptive', locale: 'en' });
    box.appendChild(s);
    setTimeout(function () { if (!box.querySelector('iframe')) bar.hidden = true; }, 8000);
  }
  if (document.readyState === 'complete') setTimeout(load, 300);
  else window.addEventListener('load', function () { setTimeout(load, 300); });
})();
