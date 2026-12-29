/**
 * ============================================
 * Cvičení m10-c04 · Sdílené přihlášení admina
 * ============================================
 * Lekce: M10 · Sdílené přihlášení (m10-l04)
 *
 * ZADÁNÍ
 *   Admin (admin / admin123) se přihlásí jednou za worker ve fixture adminStav,
 *   stav se uloží do souboru a testy ho načtou přes storageState.
 *
 *   Test 1 (adminTest): na domovské stránce je „Ahoj, Administrátor!“ a odkaz „Admin“.
 *   Test 2 (adminTest): GET /api/admin/stats přes page.request odpoví stavem 2xx.
 *   Test 3 (obyčejný test): přihlášení admina se špatným heslem vrátí 401
 *     a GET /api/admin/stats potom 403.
 *
 *   Testy 1 a 2 jen čtou, proto smí sdílet jedno přihlášení. Kontrolu hesla ale
 *   obcházejí, takže ji hlídá test 3.
 *
 * JAK ZAČÍT
 *   - Nejdřív doplň fixture (TODO 1 a 2). Dokud stav neuloží, testy s adminTest
 *     padají na „Error reading storage state from …“.
 *   - Potom doplňuj testy. V každém smaž řádek throw new Error(…), bez toho
 *     test schválně selže.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/04-sdilene-prihlaseni.spec.ts
 *   Ověření v učebnici spustí testy i s bugem „Přihlášení s libovolným heslem“
 *   (login-libovolne-heslo). Aspoň jeden test musí selhat.
 */
import { test, expect } from '@playwright/test';
import path from 'node:path';

// První závorka v typu: žádné nové fixtures pro jeden test.
// Druhá závorka: jedna worker fixture, jejím obsahem je cesta k souboru se stavem.
const adminTest = test.extend<{}, { adminStav: string }>({
  adminStav: [
    async ({ playwright }, use, workerInfo) => {
      // Výstupní složka testů je v .gitignore. Každý worker má svůj soubor.
      const soubor = path.join(workerInfo.project.outputDir, '.auth', `m10-admin-${workerInfo.workerIndex}.json`);
      const api = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });

      // TODO 1: přihlas admina přes api.post('/api/login', …) a ověř odpověď.

      // TODO 2: ulož stav přihlášení do souboru: api.storageState({ path: … })

      await api.dispose();
      await use(soubor);
    },
    { scope: 'worker' },
  ],

  // Každý test z adminTest začne s uloženým přihlášením.
  storageState: async ({ adminStav }, use) => {
    await use(adminStav);
  },
});

adminTest('admin vidí pozdrav a odkaz do administrace', async ({ page }) => {
  // TODO 3: otevři domovskou stránku a ověř „Ahoj, Administrátor!“ a odkaz „Admin“.
  //         Přihlašovat se v testu nemusíš.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

adminTest('admin má přístup k API statistik', async ({ page }) => {
  // TODO 4: zavolej GET /api/admin/stats přes page.request a ověř, že uspěl.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

test('se špatným heslem se admin nepřihlásí', async ({ page }) => {
  // TODO 5: pošli přes page.request přihlášení admina se špatným heslem
  //         a ověř status 401.

  // TODO 6: zavolej GET /api/admin/stats a ověř status 403.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});
