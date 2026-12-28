/**
 * ============================================
 * Cvičení m09-c02 · Nákup přes Page Objecty
 * ============================================
 * Lekce: M9 · Page Object v praxi (m09-l02)
 *
 * SITUACE
 *   Test „košík počítá cenu za všechny kusy“ znáš z M6. V regresní sadě by ale
 *   takových testů bylo desítky a každý by znovu vypisoval lokátory přihlášení,
 *   detailu produktu a košíku. Rozdělíš ho na Page Objecty: test bude říkat CO
 *   (přihlas se, přidej 3 kusy, otevři košík), třídy budou vědět JAK.
 *
 * SOUBORY V TÉHLE SLOŽCE
 *   pages/LoginPage.ts    – přihlašovací stránka   (doplň podle TODO)
 *   pages/ProductPage.ts  – detail produktu        (doplň podle TODO)
 *   pages/CartPage.ts     – košík                  (doplň podle TODO)
 *   nakup.spec.ts         – tento soubor s testy   (doplň podle TODO)
 *
 * ZADÁNÍ (mini test case – stejné pro oba testy, liší se jen data)
 *   Předpoklady: uživatel tester / test123 je přihlášený.
 *   Kroky:
 *     1. Otevři detail produktu.
 *     2. Nastav množství a přidej do košíku.
 *     3. Otevři košík.
 *   Dokud testy nedopíšeš, schválně padají (řádek throw na jejich konci).
 *   Očekávaný výsledek:
 *     - v řádku produktu je zadané množství,
 *     - „Celkem“ = cena × počet + doprava (99 Kč, od 1 000 Kč zdarma).
 *   Data:
 *     - Bug Mug (id 6, 299 Kč) × 3            → Celkem 996 Kč   (897 + 99)
 *     - TypeScript Masterclass (id 2, 799 Kč) × 2 → Celkem 1 598 Kč (doprava zdarma)
 *
 * JAK ZAČÍT
 *   1. Doplň LoginPage (vzor máš v lekci) a ProductPage, CartPage podle TODO.
 *   2. Pak testy níže – v testu už nepiš žádné page.getBy…, jen metody
 *      a vlastnosti Page Objectů. Aserce (expect) patří sem do testu.
 *   Ceny v e-shopu mají mezi číslem a „Kč“ nezlomitelnou mezeru – toHaveText
 *   bílé znaky normalizuje, takže v očekávané hodnotě piš normální mezeru.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m09/02-page-objects
 *   Ověření v učebnici spustí test i se zapnutým bugem „Košík špatně sčítá cenu“
 *   – test musí zčervenat.
 */
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';

test.describe('Nákup – košík počítá cenu za všechny kusy', () => {
  test('3× Bug Mug: Celkem 996 Kč včetně dopravy', async ({ page }) => {
    // Všechny tři Page Objecty dostanou STEJNOU stránku (page) – ovládají
    // jednu kartu prohlížeče, jen každý zná jinou její podobu.
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    // TODO: Otevři přihlášení a přihlas se jako tester / test123.

    // TODO: Otevři detail Bug Mug (id 6) a přidej 3 kusy do košíku.

    // TODO: Otevři košík.

    // TODO: Ověř, že množství v řádku „Bug Mug“ je 3 (toHaveValue – pole má hodnotu jako text).

    // TODO: Ověř „Celkem“: 996 Kč.

    // Bez akcí a asercí by test prošel naprázdno. Až bude hotový, řádek smaž.
    throw new Error('TODO: doplň první test a tenhle řádek smaž.');
  });

  test('2× TypeScript Masterclass: doprava zdarma, Celkem 1 598 Kč', async ({ page }) => {
    // TODO: Stejný postup s jinými daty. Všimni si, kolik řádků se opakuje
    //       s předchozím testem – v lekci m09-l03 to vyřešíš fixtures.
    throw new Error('TODO: doplň druhý test a tenhle řádek smaž.');
  });
});
