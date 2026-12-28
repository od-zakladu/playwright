/**
 * ============================================
 * Cvičení m03-c03: Test stránky Kontakt napsaný ručně
 * ============================================
 * Lekce: M3 · Anatomie testu řádek po řádku (učebnice → M3 → lekce 3)
 *
 * ZADÁNÍ (jako test case)
 *   TC „Stránka Kontakt – základní obsah“
 *   Předpoklady: e-shop běží; uživatel je na stránce /contact.html
 *   Ověření:
 *     1. Titulek stránky (text v záložce prohlížeče) obsahuje „QA E-Shop“.
 *     2. Je vidět hlavní nadpis „Kontaktujte nás“.
 *     3. Ve formuláři je vidět pole „Email“.
 *
 * JAK ZAČÍT
 *   - Kód piš ručně podle vzoru v lekci 3 (oddíl „Vzor: stránka Přihlášení“).
 *     Nekopíruj ho naslepo – stránka Kontakt má jiné texty. Role a přístupná jména
 *     si ověř v DevTools (M2) nebo přes Pick locator (M3 · lekce 2).
 *   - Testy jsou zatím označené test.fixme(...) = „rozepsaný test, přeskoč ho“.
 *     Až test napíšeš, smaž „.fixme“, aby se spouštěl. (Dokud .fixme zůstane
 *     u kteréhokoli testu, učebnice cvičení neuzná.)
 *
 * SPUŠTĚNÍ
 *   npx playwright test cviceni/m03/03-kontakt.spec.ts
 *   nebo v učebnici tlačítkem „Ověřit“. Učebnice test spustí i se
 *   změnou „refaktor-css“ (přejmenované CSS třídy) – dobře napsaný test ji přežije.
 */
import { test, expect } from '@playwright/test';

test.describe('Stránka Kontakt', () => {
  test.beforeEach(async ({ page }) => {
    // TODO: předpoklad – otevři stránku /contact.html (stačí relativní adresa díky baseURL)
  });

  test.fixme('titulek stránky obsahuje název obchodu', async ({ page }) => {
    // TODO: ověř titulek stránky (aserce na page, ne na prvek; „obsahuje“ = /…/)
  });

  test.fixme('je vidět hlavní nadpis Kontaktujte nás', async ({ page }) => {
    // TODO: ověř, že nadpis (role heading) s daným jménem je vidět
  });

  test.fixme('formulář obsahuje pole Email', async ({ page }) => {
    // TODO: ověř, že je vidět textové pole se jménem „Email“
  });
});
