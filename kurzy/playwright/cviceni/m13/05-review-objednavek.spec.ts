/**
 * ============================================
 * Cvičení m13-c05 · Review testu kolegy
 * ============================================
 * Lekce: M13 · Pravidla pro tým (m13-l04)
 *
 * SITUACE
 *   Kolega poslal k review API test seznamu objednávek. Je zelený a vypadá
 *   hotově. Tvůj úkol je review: posoudit, co test opravdu hlídá, a doplnit
 *   ochranu požadavku.
 *
 * POŽADAVEK
 *   Přihlášený uživatel zavolá GET /api/orders a dostane seznam svých objednávek.
 *   Když právě vytvořil novou objednávku (POST /api/orders), je v tomto seznamu
 *   a má správný obsah: stejné číslo, položky a celkovou cenu, jaké dostal při
 *   vytvoření.
 *
 * ZADÁNÍ
 *   1. Projdi test kolegy a u každé aserce si polož otázku: „co by se muselo
 *      rozbít, aby zčervenala?“ Odpověď zapiš do komentáře review (RE:).
 *   2. Doplň test podle požadavku. Očekávané hodnoty vezmi z odpovědi na
 *      vytvoření objednávky a ze specifikace (Bug Mug 299 Kč), ne ze seznamu,
 *      který testuješ.
 *   3. Spusť soubor na zdravém e-shopu: musí být zelený.
 *
 * JAK ZAČÍT
 *   - Přihlášení přes API je připravené. Košík i objednávka se vytvářejí
 *     přes API (POST /api/cart/add, POST /api/orders s adresou a platbou).
 *   - Číslo objednávky je unikátní, hledej podle něj.
 *
 * API OBJEDNÁVEK
 *   POST /api/cart/add – tělo:
 *     { productId: 6, quantity: 1 }        (6 je Bug Mug)
 *   POST /api/orders – tělo (adresa je vnořená, všechna čtyři pole jsou povinná):
 *     {
 *       shippingAddress: { name: '…', street: '…', city: '…', zip: '…' },
 *       paymentMethod: 'card'
 *     }
 *     Pokladna posílá paymentMethod 'card' (karta), 'transfer' (převod)
 *     nebo 'cod' (dobírka). Server kontroluje jen to, že není prázdný.
 *     Odpověď:
 *     {
 *       success: true,
 *       order: {
 *         id: 'ORD-…', userId, status, createdAt,
 *         items: [{ productId, name, price, image, quantity }],
 *         total, shippingAddress, paymentMethod
 *       }
 *     }
 *     Při prázdném košíku nebo neúplných datech vrátí stav 400
 *     a { success: false, message: '…' }.
 *   GET /api/orders – odpověď:
 *     { success: true, orders: [ … ] }     (objednávky ve stejném tvaru jako order)
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m13/05-review-objednavek.spec.ts
 *
 * Ověření v učebnici pustí test i na dalších verzích e-shopu.
 */
import { test, expect } from '@playwright/test';

test.describe('API objednávek', () => {
  test.beforeEach(async ({ request }) => {
    const prihlaseni = await request.post('/api/login', {
      data: { username: 'tester', password: 'test123' },
    });
    expect(prihlaseni.ok()).toBe(true);
  });

  // Test kolegy.
  // RE: co by se muselo rozbít, aby tahle aserce zčervenala? Doplň odpověď.
  test('seznam objednávek se načte', async ({ request }) => {
    const odpoved = await request.get('/api/orders');
    expect(odpoved.status()).toBe(200);
  });

  // TODO: nový test podle požadavku.
  // RE: vytvoř objednávku (1× Bug Mug, 299 Kč): nejdřív POST /api/cart/add,
  //     pak POST /api/orders se shippingAddress a paymentMethod (tvar těla je nahoře).
  // RE: načti GET /api/orders a ověř, že vytvořená objednávka v seznamu je.
  // RE: ověř obsah nalezené objednávky, ne jen její existenci.
});
