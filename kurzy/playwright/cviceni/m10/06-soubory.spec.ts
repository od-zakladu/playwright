/**
 * ============================================
 * Cvičení m10-c06 · Příloha a stažený doklad
 * ============================================
 * Lekce: M10 · Dialogy, karty, iframe a soubory (m10-l05)
 *
 * ZADÁNÍ
 *   Test 1: kontaktní formulář odmítne přílohu skript.exe hláškou „Přiložte soubor
 *     PNG, JPG nebo PDF“. Po výměně za prasklina.png se zpráva odešle a stránka
 *     ukáže „Příloha: prasklina.png“.
 *   Test 2: doklad k objednávce se stáhne pod jménem doklad-<číslo objednávky>.txt
 *     a je v něm řádek „2 ks  Bug Mug  598 Kč“ (mezi údaji jsou dvě mezery).
 *     Objednávku přes API založí hotová příprava.
 *
 * JAK ZAČÍT
 *   - Soubory na disku nepotřebuješ, obsah vytvoř v paměti: Buffer.from('text').
 *   - Čekání na stažení patří před kliknutí, stejně jako u nové karty.
 *   - V každém testu smaž řádek throw new Error(…), bez toho test schválně selže.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/06-soubory.spec.ts
 *   Ověření v učebnici spustí testy jen se zdravým e-shopem, cvičení nemá bug.
 */
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

test('příloha: nepovolený typ formulář odmítne, obrázek přijme', async ({ page }) => {
  await page.goto('/contact.html');
  await page.getByLabel('Jméno').fill('Testovací Zákazník');
  await page.getByLabel('Email').fill('zakaznik@example.com');
  await page.getByLabel('Předmět').selectOption('Reklamace');
  await page.getByLabel('Zpráva').fill('Hrnek dorazil s prasklinou.');
  await page.getByLabel('Souhlasím se zpracováním').check();

  // TODO 1: do pole „Příloha“ vlož soubor skript.exe, odešli zprávu a ověř hlášku.

  // TODO 2: vyměň soubor za prasklina.png, odešli zprávu a ověř jméno přílohy.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

test('doklad má správné jméno i obsah', async ({ page }) => {
  // Příprava přes API: přihlášení, košík a objednávka.
  await expect(
    await page.request.post('/api/login', { data: { username: 'tester', password: 'test123' } }),
  ).toBeOK();
  await expect(
    await page.request.post('/api/cart/add', { data: { productId: 6, quantity: 2 } }),
  ).toBeOK();
  const odpoved = await page.request.post('/api/orders', {
    data: {
      shippingAddress: { name: 'Testovací Zákazník', street: 'Testovací 1', city: 'Brno', zip: '60200' },
      paymentMethod: 'card',
    },
  });
  await expect(odpoved).toBeOK();
  const { order } = await odpoved.json();
  await page.goto('/orders.html');

  // TODO 3: začni čekat na stažení a klikni na odkaz
  //         `Stáhnout doklad k objednávce ${order.id}`.

  // TODO 4: ověř navržené jméno souboru.

  // TODO 5: přečti obsah přes readFile(await soubor.path(), 'utf8') a ověř řádek s hrnky.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});
