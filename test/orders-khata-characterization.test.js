const test = require('node:test');
const assert = require('node:assert/strict');

const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

function order(id, date) {
  return { id: id, date: date, status: 'completed' };
}

test('Order History sorts DD/MM/YYYY dates newest first', () => {
  const db = {
    orders: [
      order(1004, '30/01/2022'),
      order(1001, '28/12/2021'),
      order(1008, '15/03/2022')
    ]
  };

  assert.deepEqual(orders.list(db, {}).map(function (item) {
    return item.id;
  }), [1008, 1004, 1001]);
});

test('Order History filters a date range chronologically', () => {
  const db = {
    orders: [
      order(1001, '28/12/2021'),
      order(1004, '30/01/2022'),
      order(1008, '15/03/2022')
    ]
  };

  assert.deepEqual(orders.list(db, {
    from: '2022-01-01',
    to: '2022-03-31'
  }).map(function (item) {
    return item.id;
  }), [1008, 1004]);
});

test('recording a string settlement adds it numerically to Meera Joshi\'s settled total', () => {
  const db = {
    nextSettlementId: 501,
    customers: [{
      id: 7,
      name: 'Meera Joshi',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200
    }],
    settlements: []
  };

  const result = ledger.recordSettlement(db, 7, '500', 'upi', 'Partial payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});
