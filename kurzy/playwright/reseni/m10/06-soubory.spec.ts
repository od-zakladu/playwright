/**
 * ============================================
 * Vzorové řešení m10-c06 · Příloha a stažený doklad
 * ============================================
 * Lekce: M10 · Dialogy, karty, iframe a soubory (m10-l05)
 * Zadání: cviceni/m10/06-soubory.spec.ts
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

  const priloha = page.getByLabel('Příloha');
  const odeslat = page.getByRole('button', { name: 'Odeslat zprávu' });
  const chyba = page.getByText('Přiložte soubor PNG, JPG nebo PDF');

  // Soubor vzniká v paměti. Formulář kontroluje jen příponu, obsah může být jakýkoli.
  await priloha.setInputFiles({
    name: 'skript.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('program'),
  });
  await odeslat.click();
  await expect(chyba).toBeVisible();

  // Nový výběr ten předchozí nahradí.
  await priloha.setInputFiles({
    name: 'prasklina.png', mimeType: 'image/png', buffer: Buffer.from('obrázek'),
  });
  await odeslat.click();
  await expect(page.getByText('Příloha: prasklina.png')).toBeVisible();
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

  // Účet tester používají i jiné testy, objednávek může mít víc. Číslo vybere tu naši.
  const cekaniNaSoubor = page.waitForEvent('download');
  await page.getByRole('link', { name: `Stáhnout doklad k objednávce ${order.id}` }).click();
  const soubor = await cekaniNaSoubor;

  expect(soubor.suggestedFilename()).toBe(`doklad-${order.id}.txt`);
  // path() počká na konec stahování a vrátí cestu k dočasnému souboru.
  const obsah = await readFile(await soubor.path(), 'utf8');
  expect(obsah).toContain('2 ks  Bug Mug  598 Kč');
});
