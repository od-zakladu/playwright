/**
 * ============================================
 * Cvičení m13-c04 · Přeskočený test od healeru – VZOROVÉ ŘEŠENÍ
 * ============================================
 * Lekce: M13 · AI jako pomocník, ne autopilot (m13-l03)
 *
 * Co bylo špatně: funkce řazení na zdravém e-shopu funguje. Test selhával na zastaralém
 * lokátoru `#sort-select`, výběr se ve skutečnosti jmenuje „Řadit podle“ (id `sort`).
 * Healer z toho usoudil, že je rozbitá funkce, a test přeskočil. Přeskočený test nic
 * nehlídal, takže ani bug `razeni-ceny` by ho nezčervenil.
 *
 * Co je opraveno:
 *   - test.fixme pryč,
 *   - lokátor je user-facing (getByLabel),
 *   - aserce ověřuje pořadí všech 8 cen podle specifikace, ne jen první kartu.
 *     S bugem `razeni-ceny` je pořadí obrácené a test zčervená.
 */
import { test, expect } from '@playwright/test';

test('produkty jdou seřadit podle ceny od nejnižší', async ({ page }) => {
  await page.goto('/products.html');
  await page.getByLabel('Řadit podle').selectOption({ label: 'Cena: nejnižší' });

  // Ceny podle ceníku e-shopu, od nejlevnějšího. Hodnoty jsou ze specifikace,
  // ne zkopírované z toho, co stránka právě ukazuje.
  await expect(page.getByTestId('product-price')).toHaveText([
    '199 Kč',
    '299 Kč',
    '499 Kč',
    '599 Kč',
    '799 Kč',
    '899 Kč',
    '2 499 Kč',
    '25 999 Kč',
  ]);
});
