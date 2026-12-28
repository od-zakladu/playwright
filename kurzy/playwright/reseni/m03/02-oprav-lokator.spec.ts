/**
 * ============================================
 * Vzorové řešení m03-c02: Oprav lokátory pomocí Pick locatoru
 * ============================================
 * V každém testu stačila jedna drobná změna. Zbytek kódu zůstal – dobrá oprava
 * testu je cílená, ne „přepiš všechno, dokud to nezezelená“.
 *
 * Spuštění: npx playwright test reseni/m03/02-oprav-lokator.spec.ts
 */
import { test, expect } from '@playwright/test';

test('odkaz O nás v menu vede na stránku O nás', async ({ page }) => {
  await page.goto('/products.html');
  // OPRAVA: „O nas“ → „O nás“. Hledání podle jména ignoruje velikost písmen,
  // ale NE diakritiku – „a“ a „á“ jsou pro Playwright různé znaky.
  // Proč začínáme na /products.html: na domovské stránce je odkaz „O nás“
  // i v patičce, takže by lokátor našel dva prvky (strict mode – viz M5).
  await page.getByRole('link', { name: 'O nás' }).click();
  await expect(page.getByRole('heading', { name: 'O nás' })).toBeVisible();
});

test('tester se přihlásí a hlavička ho pozdraví', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByRole('textbox', { name: 'Uživatelské jméno' }).fill('tester');
  await page.getByRole('textbox', { name: 'Heslo' }).fill('test123');
  // OPRAVA: „Prihlasit se“ → „Přihlásit se“ (opět diakritika).
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  // Pozdrav se objeví až po přesměrování na domovskou stránku a odpovědi
  // z /api/me (M2 · lekce 3). Aserce na to sama počká (až 5 s).
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});

test('tlačítko Prohlédnout produkty vede do katalogu', async ({ page }) => {
  await page.goto('/');
  // OPRAVA: role 'link' → 'button'. V HTML je to sice <a href>, ale atribut
  // role="button" roli přepisuje. V accessibility tree je to tlačítko (M2 · lekce 2).
  await page.getByRole('button', { name: 'Prohlédnout produkty' }).click();
  // exact: true: bez něj by ověření prošlo i na domovské stránce, na nadpisu
  // „Doporučené produkty“.
  await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
});
