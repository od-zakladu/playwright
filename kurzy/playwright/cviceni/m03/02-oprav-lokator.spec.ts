/**
 * ============================================
 * Cvičení m03-c02: Oprav lokátory pomocí Pick locatoru
 * ============================================
 * Lekce: M3 · UI Mode a Playwright ve VS Code (učebnice → M3 → lekce 2)
 *
 * SITUACE
 *   Kolega napsal tři testy „z hlavy“, místo aby je nahrál. Kroky dávají smysl,
 *   ale v každém testu je jeden lokátor, který na stránce nic nenajde.
 *   Všechny tři testy proto selžou, každý až po 30 s: Playwright na prvek čeká
 *   do vypršení časového limitu testu.
 *
 * ZADÁNÍ (jako test case)
 *   Předpoklady: e-shop je dostupný na http://localhost:3000
 *                (Playwright ho spustí sám, pokud neběží).
 *   Kroky:
 *     1. Spusť soubor v UI Mode:
 *        npx playwright test cviceni/m03/02-oprav-lokator.spec.ts --ui
 *     2. Klikni na „Run all“ a počkej asi 30 s. V UI Mode se nic nespustí samo.
 *     3. U padajícího testu najdi v seznamu Actions krok, na kterém test uvízl.
 *     4. Klikni na „Pick locator“, ve snapshotu klikni na prvek, který měl
 *        test najít, a porovnej navržený lokátor s tím v kódu.
 *        (Ve VS Code totéž: Testing → Playwright → „Pick locator“.)
 *     5. Oprav v souboru jen to, co je špatně, zbytek testu nech.
 *   Očekávaný výsledek: všechny tři testy projdou. Projdou i se zapnutou
 *   změnou „refaktor-css“ (přejmenované CSS třídy), protože lokátory podle
 *   role a jména na třídách nezávisí.
 *
 * NÁPOVĚDA
 *   Porovnej ROLI i JMÉNO (přesný text včetně diakritiky).
 *   K rolím a přístupným jménům se vrací M2 (lekce 2).
 *
 * SPUŠTĚNÍ
 *   npx playwright test cviceni/m03/02-oprav-lokator.spec.ts
 *   nebo v učebnici tlačítkem „Ověřit“.
 */
import { test, expect } from '@playwright/test';

test('odkaz O nás v menu vede na stránku O nás', async ({ page }) => {
  await page.goto('/products.html');
  // Tenhle řádek je špatně – co přesně?
  await page.getByRole('link', { name: 'O nas' }).click();
  await expect(page.getByRole('heading', { name: 'O nás' })).toBeVisible();
});

test('tester se přihlásí a hlavička ho pozdraví', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByRole('textbox', { name: 'Uživatelské jméno' }).fill('tester');
  await page.getByRole('textbox', { name: 'Heslo' }).fill('test123');
  // Tenhle řádek je špatně – co přesně?
  await page.getByRole('button', { name: 'Prihlasit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});

test('tlačítko Prohlédnout produkty vede do katalogu', async ({ page }) => {
  await page.goto('/');
  // Tenhle řádek je špatně – co přesně? (Text je tentokrát v pořádku.)
  await page.getByRole('link', { name: 'Prohlédnout produkty' }).click();
  await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
});
