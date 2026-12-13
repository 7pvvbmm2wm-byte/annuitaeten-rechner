'use strict';

fetch('unterstuetzung.json')
  .then(response => response.ok ? response.json() : null)
  .then(config => {
    if (!config) return;

    const euroEnabled = typeof config.euroPaymentUrl === 'string'
      && config.euroPaymentUrl.startsWith('https://');
    const cryptoEnabled = /^0x[0-9a-f]{40}$/i.test(config.baseUsdcAddress ?? '');

    if (euroEnabled) {
      document.getElementById('supportEuroLink').href = config.euroPaymentUrl;
      document.getElementById('supportEuroRow').hidden = false;
    }
    if (cryptoEnabled) {
      document.getElementById('supportWallet').textContent = config.baseUsdcAddress;
      document.getElementById('supportCryptoRow').hidden = false;
    }
    document.getElementById('supportPaymentStatus').hidden = euroEnabled || cryptoEnabled;
  })
  .catch(() => {});
