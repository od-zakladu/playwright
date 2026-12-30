/**
 * ============================================
 * LEKCE 03: Lokátory a selektory
 * ============================================
 * 
 * V této lekci se naučíte:
 * - Různé způsoby hledání elementů
 * - Doporučené lokátory (getByRole, getByLabel, atd.)
 * - CSS a XPath selektory
 * - Filtrování a řetězení lokátorů
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusťte aplikaci:
 *    npm run eshop
 * 
 * PRIORITA LOKÁTORŮ (od nejlepšího):
 * 1. getByRole - nejodolnější vůči změnám
 * 2. getByLabel - skvělé pro formuláře
 * 3. getByPlaceholder - pro inputy
 * 4. getByText - pro obecný text
 * 5. getByTestId - spolehlivé, ale vyžaduje data-testid
 * 6. CSS selektory - flexibilní, ale křehčí
 * 7. XPath - pouze když není jiná možnost
 */

import { test, expect } from '@playwright/test';

// ============================================
// SEKCE 1: Doporučené lokátory (User-facing)
// ============================================
test.describe('Doporučené lokátory', () => {
  
  test('getByRole - hledání podle role', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Role 'heading' pro nadpisy
    const mainHeading = page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' });
    await expect(mainHeading).toBeVisible();
    
    // Role 'link' pro odkazy (zúžíme na navigaci)
    const productLink = page.locator('nav').getByRole('link', { name: 'Produkty' });
    await expect(productLink).toBeVisible();
    
    // Role 'button' pro tlačítka (CTA odkaz má role="button")
    const ctaButton = page.getByRole('button', { name: 'Prohlédnout produkty' });
    await expect(ctaButton).toBeVisible();
    
    // Role 'navigation' pro navigační menu
    const nav = page.getByRole('navigation');
    await expect(nav).toBeVisible();
    
    // Role 'contentinfo' pro patičku
    const footer = page.getByRole('contentinfo');
    await expect(footer).toBeVisible();
  });
  
  test('getByLabel - hledání podle labelu', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Ideální pro formulářové prvky
    const usernameInput = page.getByLabel('Uživatelské jméno');
    await expect(usernameInput).toBeVisible();
    
    const passwordInput = page.getByLabel('Heslo');
    await expect(passwordInput).toBeVisible();
    
    // Můžeme rovnou interagovat
    await usernameInput.fill('tester');
    await expect(usernameInput).toHaveValue('tester');
  });
  
  test('getByPlaceholder - hledání podle placeholder textu', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Pro vyhledávací pole a podobné
    const searchInput = page.getByPlaceholder('Název produktu...');
    await expect(searchInput).toBeVisible();
    
    await searchInput.fill('Playwright');
    await expect(searchInput).toHaveValue('Playwright');
  });
  
  test('getByText - hledání podle textu', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Najde element obsahující daný text
    const welcomeText = page.getByText('Vybavení pro lidi, kteří testují software. Na stůl, do tašky i na tělo.');
    await expect(welcomeText).toBeVisible();
    
    // Použití regex pro částečnou shodu
    const anyProductText = page.getByText(/produkt/i);
    await expect(anyProductText.first()).toBeVisible();
  });
  
  test('getByTestId - hledání podle data-testid', async ({ page }) => {
    await page.goto('http://localhost:3000/about.html');
    
    // Spolehlivé pro elementy s data-testid atributem
    const counter = page.getByTestId('counter');
    await expect(counter).toBeVisible();
    
    const toggleBtn = page.getByTestId('toggle-btn');
    await expect(toggleBtn).toBeVisible();
    
    // TestId je stabilní a nezávisí na textu nebo stylech
    await toggleBtn.click();
    await expect(toggleBtn).toHaveClass(/active/);
  });
});

// ============================================
// SEKCE 2: CSS Selektory
// ============================================
test.describe('CSS Selektory', () => {
  
  test('základní CSS selektory', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Podle třídy - hero sekce
    const heroSection = page.locator('.hero');
    await expect(heroSection).toBeVisible();
    
    // Podle třídy - počkáme na načtení produktů (načítají se přes API)
    const productCards = page.locator('.product-card');
    await expect(productCards.first()).toBeVisible();
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);
    
    // Podle tagu
    const allLinks = page.locator('a');
    expect(await allLinks.count()).toBeGreaterThan(5);
  });
  
  test('atributové selektory', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Podle atributu
    const usernameInput = page.locator('[id="username"]');
    await expect(usernameInput).toBeVisible();
    
    const passwordInput = page.locator('[type="password"]');
    await expect(passwordInput).toBeVisible();
    
    // Atribut s konkrétní hodnotou
    const submitBtn = page.locator('[type="submit"]');
    await expect(submitBtn).toBeVisible();
    
    // Atribut obsahující hodnotu
    const requiredFields = page.locator('[required]');
    expect(await requiredFields.count()).toBeGreaterThan(0);
  });
  
  test('kombinace selektorů', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Tag + třída
    const productHeading = page.locator('h3.product-name');
    await expect(productHeading.first()).toBeVisible();
    
    // Potomek (mezera = jakýkoliv potomek)
    const productPrice = page.locator('.product-card .product-price');
    await expect(productPrice.first()).toBeVisible();
    
    // Přímý potomek (>)
    const navLinks = page.locator('nav > ul > li > a');
    expect(await navLinks.count()).toBeGreaterThan(0);
  });
  
  test('pseudo-selektory', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // První element
    const firstProduct = page.locator('.product-card:first-child');
    await expect(firstProduct).toBeVisible();
    
    // N-tý element
    const secondProduct = page.locator('.product-card:nth-child(2)');
    await expect(secondProduct).toBeVisible();
    
    // Poslední element
    const lastProduct = page.locator('.product-card:last-child');
    await expect(lastProduct).toBeVisible();
  });
});

