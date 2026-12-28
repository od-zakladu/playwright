/**
 * ============================================
 * Ukázka: první testy v Playwrightu
 * ============================================
 *
 * Kurz Playwright od základů. Spouštění a čtení výsledků vysvětluje lekce m01-l04.
 *
 * Co je v souboru:
 * - základní stavba testu (test, await, expect),
 * - otevření stránky, ověření titulku a nadpisu,
 * - klik na odkaz a skupina testů (describe) s beforeEach.
 *
 * Spuštění z kořene projektu (e-shop si Playwright spustí sám, pokud neběží):
 *    npx playwright test ukazky/basic/01-prvni-test.spec.ts
 *    npx playwright test ukazky/basic/01-prvni-test.spec.ts --headed --workers=1
 */

// Import knihovny Playwright Test
// 'test' - funkce pro definici testu
// 'expect' - funkce pro ověřování výsledků
import { test, expect } from '@playwright/test';

// ============================================
// TEST 1: Nejjednodušší test - otevření stránky
// ============================================
test('otevření domovské stránky', async ({ page }) => {
  // Vysvětlení:
  // - 'test' definuje nový test s názvem v uvozovkách
  // - 'async' říká, že test obsahuje asynchronní operace
  // - '{ page }' je tzv. "fixture" - Playwright nám automaticky poskytne objekt stránky
  
  // Příkaz 'goto' otevře URL adresu
  // 'await' znamená: "počkej, až se stránka načte"
  await page.goto('http://localhost:3000');
  
  // Ověříme, že se stránka načetla - zkontrolujeme titulek
  // 'expect' vytvoří očekávání
  // 'toHaveTitle' ověří, že stránka má daný titulek
  await expect(page).toHaveTitle(/QA E-Shop/);
});

// ============================================
// TEST 2: Ověření textu na stránce
// ============================================
test('na stránce je uvítací text', async ({ page }) => {
  // Otevřeme stránku
  await page.goto('http://localhost:3000');
  
  // Najdeme nadpis pomocí role 'heading' (sémantické HTML)
  // getByRole je preferovaný způsob hledání elementů
  const heading = page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' });
  
  // Ověříme, že nadpis je viditelný
  await expect(heading).toBeVisible();
});

// ============================================
// TEST 3: Navigace - kliknutí na odkaz
// ============================================
test('kliknutí na odkaz Produkty', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Najdeme odkaz podle textu a klikneme na něj
  // Používáme locator('nav') pro zúžení hledání na navigaci
  await page.locator('nav').getByRole('link', { name: 'Produkty' }).click();
  
  // Ověříme, že jsme na správné stránce (URL obsahuje 'products')
  await expect(page).toHaveURL(/products/);
  
  // Ověříme, že se zobrazil nadpis stránky
  await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
});

// ============================================
// TEST 4: Více ověření v jednom testu
// ============================================
test('domovská stránka obsahuje všechny sekce', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Ověříme přítomnost navigace
  const nav = page.getByRole('navigation');
  await expect(nav).toBeVisible();
  
  // Ověříme přítomnost hero sekce
  const heroHeading = page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' });
  await expect(heroHeading).toBeVisible();
  
  // Ověříme přítomnost kategorií
  const categoriesHeading = page.getByRole('heading', { name: 'Kategorie produktů' });
  await expect(categoriesHeading).toBeVisible();
  
  // Ověříme, že je patička
  const footer = page.getByRole('contentinfo');
  await expect(footer).toBeVisible();
});

// ============================================
// TEST 5: Použití describe pro seskupení testů
// ============================================
test.describe('Navigační menu', () => {
  // test.beforeEach se spustí před KAŽDÝM testem v této skupině
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });
  
  test('obsahuje odkaz na Domů', async ({ page }) => {
    await expect(page.locator('nav').getByRole('link', { name: 'Domů' })).toBeVisible();
  });
  
  test('obsahuje odkaz na Produkty', async ({ page }) => {
    await expect(page.locator('nav').getByRole('link', { name: 'Produkty' })).toBeVisible();
  });
  
  test('obsahuje odkaz na Kontakt', async ({ page }) => {
    await expect(page.locator('nav').getByRole('link', { name: 'Kontakt' })).toBeVisible();
  });
  
  test('obsahuje odkaz na O nás', async ({ page }) => {
    await expect(page.locator('nav').getByRole('link', { name: 'O nás' })).toBeVisible();
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Napiš test, který ověří, že v hlavním menu je viditelný název obchodu "QA E-Shop"
 *
 * Tip: Použij page.getByRole('navigation').getByText('QA E-Shop', { exact: true })
 */

/*
 * ÚKOL 2:
 * Napiš test, který klikne na tlačítko "Prohlédnout produkty" 
 * a ověří, že se zobrazí stránka s produkty
 * 
 * Tip: Tlačítko najdeš pomocí getByRole('button', { name: 'Prohlédnout produkty' })
 */

/*
 * ÚKOL 3:
 * Napiš skupinu testů (describe) pro patičku stránky
 * - Ověř, že obsahuje copyright text
 * - Ověř, že obsahuje odkaz na Produkty
 * 
 * Tip: Patička má role="contentinfo"
 */
