/**
 * ============================================
 * LEKCE: Visual Testing (Screenshots)
 * ============================================
 * 
 * V této lekci se naučíte:
 * - Pořizování a porovnávání screenshotů
 * - Visual regression testing
 * - Maskování dynamického obsahu
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusťte aplikaci:
 *    npm run eshop
 */

import { test, expect } from '@playwright/test';

// ============================================
// SEKCE 1: Základní screenshoty
// ============================================
test.describe('Základní screenshoty', () => {
  
  test('screenshot celé stránky', async ({ page }) => {
    await page.goto('/');
    
    // Pořídíme screenshot celé stránky
    await expect(page).toHaveScreenshot('homepage.png');
    
    // Při prvním spuštění se vytvoří baseline screenshot
    // Při dalších spuštěních se porovnává s baseline
  });
  
  test('screenshot konkrétního elementu', async ({ page }) => {
    await page.goto('/products.html');
    
    // Screenshot pouze produktové karty
    const firstProduct = page.locator('.product-card').first();
    await expect(firstProduct).toHaveScreenshot('product-card.png');
  });
  
  test('screenshot s full page', async ({ page }) => {
    await page.goto('/');
    
    // Screenshot celé stránky včetně scrollování
    await expect(page).toHaveScreenshot('homepage-full.png', {
      fullPage: true
    });
  });
});

// ============================================
// SEKCE 2: Pokročilé možnosti
// ============================================
test.describe('Pokročilé screenshot možnosti', () => {
  
  test('screenshot s tolerance', async ({ page }) => {
    await page.goto('/');
    
    // Povolíme 1% rozdíl v pixelech (pro anti-aliasing apod.)
    await expect(page).toHaveScreenshot('homepage-tolerant.png', {
      maxDiffPixelRatio: 0.01
    });
  });
  
  test('screenshot s absolutní tolerancí', async ({ page }) => {
    await page.goto('/');
    
    // Povolíme max 100 rozdílných pixelů
    await expect(page).toHaveScreenshot('homepage-pixels.png', {
      maxDiffPixels: 100
    });
  });
  
  test('screenshot s maskováním', async ({ page }) => {
    await page.goto('/');
    
    // Maskujeme dynamický obsah (datum, čas, atd.)
    await expect(page).toHaveScreenshot('homepage-masked.png', {
      mask: [
        page.locator('.dynamic-date'),
        page.locator('.random-content')
      ]
    });
  });
  
  test('screenshot s animacemi vypnutými', async ({ page }) => {
    await page.goto('/');
    
    // Vypneme animace pro konzistentní screenshoty
    await expect(page).toHaveScreenshot('homepage-static.png', {
      animations: 'disabled'
    });
  });
});

// ============================================
// SEKCE 3: Komponenty a stavy
// ============================================
test.describe('Screenshoty různých stavů', () => {
  
  test('login formulář - prázdný stav', async ({ page }) => {
    await page.goto('/login.html');
    
    const form = page.locator('form');
    await expect(form).toHaveScreenshot('login-form-empty.png');
  });
  
  test('login formulář - vyplněný', async ({ page }) => {
    await page.goto('/login.html');
    
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('heslo123');
    
    const form = page.locator('form');
    await expect(form).toHaveScreenshot('login-form-filled.png');
  });
  
  test('login formulář - chybový stav', async ({ page }) => {
    await page.goto('/login.html');
    
    // Odešleme prázdný formulář pro zobrazení chyb
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    const form = page.locator('form');
    await expect(form).toHaveScreenshot('login-form-error.png');
  });
  
  test('navigace - různé stavy', async ({ page }) => {
    // Nepřihlášený uživatel
    await page.goto('/');
    const nav = page.locator('nav');
    await expect(nav).toHaveScreenshot('nav-logged-out.png');
    
    // Přihlášení
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    await page.waitForURL('http://localhost:3000/');
    
    // Přihlášený uživatel
    await expect(nav).toHaveScreenshot('nav-logged-in.png');
  });
});

// ============================================
// SEKCE 4: Responzivní screenshoty
// ============================================
test.describe('Responzivní design', () => {
  
  test('homepage na mobilu', async ({ page }) => {
    // Nastavíme viewport na mobilní rozlišení
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    await expect(page).toHaveScreenshot('homepage-mobile.png');
  });
  
  test('homepage na tabletu', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    
    await expect(page).toHaveScreenshot('homepage-tablet.png');
  });
  
  test('homepage na desktopu', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    
    await expect(page).toHaveScreenshot('homepage-desktop.png');
  });
});

// ============================================
// SEKCE 5: Ruční screenshoty
// ============================================
test.describe('Ruční screenshoty', () => {
  
  test('uložení screenshotu do souboru', async ({ page }) => {
    await page.goto('/');
    
    // Uložíme screenshot bez porovnávání
    await page.screenshot({ 
      path: 'test-results/screenshots/homepage-manual.png',
      fullPage: true 
    });
  });
  
  test('screenshot jako buffer', async ({ page }) => {
    await page.goto('/');
    
    // Získáme screenshot jako buffer (pro další zpracování)
    const buffer = await page.screenshot();
    
    // Buffer můžeme zpracovat, poslat do API, atd.
    expect(buffer.length).toBeGreaterThan(0);
  });
  
  test('screenshot elementu do souboru', async ({ page }) => {
    await page.goto('/products.html');
    
    const product = page.locator('.product-card').first();
    await product.screenshot({
      path: 'test-results/screenshots/product-manual.png'
    });
  });
});

// ============================================
// SEKCE 6: Best practices
// ============================================
test.describe('Best practices pro visual testing', () => {
  
  test.beforeEach(async ({ page }) => {
    // Vypneme animace pro konzistentní výsledky
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          transition-duration: 0s !important;
        }
      `
    });
  });
  
  test('stabilní screenshot s čekáním na load', async ({ page }) => {
    await page.goto('/');
    
    // Počkáme na úplné načtení
    await page.waitForLoadState('networkidle');
    
    // Počkáme na viditelnost klíčových elementů
    await expect(page.locator('.hero')).toBeVisible();
    await expect(page.locator('.categories')).toBeVisible();
    
    await expect(page).toHaveScreenshot('homepage-stable.png');
  });
  
  test('screenshot s konzistentním obsahem', async ({ page }) => {
    await page.goto('/products.html');
    
    // Skryjeme dynamický obsah pomocí JS
    await page.evaluate(() => {
      document.querySelectorAll('.timestamp, .random').forEach(el => {
        (el as HTMLElement).style.visibility = 'hidden';
      });
    });
    
    await expect(page).toHaveScreenshot('products-consistent.png');
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Vytvořte visual test pro celý checkout proces:
 * - Screenshot prázdného košíku
 * - Screenshot košíku s produkty
 * - Screenshot checkout formuláře
 * - Screenshot potvrzení objednávky
 */

/*
 * ÚKOL 2:
 * Napište test, který porovná vzhled stránky
 * ve třech různých rozlišeních (mobile, tablet, desktop)
 * a uloží výsledky do samostatných souborů
 */

/*
 * ÚKOL 3:
 * Vytvořte visual regression test pro dark mode:
 * - Přepněte stránku do dark mode (pokud podporuje)
 * - Porovnejte s baseline
 */
