/**
 * ============================================
 * Vzorové řešení m08-c02 · Záhada prázdného košíku
 * ============================================
 * Lekce: M8 · Trace Viewer a krokování (m08-l02)
 *
 * CO UKÁZAL TRACE
 *   - Akce před pádem prošly, spadla až aserce na počítadlo.
 *   - Network: POST /api/login vrátil 401. V těle požadavku je heslo
 *     „student123“, v odpovědi „Neplatné přihlašovací údaje“.
 *   - Dál v Network: GET /api/me, GET /api/cart i POST /api/cart/add vrátily
 *     401 a potom přišel požadavek na /login.html?redirect=%2Fproduct.html.
 *   - Console: u požadavků se statusem 401 chyba „Failed to load resource“.
 *
 * PROČ BYLA HLÁŠKA MATOUCÍ
 *   Počítadlo nejdřív existovalo s hodnotou 0 (v Call logu „locator resolved
 *   to“). E-shop pak nepřihlášeného uživatele po 1,5 s přesměroval na
 *   přihlášení, kde počítadlo v hlavičce není: „element(s) not found“.
 *
 * PŘÍČINA A ZÁVĚR
 *   Chyba v datech testu: student má heslo „student“. A chyba v návrhu testu:
 *   čekal na odpověď přihlášení, ale neověřil, jak dopadlo, takže pokračoval
 *   bez přihlášení. E-shop se choval podle specifikace, bug se nezakládá.
 *
 * Spuštění: npm run test:reseni -- m08-c02
 */
import { test, expect } from '@playwright/test';

// Opraveno: heslo podle seznamu testovacích účtů na přihlašovací stránce.
const ZAKAZNIK = { jmeno: 'student', heslo: 'student', zobrazovaneJmeno: 'Studentka' };

test('po přidání 2 hrnků ukazuje košík správnou cenu', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(ZAKAZNIK.jmeno);
  await page.getByLabel('Heslo').fill(ZAKAZNIK.heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  // Ověření výsledku místo pouhého čekání na odpověď: když přihlášení selže,
  // test spadne tady a hláška ukáže na příčinu, ne až o několik kroků dál.
  await expect(page.getByText(`Ahoj, ${ZAKAZNIK.zobrazovaneJmeno}!`)).toBeVisible();

  await page.goto('/product.html?id=6');
  await page.getByTestId('product-quantity').fill('2');
  await page.getByRole('button', { name: 'Přidat do košíku' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');

  // 2 × 299 = 598 Kč, to je pod hranicí dopravy zdarma, takže + 99 Kč.
  // Na téhle aserci test chytí bug kosik-soucet (s ním je celkem 398 Kč).
  await page.getByRole('link', { name: 'Košík' }).click();
  await expect(page.getByTestId('cart-total')).toHaveText('697 Kč');
});
