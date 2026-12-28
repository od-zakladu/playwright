/**
 * ============================================
 * Vzorové řešení m03-c03: Test stránky Kontakt napsaný ručně
 * ============================================
 * Struktura odpovídá test casu:
 *   test.describe  = sada / oblast („Stránka Kontakt“)
 *   test.beforeEach = předpoklady (společné pro všechny testy ve skupině)
 *   test(...)      = jeden test (tady jedno ověření)
 *
 * Spuštění: npx playwright test reseni/m03/03-kontakt.spec.ts
 */
import { test, expect } from '@playwright/test';

test.describe('Stránka Kontakt', () => {
  // Spustí se před KAŽDÝM testem ve skupině. Každý test má vlastní čistou
  // stránku (fixture page), takže ji každý musí otevřít znovu – proto hook,
  // ne jedno goto „pro všechny“.
  test.beforeEach(async ({ page }) => {
    // Relativní adresa: Playwright ji doplní o baseURL z playwright.config.ts
    // (http://localhost:3000), takže se otevře http://localhost:3000/contact.html.
    await page.goto('/contact.html');
  });

  test('titulek stránky obsahuje název obchodu', async ({ page }) => {
    // Titulek je „Kontakt | QA E-Shop“. Řetězec v uvozovkách by musel sedět
    // přesně celý; lomítka /…/ (regulární výraz, podrobně v M5) tady znamenají
    // „obsahuje“. Aserce je na page, protože titulek patří stránce, ne prvku.
    await expect(page).toHaveTitle(/QA E-Shop/);
  });

  test('je vidět hlavní nadpis Kontaktujte nás', async ({ page }) => {
    // Role heading + přístupné jméno z textu nadpisu (M2 · lekce 2).
    await expect(page.getByRole('heading', { name: 'Kontaktujte nás' })).toBeVisible();
  });

  test('formulář obsahuje pole Email', async ({ page }) => {
    // Pole má popisek „Email *“, a to je i jeho přístupné jméno. U name stačí
    // část textu, hvězdička se proto psát nemusí.
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
  });
});
