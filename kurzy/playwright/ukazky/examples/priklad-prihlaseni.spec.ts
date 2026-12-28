/**
 * ============================================
 * KOMPLETNÍ PŘÍKLAD: Přihlášení do E-Shopu
 * ============================================
 * 
 * Tento soubor ukazuje reálný scénář přihlášení
 * s komentáři ke každému kroku.
 * 
 * Testovací účty:
 * - admin / admin123 (administrátor)
 * - tester / test123 (tester)
 * - student / student (studentka)
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusťte aplikaci:
 *    npm run eshop
 */

import { test, expect } from '@playwright/test';

// ============================================
// PŘÍKLAD 1: Úspěšné přihlášení
// ============================================
test('úspěšné přihlášení', async ({ page }) => {
  // KROK 1: Otevřeme přihlašovací stránku
  await page.goto('/login.html');
  
  // KROK 2: Vyplníme uživatelské jméno
  // getByLabel najde input pomocí přidruženého label textu
  await page.getByLabel('Uživatelské jméno').fill('tester');
  
  // KROK 3: Vyplníme heslo
  await page.getByPlaceholder('Zadejte heslo').fill('test123');
  
  // KROK 4: Klikneme na tlačítko "Přihlásit se"
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  
  // KROK 5: Ověříme přesměrování na hlavní stránku
  await expect(page).toHaveURL('http://localhost:3000/');
  
  // KROK 6: Ověříme, že vidíme jméno uživatele
  await expect(page.getByText('Test Analytik')).toBeVisible();
  
  // KROK 7: Ověříme, že je vidět odkaz na odhlášení
  await expect(page.getByText('Odhlásit')).toBeVisible();
});

// ============================================
// PŘÍKLAD 2: Neúspěšné přihlášení
// ============================================
test('neúspěšné přihlášení - špatné heslo', async ({ page }) => {
  await page.goto('/login.html');
  
  // Zadáme správné jméno, ale špatné heslo
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByPlaceholder('Zadejte heslo').fill('spatneHeslo');
  
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  
  // Ověříme, že se zobrazí chybová zpráva
  await expect(page.locator('#login-alert')).toBeVisible();
  
  // Ověříme, že jsme stále na přihlašovací stránce
  await expect(page).toHaveURL(/login/);
  
  // Ověříme, že formulář je stále viditelný
  await expect(page.getByLabel('Uživatelské jméno')).toBeVisible();
});

// ============================================
// PŘÍKLAD 3: Neúspěšné přihlášení - prázdné pole
// ============================================
test('validace - prázdné formulářové pole', async ({ page }) => {
  await page.goto('/login.html');
  
  // Klikneme na přihlásit bez vyplnění polí
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  
  // Ověříme, že se zobrazí validační chyba
  // HTML5 validace nebo naše custom validace
  await expect(page.getByLabel('Uživatelské jméno')).toBeFocused();
});

// ============================================
// PŘÍKLAD 4: Odhlášení
// ============================================
test('odhlášení po přihlášení', async ({ page }) => {
  // 1. Přihlásíme se
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByPlaceholder('Zadejte heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  
  // 2. Počkáme na přesměrování
  await expect(page).toHaveURL('http://localhost:3000/');
  
  // 3. Klikneme na "Odhlásit"
  await page.getByText('Odhlásit').click();
  
  // 4. Ověříme přesměrování na domovskou stránku (app přesměřuje na /)
  await expect(page).toHaveURL('http://localhost:3000/');
  
  // 5. Ověříme, že se zobrazuje tlačítko Přihlásit (odkaz v nav)
  await expect(page.getByRole('link', { name: 'Přihlásit' })).toBeVisible();
});

// ============================================
// PŘÍKLAD 5: Přihlášení s Page Object (ukázka)
// ============================================
import { LoginPage } from '../pages';

test('přihlášení pomocí Page Object', async ({ page }) => {
  // Vytvoříme Page Object
  const loginPage = new LoginPage(page);
  
  // Navigace
  await loginPage.goto();
  
  // Přihlášení s ověřením úspěchu
  await loginPage.loginAndExpectSuccess('tester', 'test123');
});

test('neúspěšné přihlášení pomocí Page Object', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  await loginPage.goto();
  await loginPage.loginAndExpectError('spatny', 'spatne');
  await loginPage.expectErrorMessage();
});

// ============================================
// CVIČENÍ
// ============================================

/*
 * ÚKOL:
 * Napište test pro "Zapamatovat si mě":
 * 1. Přihlaste se s zaškrtnutým "Zapamatovat si mě"
 * 2. Zavřete a znovu otevřete stránku
 * 3. Ověřte, že jste stále přihlášeni
 */
