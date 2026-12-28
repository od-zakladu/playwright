/**
 * ============================================
 * Vzorové řešení m10-c02 · Hybridní test košíku a sdílené přihlášení
 * ============================================
 * Lekce: M10 · Hybridní testy a sdílené přihlášení (m10-l02)
 * Zadání: cviceni/m10/02-hybrid-kosik.spec.ts
 */
import { test, expect } from '@playwright/test';
import path from 'node:path';

// ---------------------------------------------------------------
// ČÁST A – hybridní test
// ---------------------------------------------------------------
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

// ---------------------------------------------------------------
// ČÁST B – sdílené přihlášení admina (storageState)
// ---------------------------------------------------------------
const adminTest = test.extend<{}, { adminStav: string }>({
  adminStav: [
    async ({ playwright }, use, workerInfo) => {
      const soubor = path.join(workerInfo.project.outputDir, '.auth', `m10-admin-${workerInfo.workerIndex}.json`);

      // Na téhle fixture stojí storageState, takže volby z configu ještě
      // nejsou nasazené a baseURL se předává ručně.
      const api = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });

      const prihlaseni = await api.post('/api/login', {
        data: { username: 'admin', password: 'admin123' },
      });
      // Když přihlášení selže, spadnou testy workeru s hláškou odsud.
      await expect(prihlaseni).toBeOK();

      await api.storageState({ path: soubor });
      await api.dispose();

      await use(soubor);
    },
    { scope: 'worker' },
  ],

  storageState: async ({ adminStav }, use) => {
    await use(adminStav);
  },
});

adminTest('admin vidí pozdrav a odkaz do administrace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Ahoj, Administrátor!')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
});

adminTest('admin má přístup k API statistik', async ({ page }) => {
  // Bez admin session server odpoví 403, takže úspěch dokazuje, že
  // uložený stav přihlášení opravdu nese.
  const statistiky = await page.request.get('/api/admin/stats');
  await expect(statistiky).toBeOK();
});
