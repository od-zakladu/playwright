/**
 * ============================================
 * Cvičení m13-c03 · Test od AI ke kontrole – VZOROVÉ ŘEŠENÍ
 * ============================================
 * Lekce: M13 · AI jako pomocník, ne autopilot (m13-l03)
 *
 * Takhle může vypadat výsledek PO projití AI návrhu kontrolním seznamem.
 * Co bylo potřeba na AI verzi (viz kostra) opravit:
 *   - přihlášení e-mailem → e-shop přihlašuje UŽIVATELSKÝM JMÉNEM,
 *   - vymyšlené jméno tlačítka „Dokončit objednávku“ → skutečné
 *     „Objednat a zaplatit“ (ověřeno v HTML / Locator pickerem),
 *   - waitForTimeout → web-first aserce, které čekají samy,
 *   - CSS třídy, page.$ a page.fill(selektor) → user-facing lokátory,
 *   - jediná aserce „jsem na stránce potvrzení“ → aserce na ČÁSTKU v košíku
 *     i v pokladně (jinak test bug „kosik-soucet“ propustí) a na číslo
 *     objednávky ve formátu, který vrací server.
 *
 * Výpočet očekávané ceny (pravidla e-shopu, M4):
 *   3 × Bug Mug à 299 Kč = 897 Kč; pod 1 000 Kč se platí doprava 99 Kč
 *   → „Celkem“ = 996 Kč. S bugem kosik-soucet server vrátí 299 + 99 = 398 Kč.
 */
import { test, expect } from '@playwright/test';

test('přihlášený zákazník objedná 3 hrnky, zaplatí 996 Kč a dostane číslo objednávky', async ({ page }) => {
  // Arrange: přihlášení přes API (M10). page.request sdílí cookies
  // s prohlížečem, takže stránky už uvidí přihlášeného uživatele.
  // Přihlašovací formulář tu netestujeme – na to jsou jiné testy.
  const prihlaseni = await page.request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  expect(prihlaseni.ok()).toBe(true);

  // Act 1: 3 kusy do košíku přes UI – tahle část toku nás zajímá.
  await page.goto('/product.html?id=6');
  await page.getByRole('spinbutton', { name: 'Množství' }).fill('3');
  await page.getByRole('button', { name: 'Přidat do košíku' }).click();
  // Počítadlo v hlavičce = potvrzení, že server přidání zpracoval.
  // Bez toho by goto('/cart.html') mohlo předběhnout odpověď serveru.
  await expect(page.getByTestId('cart-count')).toHaveText('3');

  // Assert 1: košík počítá množství × cena + doprava.
  await page.goto('/cart.html');
  await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');

  // Act 2: do pokladny jako zákazník – přes odkaz, ne přímou URL.
  await page.getByRole('link', { name: 'Pokračovat k objednávce' }).click();
  // Assert 2: pokladna účtuje stejnou částku.
  await expect(page.getByTestId('checkout-total')).toHaveText('996 Kč');

  await page.getByLabel('Jméno a příjmení').fill('Test Analytik');
  await page.getByLabel('Ulice a číslo popisné').fill('Testovací 42');
  await page.getByLabel('PSČ').fill('11000');
  await page.getByLabel('Město').fill('Praha');
  await page.getByRole('radio', { name: /Platba kartou online/ }).check();
  // Label souhlasu obsahuje odkaz na obchodní podmínky. Kliknutí doprostřed
  // labelu by mohlo trefit odkaz, proto zaškrtáváme přímo checkbox podle role.
  await page.getByRole('checkbox', { name: /Souhlasím/ }).check();
  await page.getByRole('button', { name: 'Objednat a zaplatit' }).click();

  // Assert 3: potvrzení s číslem objednávky ve formátu, který vrací server.
  await expect(page).toHaveURL(/\/order-success\.html\?id=ORD-\d+$/);
  await expect(page.getByRole('heading', { name: 'Děkujeme za objednávku!' })).toBeVisible();
  await expect(page.getByTestId('order-id')).toHaveText(/^ORD-\d+$/);
});
