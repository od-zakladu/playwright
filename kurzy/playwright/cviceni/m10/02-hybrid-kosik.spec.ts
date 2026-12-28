/**
 * ============================================
 * Cvičení m10-c02 · Hybridní test košíku a sdílené přihlášení
 * ============================================
 * Lekce: M10 · Hybridní testy a sdílené přihlášení (m10-l02)
 *
 * ČÁST A – hybridní test košíku
 *   Předpoklady (přes API, page.request):
 *     - přihlášený uživatel tester / test123,
 *     - v košíku 2× Bug Mug (id 6) a 1× Selenium vs Playwright Poster (id 7).
 *   Kroky (UI): otevřít /cart.html.
 *   Očekávaný výsledek (UI):
 *     - počítadlo u ikony košíku (data-testid "cart-count") ukazuje 3,
 *     - Celkem (data-testid "cart-total") ukazuje 896 Kč.
 *
 * ČÁST B – sdílené přihlášení admina přes storageState
 *   Předpoklad: admin (admin / admin123) se přihlásí jednou za worker ve fixture,
 *   stav se uloží do souboru a testy ho načtou přes storageState.
 *   Test B1: na domovské stránce je „Ahoj, Administrátor!“ a odkaz „Admin“.
 *   Test B2: GET /api/admin/stats přes page.request odpoví stavem 2xx.
 *   Oba testy jen čtou, proto smí sdílet jedno přihlášení.
 *
 * JAK ZAČÍT
 *   - page.request sdílí cookies se stránkou testu. Fixture request má vlastní.
 *   - Každý přípravný krok ověř: await expect(odpoved).toBeOK().
 *   - Po přihlášení přes API je stránka prázdná, otevři ji přes page.goto.
 *   - V každém testu smaž řádek throw new Error(…), až ho doplníš. Bez toho test
 *     schválně selže.
 *   - Dokud fixture stav neuloží (B2), testy části B padají na
 *     „Error reading storage state from …“.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/02-hybrid-kosik.spec.ts
 *   Ověření v učebnici spustí testy i s bugem „Počítadlo košíku počítá druhy,
 *   ne kusy“ (kosik-pocitadlo). Aspoň jeden test musí selhat.
 */
import { test, expect } from '@playwright/test';
import path from 'node:path';

// ---------------------------------------------------------------
// ČÁST A – hybridní test
// ---------------------------------------------------------------
test('košík naplněný přes API: počítadlo 3 a Celkem 896 Kč', async ({ page }) => {
  // TODO A1: přihlas se přes page.request.post('/api/login', { data: { … } })
  //          a ověř, že odpověď je v pořádku.

  // TODO A2: přidej do košíku 2× produkt 6 a 1× produkt 7
  //          (POST /api/cart/add, data: { productId, quantity }). Ověř obě odpovědi.

  // TODO A3: otevři košík v UI a ověř počítadlo a Celkem (web-first aserce).

  throw new Error('TODO: doplň test košíku a tento řádek smaž');
});

// ---------------------------------------------------------------
// ČÁST B – sdílené přihlášení admina (storageState)
// ---------------------------------------------------------------

// Nový test s jednou worker fixture a s přepsanou vestavěnou fixture storageState.
// V typu extend: {} = žádné nové testové fixtures, druhý parametr = worker fixtures.
const adminTest = test.extend<{}, { adminStav: string }>({
  adminStav: [
    async ({ playwright }, use, workerInfo) => {
      // Výstupní složka testů je v .gitignore. workerIndex dá každému workeru
      // vlastní soubor, takže si je paralelní workery nepřepíšou.
      const soubor = path.join(workerInfo.project.outputDir, '.auth', `m10-admin-${workerInfo.workerIndex}.json`);

      // Na téhle fixture stojí storageState, takže se chystá dřív, než Playwright
      // doplní volby z configu. baseURL se proto předává ručně.
      const api = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });

      // TODO B1: přihlas admina (admin / admin123) přes api.post a ověř odpověď.

      // TODO B2: ulož stav přihlášení: await api.storageState({ path: soubor })

      await api.dispose();
      await use(soubor);
    },
    { scope: 'worker' },
  ],

  // Kontext prohlížeče každého testu z adminTest začne s uloženým přihlášením.
  storageState: async ({ adminStav }, use) => {
    await use(adminStav);
  },
});

adminTest('admin vidí pozdrav a odkaz do administrace', async ({ page }) => {
  // TODO B3: otevři domovskou stránku a ověř „Ahoj, Administrátor!“ a odkaz „Admin“.
  //          V testu není ani řádek přihlašování.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

adminTest('admin má přístup k API statistik', async ({ page }) => {
  // TODO B4: zavolej GET /api/admin/stats přes page.request a ověř, že uspěl.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});
