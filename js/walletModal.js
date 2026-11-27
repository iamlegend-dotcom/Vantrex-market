/* ============================================================
   Vantrex Market — Connect Wallet modal (UI ONLY)
   ------------------------------------------------------------
   !! REAL WEB3 WIRING GOES HERE LATER !!
   Right now this file only fakes a connect/disconnect cycle so
   the marketing site can demonstrate the flow. There is NO call
   to window.ethereum, WalletConnect, ethers.js, or Web3Modal.

   To make this real later:
     1. npm install ethers  (or @walletconnect/ethereum-provider,
        or @web3modal/ethereum + wagmi)
     2. Replace `fakeConnect()` below with the provider request,
        e.g.  const provider = new ethers.BrowserProvider(window.ethereum);
           const accounts = await provider.send('eth_requestAccounts', []);
           const balance  = await provider.getBalance(accounts[0]);
     3. Feed the returned address + balance into renderConnected().
     4. Add a `chainChanged` / `accountsChanged` listener on
        window.ethereum to keep the modal in sync.
   ============================================================ */
(function () {
  'use strict';

  const WALLETS = [
    {
      id: 'metamask',
      name: 'MetaMask',
      icon: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#F6851B" fill-opacity="0.14"/><g transform="translate(4, 4) scale(0.75)"><polygon fill="#E2761B" stroke="#E2761B" stroke-width="0.3" points="29.5 2.5 17.5 11.2 20.3 5.4"/><polygon fill="#E4761B" stroke="#E4761B" stroke-width="0.3" points="2.5 2.5 11.7 5.4 14.5 11.2"/><polygon fill="#E4761B" stroke="#E4761B" stroke-width="0.3" points="24.8 23.3 22 27.6 28.5 29.4 30.1 23.4"/><polygon fill="#E4761B" stroke="#E4761B" stroke-width="0.3" points="1.9 23.4 3.5 29.4 10 27.6 7.2 23.3"/><polygon fill="#E4761B" stroke="#E4761B" stroke-width="0.3" points="9.5 13.5 7.4 16.7 13.9 17.1 13.7 10"/><polygon fill="#E4761B" stroke="#E4761B" stroke-width="0.3" points="22.5 13.5 18.3 10 18.1 17.1 24.6 16.7"/><polygon fill="#D7C1B3" stroke="#D7C1B3" stroke-width="0.3" points="10 27.6 14.2 25.5 10.5 23.5"/><polygon fill="#D7C1B3" stroke="#D7C1B3" stroke-width="0.3" points="22 27.6 21.5 23.5 17.8 25.5"/><polygon fill="#233447" stroke="#233447" stroke-width="0.3" points="10.4 19.8 7.3 16.6 14 17.1"/><polygon fill="#233447" stroke="#233447" stroke-width="0.3" points="21.6 19.8 18 17.1 24.7 16.6"/><polygon fill="#CD6116" stroke="#CD6116" stroke-width="0.3" points="10 27.6 13.7 30.7 13.9 27.1"/><polygon fill="#CD6116" stroke="#CD6116" stroke-width="0.3" points="22 27.6 18.1 27.1 18.3 30.7"/><polygon fill="#E4751F" stroke="#E4751F" stroke-width="0.3" points="18.3 30.7 13.7 30.7 14.1 28.5 17.9 28.5"/><polygon fill="#F6851B" stroke="#F6851B" stroke-width="0.3" points="18 20.3 21.6 19.8 17.8 25.5 18.2 22.8"/><polygon fill="#F6851B" stroke="#F6851B" stroke-width="0.3" points="14 20.3 13.8 22.8 14.2 25.5 10.4 19.8"/></g></svg>'
    },
    {
      id: 'walletconnect',
      name: 'WalletConnect',
      icon: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#3B99FC"/><path fill="#FFF" d="M9.4 11.2c3.6-3.6 9.6-3.6 13.2 0l.4.4c.2.2.2.5 0 .7l-1.5 1.5c-.1.1-.3.1-.4 0l-.6-.6c-2.5-2.5-6.6-2.5-9.1 0l-.7.7c-.1.1-.3.1-.4 0L8.8 12.4c-.2-.2-.2-.5 0-.7l.6-.5zm15.4 2.2l1.3 1.3c.2.2.2.5 0 .7l-6 6c-.2.2-.5.2-.7 0l-3.4-3.4c-.1-.1-.3-.1-.4 0L12.2 21.4c-.2.2-.5.2-.7 0l-6-6c-.2-.2-.2-.5 0-.7l1.3-1.3c.2-.2.5-.2.7 0l4.3 4.3c.1.1.3.1.4 0l3.4-3.4c.2-.2.5-.2.7 0l3.4 3.4c.1.1.3.1.4 0l4.3-4.3c.2-.2.5-.2.8 0z"/></svg>'
    },
    {
      id: 'coinbase',
      name: 'Coinbase Wallet',
      icon: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0052FF"/><circle cx="16" cy="16" r="8.5" fill="#FFF"/><rect x="13.5" y="13.5" width="5" height="5" rx="1.2" fill="#0052FF"/></svg>'
    },
    {
      id: 'trust',
      name: 'Trust Wallet',
      icon: '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0500FF"/><path fill="#FFF" fill-rule="evenodd" d="M16 7.5l7 3.5v5.8c0 4.8-3 9.3-7 10.7-4-1.4-7-5.9-7-10.7V11l7-3.5zm0 2.2L11 12.2v4.6c0 3.8 2.2 7.5 5 8.7 2.8-1.2 5-4.9 5-8.7v-4.6l-5-2.5z"/></svg>'
    }
  ];

  // ---- Build the modal markup once, then inject into <body> -----
  const modal = document.createElement('div');
  modal.className = 'wallet-modal';
  modal.id = 'walletModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'walletModalTitle');
  modal.innerHTML = `
    <div class="wallet-modal__backdrop" data-wallet-close></div>
    <div class="wallet-modal__card" role="document">
      <div class="wallet-modal__head">
        <h2 class="wallet-modal__title" id="walletModalTitle">Connect a wallet</h2>
        <button type="button" class="wallet-modal__close" data-wallet-close aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      <p class="wallet-modal__sub" data-wallet-sub>
        Choose a wallet to link to your Vantrex Market account. You approve every connection inside your own wallet.
      </p>
      <div class="wallet-list" data-wallet-list></div>
      <p class="wallet-modal__note">
        Vantrex Market will never ask for your seed phrase or private keys.
      </p>
    </div>
  `;
  document.body.appendChild(modal);

  const listEl  = modal.querySelector('[data-wallet-list]');
  const subEl   = modal.querySelector('[data-wallet-sub]');
  const titleEl = modal.querySelector('#walletModalTitle');
  const cardEl  = modal.querySelector('.wallet-modal__card');

  let lastFocused = null;
  let connected   = null;

  // ---- Render the wallet buttons -------------------------------
  const renderList = () => {
    connected = null;
    titleEl.textContent = 'Connect a wallet';
    subEl.textContent = "Choose a wallet to link to your Vantrex Market account. You approve every connection inside your own wallet.";

    listEl.innerHTML = WALLETS.map(w => `
      <button type="button" class="wallet-option" data-wallet-id="${w.id}">
        <span class="wallet-option__icon" aria-hidden="true">${w.icon}</span>
        <span class="wallet-option__name">${w.name}</span>
        <span class="wallet-option__state"></span>
      </button>
    `).join('');

    listEl.querySelectorAll('[data-wallet-id]').forEach(btn => {
      btn.addEventListener('click', () => fakeConnect(btn));
    });
  };

  // ---- Fake connect cycle --------------------------------------
  const fakeConnect = (btn) => {
    const walletId = btn.dataset.walletId;
    const wallet   = WALLETS.find(w => w.id === walletId);

    // Disable all options during "connecting"
    listEl.querySelectorAll('button').forEach(b => (b.disabled = true));
    btn.querySelector('.wallet-option__state').textContent = 'Connecting…';

    // Simulate the network round-trip a real provider would need.
    setTimeout(() => {
      const address = randomAddress();
      connected = { wallet: wallet.name, address };
      renderConnected(wallet, address);
    }, 900);
  };

  const randomAddress = () => {
    const chars = '0123456789abcdef';
    let out = '0x';
    for (let i = 0; i < 40; i++) out += chars[Math.floor(Math.random() * 16)];
    return out;
  };

  const truncate = (addr) => addr.slice(0, 5) + '…' + addr.slice(-4);

  // ---- Connected state -----------------------------------------
  const renderConnected = (wallet, address) => {
    titleEl.textContent = 'Wallet connected';
    subEl.textContent = '';

    // Placeholder balance — swap for a real provider call later.
    const balance = (Math.random() * 4 + 0.4).toFixed(4);

    listEl.innerHTML = `
      <div class="wallet-connected">
        <div class="wallet-connected__row">
          <div>
            <span class="wallet-connected__label">${wallet.name}</span>
            <span class="wallet-connected__value" title="${address}">${truncate(address)}</span>
          </div>
          <span class="wallet-connected__status">Connected</span>
        </div>
        <div class="wallet-connected__row">
          <div>
            <span class="wallet-connected__label">Balance</span>
            <span class="wallet-connected__value">${balance} ETH</span>
          </div>
        </div>
        <button type="button" class="btn btn--ghost btn--block" data-wallet-disconnect>
          Disconnect
        </button>
      </div>
    `;

    listEl.querySelector('[data-wallet-disconnect]')
      .addEventListener('click', () => {
        connected = null;
        renderList();
      });
  };

  // ---- Open / close --------------------------------------------
  const open = () => {
    lastFocused = document.activeElement;
    if (!connected) renderList();
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // Focus the first interactive element
    const first = cardEl.querySelector('button, [href], input, select, textarea');
    if (first) first.focus();
  };

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  };

  // ---- Wire triggers -------------------------------------------
  document.querySelectorAll('[data-wallet-open]').forEach(btn => {
    btn.addEventListener('click', open);
  });
  modal.querySelectorAll('[data-wallet-close]').forEach(el => {
    el.addEventListener('click', close);
  });

  // Escape closes
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });

  // Very simple focus trap (Tab cycles within the modal)
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = cardEl.querySelectorAll(
      'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last  = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

})();