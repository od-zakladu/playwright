/**
 * ============================================
 * Vzorové řešení m10-c04 · Sdílené přihlášení admina
 * ============================================
 * Lekce: M10 · Sdílené přihlášení (m10-l04)
 * Zadání: cviceni/m10/04-sdilene-prihlaseni.spec.ts
 */
import { test, expect } from '@playwright/test';
import path from 'node:path';

const adminTest = test.extend<{}, { adminStav: string }>({
  adminStav: [
    async ({ playwright }, use, workerInfo) => {
      const soubor = path.join(workerInfo.project.outputDir, '.auth', `m10-admin-${workerInfo.workerIndex}.json`);
      const api = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });

      const prihlaseni = await api.post('/api/login', {
        data: { username: 'admin', password: 'admin123' },
      });
      // Když přihlášení selže, spadnou testy s adminTest a hláška ukáže sem.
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

// Obyčejný test: začíná nepřihlášený. Testy výš přihlášení obcházejí,
// takže bug login-libovolne-heslo pozná jen tenhle.
test('se špatným heslem se admin nepřihlásí', async ({ page }) => {
  const prihlaseni = await page.request.post('/api/login', {
    data: { username: 'admin', password: 'spatne-heslo' },
  });
  expect(prihlaseni.status()).toBe(401);

  const statistiky = await page.request.get('/api/admin/stats');
  expect(statistiky.status()).toBe(403);
});