// ============================================
// SEKCE 3: Řetězení a filtrování
// ============================================
test.describe('Řetězení lokátorů', () => {
  
  test('zúžení hledání pomocí řetězení', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Najdeme konkrétní produktovou kartu a pak v ní hledáme
    const firstProduct = page.locator('.product-card').first();
    
    // V rámci karty najdeme název
    const productName = firstProduct.locator('.product-name');
    await expect(productName).toBeVisible();
    
    // A cenu
    const productPrice = firstProduct.locator('.product-price');
    await expect(productPrice).toBeVisible();
    
    // A tlačítko
    const addToCartBtn = firstProduct.getByRole('button', { name: 'Do košíku' });
    await expect(addToCartBtn).toBeVisible();
  });
  
  test('filtrování pomocí filter()', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Najdeme všechny produktové karty
    const allProducts = page.locator('.product-card');
    
    // Filtrujeme pouze ty, které obsahují "Notebook"
    const notebooks = allProducts.filter({ hasText: 'Notebook' });
    
    // count() nečeká, proto nejdřív počkáme na první nalezenou kartu
    await expect(notebooks.first()).toBeVisible();
    
    // Ověříme, že jsme našli alespoň jeden
    expect(await notebooks.count()).toBeGreaterThan(0);
  });
  
  test('has() - hledání rodičů podle potomků', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Počkáme na načtení produktů z API
    await page.waitForSelector('.product-card');
    
    // Najdeme produkty, které mají tlačítko "Do košíku"
    const buyableProducts = page.locator('.product-card').filter({
      has: page.getByRole('button', { name: 'Do košíku' })
    });
    
    expect(await buyableProducts.count()).toBeGreaterThan(0);
  });
});

// ============================================
// SEKCE 4: Více elementů
// ============================================
test.describe('Práce s více elementy', () => {
  
  test('počítání elementů', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Počkáme na načtení produktů z API
    await page.waitForSelector('.product-card');
    
    const products = page.locator('.product-card');
    const count = await products.count();
    
    // Ověříme, že máme nějaké produkty
    expect(count).toBeGreaterThan(0);
    console.log(`Nalezeno ${count} produktů`);
  });
  
  test('iterace přes elementy', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    const products = page.locator('.product-card');
    
    // count() nečeká, bez téhle řádky by cyklus mohl proběhnout nulakrát
    await expect(products.first()).toBeVisible();
    const count = await products.count();
    
    // Projdeme všechny produkty
    for (let i = 0; i < count; i++) {
      const product = products.nth(i);
      const name = await product.locator('.product-name').textContent();
      console.log(`Produkt ${i + 1}: ${name}`);
    }
  });
  
  test('first(), last(), nth()', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    const products = page.locator('.product-card');
    
    // První produkt
    await expect(products.first()).toBeVisible();
    
    // Poslední produkt
    await expect(products.last()).toBeVisible();
    
    // Třetí produkt (indexováno od 0)
    await expect(products.nth(2)).toBeVisible();
  });
});

// ============================================
// SEKCE 5: Speciální případy
// ============================================
test.describe('Speciální případy', () => {
  
  test('exact match vs. contains', async ({ page }) => {
    await page.goto('http://localhost:3000/register.html');
    
    // exact: true - přesná shoda (na registrační stránce mají labely hvězdičku *)
    const passwordLabel = page.getByLabel('Heslo *', { exact: true });
    await expect(passwordLabel).toBeVisible();
    
    // Bez exact - počítáme všechny inputy, které mají 'heslo' v labelu
    const allPasswordInputs = page.locator('input[type="password"]');
    expect(await allPasswordInputs.count()).toBeGreaterThanOrEqual(2);
  });
  
  test('case insensitive hledání', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Regex s /i pro case-insensitive
    const heading = page.getByRole('heading', { name: /vítejte/i });
    await expect(heading).toBeVisible();
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Na stránce produktů najděte všechny produkty v kategorii "Elektronika"
 * Tip: Použijte filter() s hasText
 */

/*
 * ÚKOL 2:
 * Na stránce checkout vyplňte adresu pomocí různých typů lokátorů:
 * - getByLabel pro jméno
 * - getByPlaceholder pro město
 * - CSS selektor pro PSČ
 */

/*
 * ÚKOL 3:
 * Spočítejte, kolik odkazů je v navigačním menu
 * a vypište jejich texty do konzole
 */
