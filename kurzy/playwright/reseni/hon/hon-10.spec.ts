/** Hon na bugy · referenční řešení hon-10 (nejde koupit poslední kusy). */
import { test, expect } from '@playwright/test';
import { prihlasApi } from './_spolecne';

test('jde přidat přesně tolik kusů, kolik je skladem', async ({ request }) => {
  await prihlasApi(request);
  const produkt = await (await request.get('/api/products/3')).json();
  const skladem = produkt.product.stock;

  const r = await request.post('/api/cart/add', { data: { productId: 3, quantity: skladem } });
  expect(r.status()).toBe(200);

  const pres = await request.post('/api/cart/add', { data: { productId: 3, quantity: skladem + 1 } });
  expect(pres.status()).toBe(400);
});
