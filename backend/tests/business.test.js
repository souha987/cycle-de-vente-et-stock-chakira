const test = require('node:test');
const assert = require('node:assert/strict');

const LOW_STOCK_THRESHOLD_METERS = 120;

function isLowStock(quantityMeters) {
  return quantityMeters <= LOW_STOCK_THRESHOLD_METERS;
}

function calculateQuoteTotalTnd(lines) {
  return lines.reduce((sum, item) => sum + item.quantity * item.unitPriceTnd, 0);
}

test('low stock alert triggers at or below 120m', () => {
  assert.equal(isLowStock(80), true);
  assert.equal(isLowStock(120), true);
  assert.equal(isLowStock(121), false);
});

test('quote total HT in TND sums line items accurately', () => {
  const total = calculateQuoteTotalTnd([
    { quantity: 100, unitPriceTnd: 4.5 },
    { quantity: 50, unitPriceTnd: 12.0 },
  ]);
  assert.equal(total, 1050);
});
