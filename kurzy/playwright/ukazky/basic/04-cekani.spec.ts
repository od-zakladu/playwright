/**
 * ============================================
 * LEKCE 04: Čekání a asynchronní operace
 * ============================================
 * 
 * V této ukázce uvidíš:
 * - Automatické čekání v Playwright
 * - Explicitní čekání (waitFor metody)
 * - Čekání na API odpovědi
 * - Práce s timeouty
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusť e-shop:
 *    npm run eshop
 * 
 * KLÍČOVÝ KONCEPT:
 * Playwright automaticky čeká na elementy před akcemi.
 * Většinou NEMUSÍŠ explicitně čekat!
 */

import { test, expect } from '@playwright/test';

// ============================================
// SEKCE 1: Automatické čekání (Auto-waiting)
// ============================================
test.describe('Automatické čekání', () => {
  
  test('Playwright automaticky čeká na elementy', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Před klikem Playwright počká, až lokátor ukáže na právě jeden element a ten bude:
    // - Viditelný
    // - Stabilní (nepohybuje se)
    // - Přijímá události (nezakrývá ho jiný element)
    // - Povolený (není disabled)
    // - Not inert (neleží v části stránky s atributem inert)
    
    // Toto funguje bez explicitního čekání!
    await page.locator('nav').getByRole('link', { name: 'Produkty' }).click();
    
    // I expect automaticky opakuje kontrolu
    await expect(page).toHaveURL(/products/);
  });
  
  test('Auto-wait při vyplňování formuláře', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Není potřeba čekat na načtení stránky
    // Playwright počká automaticky
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    // Počká na přesměrování
    await expect(page).toHaveURL('http://localhost:3000/');
  });
});

// ============================================
// SEKCE 2: Čekání na stav stránky
// ============================================
test.describe('Čekání na stav stránky', () => {
  
  test('waitForLoadState - čekání na načtení', async ({ page }) => {
    // goto automaticky čeká na 'load' událost
    await page.goto('http://localhost:3000');
    
    // Můžeme explicitně čekat na různé stavy:
    
    // 'domcontentloaded' - DOM je načtený
    await page.waitForLoadState('domcontentloaded');
    
    // 'load' - všechny zdroje (obrázky, skripty) načtené
    await page.waitForLoadState('load');
    
    // 'networkidle' (500 ms bez síťového provozu) dokumentace nedoporučuje.
    // Místo něj ověř konkrétní stav, který má stránka ukazovat.
    await expect(page.locator('.category-card')).toHaveCount(4);
  });
  
  test('waitForURL - čekání na změnu URL', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Vyplníme a odešleme přihlášení
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    // Čekáme na přesměrování
    await page.waitForURL('http://localhost:3000/');
  });
});

// ============================================
// SEKCE 3: Čekání na elementy
// ============================================
test.describe('Čekání na elementy', () => {
  
  test('waitForSelector - čekání na element v DOM', async ({ page }) => {
    await page.goto('http://localhost:3000/about.html');
    
    // Klikneme na tlačítko, které načte data se zpožděním
    await page.getByTestId('slow-load-btn').click();
    
    // Počkáme na zobrazení výsledku
    await page.waitForSelector('[data-testid="slow-data"]', { 
      state: 'visible',
      timeout: 10000 
    });
    
    // Teď můžeme ověřit obsah
    await expect(page.getByTestId('slow-data')).toBeVisible();
  });
  
  test('různé stavy elementu', async ({ page }) => {
    await page.goto('http://localhost:3000/about.html');
    
    // state: 'attached' - element je v DOM (i když neviditelný)
    // state: 'detached' - element byl odstraněn z DOM
    // state: 'visible' - element je viditelný
    // state: 'hidden' - element je skrytý nebo odstraněn
    
    const delayedButton = page.getByTestId('delayed-btn');
    
    // Tlačítko je vidět hned, ale první asi 3 sekundy je zakázané (disabled).
    // state: 'visible' na povolení nečeká, to udělá až klik nebo toBeEnabled().
    await page.waitForSelector('[data-testid="delayed-btn"]', { 
      state: 'visible' 
    });
    
    await expect(delayedButton).toBeVisible();
  });
});

