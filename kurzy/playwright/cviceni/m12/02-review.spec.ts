/**
 * ============================================
 * Cvičení m12-c02 · Code review cizího testu
 * ============================================
 * Lekce: M12 · Testy v týmu (m12-l02)
 *
 * SITUACE
 *   Kolega Petr otevřel pull request „QA-318: testy košíku a vyhledávání“.
 *   CI je zelené. Tenhle soubor v něm ale workflow z lekce m12-l01 nespouští,
 *   takže zelená o něm nic neříká. Petr žádá o review, než PR sloučí.
 *
 * ZADÁNÍ
 *   Předpoklady: e-shop na http://localhost:3000 (Playwright ho spustí sám).
 *   Úkolem je napsat review, soubor NEOPRAVOVAT.
 *   1. Spusť soubor a přečti celý výstup:
 *        npx playwright test cviceni/m12/02-review.spec.ts
 *   2. Projdi ho podle kontrolního seznamu z lekce (název a účel, aserce,
 *      čekání, lokátory, izolace, data, řízení toku, struktura, údržba, CI).
 *   3. Ke každému nálezu napiš komentář nad příslušný řádek ve tvaru:
 *        // REVIEW [blokující|doporučení|dotaz]: co je problém → proč (jaké riziko) → návrh
 *   4. U každého testu si polož otázku, který bug by chytil, a aspoň dvě
 *      odpovědi ověř bug módem, například (PowerShell):
 *        $env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m12/02-review.spec.ts
 *        Remove-Item Env:ESHOP_BUG
 *   5. Doplň SOUHRN REVIEW dole v souboru.
 *
 *   Očekávaný výsledek: každý z testů má aspoň jeden komentář a souhrn má
 *   verdikt se třemi nejdůležitějšími problémy.
 *
 * Učebnice tohle cvičení automaticky neověřuje. Až bude review hotové, klikni
 * na „Hotovo“ a vezmi si ho s sebou na checkpoint.
 */
import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

let pocetVKosiku = 0;

test('test 1', async ({ page }) => {
  await page.goto('http://localhost:3000/login.html');
  await page.locator('#username').fill('tester');
  await page.locator('#password').fill('test123');
  await page.locator('.btn-primary').click();
  await page.waitForTimeout(2000);

  await page.goto('http://localhost:3000/products.html');
  await page.waitForTimeout(1000);
  await page.locator('.product-card').nth(5).locator('.btn-primary').click();
  await page.waitForTimeout(1000);

  pocetVKosiku = Number(await page.locator('#cart-count').textContent());
  expect(pocetVKosiku).toBeGreaterThan(0);
});

test('test 2', async ({ page }) => {
  // pokračuje po testu 1 – v košíku už něco je
  await page.goto('http://localhost:3000/login.html');
  await page.locator('#username').fill('tester');
  await page.locator('#password').fill('test123');
  await page.locator('.btn-primary').click();
  await page.waitForTimeout(2000);

  await page.goto('http://localhost:3000/cart.html');
  await page.waitForTimeout(1000);

  if (await page.getByText('Váš košík je prázdný').isVisible()) {
    console.log('košík je prázdný, přeskakuju');
    return;
  }

  const celkem = await page.getByTestId('cart-total').textContent();
  expect(celkem).toContain('Kč');
});

test('vyhledávání', async ({ page }) => {
  await page.goto('http://localhost:3000/products.html');
  await page.locator('#search').fill('Playwright');
  await page.waitForTimeout(1500);

  const karty = await page.locator('.product-card').count();
  expect(karty).toBeGreaterThan(0);

  // await page.locator('#search').fill('playwright');
  // await page.waitForTimeout(1500);
  // expect(await page.locator('.product-card').count()).toBeGreaterThan(0);
});

test('řazení podle ceny funguje', async ({ page }) => {
  await page.goto('http://localhost:3000/products.html');
  await page.locator('#sort').selectOption('price-asc');
  await page.waitForTimeout(1000);

  try {
    const prvniCena = await page.locator('.product-price').first().textContent();
    expect(prvniCena).toContain('199');
  } catch (e) {
    console.log('cena nesedí, asi se změnila data');
  }
});

test('kontaktní formulář', async ({ page }) => {
  await page.goto('http://localhost:3000/contact.html');
  await page.locator('#name').fill('Petr');
  await page.locator('#email').fill('petr@example.com');
  await page.locator('#subject').selectOption({ index: 1 });
  await page.locator('#message').fill('Dobrý den, mám dotaz k objednávce.');
  await page.locator('#privacy').check();
  await page.locator('button[type=submit]').click();
  await expect(page.locator('h1')).toBeVisible();
});

test.skip('odhlášení', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('button', { name: 'Odhlásit' }).click();
});

/*
 * ============================================
 * SOUHRN REVIEW (doplň)
 * ============================================
 * Verdikt: [Approve | Request changes | Comment]
 *
 * Tři nejdůležitější problémy (seřazené podle rizika):
 *   1.
 *   2.
 *   3.
 *
 * Co je na PR dobře (review není jen seznam chyb):
 *   -
 *
 * Bug z bug módu, který by sada propustila, a proč:
 *   -
 */
