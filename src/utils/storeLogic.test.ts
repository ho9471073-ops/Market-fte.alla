import test from 'node:test';
import assert from 'node:assert/strict';
import { BRANCH_INFO, INITIAL_PRODUCTS } from '../data/catalog.ts';
import {
  buildStoreAssistantInstruction,
  calculateReservationTotals,
  filterProducts,
  validateReservationInput,
} from './storeLogic.ts';

test('filterProducts filters accurately by department and Arabic/English query', () => {
  const dairyItems = filterProducts(INITIAL_PRODUCTS, 'dairy', '');
  assert.equal(dairyItems.length, 3);
  assert.ok(dairyItems.every((item) => item.department === 'dairy'));

  const roumyItems = filterProducts(INITIAL_PRODUCTS, 'all', 'رومي');
  assert.equal(roumyItems.length, 3);
  assert.ok(roumyItems.some((item) => item.id === 'dairy-roumy-aged'));

  const ribeyeItems = filterProducts(INITIAL_PRODUCTS, 'all', 'إنتركوت');
  assert.equal(ribeyeItems.length, 1);
  assert.equal(ribeyeItems[0].id, 'meat-beef-ribeye');
});

test('calculateReservationTotals computes subtotal, savings, and free delivery threshold', () => {
  const underThreshold = calculateReservationTotals(
    [{ productId: 'dairy-roumy-aged', quantity: 2 }],
    INITIAL_PRODUCTS,
    'delivery',
    BRANCH_INFO
  );
  // 2 * 340 = 680 (< 1000) -> delivery fee 35, savings (375 - 340)*2 = 70
  assert.equal(underThreshold.subtotalEgp, 680);
  assert.equal(underThreshold.deliveryFeeEgp, 35);
  assert.equal(underThreshold.savingsEgp, 70);
  assert.equal(underThreshold.totalEgp, 715);

  const pickup = calculateReservationTotals(
    [{ productId: 'dairy-roumy-aged', quantity: 2 }],
    INITIAL_PRODUCTS,
    'pickup',
    BRANCH_INFO
  );
  assert.equal(pickup.deliveryFeeEgp, 0);
  assert.equal(pickup.totalEgp, 680);

  const freeDelivery = calculateReservationTotals(
    [{ productId: 'bundle-pantry-essentials', quantity: 2 }],
    INITIAL_PRODUCTS,
    'delivery',
    BRANCH_INFO
  );
  // 2 * 860 = 1720 (>= 1000) -> free delivery
  assert.equal(freeDelivery.deliveryFeeEgp, 0);
  assert.equal(freeDelivery.totalEgp, 1720);
});

test('validateReservationInput enforces Egyptian phone format and delivery address', () => {
  const invalidResult = validateReservationInput(
    {
      customerName: 'علي',
      customerPhone: '12345',
      deliveryMethod: 'delivery',
      pickupSlot: 'خلال ٤٥ دقيقة',
      deliveryAddress: 'قصير',
    },
    1
  );
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.customerPhone);
  assert.ok(invalidResult.errors.deliveryAddress);

  const validPickup = validateReservationInput(
    {
      customerName: 'أحمد محمد حسن',
      customerPhone: '٠١٠١٢٣٤٥٦٧٨',
      deliveryMethod: 'pickup',
      pickupSlot: 'خلال ٤٥ دقيقة',
    },
    2
  );
  assert.equal(validPickup.valid, true);
});

test('buildStoreAssistantInstruction includes exact prices and branch details', () => {
  const instruction = buildStoreAssistantInstruction(INITIAL_PRODUCTS, BRANCH_INFO);
  assert.ok(instruction.includes('15260'));
  assert.ok(instruction.includes('340 ج.م'));
  assert.ok(instruction.includes('شارع النصر'));
});
