/**
 * ============================================
 * LEKCE: Sdílený auth state
 * ============================================
 * 
 * V této lekci se naučíte:
 * - Ukládání a načítání auth stavu
 * - Globální setup pro přihlášení
 * - Zrychlení testů pomocí uloženého stavu
 * 
 * DŮLEŽITÉ: 
 * Tato technika výrazně zrychluje testy,
 * protože se přihlašujete pouze jednou!
 */

import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// Cesta k uloženému auth stavu
const authFile = path.join(__dirname, '..', '.auth', 'user.json');

// ============================================
// SEKCE 1: Setup - uložení auth stavu
// ============================================
test.describe('Auth State Setup', () => {
  
  test('uložení přihlášeného stavu', async ({ page }) => {
    // Toto by normálně bylo v global-setup.ts
    
    // 1. Přihlásíme se klasicky
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    // 2. Počkáme na přesměrování (důkaz úspěšného přihlášení)
    await page.waitForURL('http://localhost:3000/');
    
    // 3. Vytvoříme složku pro auth soubor
    const authDir = path.dirname(authFile);
    if (!fs.existsSync(authDir)) {
      fs.mkdirSync(authDir, { recursive: true });
    }
    
    // 4. Uložíme storage state (cookies, localStorage, sessionStorage)
    await page.context().storageState({ path: authFile });
    
    console.log('Auth stav uložen do:', authFile);
  });
});

// ============================================
// SEKCE 2: Testy s uloženým stavem
// ============================================
// POZNÁMKA: storageState z disku může být zastaralý (session neexistuje na serveru).
// Proto je spolehlivější přihlásit se přes API v beforeEach.
// V reálném projektu by se storageState generoval v global-setup.ts
// PŘED spuštěním testů, čímž se tento problém eliminuje.

test.describe('Testy s předem přihlášeným uživatelem', () => {
  
  // Spolehlivý způsob: přihlášení přes API v beforeEach
  // page.request sdílí cookies s prohlížečem
  test.beforeEach(async ({ page }) => {
    await page.request.post('/api/login', {
      data: { username: 'tester', password: 'test123' }
    });
  });
  
  test('přístup k chráněné stránce bez přihlašování', async ({ page }) => {
    // Díky API přihlášení v beforeEach jsme už přihlášeni!
    await page.goto('/products.html');
    
    // Ověříme, že vidíme přihlášeného uživatele
    await expect(page.getByText('Test Analytik')).toBeVisible();
  });
  
  test('košík si pamatuje položky', async ({ page }) => {
    // Přidáme produkt do košíku
    await page.goto('/products.html');
    await page.waitForSelector('.product-card');
    await page.locator('.product-card').first()
      .getByRole('button', { name: 'Do košíku' }).click();
    
    // Počkáme na potvrzení přidání do košíku
    await page.waitForTimeout(500);
    
    // Přejdeme do košíku - měl by tam být produkt
    await page.goto('/cart.html');
    await expect(page.locator('.cart-item')).toHaveCount(1);
  });
});

// ============================================
// SEKCE 3: Různé auth stavy (role)
// ============================================
test.describe('Různé uživatelské role', () => {
  
  test('admin má přístup k admin sekci', async ({ page }) => {
    // Přihlásíme se jako admin
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('admin');
    await page.getByPlaceholder('Zadejte heslo').fill('admin123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    await page.waitForURL('http://localhost:3000/');
    
    // Admin vidí odkaz na administraci
    await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
  });
  
  test('běžný uživatel nevidí admin sekci', async ({ page }) => {
    // Přihlásíme se jako běžný uživatel
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    await page.waitForURL('http://localhost:3000/');
    
    // Běžný uživatel NEVIDÍ admin odkaz
    await expect(page.getByRole('link', { name: 'Admin' })).not.toBeVisible();
  });
  
  test('nepřihlášený uživatel je přesměrován na login', async ({ page }) => {
    // Zkusíme přístup na chráněnou stránku bez přihlášení
    await page.goto('/checkout.html');
    
    // Měli bychom být přesměrováni na login
    await expect(page).toHaveURL(/login/);
  });
});

// ============================================
// SEKCE 4: Vyčištění auth stavu
// ============================================
test.describe('Odhlášení a vyčištění', () => {
  
  test('odhlášení smaže session', async ({ page }) => {
    // Přihlásíme se
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    await page.waitForURL('http://localhost:3000/');
    
    // Odhlásíme se
    await page.getByRole('button', { name: 'Odhlásit' }).click();
    
    // Ověříme, že jsme odhlášeni
    await expect(page).toHaveURL('http://localhost:3000/');
    
    // Zkusíme přístup na chráněnou stránku
    await page.goto('/checkout.html');
    
    // Měli bychom být přesměrováni
    await expect(page).toHaveURL(/login/);
  });
  
  test('vymazání cookies = odhlášení', async ({ page, context }) => {
    // Přihlásíme se
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    await page.waitForURL('http://localhost:3000/');
    
    // Vymažeme všechny cookies
    await context.clearCookies();
    
    // Reload stránky
    await page.reload();
    
    // Měli bychom vidět přihlašovací formulář nebo být přesměrováni
    await expect(page.getByRole('link', { name: 'Přihlásit' })).toBeVisible();
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Vytvořte global-setup.ts soubor, který:
 * - Přihlásí admina a uloží stav do .auth/admin.json
 * - Přihlásí běžného uživatele a uloží stav do .auth/user.json
 */

/*
 * ÚKOL 2:
 * Upravte playwright.config.ts:
 * - Přidejte projekt 'setup' pro přihlášení
 * - Přidejte projekt 'admin-tests' s admin storageState
 * - Přidejte projekt 'user-tests' s user storageState
 */

/*
 * ÚKOL 3:
 * Napište test, který ověří:
 * - Admin může mazat produkty
 * - Běžný uživatel nemůže mazat produkty
 * Použijte různé storageState pro každý test
 */
