/**
 * ============================================
 * Cvičení m10-c02 · Hybridní test košíku
 * ============================================
 * Lekce: M10 · Hybridní testy (m10-l02)
 *
 * TEST CASE
 *   Předpoklady (přes API, page.request):
 *     - přihlášený uživatel tester / test123,
 *     - v košíku 2× Bug Mug (id 6) a 1× Selenium vs Playwright Poster (id 7).
 *   Kroky (UI): otevřít /cart.html.
 *   Očekávaný výsledek (UI):
 *     - počítadlo u ikony košíku (data-testid "cart-count") ukazuje 3,
 *     - Celkem (data-testid "cart-total") ukazuje 896 Kč.
 *
 * JAK ZAČÍT
 *   - page.request sdílí cookies se stránkou testu. Fixture request má vlastní.
 *   - Každý přípravný krok ověř: await expect(odpoved).toBeOK().
 *   - Po přihlášení přes API je stránka prázdná, otevři ji přes page.goto.
 *   - Nakonec smaž řádek throw new Error(…). Bez toho test schválně selže.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/02-hybrid-kosik.spec.ts
 *   Ověření v učebnici spustí test i s bugem „Počítadlo košíku počítá druhy,
 *   ne kusy“ (kosik-pocitadlo). S ním musí selhat.
 */
import { test, expect } from '@playwright/test';

test('košík naplněný přes API: počítadlo 3 a Celkem 896 Kč', async ({ page }) => {
  // TODO 1: přihlas se přes page.request.post('/api/login', { data: { … } })
  //         a ověř, že odpověď je v pořádku.

  // TODO 2: přidej do košíku 2× produkt 6 a 1× produkt 7
  //         (POST /api/cart/add, data: { productId, quantity }). Ověř obě odpovědi.

  // TODO 3: otevři košík v UI a ověř počítadlo a Celkem (web-first aserce).

  throw new Error('TODO: doplň test košíku a tento řádek smaž');
});
