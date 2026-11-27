/* ============================================================
   Vantrex Market — Deposit & Withdraw interactions
   ------------------------------------------------------------
   One file, two pages, feature-detected at the bottom of the IIFE.
   No network calls. No chain-watching. No auth.

   !! THE QR CODE IS A DECORATIVE PLACEHOLDER !!
   The renderQR() function below draws a deterministic pseudo-QR
   pattern (finder squares, quiet zone, seeded from the address)
   so the layout can be reviewed before a real QR generator is
   added. It is NOT a scannable QR code.

   To make it real, either:
     - bundle a client-side library (e.g. qrcode.js, qr-code-styling)
       and call it here in place of renderQR(), or
     - have the backend return a data URL for the deposit address
       and drop it into the <img> slot this function uses.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Asset catalogue -------------------------------
     Deposit addresses, balances, prices, and fee estimates
     are all mock data. When the backend is wired up these come
     from the user record and the live price feed.
  ------------------------------------------------------------- */
  const ASSETS = {
    BTC: {
      name: 'Bitcoin',
      network: 'Bitcoin',
      address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      minimum: 250,
      confirmTime: '10–30 minutes',
      price: 67412.50,
      withdrawBalance: 0.0231,
      networkFeeUsd: 12.13,
      color: '#C77B22'
    },
    ETH: {
      name: 'Ethereum',
      network: 'Ethereum (ERC-20)',
      address: '0x71C7a4a1b8e3f9d2e4c8b6a2f1d5e9c3b0a8d6f4',
      minimum: 250,
      confirmTime: '5–20 minutes',
      price: 3512.80,
      withdrawBalance: 0.3121,
      networkFeeUsd: 4.92,
      color: '#5A6FB5'
    },
    USDC: {
      name: 'USD Coin',
      network: 'Ethereum (ERC-20)',
      address: '0x8A3f2b5c9d1e7a4b6c8d0e2f5a7b9c1d3e5f7a9b',
      minimum: 250,
      confirmTime: '5–20 minutes',
      price: 1.0021,
      withdrawBalance: 557.12,
      networkFeeUsd: 1.25,
      color: '#3D72B5'
    },
    SOL: {
      name: 'Solana',
      network: 'Solana',
      address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
      minimum: 250,
      confirmTime: '1–5 minutes',
      price: 164.22,
      withdrawBalance: 0,
      networkFeeUsd: 0.08,
      color: '#6B4FBF'
    }
  };

  /* ---------- Pseudo-QR generator ----------------------------
     Deterministic from the seed string. Finder patterns give it
     the unmistakable QR silhouette. Not scannable — see the file
     header for how to replace this with a real generator.
  ------------------------------------------------------------- */
  const renderQR = (container, seed) => {
    if (!container) return;

    const SIZE = 29;   // grid cells
    const CELL = 8;    // px per cell
    const PAD  = 2;    // quiet zone in cells
    const DIM  = SIZE * CELL;

    // FNV-style hash of the seed
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const rand = () => {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return ((h >>> 0) % 1000) / 1000;
    };

    // Build the boolean grid
    const grid = [];
    for (let y = 0; y < SIZE; y++) {
      grid[y] = [];
      for (let x = 0; x < SIZE; x++) {
        grid[y][x] = rand() > 0.5;
      }
    }

    // Three finder patterns
    const drawFinder = (ox, oy) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const edge = x === 0 || y === 0 || x === 6 || y === 6;
          const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[oy + y][ox + x] = edge || inner;
        }
      }
    };
    drawFinder(PAD, PAD);
    drawFinder(SIZE - PAD - 7, PAD);
    drawFinder(PAD, SIZE - PAD - 7);

    // Clear the quiet zone
    for (let i = 0; i < PAD; i++) {
      for (let k = 0; k < SIZE; k++) {
        grid[i][k] = false;
        grid[SIZE - 1 - i][k] = false;
      }
      for (let k = 0; k < SIZE; k++) {
        grid[k][i] = false;
        grid[k][SIZE - 1 - i] = false;
      }
    }

    // Emit SVG
    let svg = '<svg viewBox="0 0 ' + DIM + ' ' + DIM + '" ' +
              'role="img" aria-label="Decorative QR placeholder">';
    svg += '<rect width="' + DIM + '" height="' + DIM + '" fill="#FFFFFF"/>';
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (grid[y][x]) {
          svg += '<rect x="' + (x * CELL) + '" y="' + (y * CELL) +
                 '" width="' + CELL + '" height="' + CELL + '" fill="#0B1E3D"/>';
        }
      }
    }
    svg += '</svg>';
    container.innerHTML = svg;
  };

  /* ---------- Clipboard --------------------------------------- */
  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* fall through to legacy path */ }

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  };

  /* ---------- Form/confirm state swap ------------------------- */
  const swapToConfirm = (root) => {
    const form = root.querySelector('[data-tx-form]');
    const confirm = root.querySelector('[data-tx-confirm]');
    if (form) form.hidden = true;
    if (confirm) {
      confirm.hidden = false;
      const h = confirm.querySelector('h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    }
  };
  const swapToForm = (root) => {
    const form = root.querySelector('[data-tx-form]');
    const confirm = root.querySelector('[data-tx-confirm]');
    if (form) {
      form.hidden = false;
      const h = form.querySelector('h2, h1');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    }
    if (confirm) confirm.hidden = true;
  };

  /* ============================================================
     DEPOSIT PAGE
     ============================================================ */
  const depositRoot = document.querySelector('[data-deposit]');
  if (depositRoot) {
    let currentSym = 'BTC';

    const qrEl           = depositRoot.querySelector('[data-qr]');
    const addressEl      = depositRoot.querySelector('[data-address]');
    const addressLabel   = depositRoot.querySelector('[data-address-label]');
    const warningEl      = depositRoot.querySelector('[data-asset-warning]');
    const networkEl      = depositRoot.querySelector('[data-network]');
    const minimumEl      = depositRoot.querySelector('[data-minimum]');
    const confirmTimeEl  = depositRoot.querySelector('[data-confirm-time]');
    const pickerBtns     = depositRoot.querySelectorAll('[data-asset]');
    const copyBtn        = depositRoot.querySelector('[data-copy]');
    const sentBtn        = depositRoot.querySelector('[data-tx-sent]');
    const backBtn        = depositRoot.querySelector('[data-tx-back]');
    const summaryAsset   = depositRoot.querySelector('[data-summary-asset]');
    const summaryAddr    = depositRoot.querySelector('[data-summary-address]');

    const WARN_ICON =
      '<svg viewBox="0 0 16 16" aria-hidden="true">' +
        '<path d="M8 1.8 1.2 14h13.6L8 1.8Z" fill="none" stroke="currentColor" ' +
              'stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M8 6.5v3.2M8 12v.1" fill="none" stroke="currentColor" ' +
              'stroke-width="1.6" stroke-linecap="round"/>' +
      '</svg>';

    const renderAsset = (sym) => {
      const a = ASSETS[sym];
      if (!a) return;
      currentSym = sym;

      pickerBtns.forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.asset === sym));
      });

      if (addressEl)    addressEl.textContent = a.address;
      if (addressLabel) addressLabel.textContent = 'Your ' + sym + ' deposit address';
      if (networkEl)    networkEl.textContent = a.network;
      if (minimumEl)    minimumEl.textContent = '$' + a.minimum.toFixed(2);
      if (confirmTimeEl) confirmTimeEl.textContent = a.confirmTime;

      if (warningEl) {
        warningEl.innerHTML = WARN_ICON +
          '<p><b>Send only ' + sym + ' on the ' + a.network + ' network to this address.</b> ' +
          'Sending a different asset, or using a different network, may result in permanent loss.</p>';
      }

      renderQR(qrEl, a.address);
    };

    pickerBtns.forEach(btn => {
      btn.addEventListener('click', () => renderAsset(btn.dataset.asset));
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const original = copyBtn.innerHTML;
        const ok = await copyText(ASSETS[currentSym].address);
        if (!ok) return;
        copyBtn.classList.add('is-copied');
        copyBtn.innerHTML =
          '<svg viewBox="0 0 12 12" aria-hidden="true">' +
            '<path d="m2 6.2 2.6 2.6L10 3.4" fill="none" stroke="currentColor" ' +
                  'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg> Copied';
        setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyBtn.innerHTML = original;
        }, 1800);
      });
    }

    if (sentBtn) {
      sentBtn.addEventListener('click', () => {
        if (summaryAsset) summaryAsset.textContent =
          ASSETS[currentSym].name + ' (' + currentSym + ')';
        if (summaryAddr) summaryAddr.textContent = ASSETS[currentSym].address;
        swapToConfirm(depositRoot);
      });
    }
    if (backBtn) backBtn.addEventListener('click', () => swapToForm(depositRoot));

    renderAsset('BTC');
  }

  /* ============================================================
     WITHDRAW PAGE
     ============================================================ */
  const withdrawRoot = document.querySelector('[data-withdraw]');
  if (withdrawRoot) {
    const assetSel    = withdrawRoot.querySelector('[data-withdraw-asset]');
    const amountIn    = withdrawRoot.querySelector('[data-withdraw-amount]');
    const suffixEl    = withdrawRoot.querySelector('[data-withdraw-suffix]');
    const availableEl = withdrawRoot.querySelector('[data-withdraw-available]');
    const fiatEl      = withdrawRoot.querySelector('[data-withdraw-fiat]');
    const destIn      = withdrawRoot.querySelector('[data-withdraw-destination]');
    const maxBtn      = withdrawRoot.querySelector('[data-withdraw-max]');
    const submitBtn   = withdrawRoot.querySelector('[data-withdraw-submit]');
    const errorEl     = withdrawRoot.querySelector('[data-withdraw-error]');
    const backBtn     = withdrawRoot.querySelector('[data-tx-back]');

    const feeAmountEl  = withdrawRoot.querySelector('[data-fee-amount]');
    const feeNetworkEl = withdrawRoot.querySelector('[data-fee-network]');
    const feeTotalEl   = withdrawRoot.querySelector('[data-fee-total]');

    const parseAmount = () => {
      const v = parseFloat((amountIn.value || '').replace(/[^0-9.]/g, ''));
      return isFinite(v) && v > 0 ? v : 0;
    };

    const updateFees = () => {
      const a = ASSETS[assetSel.value];
      if (!a) return;
      const amt = parseAmount();
      const fiatValue = amt * a.price;
      const feeUsd = amt > 0 ? a.networkFeeUsd : 0;
      const receiveUsd = Math.max(0, fiatValue - feeUsd);

      if (fiatEl) fiatEl.textContent = '≈ $' + fiatValue.toFixed(2);
      if (feeAmountEl) {
        feeAmountEl.textContent = amt > 0
          ? amt + ' ' + assetSel.value + '  (≈ $' + fiatValue.toFixed(2) + ')'
          : '—';
      }
      if (feeNetworkEl) {
        feeNetworkEl.textContent = amt > 0 ? '$' + feeUsd.toFixed(2) : '—';
      }
      if (feeTotalEl) {
        feeTotalEl.textContent = amt > 0
          ? '$' + receiveUsd.toFixed(2) + ' equivalent'
          : '—';
      }
    };

    const renderAsset = () => {
      const a = ASSETS[assetSel.value];
      if (!a) return;
      if (suffixEl)    suffixEl.textContent = assetSel.value;
      if (availableEl) availableEl.textContent = a.withdrawBalance + ' ' + assetSel.value;
      updateFees();
    };

    const validate = () => {
      const a = ASSETS[assetSel.value];
      const amt = parseAmount();
      const dest = (destIn.value || '').trim();

      if (!amt) return 'Enter an amount to withdraw.';
      if (amt > a.withdrawBalance) {
        return 'Amount exceeds your available balance of ' +
               a.withdrawBalance + ' ' + assetSel.value + '.';
      }
      if (amt * a.price < a.networkFeeUsd) {
        return 'Amount is smaller than the network fee. Increase the amount to cover the fee.';
      }
      if (!dest) return 'Enter a destination address.';
      if (dest.length < 20) return 'That destination address looks too short to be valid.';
      return null;
    };

    if (amountIn) {
      amountIn.addEventListener('input', () => {
        let v = amountIn.value.replace(/[^0-9.]/g, '');
        const i = v.indexOf('.');
        if (i !== -1) {
          v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, '');
        }
        amountIn.value = v;
        updateFees();
      });
    }

    if (assetSel) assetSel.addEventListener('change', renderAsset);

    if (maxBtn) {
      maxBtn.addEventListener('click', () => {
        amountIn.value = String(ASSETS[assetSel.value].withdrawBalance);
        updateFees();
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const err = validate();
        if (err) {
          if (errorEl) {
            errorEl.textContent = err;
            errorEl.classList.remove('is-success');
            errorEl.classList.add('is-error');
          }
          return;
        }
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-error', 'is-success');
        }

        const a = ASSETS[assetSel.value];
        const amt = parseAmount();
        const fiatValue = amt * a.price;
        const receiveUsd = Math.max(0, fiatValue - a.networkFeeUsd);

        const set = (key, val) => {
          const el = withdrawRoot.querySelector('[data-summary-' + key + ']');
          if (el) el.textContent = val;
        };
        set('asset', a.name + ' (' + assetSel.value + ')');
        set('amount', amt + ' ' + assetSel.value + '  (≈ $' + fiatValue.toFixed(2) + ')');
        set('fee', '$' + a.networkFeeUsd.toFixed(2));
        set('receive', '$' + receiveUsd.toFixed(2) + ' equivalent');
        set('destination', destIn.value.trim());

        swapToConfirm(withdrawRoot);
      });
    }

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        swapToForm(withdrawRoot);
        if (amountIn) amountIn.value = '';
        if (destIn) destIn.value = '';
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-error', 'is-success');
        }
        updateFees();
      });
    }

    renderAsset();
  }

})();