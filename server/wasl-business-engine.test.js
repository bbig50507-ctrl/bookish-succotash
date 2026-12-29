import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastProject, forecastPortfolio } from './wasl-business-engine.js';

const sample = {
  name: 'WASL DAR pilot',
  currency: 'DZD',
  refundRate: 0.02,
  platformFeeRate: 0.08,
  fixedCosts: 10000,
  streams: [
    { name: 'Agency subscriptions', units: 10, price: 15000, variableCostPerUnit: 500 },
    { name: 'Featured listings', units: 5, price: 10000, variableCostPerUnit: 100 },
    { name: 'Bookings', units: 10, price: 30000, variableCostPerUnit: 0 },
  ],
};

test('calculates revenue, refunds, costs, fees and contribution profit', () => {
  const result = forecastProject(sample);
  assert.equal(result.grossRevenue, 500000);
  assert.equal(result.refunds, 10000);
  assert.equal(result.netRevenue, 490000);
  assert.equal(result.variableCosts, 5600);
  assert.equal(result.platformFees, 39200);
  assert.equal(result.totalCosts, 54800);
  assert.equal(result.contributionProfit, 435200);
  assert.equal(result.liveMoneyMovement, false);
});

test('applies scenario multipliers without changing original assumptions', () => {
  const result = forecastProject(sample, { volumeMultiplier: 0.5, priceMultiplier: 1.1 });
  assert.equal(result.grossRevenue, 275000);
  assert.equal(sample.streams[0].units, 10);
});

test('aggregates project portfolios independently by scenario', () => {
  const scenarios = [
    { id: 'base', volumeMultiplier: 1, priceMultiplier: 1 },
    { id: 'growth', volumeMultiplier: 2, priceMultiplier: 1 },
  ];
  const results = forecastPortfolio([sample, { ...sample, name: 'Digital Market' }], scenarios);
  assert.equal(results.length, 2);
  assert.equal(results[0].totals.grossRevenue, 1000000);
  assert.equal(results[1].totals.grossRevenue, 2000000);
  assert.equal(results[1].liveMoneyMovement, false);
});

test('rejects invalid rates and negative assumptions', () => {
  assert.throws(() => forecastProject({ ...sample, refundRate: 1.2 }), /between 0 and 1/);
  assert.throws(() => forecastProject({ ...sample, fixedCosts: -1 }), /non-negative/);
  assert.throws(() => forecastProject({ ...sample, streams: [] }), /at least one/);
});

test('empty revenue produces zero margin without division errors', () => {
  const result = forecastProject({
    name: 'No sales yet',
    fixedCosts: 100,
    streams: [{ name: 'Subscriptions', units: 0, price: 10 }],
  });
  assert.equal(result.contributionProfit, -100);
  assert.equal(result.contributionMargin, 0);
});