// ============================================
// SEKCE 4: Čekání na API odpovědi
// ============================================
test.describe('Čekání na API', () => {
  
  test('waitForResponse - čekání na odpověď', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Připravíme promise PŘED akcí, která spustí request
    const responsePromise = page.waitForResponse(
      response => response.url().includes('/api/login')
    );
    
    // Vyplníme a odešleme formulář
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    // Počkáme na odpověď
    const response = await responsePromise;
    
    // Ověříme status
    expect(response.status()).toBe(200);
    
    // Můžeme i přečíst tělo odpovědi
    const body = await response.json();
    expect(body.success).toBe(true);
  });
  
  test('waitForRequest - čekání na odeslání požadavku', async ({ page }) => {
    await page.goto('http://localhost:3000/login.html');
    
    // Čekáme na odeslání požadavku
    const requestPromise = page.waitForRequest('**/api/login');
    
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByPlaceholder('Zadejte heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    
    const request = await requestPromise;
    
    // Můžeme zkontrolovat odeslaná data
    const postData = request.postDataJSON();
    expect(postData.username).toBe('tester');
  });
});

// ============================================
// SEKCE 5: Timeouty a jejich nastavení
// ============================================
test.describe('Timeouty', () => {
  
  test('vlastní timeout pro akci', async ({ page }) => {
    await page.goto('http://localhost:3000/about.html');
    
    // Timeout pro konkrétní akci
    await page.getByTestId('slow-load-btn').click({ timeout: 5000 });
    
    // Timeout pro expect
    await expect(page.getByTestId('slow-data')).toBeVisible({ 
      timeout: 10000 
    });
  });
  
  test('setDefaultTimeout - globální timeout', async ({ page }) => {
    // Nastavíme delší timeout pro celou stránku
    page.setDefaultTimeout(30000);
    
    await page.goto('http://localhost:3000');
    
    // Všechny akce budou mít 30s timeout
    await page.locator('nav').getByRole('link', { name: 'Produkty' }).click();
  });
  
  test('setDefaultNavigationTimeout - timeout pro navigaci', async ({ page }) => {
    // Speciální timeout jen pro navigační akce
    page.setDefaultNavigationTimeout(60000);
    
    await page.goto('http://localhost:3000');
  });
});

// ============================================
// SEKCE 6: Pokročilé čekání
// ============================================
test.describe('Pokročilé techniky', () => {
  
  test('waitForFunction - čekání na podmínku v JS', async ({ page }) => {
    await page.goto('http://localhost:3000/about.html');
    
    // Klikneme na počítadlo
    await page.getByTestId('increment-btn').click();
    await page.getByTestId('increment-btn').click();
    await page.getByTestId('increment-btn').click();
    
    // Počkáme, až bude hodnota v DOM >= 3
    await page.waitForFunction(() => {
      const counter = document.querySelector('[data-testid="counter"]');
      return counter && parseInt(counter.textContent || '0') >= 3;
    });
    
    // Ověříme
    await expect(page.getByTestId('counter')).toHaveText('3');
  });
  
  test('Promise.all - paralelní čekání', async ({ page }) => {
    // Čekáme na navigaci a response současně
    const [response] = await Promise.all([
      page.waitForResponse('**/api/products*'),
      page.goto('http://localhost:3000/products.html')
    ]);
    
    expect(response.status()).toBe(200);
  });
  
  test('page.waitForEvent - čekání na události', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Čekáme na dialog (alert, confirm, prompt)
    // page.on('dialog', ...) nebo:
    
    // Připravíme handler
    page.once('dialog', async dialog => {
      console.log('Dialog message:', dialog.message());
      await dialog.accept();
    });
    
    // Akce, která vyvolá dialog (pokud existuje)
    // await page.getByRole('button', { name: 'Potvrdit' }).click();
  });
});

// ============================================
// SEKCE 7: Anti-patterns (co NEDĚLAT)
// ============================================
test.describe('Anti-patterns - ukázka špatných postupů', () => {
  
  test('ŠPATNĚ: page.waitForTimeout', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // NEPOUŽÍVAT! Toto je pevné čekání
    // await page.waitForTimeout(3000);
    
    // SPRÁVNĚ: Čekat na konkrétní podmínku
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
  
  test('SPRÁVNĚ: Používat expect místo waitFor kde je to možné', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // expect automaticky čeká a opakuje kontrolu
    await expect(page.locator('nav').getByRole('link', { name: 'Produkty' })).toBeVisible();
    await expect(page).toHaveTitle(/QA E-Shop/);
    await expect(page.locator('.category-card')).toHaveCount(4);
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Na stránce /about.html:
 * 1. Klikni na tlačítko "Načíst data"
 * 2. Počkej na zobrazení dat
 * 3. Ověř obsah načtených dat
 */

/*
 * ÚKOL 2:
 * Napiš test, který:
 * 1. Zachytí API response při přidání produktu do košíku
 * 2. Ověří, že response obsahuje správný produkt
 */

/*
 * ÚKOL 3:
 * Napiš test s vlastním timeoutem:
 * 1. Nastav timeout na 5 sekund
 * 2. Proveď akci, která by normálně trvala déle
 * 3. Ověř, že test selže kvůli timeoutu
 */
