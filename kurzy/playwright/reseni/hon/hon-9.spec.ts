/** Hon na bugy · referenční řešení hon-9 (cizí objednávka přes API). */
import { test, expect } from '@playwright/test';
import { prihlasApi, pridej } from './_spolecne';

test('uživatel nedostane přes API cizí objednávku', async ({ page, request }) => {
  // Uživatel A (tester) vytvoří objednávku – kontext prohlížeče
  await prihlasApi(page.request, 'tester', 'test123');
  await pridej(page.request, 6);
  const obj = await page.request.post('/api/orders', {
    data: {
      shippingAddress: { name: 'Test Analytik', street: 'Testovací 42', city: 'Praha', zip: '11000' },
      paymentMethod: 'card',
    },
  });
  expect(obj.ok()).toBeTruthy();
  const { order } = await obj.json();

  // Uživatel B (student) – samostatný request kontext s vlastními cookies
  await prihlasApi(request, 'student', 'student');
  const cizi = await request.get(`/api/orders/${order.id}`);
  expect(cizi.status()).toBe(404);
});
