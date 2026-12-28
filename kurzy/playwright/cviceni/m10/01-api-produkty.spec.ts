/**
 * ============================================
 * Cvičení m10-c01 · API testy produktů
 * ============================================
 * Lekce: M10 · API testy s request (m10-l01)
 *
 * SITUACE
 *   Frontend e-shopu si všechna data o produktech bere z API (M2). Když API
 *   vrátí nesmysl, UI ho poslušně zobrazí – a naopak, některé chyby API v UI
 *   vůbec neuvidíš. Napíšeš sadu API testů, které běží bez prohlížeče
 *   v desítkách milisekund.
 *
 * SPECIFIKACE API (ověřeno v eshop/server.js)
 *   GET /api/products
 *     200, { success: true, products: [...], total: <počet> }
 *     produkt: { id: number, name: string, price: number, category: string, ... }
 *   GET /api/products?category=<kategorie>
 *     jen produkty dané kategorie (elektronika = id 3, 4, 8)
 *   GET /api/products/<id>
 *     200, { success: true, product: {...} }
 *   GET /api/products/<neexistující id>
 *     404, { success: false, message: 'Produkt nenalezen' }
 *
 * ZADÁNÍ – 4 testy (každý = jeden test case)
 *   1. Seznam: status 200, success true, 8 produktů, total 8, každý produkt má
 *      id (number), name (string), price (number), category (string).
 *   2. Filtr kategorie elektronika: jen elektronika, id 3, 4 a 8, total 3.
 *   3. Detail id 1: Playwright Handbook za 599 Kč.
 *   4. Neexistující produkt (id 999): status 404, success false, message
 *      „Produkt nenalezen“.
 *
 * JAK ZAČÍT
 *   Fixture `request` si vyžádáš stejně jako `page`: async ({ request }) => …
 *   Odpověď: response.status(), await response.json(), await expect(response).toBeOK().
 *   Na hodnoty z JSON použij obyčejné aserce z M4 (toBe, toEqual, toHaveLength,
 *   toMatchObject, expect.any(Number)) – JSON je hotová hodnota, není co opakovat.
 *   Každý test zatím končí řádkem throw new Error(…), takže padá. Až test
 *   doplníš, ten řádek smaž.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/01-api-produkty.spec.ts
 *   Ověření v učebnici spustí testy i s bugem „API vrací 200 pro neexistující
 *   produkt“ – aspoň jeden test musí zčervenat.
 */
import { test, expect } from '@playwright/test';

test.describe('API produktů', () => {
  test('GET /api/products vrátí všech 8 produktů ve správném tvaru', async ({ request }) => {
    // Relativní cesta – baseURL z configu platí i pro request.
    const odpoved = await request.get('/api/products');

    // TODO: Ověř, že odpověď je OK (2xx) – await expect(odpoved).toBeOK().
    // TODO: Načti tělo (await odpoved.json()) a ověř success, total a počet produktů.
    // TODO: Pro každý produkt (for...of z M4) ověř tvar: id, name, price, category
    //       a jejich typy. Nápověda: expect(produkt).toMatchObject({ id: expect.any(Number), … })
    throw new Error('TODO: doplň test seznamu a tenhle řádek smaž');
  });

  test('filtr kategorie elektronika vrátí jen elektroniku', async ({ request }) => {
    // TODO: GET /api/products s parametrem category=elektronika.
    //       Parametr předej přes volbu params: { category: 'elektronika' }
    //       (Playwright ho sám zakóduje do URL – důležité u „oblečení“ a „doplňky“).
    // TODO: Ověř total 3, že každý produkt má category 'elektronika' a že id jsou
    //       přesně [3, 4, 8] (map z M4 + toEqual).
    throw new Error('TODO: doplň test filtru a tenhle řádek smaž');
  });

  test('GET /api/products/1 vrátí detail Playwright Handbook', async ({ request }) => {
    // TODO: Detail produktu 1: OK, success true, id 1, name, price 599.
    throw new Error('TODO: doplň test detailu a tenhle řádek smaž');
  });

  test('neexistující produkt vrátí 404 a chybovou zprávu', async ({ request }) => {
    // TODO: GET /api/products/999. Ověř status 404 (toBeOK tu nepomůže – proč?),
    //       success false a message 'Produkt nenalezen'.
    throw new Error('TODO: doplň test neexistujícího produktu a tenhle řádek smaž');
  });
});
