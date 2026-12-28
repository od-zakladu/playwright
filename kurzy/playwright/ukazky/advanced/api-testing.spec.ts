/**
 * ============================================
 * LEKCE: API Testování
 * ============================================
 * 
 * V této lekci se naučíte:
 * - Přímé volání API bez prohlížeče
 * - Kombinace API a UI testů
 * - Mockování API odpovědí
 * - Interceptování síťových požadavků
 * 
 * DŮLEŽITÉ: Před spuštěním testů spusťte aplikaci:
 *    npm run eshop
 */

import { test, expect } from '@playwright/test';

// ============================================
// SEKCE 1: Přímé API testy
// ============================================
test.describe('API Testing', () => {
  
  test('GET /api/products - seznam produktů', async ({ request }) => {
    // request fixture pro přímé API volání
    const response = await request.get('/api/products');
    
    // Ověříme status
    expect(response.status()).toBe(200);
    
    // Parsujeme JSON odpověď
    const data = await response.json();
    
    // Ověříme strukturu odpovědi
    expect(data).toHaveProperty('success', true);
    expect(data).toHaveProperty('products');
    expect(Array.isArray(data.products)).toBe(true);
    expect(data.products.length).toBeGreaterThan(0);
    
    // Ověříme strukturu produktu
    const firstProduct = data.products[0];
    expect(firstProduct).toHaveProperty('id');
    expect(firstProduct).toHaveProperty('name');
    expect(firstProduct).toHaveProperty('price');
    expect(firstProduct).toHaveProperty('category');
  });
  
  test('POST /api/login - úspěšné přihlášení', async ({ request }) => {
    const response = await request.post('/api/login', {
      data: {
        username: 'tester',
        password: 'test123'
      }
    });
    
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.user).toBeDefined();
    expect(data.user.username).toBe('tester');
  });
  
  test('POST /api/login - neplatné údaje', async ({ request }) => {
    const response = await request.post('/api/login', {
      data: {
        username: 'neexistuje',
        password: 'spatneheslo'
      }
    });
    
    // API vrátí 401 pro neplatné údaje
    expect(response.status()).toBe(401);
    
    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.message).toBeDefined();
  });
  
  test('GET /api/products/:id - konkrétní produkt', async ({ request }) => {
    const response = await request.get('/api/products/1');
    
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.product.id).toBe(1);
  });
  
  test('GET /api/products/:id - neexistující produkt', async ({ request }) => {
    const response = await request.get('/api/products/9999');
    
    expect(response.status()).toBe(404);
  });
});

// ============================================
// SEKCE 2: API + UI kombinace
// ============================================
test.describe('API + UI kombinace', () => {
  
  test('přihlášení přes API, pokračování v UI', async ({ page, request }) => {
    // 1. Přihlásíme se přes API (rychlejší než UI)
    const loginResponse = await request.post('/api/login', {
      data: {
        username: 'tester',
        password: 'test123'
      }
    });
    
    expect(loginResponse.status()).toBe(200);
    
    // 2. Získáme cookies z response
    const cookies = loginResponse.headers()['set-cookie'];
    
    // 3. Nastavíme cookies do kontextu prohlížeče
    if (cookies) {
      // Parsujeme cookie a přidáme do page context
      await page.context().addCookies([{
        name: 'sessionId',
        value: cookies.split(';')[0].split('=')[1],
        domain: 'localhost',
        path: '/'
      }]);
    }
    
    // 4. Nyní můžeme pokračovat v UI jako přihlášený uživatel
    await page.goto('/products.html');
    
    // Ověříme, že jsme přihlášeni
    await expect(page.getByText('Test Analytik')).toBeVisible();
  });
  
  test('ověření UI dat proti API', async ({ page, request }) => {
    // 1. Získáme data z API
    const apiResponse = await request.get('/api/products');
    const apiData = await apiResponse.json();
    const productCount = apiData.products.length;
    
    // 2. Otevřeme stránku
    await page.goto('/products.html');
    
    // 3. Ověříme, že UI zobrazuje stejný počet produktů
    const uiProducts = page.locator('.product-card');
    await expect(uiProducts).toHaveCount(productCount);
  });
});

