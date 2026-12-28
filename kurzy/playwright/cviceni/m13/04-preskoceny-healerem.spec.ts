/**
 * ============================================
 * Cvičení m13-c04 · Přeskočený test od healeru
 * ============================================
 * Lekce: M13 · AI jako pomocník, ne autopilot (m13-l03)
 *
 * VÝSTUP AI: v sadě zůstal test, který nástroj na opravu testů (healer) označil jako
 * test.fixme s komentářem „funkce je asi rozbitá“. Test je přeskočený, takže nic nehlídá.
 *
 * SPECIFIKACE
 *   Na stránce /products.html je výběr „Řadit podle“. Volba „Cena: nejnižší“ seřadí
 *   všech 8 produktů od nejlevnějšího (199 Kč) po nejdražší (25 999 Kč). Karta
 *   produktu je data-testid="product-card", cena v ní data-testid="product-price".
 *
 * ZADÁNÍ
 *   1. Spusť soubor. Test je přeskočený, takže nic nehlídá.
 *   2. Rozhodni, jestli jde o bug v aplikaci, nebo o chybu v testu. Ručně vyber v e-shopu
 *      „Cena: nejnižší“ a podívej se, co se stane. Pak zjisti, proč test nedošel
 *      k aserci (hláška po odstranění fixme, call log).
 *   3. Odstraň test.fixme a oprav příčinu.
 *   4. Aserce musí ověřit pořadí všech 8 cen, ne jen to, že se stránka načetla.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m13/04-preskoceny-healerem.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="razeni-ceny"; npx playwright test cviceni/m13/04-preskoceny-healerem.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: žádný test není přeskočený, test projde na zdravém e-shopu
 * a s bugem „Řazení podle ceny je obráceně“ (razeni-ceny) zčervená.
 */
import { test, expect } from '@playwright/test';

// HEALER: nepodařilo se opravit, funkce je asi rozbitá.
test.fixme('produkty jdou seřadit podle ceny od nejnižší', async ({ page }) => {
  await page.goto('/products.html');
  await page.locator('#sort-select').selectOption('price-asc');
  await expect(page.locator('.product-card .price').first()).toHaveText('199 Kč');
});
