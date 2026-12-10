import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Product } from '../types/index.ts';
import {
  addItemToCart,
  calculateCartTotals,
  reconcileCartWithProducts,
  removeCartItem,
  updateCartItemQty,
} from './cartLogic.ts';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: 'Nastar Wisjman Premium (500g)',
    description: 'Kue nastar klasik mentega Wisjman.',
    price: 135000,
    category: 'Kue Kering',
    stock: 5,
    image_url: null,
    created_at: '2026-12-10T00:00:00Z',
    updated_at: '2026-12-10T00:00:00Z',
    ...overrides,
  };
}

describe('cartLogic invariants (INV-1 & INV-5)', () => {
  it('adds new items and increments existing item quantity within stock', () => {
    const nastar = makeProduct({ id: 1, price: 135000, stock: 5 });

    const first = addItemToCart([], nastar, 2);
    assert.equal(first.result.ok, true);
    assert.equal(first.items.length, 1);
    assert.equal(first.items[0].quantity, 2);

    const second = addItemToCart(first.items, nastar, 3);
    assert.equal(second.result.ok, true);
    assert.equal(second.items[0].quantity, 5);
  });

  it('rejects out-of-stock products and additions exceeding available stock (INV-1)', () => {
    const emptyCookie = makeProduct({ id: 2, name: 'Red Velvet Cookie', stock: 0 });
    const outRes = addItemToCart([], emptyCookie, 1);
    assert.equal(outRes.result.ok, false);
    assert.equal(outRes.items.length, 0);

    const hampers = makeProduct({ id: 3, name: 'Hampers DapurMama', stock: 2 });
    const step1 = addItemToCart([], hampers, 2);
    const step2 = addItemToCart(step1.items, hampers, 1);
    assert.equal(step2.result.ok, false);
    assert.equal(step2.items[0].quantity, 2);
  });

  it('updates quantity, removes when <= 0, and guards against exceeding stock', () => {
    const brownies = makeProduct({ id: 4, price: 115000, stock: 3 });
    const initial = addItemToCart([], brownies, 1).items;

    const over = updateCartItemQty(initial, 4, 4);
    assert.equal(over.result.ok, false);
    assert.equal(over.items[0].quantity, 1);

    const valid = updateCartItemQty(initial, 4, 3);
    assert.equal(valid.result.ok, true);
    assert.equal(valid.items[0].quantity, 3);

    const removed = updateCartItemQty(valid.items, 4, 0);
    assert.equal(removed.result.ok, true);
    assert.equal(removed.items.length, 0);
  });

  it('calculates totalItems and subtotal accurately in IDR', () => {
    const nastar = makeProduct({ id: 1, price: 135000, stock: 10 });
    const bolen = makeProduct({ id: 2, name: 'Bolen Pisang', price: 65000, stock: 10 });

    let cart = addItemToCart([], nastar, 2).items;
    cart = addItemToCart(cart, bolen, 3).items;

    const totals = calculateCartTotals(cart);
    assert.equal(totals.totalItems, 5);
    assert.equal(totals.subtotal, 2 * 135000 + 3 * 65000);

    const afterRemove = removeCartItem(cart, 1);
    assert.deepEqual(calculateCartTotals(afterRemove), {
      totalItems: 3,
      subtotal: 195000,
    });
  });

  it('reconciles cart items when stock drops or reaches zero (INV-5)', () => {
    const hampers = makeProduct({ id: 9, price: 285000, stock: 5 });
    const cookie = makeProduct({ id: 6, price: 88000, stock: 3 });

    let cart = addItemToCart([], hampers, 4).items;
    cart = addItemToCart(cart, cookie, 2).items;

    const reconciled = reconcileCartWithProducts(cart, [
      makeProduct({ id: 9, price: 290000, stock: 2 }),
      makeProduct({ id: 6, price: 88000, stock: 0 }),
    ]);

    assert.equal(reconciled.length, 1);
    assert.equal(reconciled[0].productId, 9);
    assert.equal(reconciled[0].quantity, 2);
    assert.equal(reconciled[0].price, 290000);
  });
});
