/**
 * ============================================
 * LEKCE 02: Interakce s elementy
 * ============================================
 * 
 * V této lekci se naučíte:
 * - Vyplňovat textová pole (fill)
 * - Klikat na tlačítka a odkazy (click)
 * - Pracovat s formuláři
 * - Odesílat formuláře
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusťte aplikaci:
 *    npm run eshop
 */

import { test, expect } from '@playwright/test';

// ============================================
// SEKCE 1: Práce s textovými poli
// ============================================
test.describe('Textová pole', () => {
  
  test('vyplnění přihlašovacího formuláře', async ({ page }) => {
    // Přejdeme na přihlašovací stránku
    await page.goto('http://localhost:3000/login.html');
    
    // Metoda 1: Hledání podle label textu (DOPORUČENO)
    // getByLabel najde input, který má přidružený label
    await page.getByLabel('Uživatelské jméno').fill('tester');
    
    // Metoda 2: Hledání podle placeholder textu
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    
    // Ověříme, že hodnoty byly vyplněny
    await expect(page.getByLabel('Uživatelské jméno')).toHaveValue('tester');
    await expect(page.getByPlaceholder('Zadejte heslo')).toHaveValue('test123');
  });
  
  test('vymazání a přepsání textu', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    const usernameInput = page.getByLabel('Uživatelské jméno');
    
    // Vyplníme nějaký text
    await usernameInput.fill('prvni_uzivatel');
    
    // Metoda fill() automaticky vymaže předchozí obsah
    // a nahradí ho novým textem
    await usernameInput.fill('druhy_uzivatel');
    
    await expect(usernameInput).toHaveValue('druhy_uzivatel');
  });
  
  test('psaní text po znacích (type)', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    const usernameInput = page.getByLabel('Uživatelské jméno');
    
    // Metoda type() píše text po znacích (pomaleji)
    // Užitečné pro testování real-time validace
    await usernameInput.type('pomalytext', { delay: 50 });
    
    await expect(usernameInput).toHaveValue('pomalytext');
  });
});

// ============================================
// SEKCE 2: Klikání na elementy
// ============================================
test.describe('Klikání', () => {
  
  test('kliknutí na tlačítko', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Vyplníme formulář
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    
    // Klikneme na tlačítko podle jeho textu
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    // Po úspěšném přihlášení budeme přesměrováni
    await expect(page).toHaveURL('http://localhost:3000/');
  });
  
  test('kliknutí na odkaz', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Klikneme na odkaz v navigaci
    await page.locator('nav').getByRole('link', { name: 'Kontakt' }).click();
    
    // Ověříme přesměrování
    await expect(page).toHaveURL(/contact/);
  });
  
  test('double click (dvojklik)', async ({ page }) => {
    await page.goto('http://localhost:3000/about.html');
    
    // Některé elementy reagují na dvojklik
    // V naší aplikaci je to demonstrační tlačítko
    const toggleBtn = page.getByTestId('toggle-btn');
    
    // Jednoduchý klik
    await toggleBtn.click();
    await expect(toggleBtn).toHaveClass(/active/);
    
    // Další klik (toggle zpět)
    await toggleBtn.click();
    await expect(toggleBtn).not.toHaveClass(/active/);
  });
});

// ============================================
// SEKCE 3: Formuláře - komplexní příklad
// ============================================
test.describe('Formuláře', () => {
  
  test('registrace nového uživatele', async ({ page }) => {
    await page.goto('http://localhost:3000/register.html');
    
    // Vyplníme všechna pole
    await page.getByLabel('Uživatelské jméno').fill('novyuzivatel');
    await page.getByLabel('Email').fill('novy@uzivatel.cz');
    await page.getByLabel('Heslo *', { exact: true }).fill('heslo123');
    await page.getByLabel('Potvrzení hesla').fill('heslo123');
    
    // Zaškrtneme souhlas s podmínkami
    await page.getByLabel(/Souhlasím s obchodními podmínkami/).check();
    
    // Odešleme formulář
    await page.getByRole('button', { name: 'Zaregistrovat se' }).click();
    
    // Ověříme úspěšnou registraci (zobrazí se toast zpráva)
    await expect(page.locator('.toast')).toBeVisible();
  });
  
  test('kontaktní formulář', async ({ page }) => {
    await page.goto('http://localhost:3000/contact.html');
    
    // Vyplníme kontaktní formulář
    await page.getByLabel('Jméno *').fill('Jan Novák');
    await page.getByLabel('Email *').fill('jan@novak.cz');
    await page.getByLabel('Předmět *').selectOption('product');
    await page.getByLabel('Zpráva *').fill('Toto je testovací zpráva pro ověření funkčnosti formuláře.');
    
    // Zaškrtneme souhlas se zpracováním osobních údajů
    await page.getByLabel(/Souhlasím se zpracováním/).check();
    
    // Odešleme
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();
    
    // Ověříme potvrzení
    await expect(page.getByText('Zpráva odeslána')).toBeVisible();
  });
});

// ============================================
// SEKCE 4: Speciální klávesy
// ============================================
test.describe('Klávesnice', () => {
  
  test('stisknutí Enter pro odeslání', async ({ page }) => {
    await page.goto('http://localhost:3000/products.html');
    
    // Najdeme vyhledávací pole
    const searchInput = page.getByPlaceholder('Název produktu...');
    await searchInput.fill('Playwright');
    
    // Stiskneme Enter pro vyhledání
    await searchInput.press('Enter');
    
    // Ověříme, že se zobrazily filtrované výsledky
    await expect(page.locator('.product-card')).toHaveCount(2);
  });
  
  test('klávesové zkratky', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    const usernameInput = page.getByLabel('Uživatelské jméno');
    await usernameInput.fill('staryuzivatel');
    
    // Vybereme vše pomocí Ctrl+A
    await usernameInput.press('Control+a');
    
    // A přepíšeme novým textem
    await usernameInput.type('novyuzivatel');
    
    await expect(usernameInput).toHaveValue('novyuzivatel');
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Napište test, který:
 * 1. Přejde na stránku produktů
 * 2. Použije vyhledávání k nalezení "telefon"
 * 3. Ověří, že se zobrazí relevantní výsledky
 */

/*
 * ÚKOL 2:
 * Napište test pro checkout proces:
 * 1. Přihlaste se jako tester/test123
 * 2. Přidejte produkt do košíku
 * 3. Přejděte do košíku
 * 4. Vyplňte dodací adresu
 * 5. Dokončete objednávku
 */

/*
 * ÚKOL 3:
 * Napište test, který ověří validaci formuláře:
 * 1. Přejděte na registraci
 * 2. Zkuste odeslat prázdný formulář
 * 3. Ověřte, že se zobrazí chybové zprávy
 */
