/** Hon na bugy · referenční řešení hon-8 (objednávka bez PSČ přes API). */
import { test, expect } from '@playwright/test';
import { prihlasApi, pridej } from './_spolecne';

test('API objednávek odmítne adresu bez PSČ', async ({ request }) => {
  await prihlasApi(request);
  await pridej(request, 6);
  const r = await request.post('/api/orders', {
    data: {
      shippingAddress: { name: 'Test Analytik', street: 'Testovací 42', city: 'Praha' },
      paymentMethod: 'card',
    },
  });
  expect(r.status()).toBe(400);
  expect(await r.json()).toMatchObject({ success: false, message: 'Neúplná adresa' });
});
