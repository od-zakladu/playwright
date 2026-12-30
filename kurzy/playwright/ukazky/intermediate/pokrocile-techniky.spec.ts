/**
 * ============================================
 * LEKCE: Pokročilé techniky
 * ============================================
 * 
 * V této lekci se naučíte:
 * - Page Object Model (POM)
 * - Hooks (before/after)
 * - Sdílení stavu mezi testy
 * - Fixtures
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusťte aplikaci:
 *    npm run eshop
 */

import { test, expect } from '@playwright/test';
import { LoginPage, ProductsPage, CartPage } from '../pages';

// ============================================
// SEKCE 1: Page Object Model v akci
// ============================================
test.describe('Page Object Model', () => {
  
  test('přihlášení pomocí LoginPage', async ({ page }) => {
    // Vytvoříme instanci Page Objectu
    const loginPage = new LoginPage(page);
    
    // Použijeme metody Page Objectu
    await loginPage.goto();
    await loginPage.login('tester', 'test123');
    
    // Ověříme úspěšné přihlášení
    await expect(page).toHaveURL('http://localhost:3000/');
  });
  
  test('neúspěšné přihlášení', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.loginAndExpectError('spatnyuzivatel', 'spatneheslo');
    
    // Page Object má metodu pro ověření chybové zprávy
    await loginPage.expectErrorMessage();
  });
  
  test('kompletní nákupní flow', async ({ page }) => {
    // Použijeme více Page Objectů
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    
    // 1. Přihlásíme se
    await loginPage.goto();
    await loginPage.loginAndExpectSuccess('tester', 'test123');
    
    // 2. Přidáme produkt do košíku
    await productsPage.addFirstProductToCart();
    
    // 3. Přejdeme do košíku a ověříme
    await cartPage.goto();
    await cartPage.expectItemCount(1);
  });
});

// ============================================
// SEKCE 2: Hooks - beforeEach, afterEach
// ============================================
test.describe('Testy s přihlášeným uživatelem', () => {
  // Spustí se před KAŽDÝM testem v této skupině
  test.beforeEach(async ({ page }) => {
    console.log('Přihlašuji uživatele...');
    
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('tester', 'test123');
    
    // Počkáme na dokončení přihlášení
    await expect(page).toHaveURL('http://localhost:3000/');
  });

  test('uživatel může procházet produkty', async ({ page }) => {
    // Jsme už přihlášení díky beforeEach!
    const productsPage = new ProductsPage(page);
    
    await productsPage.goto();
    
    // Produkty se načítají přes API, proto na jejich počet čekáme
    await productsPage.expectProductCount(8);
  });

  test('uživatel může vyhledávat', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    
    await productsPage.goto();
    await productsPage.search('Playwright');
    
    // Ověříme, že se zobrazily relevantní výsledky
    await productsPage.expectProductCount(2);
    await productsPage.expectProductsContainText('Playwright');
  });
  
  test('uživatel může přidat do košíku', async ({ page }) => {
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    
    await productsPage.addFirstProductToCart();
    await cartPage.goto();
    
    await cartPage.expectItemCount(1);
  });
});

// ============================================
// SEKCE 3: beforeAll a afterAll
// ============================================
test.describe('Jednorázová inicializace', () => {
  
  // Spustí se JEDNOU před všemi testy ve skupině
  test.beforeAll(async () => {
    console.log('Inicializace testovací sady...');
    // Zde by mohla být např. příprava testovacích dat v DB
  });

  // Spustí se JEDNOU po všech testech ve skupině
  test.afterAll(async () => {
    console.log('Ukončení testovací sady...');
    // Zde by mohl být úklid testovacích dat
  });

  test('první test', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/QA E-Shop/);
  });

  test('druhý test', async ({ page }) => {
    await page.goto('/products.html');
    await expect(page).toHaveURL(/products/);
  });
});

// ============================================
// SEKCE 4: Timeouty a pomalé testy
// ============================================
test.describe('Práce s timeouty', () => {
  
  test('test s vlastním timeoutem', async ({ page }) => {
    // Nastavíme timeout pro celý test
    test.setTimeout(60000);
    
    await page.goto('/about.html');
    
    // Klikneme na pomalé načítání dat
    await page.getByTestId('slow-load-btn').click();
    
    // Počkáme na výsledek s delším timeoutem
    await expect(page.getByTestId('slow-data')).toBeVisible({ timeout: 10000 });
  });
  
  test('explicitně pomalý test', async ({ page }) => {
    // test.slow() trojnásobí timeout
    test.slow();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });
});

// ============================================
// SEKCE 5: Podmíněné spouštění testů
// ============================================
test.describe('Podmíněné testy', () => {
  
  test('test specifický pro prohlížeč', async ({ page, browserName }) => {
    // Přeskočíme test pro některé prohlížeče
    test.skip(browserName === 'webkit', 'Tento test nefunguje v Safari');
    
    await page.goto('/');
    await expect(page).toHaveTitle(/QA E-Shop/);
  });
  
  test.skip('tento test je přeskočen', async ({ page }) => {
    // Tento test se vůbec nespustí
    await page.goto('/');
  });
  
  test.fixme('tento test je rozbitý', async ({ page }) => {
    // Označený jako rozbitý - přeskočí se
    await page.goto('/nonexistent');
  });
  
  // Pouze tento test ze skupiny (při debugování)
  // test.only('fokusovaný test', async ({ page }) => {
  //   await page.goto('/');
  // });
});

// ============================================
// SEKCE 6: Retry logika
// ============================================
test.describe('Retry a stabilita', () => {
  
  test('test s retry při selhání', async ({ page }) => {
    // V playwright.config.ts lze nastavit retries
    // Pro konkrétní test to jde takto:
    test.info().annotations.push({
      type: 'description',
      description: 'Tento test může občas selhat kvůli síťovým problémům'
    });
    
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Vytvořte Page Object pro CheckoutPage:
 * - Pole pro adresu (jméno, ulice, město, PSČ)
 * - Výběr platební metody
 * - Tlačítko dokončit objednávku
 * - Metoda completeCheckout()
 */

/*
 * ÚKOL 2:
 * Napište test skupinu pro checkout proces:
 * - beforeEach: přihlášení + přidání produktu do košíku
 * - Test 1: vyplnění adresy
 * - Test 2: výběr platby kartou
 * - Test 3: dokončení objednávky
 */

/*
 * ÚKOL 3:
 * Vytvořte test, který:
 * - Běží pouze na Chromium
 * - Má 60s timeout
 * - Testuje celý e2e flow (login -> shop -> checkout -> success)
 */
