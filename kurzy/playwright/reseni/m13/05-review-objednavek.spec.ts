/**
 * ============================================
 * Vzorové řešení m13-c05 · Review testu kolegy
 * ============================================
 * Lekce: M13 · Pravidla pro tým (m13-l04)
 *
 * Spuštění:
 *   npx playwright test reseni/m13/05-review-objednavek.spec.ts
 *
 * Review testu kolegy: aserce na stav 200 o obsahu odpovědi nic neříká.
 * Požadavek říká, že nově vytvořená objednávka v seznamu
 * je a má správný obsah, a to test kolegy neověřuje. Řešení objednávku
 * vytvoří, najde ji v seznamu podle čísla a porovná obsah s tím, co server
 * vrátil při vytvoření a co plyne ze specifikace (Bug Mug 299 Kč).
 * Hledání podle čísla je záměrné: server drží objednávky všech testů,
 * takže počet položek v seznamu není stabilní údaj.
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
  // RE: aserce zčervená jen tehdy, když endpoint přestane odpovídat stavem 200.
  //     Stav 200 o obsahu seznamu nic neříká. Necháváme ho jako rychlou kontrolu
  //     dostupnosti, ale hlídání požadavku nese až test níže.
  test('seznam objednávek se načte', async ({ request }) => {
    const odpoved = await request.get('/api/orders');
    expect(odpoved.status()).toBe(200);
  });

  test('nově vytvořená objednávka je v seznamu se správným obsahem', async ({ request }) => {
    // Příprava: 1× Bug Mug (299 Kč) v košíku a objednávka přes API.
    const pridani = await request.post('/api/cart/add', {
      data: { productId: 6, quantity: 1 },
    });
    expect(pridani.ok()).toBe(true);

    const vytvoreni = await request.post('/api/orders', {
      data: {
        shippingAddress: { name: 'Test Review', street: 'Testovací 1', city: 'Praha', zip: '11000' },
        paymentMethod: 'card',
      },
    });
    expect(vytvoreni.ok()).toBe(true);
    const { order: vytvorena } = await vytvoreni.json();
    expect(vytvorena.id).toMatch(/^ORD-\d+$/);

    // Akce: seznam objednávek přihlášeného uživatele.
    const seznam = await request.get('/api/orders');
    expect(seznam.ok()).toBe(true);
    const { orders } = await seznam.json();

    // Požadavek: právě vytvořená objednávka v seznamu je (hledáme podle čísla).
    const nalezena = orders.find((o: { id: string }) => o.id === vytvorena.id);
    expect(nalezena, `objednávka ${vytvorena.id} v seznamu chybí`).toBeDefined();

    // Obsah: jedna položka Bug Mug za 299 Kč, celkem 299 Kč, stejná platba.
    expect(nalezena.items).toHaveLength(1);
    expect(nalezena.items[0]).toMatchObject({ productId: 6, name: 'Bug Mug', quantity: 1 });
    expect(nalezena.total).toBe(299);
    expect(nalezena.paymentMethod).toBe('card');
  });
});
