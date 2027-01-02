/**
 * ============================================
 * Cvičení m10-c05 · Dialog, nová karta a iframe
 * ============================================
 * Lekce: M10 · Dialogy, karty, iframe a soubory (m10-l05)
 *
 * ZADÁNÍ
 *   Před každým testem je přihlášený tester a v košíku má 2× Bug Mug (hotová příprava).
 *
 *   Test 1: tlačítko „Vyprázdnit košík“ se zeptá „Opravdu chcete vyprázdnit košík?“.
 *     Po zrušení dialogu a obnovení stránky ukazuje počítadlo (cart-count) pořád 2.
 *   Test 2: po potvrzení dialogu stránka ukáže nadpis „Váš košík je prázdný“,
 *     i po obnovení.
 *   Test 3: odkaz „obchodními podmínkami“ v registraci otevře novou kartu s nadpisem
 *     „Obchodní podmínky“ a vyplněné uživatelské jméno v registraci zůstane.
 *   Test 4: výběr místa „Brno, Regresní 8“ uvnitř iframe v pokladně se na stránce
 *     pokladny ukáže jako „Vybráno: Brno, Regresní 8“.
 *
 * JAK ZAČÍT
 *   - Handler dialogu i čekání na novou kartu patří před kliknutí.
 *   - Text dialogu si v handleru ulož do proměnné a ověř ho až po kliknutí.
 *   - V každém testu smaž řádek throw new Error(…), bez toho test schválně selže.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/05-dialogy-karty-iframe.spec.ts
 *   Ověření v učebnici spustí testy i s bugem „Počítadlo košíku počítá druhy,
 *   ne kusy“ (kosik-pocitadlo). S ním musí selhat test 1.
 */
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await expect(
    await page.request.post('/api/login', { data: { username: 'tester', password: 'test123' } }),
  ).toBeOK();
  await expect(
    await page.request.post('/api/cart/add', { data: { productId: 6, quantity: 2 } }),
  ).toBeOK();
});

test('po zrušení dialogu zůstane košík beze změny', async ({ page }) => {
  await page.goto('/cart.html');

  // TODO 1: zaregistruj handler, který si uloží text dialogu a dialog zruší.

  // TODO 2: klikni na „Vyprázdnit košík“ a ověř uložený text.

  // TODO 3: obnov stránku a ověř počítadlo.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

test('po potvrzení dialogu je košík prázdný', async ({ page }) => {
  await page.goto('/cart.html');

  // TODO 4: dialog potvrď a ověř nadpis. Pak obnov stránku a ověř ho znovu.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

test('obchodní podmínky se otevřou v nové kartě', async ({ page }) => {
  await page.goto('/register.html');
  await page.getByLabel('Uživatelské jméno').fill('novacek');

  // TODO 5: začni čekat na novou kartu, klikni na odkaz a kartu si ulož.

  // TODO 6: v nové kartě ověř nadpis, v původní vyplněné jméno.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});

test('místo vybrané v iframe se ukáže v pokladně', async ({ page }) => {
  await page.goto('/checkout.html');

  // TODO 7: najdi iframe s titulkem „Výběr výdejního místa“ a vyber v něm Brno.

  // TODO 8: na stránce pokladny (mimo iframe) ověř výsledek.

  throw new Error('TODO: doplň ověření a tento řádek smaž');
});
