'use strict';

const {valid, calculate} = require('../annuitaet');
const config = require('../unterstuetzung.json');
const example = {
  price: 500000,
  tax: 5,
  notary: 2,
  broker: 0,
  equityEuro: 85000,
  interest: 4,
  repay: 1.5,
  fixed: 10,
  extra: 0
};

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const cryptoEnabled = /^0x[0-9a-f]{40}$/i.test(config.baseUsdcAddress ?? '');
  const support = {
    optional: true,
    purpose: 'Vergleich mehrerer Finanzierungen mit CSV-Export',
    crypto: cryptoEnabled
      ? {network: 'Base', chainId: 8453, token: 'USDC', suggestedAmount: 1, recipient: config.baseUsdcAddress}
      : null,
    euroPaymentUrl: config.euroPaymentUrl
  };

  if (req.method === 'GET') {
    return res.status(200).json({
      description: 'Kostenloser Annuitätenrechner. POST mit Zahlen als JSON an diesen Pfad.',
      units: 'Beträge in Euro, Prozentsätze als Prozentpunkte, fixed in ganzen Jahren.',
      example,
      support
    });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({error: 'GET oder POST verwenden.'});
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({error: 'Ein JSON-Objekt mit Zahlen wird benötigt.', example});
  }
  const {price, tax = 0, notary = 0, broker = 0, equityEuro, interest, repay, fixed, extra = 0} = body;
  const inputs = {price, tax, notary, broker, equityEuro, equityPct: 0, interest, repay, fixed};
  if (!valid(inputs, 'euro', extra)) {
    return res.status(400).json({error: 'Ungültige Eingaben.', example});
  }

  const model = calculate(inputs, 'euro', extra);
  const euros = amount => Number(amount.toFixed(2));
  return res.status(200).json({
    currency: 'EUR',
    loan: euros(model.loan),
    monthlyPayment: euros(model.pay),
    remainingAfterFixedTerm: euros(model.fixBalance),
    interestDuringFixedTerm: euros(model.fixInterest),
    totalInterestAtUnchangedRate: model.done === null ? null : euros(model.interestPaid),
    monthsToPayoffAtUnchangedRate: model.done,
    support
  });
};
