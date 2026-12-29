/**
 * ============================================
 * Vzorové řešení m10-c02 · Hybridní test košíku
 * ============================================
 * Lekce: M10 · Hybridní testy (m10-l02)
 * Zadání: cviceni/m10/02-hybrid-kosik.spec.ts
 */
import { test, expect } from '@playwright/test';

test('košík naplněný přes API: počítadlo 3 a Celkem 896 Kč', async ({ page }) => {
  // page.request ukládá cookie sessionId do cookies kontextu, takže následné
  // page.goto je už přihlášené.
  const prihlaseni = await page.request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  await expect(prihlaseni).toBeOK();

  // Vlastní přihlášení znamená vlastní session, a tedy vlastní košík na serveru.
  const hrnky = await page.request.post('/api/cart/add', { data: { productId: 6, quantity: 2 } });
  await expect(hrnky).toBeOK();
  const plakat = await page.request.post('/api/cart/add', { data: { productId: 7, quantity: 1 } });
  await expect(plakat).toBeOK();

  // V UI se ověřuje to, co test opravdu testuje: zobrazení košíku.
  await page.goto('/cart.html');
  // Dva druhy zboží, ale tři kusy: jen tak se pozná počítání druhů místo kusů.
  await expect(page.getByTestId('cart-count')).toHaveText('3');
  await expect(page.getByTestId('cart-total')).toHaveText('896 Kč');
});