// ============================================
// SEKCE 3: Mockování API odpovědí
// ============================================
test.describe('Mockování API', () => {
  
  test('mock prázdného seznamu produktů', async ({ page }) => {
    // Zachytíme požadavek na API a vrátíme mock odpověď
    await page.route('**/api/products*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          products: []
        })
      });
    });
    
    await page.goto('/products.html');
    
    // UI by mělo zobrazit prázdný stav
    await expect(page.getByText('Žádné produkty nenalezeny')).toBeVisible();
  });
  
  test('mock chybové odpovědi', async ({ page }) => {
    // Simulujeme síťovou chybu
    await page.route('**/api/products*', async route => {
      await route.abort();
    });
    
    await page.goto('/products.html');
    
    // UI by mělo zobrazit chybovou zprávu
    await expect(page.getByText('Nepodařilo se načíst produkty')).toBeVisible();
  });
  
  test('mock konkrétních dat', async ({ page }) => {
    // Vrátíme vlastní testovací data
    await page.route('**/api/products*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          products: [
            { id: 100, name: 'Testovací produkt', price: 999, category: 'Test' }
          ]
        })
      });
    });
    
    await page.goto('/products.html');
    
    // Ověříme, že se zobrazil náš mock produkt
    await expect(page.getByText('Testovací produkt')).toBeVisible();
    await expect(page.getByText('999')).toBeVisible();
  });
  
  test('zpoždění odpovědi pro testování loading stavů', async ({ page }) => {
    await page.route('**/api/products*', async route => {
      // Simulujeme pomalý server
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          products: [
            { id: 1, name: 'Produkt', price: 100, category: 'Test' }
          ]
        })
      });
    });
    
    await page.goto('/products.html');
    
    // Během načítání by měl být vidět loading indikátor
    await expect(page.locator('.loading-spinner')).toBeVisible();
    
    // Po načtení se loading schová
    await expect(page.locator('.loading-spinner')).not.toBeVisible({ timeout: 5000 });
  });
});

// ============================================
// SEKCE 4: Interceptování a modifikace
// ============================================
test.describe('Interceptování requestů', () => {
  
  test('logování všech API požadavků', async ({ page }) => {
    const apiCalls: string[] = [];
    
    // Zachytíme všechny požadavky
    page.on('request', request => {
      if (request.url().includes('/api/')) {
        apiCalls.push(`${request.method()} ${request.url()}`);
      }
    });
    
    await page.goto('/products.html');
    
    // Počkáme na načtení
    await page.waitForLoadState('networkidle');
    
    // Ověříme, že proběhly očekávané API volání
    console.log('API volání:', apiCalls);
    expect(apiCalls.some(call => call.includes('/api/products'))).toBe(true);
  });
  
  test('modifikace response hlaviček', async ({ page }) => {
    await page.route('**/api/products*', async route => {
      const response = await route.fetch();
      const json = await response.json();
      
      // Modifikujeme data
      json.products = json.products.slice(0, 2); // Pouze první 2 produkty
      
      await route.fulfill({
        response,
        body: JSON.stringify(json)
      });
    });
    
    await page.goto('/products.html');
    
    // Měly by se zobrazit pouze 2 produkty
    await expect(page.locator('.product-card')).toHaveCount(2);
  });
});

// ============================================
// CVIČENÍ PRO STUDENTY
// ============================================

/*
 * ÚKOL 1:
 * Napište API test pro POST /api/cart/add:
 * - Přihlaste se přes API
 * - Přidejte produkt do košíku
 * - Ověřte odpověď
 */

/*
 * ÚKOL 2:
 * Vytvořte mock pro /api/cart, který vrátí:
 * - Košík s 3 položkami
 * - Celková cena 5000 Kč
 * Ověřte, že UI správně zobrazuje mock data
 */

/*
 * ÚKOL 3:
 * Napište test, který:
 * - Zachytí všechny API chyby (status >= 400)
 * - Loguje je do pole
 * - Na konci testu ověří, že pole je prázdné
 */
