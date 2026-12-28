/**
 * ============================================
 * Vzorové řešení m10-c01 · API testy produktů
 * ============================================
 * Lekce: M10 · API testy s request (m10-l01)
 * Zadání: cviceni/m10/01-api-produkty.spec.ts
 */
import { test, expect } from '@playwright/test';

test.describe('API produktů', () => {
  test('GET /api/products vrátí všech 8 produktů ve správném tvaru', async ({ request }) => {
    const odpoved = await request.get('/api/products');

    // toBeOK = status 200–299. Při selhání vypíše i tělo odpovědi – rychlejší
    // diagnostika než holé „expected 200, received 500“.
    await expect(odpoved).toBeOK();

    const telo = await odpoved.json();
    expect(telo.success).toBe(true);
    expect(telo.total).toBe(8);
    expect(telo.products).toHaveLength(8);

    // Kontrola „smlouvy“: tvar a typy, ne konkrétní hodnoty. Na tom stojí
    // frontend – kdyby price přišla jako text, formatPrice by se rozbila.
    for (const produkt of telo.products) {
      expect(produkt).toMatchObject({
        id: expect.any(Number),
        name: expect.any(String),
        price: expect.any(Number),
        category: expect.any(String),
      });
    }
  });

  test('filtr kategorie elektronika vrátí jen elektroniku', async ({ request }) => {
    // params místo ručního '?category=…': Playwright hodnotu správně zakóduje.
    const odpoved = await request.get('/api/products', { params: { category: 'elektronika' } });
    await expect(odpoved).toBeOK();

    const telo = await odpoved.json();
    expect(telo.total).toBe(3);
    // Business pravidlo filtru: ŽÁDNÝ produkt jiné kategorie.
    for (const produkt of telo.products) {
      expect(produkt.category).toBe('elektronika');
    }
    // A zároveň nic nechybí (filtr, který vrátí prázdné pole, by předchozí
    // smyčkou „prošel“ – smyčka přes prázdné pole nic neověří).
    expect(telo.products.map((p: { id: number }) => p.id)).toEqual([3, 4, 8]);
  });

  test('GET /api/products/1 vrátí detail Playwright Handbook', async ({ request }) => {
    const odpoved = await request.get('/api/products/1');
    await expect(odpoved).toBeOK();

    const telo = await odpoved.json();
    expect(telo).toMatchObject({
      success: true,
      product: { id: 1, name: 'Playwright Handbook', price: 599 },
    });
  });

  test('neexistující produkt vrátí 404 a chybovou zprávu', async ({ request }) => {
    const odpoved = await request.get('/api/products/999');

    // toBeOK by tu selhal vždy – 404 není 2xx. Ověřujeme konkrétní kód:
    // klient (frontend) se podle něj rozhoduje, co zobrazit.
    expect(odpoved.status()).toBe(404);

    const telo = await odpoved.json();
    expect(telo.success).toBe(false);
    expect(telo.message).toBe('Produkt nenalezen');
  });
});
