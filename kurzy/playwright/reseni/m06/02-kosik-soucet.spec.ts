/**
 * ============================================
 * Vzorové řešení m06-c02 · Košík počítá správně
 * ============================================
 * Lekce: M6 · Web-first aserce (m06-l02)
 *
 * Spuštění:
 *   npx playwright test reseni/m06/02-kosik-soucet.spec.ts
 *   $env:ESHOP_BUG="kosik-soucet"; npx playwright test reseni/m06/02-kosik-soucet.spec.ts
 */
import { test, expect, type Page } from '@playwright/test';

/** Přihlásí uživatele přes formulář a počká, až je přihlášení vidět. */
async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  // Pozdrav se vykreslí až na domovské stránce po přesměrování (~1 s).
  // Web-first aserce opakuje kontrolu, dokud pozdrav nenajde (max. 5 s).
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}

test('košík násobí cenu množstvím a přičte dopravu', async ({ page }) => {
  await prihlas(page, 'tester', 'test123');

  await page.goto('/product.html?id=6');

  // getByLabel('Množství') by našel 3 prvky: pole (aria-label="Množství")
  // a tlačítka „Snížit množství“ / „Zvýšit množství“ (aria-label obsahuje
  // „množství“ jako podřetězec). Role spinbutton + jméno je jednoznačná.
  const mnozstvi = page.getByRole('spinbutton', { name: 'Množství' });
  // fill() pole nejdřív vyprázdní (výchozí hodnota 1) a pak vloží „3“.
  await mnozstvi.fill('3');
  await page.getByRole('button', { name: 'Přidat do košíku' }).click();

  // Synchronizační bod: počítadlo v hlavičce se změní až po odpovědi serveru.
  // Bez něj by se košík mohl načíst dřív, než server přidání zpracuje.
  await expect(page.getByTestId('cart-count')).toHaveText('3');

  await page.getByRole('link', { name: 'Košík' }).click();

  // Soft aserce: selhání se zapíše, ale test pokračuje. S bugem „kosik-soucet“
  // projde množství i „Položky (3)“, selže „zbývá 103 Kč“ a pak „Celkem“.
  // Chyba je tedy ve výpočtu ceny, ne v přidávání do košíku.
  await expect.soft(page.getByRole('spinbutton', { name: 'Množství' }), 'množství položky v košíku').toHaveValue('3');
  await expect.soft(page.getByText('Položky (3)')).toBeVisible();
  await expect.soft(page.getByText('Do dopravy zdarma zbývá 103 Kč')).toBeVisible();

  // Hlavní očekávaný výsledek jako běžná (ne soft) web-first aserce.
  // 3 × 299 = 897 Kč, to je pod 1 000 Kč, takže se přičte doprava 99 Kč.
  // Ve stránce je před „Kč“ nezlomitelná mezera. toHaveText s řetězcem bílé
  // znaky sjednotí, takže stačí obyčejná mezera.
  await expect(page.getByTestId('cart-total'), 'Celkem = 3 × 299 Kč + 99 Kč doprava').toHaveText('996 Kč');
});
