/**
 * ============================================
 * Cvičení m13-c03 · Test od AI ke kontrole
 * ============================================
 * Lekce: M13 · AI jako pomocník, ne autopilot (m13-l03)
 *
 * VÝSTUP AI: test níže je připravená odpověď AI asistenta na prompt bez přiloženého
 * HTML. Vypadá hotově, ale e-shop nezná. Jeho autor ti ho dal ke kontrole, ne ke spuštění.
 *
 * SPECIFIKACE
 *   Přihlášený zákazník (tester / test123, přihlašuje se uživatelským jménem) vloží na
 *   detailu produktu /product.html?id=6 do košíku 3 kusy Bug Mug (299 Kč). Doprava je
 *   99 Kč (zdarma je až od 1 000 Kč za zboží). V košíku (data-testid="cart-total")
 *   i v pokladně (data-testid="checkout-total") je celkem 3 × 299 + 99 = 996 Kč.
 *   Po odeslání objednávky ukáže stránka potvrzení číslo ve tvaru ORD-číslice
 *   (data-testid="order-id").
 *
 * ZADÁNÍ
 *   1. Projdi test kontrolním seznamem z lekce. Nálezy piš jako komentáře // AI-REVIEW: ...
 *   2. Zjisti, proč padá. Nejdřív diagnostika (hláška, call log, trace), pak oprava.
 *   3. Oprav test tak, aby ověřoval celý scénář včetně obou částek a čísla objednávky.
 *   4. Přihlášení můžeš provést přes API, přihlašovací formulář tu netestuješ.
 *   5. Checkbox souhlasu má v labelu odkaz na podmínky. Zaškrtni ho podle role.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m13/03-ai-test.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m13/03-ai-test.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu a s bugem „Košík špatně sčítá cenu“
 * (kosik-soucet) musí zčervenat.
 */
import { test, expect } from '@playwright/test';

// ============================================
// NÁVRH OD AI (nezměněná odpověď asistenta)
// ============================================
test('should complete order successfully', async ({ page }) => {
  // Login
  await page.goto('http://localhost:3000/login.html');
  await page.fill('#email', 'tester@example.com');
  await page.fill('#password', 'test123');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);

  // Add product to cart
  await page.goto('http://localhost:3000/products.html');
  await page.waitForSelector('.product-card');
  const addButton = await page.$('.product-card:has-text("Bug Mug") .add-to-cart-btn');
  for (let i = 0; i < 3; i++) {
    await addButton?.click();
    await page.waitForTimeout(500);
  }

  // Go to cart and checkout
  await page.goto('http://localhost:3000/cart.html');
  await page.click('text=Pokračovat k objednávce');

  // Fill checkout form
  await page.fill('#name', 'Jan Novák');
  await page.fill('#street', 'Hlavní 123');
  await page.fill('#city', 'Praha');
  await page.fill('#zip', '11000');
  await page.check('#payment-card');
  await page.check('#acceptTerms');
  await page.getByRole('button', { name: 'Dokončit objednávku' }).click();

  // Verify order confirmation
  await expect(page).toHaveURL(/order-success/);
  await expect(page.locator('h1')).toBeVisible();
});
