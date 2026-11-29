const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('inventory allows selling the exact remaining sellable quantity', () => {
  const products = [
    {
      id: 1,
      name: 'A2 Gir Cow Ghee 500ml',
      sku: 'DRY-001',
      stock: 1,
      reserved: 0
    },
    {
      id: 2,
      name: 'Byadgi Chilli Powder',
      sku: 'SPC-001',
      stock: 4,
      reserved: 3
    }
  ];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.equal(inventory.getSellableStock(products[1]), 1);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check(products, [{ id: 2, qty: 1 }]), { ok: true });
});

test('cancelling pending order #1007 restores stock', () => {
  const db = {
    products: [{
      id: 2,
      name: 'Byadgi Chilli Powder',
      sku: 'SPC-001',
      stock: 3,
      reserved: 3
    }],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 2, qty: 1 }]
    }]
  };

  const result = orders.cancel(db, 1007, 'Customer cancelled');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(db.products[0].stock, 4);
  assert.equal(db.products[0].reserved, 3);
});
