const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

function checkoutOrder(items, coupon) {
  const totals = pricing.computeTotals(items, coupon);
  return {
    id: 9001,
    date: '29/11/2026',
    customer: 'In-memory customer',
    paymentMode: 'cash',
    status: 'completed',
    items,
    coupon,
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('checkout pricing applies the HSN GST slab to the discounted taxable value', () => {
  const items = [{
    id: 1,
    name: 'Rice',
    sku: 'GRN-001',
    hsn: '1006',
    price: 640,
    qty: 1
  }];

  const totals = pricing.computeTotals(items, 'SAVE10');

  assert.equal(totals.subtotal, 640);
  assert.equal(totals.discount, 64);
  assert.equal(totals.taxable, 576);
  assert.equal(totals.tax, 28.8);
  assert.equal(totals.cgst, 14.4);
  assert.equal(totals.sgst, 14.4);
  assert.equal(totals.total, 604.8);
  assert.equal(totals.lines[0].gstPercent, 5);
});

test('invoice applies the HSN GST slab when an order line has no explicit rate', () => {
  const order = checkoutOrder([{
    id: 1,
    name: 'Rice',
    sku: 'GRN-001',
    hsn: '1006',
    price: 640,
    qty: 1
  }], '');

  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 32);
  assert.equal(figures.tax, 32);
});

test('invoice applies percentage coupons before GST', () => {
  const order = checkoutOrder([{
    id: 1,
    name: 'Rice',
    sku: 'GRN-001',
    hsn: '1006',
    price: 640,
    qty: 1
  }], 'SAVE10');

  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.discount, 64);
  assert.equal(figures.tax, 28.8);
  assert.equal(figures.total, 604.8);
});

test('GST reconciliation matches invoice figures to checkout totals', () => {
  const order = checkoutOrder([{
    id: 1,
    name: 'Rice',
    sku: 'GRN-001',
    hsn: '1006',
    price: 640,
    qty: 1
  }], 'SAVE10');

  const reconciliation = reports.getGstReconciliation({ orders: [order] });

  assert.equal(reconciliation.totalChecked, 1);
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.totalDelta, 0);
  assert.equal(reconciliation.rows[0].ledgerTax, 28.8);
  assert.equal(reconciliation.rows[0].invoiceTax, 28.8);
  assert.equal(reconciliation.rows[0].ledgerTotal, 604.8);
  assert.equal(reconciliation.rows[0].invoiceTotal, 604.8);
  assert.equal(reconciliation.rows[0].matched, true);
});

test('invoice uses an explicit gstRate when one is present on a line item', () => {
  const order = checkoutOrder([{
    id: 2,
    name: 'Explicit-rate item',
    sku: 'TEST-002',
    hsn: '1006',
    gstRate: 5,
    price: 100,
    qty: 2
  }], '');

  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.tax, 10);
  assert.equal(figures.total, 210);
});
