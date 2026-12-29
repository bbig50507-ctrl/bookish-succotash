/**
 * WASL Business Engine — deterministic planning and revenue simulation.
 * All values are caller-supplied assumptions in one currency (default DZD).
 * This module never connects to payment rails or moves money.
 */
const finiteNonNegative = (value, field) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new TypeError(`${field} must be a finite non-negative number`);
  return n;
};
const boundedRate = (value, field) => {
  const n = finiteNonNegative(value, field);
  if (n > 1) throw new RangeError(`${field} must be between 0 and 1`);
  return n;
};

export function forecastProject(project, { volumeMultiplier = 1, priceMultiplier = 1 } = {}) {
  if (!project || typeof project !== 'object') throw new TypeError('project is required');
  if (!Array.isArray(project.streams) || project.streams.length === 0) {
    throw new TypeError('project.streams must contain at least one revenue stream');
  }
  const multiplier = finiteNonNegative(volumeMultiplier, 'volumeMultiplier');
  const priceFactor = finiteNonNegative(priceMultiplier, 'priceMultiplier');
  const refundRate = boundedRate(project.refundRate ?? 0, 'refundRate');
  const platformFeeRate = boundedRate(project.platformFeeRate ?? 0, 'platformFeeRate');
  const fixedCosts = finiteNonNegative(project.fixedCosts ?? 0, 'fixedCosts');

  const streams = project.streams.map((stream) => {
    const units = finiteNonNegative(stream.units, 'stream.units') * multiplier;
    const price = finiteNonNegative(stream.price, 'stream.price') * priceFactor;
    const variableCostPerUnit = finiteNonNegative(stream.variableCostPerUnit ?? 0, 'stream.variableCostPerUnit');
    return {
      name: String(stream.name ?? 'Revenue stream'),
      units,
      price,
      grossRevenue: units * price,
      variableCosts: units * variableCostPerUnit,
    };
  });
  const grossRevenue = streams.reduce((sum, item) => sum + item.grossRevenue, 0);
  const refunds = grossRevenue * refundRate;
  const netRevenue = grossRevenue - refunds;
  const variableCosts = streams.reduce((sum, item) => sum + item.variableCosts, 0);
  const platformFees = netRevenue * platformFeeRate;
  const totalCosts = variableCosts + fixedCosts + platformFees;
  const contributionProfit = netRevenue - totalCosts;
  return {
    project: String(project.name ?? 'Unnamed project'),
    currency: String(project.currency ?? 'DZD'),
    streams,
    grossRevenue,
    refunds,
    netRevenue,
    variableCosts,
    fixedCosts,
    platformFees,
    totalCosts,
    contributionProfit,
    contributionMargin: netRevenue === 0 ? 0 : contributionProfit / netRevenue,
    assumptions: { volumeMultiplier: multiplier, priceMultiplier: priceFactor, refundRate, platformFeeRate },
    liveMoneyMovement: false,
  };
}

export function forecastPortfolio(projects, scenarios) {
  if (!Array.isArray(projects)) throw new TypeError('projects must be an array');
  const cases = scenarios ?? [
    { id: 'conservative', volumeMultiplier: 0.6, priceMultiplier: 0.95 },
    { id: 'base', volumeMultiplier: 1, priceMultiplier: 1 },
    { id: 'growth', volumeMultiplier: 1.5, priceMultiplier: 1.05 },
  ];
  if (!Array.isArray(cases) || cases.length === 0) throw new TypeError('scenarios must be a non-empty array');
  return cases.map((scenario) => {
    const results = projects.map((project) => forecastProject(project, scenario));
    const total = (key) => results.reduce((sum, item) => sum + item[key], 0);
    return {
      scenario: String(scenario.id ?? 'scenario'),
      projects: results,
      totals: {
        grossRevenue: total('grossRevenue'),
        refunds: total('refunds'),
        netRevenue: total('netRevenue'),
        variableCosts: total('variableCosts'),
        fixedCosts: total('fixedCosts'),
        platformFees: total('platformFees'),
        totalCosts: total('totalCosts'),
        contributionProfit: total('contributionProfit'),
      },
      liveMoneyMovement: false,
    };
  });
}
