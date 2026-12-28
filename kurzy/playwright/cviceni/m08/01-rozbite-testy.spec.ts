/**
 * ============================================
 * Cvičení m08-c01 · Čtyři rozbité testy
 * ============================================
 * Lekce: M8 · Když test spadne: čtení chyb a HTML report (m08-l01)
 *
 * SITUACE
 *   Po nočním běhu jsou v reportu čtyři červené testy. Každý spadl z jiného
 *   důvodu. U každého zjisti PŘÍČINU, zařaď ji (aplikace / test / data /
 *   prostředí) a oprav to, co je potřeba.
 *
 * SPECIFIKACE E-SHOPU (to je „pravda“, podle které rozhoduješ)
 *   - Nepřihlášený návštěvník vidí v hlavičce možnost „Přihlásit“.
 *   - Po přihlášení účtem admin / admin123 vidí v hlavičce „Ahoj, Administrátor!“.
 *   - Počítadlo košíku v hlavičce ukazuje celkový počet KUSŮ v košíku.
 *   - Po přidání do košíku se objeví hláška „<název produktu> přidán do košíku“.
 *   - Doprava stojí 99 Kč, při ceně zboží od 1 000 Kč je zdarma.
 *     „Celkem“ v košíku = zboží + doprava. Bug Mug stojí 299 Kč.
 *
 * CO UDĚLAT
 *   1. Spusť soubor a u každého testu si přečti CELOU chybovou hlášku
 *      (typ chyby, Expected/Received, Call log, řádek). Otevři i HTML report:
 *      npx playwright show-report
 *   2. Nad každý test napiš komentář s diagnózou podle vzoru:
 *      // DIAGNÓZA: <aplikace | test | data | prostředí> / <co přesně> / <podle čeho to poznáš>
 *   3. Oprav. Měň jen to, co je opravdu špatně. Očekávané hodnoty ber
 *      ze specifikace výše, ne z toho, co zrovna ukazuje aplikace.
 *   4. Po opravě musí všechny čtyři testy projít. Pak soubor spusť s bugem
 *      kosik-pocitadlo: spadnout má přesně jeden test. Odhadni předem který.
 *
 * JAK ZAČÍT
 *   Testy nejdřív neopravuj naslepo: nejdřív „co přesně se stalo“, pak „proč“.
 *   Všímej si i toho, JAK DLOUHO test běžel, než spadl (číslo v závorce za
 *   názvem testu).
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m08/01-rozbite-testy.spec.ts
 *   jeden test podle názvu: přidej  -g "počítadlo"
 *   s bugem:
 *   $env:ESHOP_BUG="kosik-pocitadlo"; npx playwright test cviceni/m08/01-rozbite-testy.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: všechny testy projdou na zdravém e-shopu a s bugem
 * „Počítadlo košíku počítá druhy, ne kusy“ aspoň jeden spadne.
 */
import { test, expect, type Page } from '@playwright/test';

/** Přihlásí účet admin a počká, až je přihlášení vidět v hlavičce. */
async function prihlas(page: Page) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('admin');
  await page.getByLabel('Heslo').fill('admin123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
}

test.describe('Hlavička a košík', () => {
  // TODO: DIAGNÓZA
  test('nepřihlášený návštěvník vidí v hlavičce možnost přihlášení', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('button', { name: 'Přihlásit' })).toBeVisible();
  });

  // TODO: DIAGNÓZA
  test('po přihlášení vidí uživatel v hlavičce pozdrav se svým jménem', async ({ page }) => {
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('admin');
    await page.getByLabel('Heslo').fill('admin123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();

    expect(page.getByText('Ahoj, Administrátor!')).toBeVisible();
  });

  // TODO: DIAGNÓZA
  test('počítadlo košíku sčítá kusy, ne druhy zboží', async ({ page }) => {
    await prihlas(page);
    await page.goto('/products.html');

    // Bug Mug přidáme dvakrát: 1 druh zboží, 2 kusy.
    await page.getByRole('button', { name: 'Do košíku' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
    await page.getByRole('button', { name: 'Do košíku' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('2');
  });

  // TODO: DIAGNÓZA
  test('košík spočítá celkovou cenu za 3 hrnky', async ({ page }) => {
    await prihlas(page);
    await page.goto('/product.html?id=6');
    await page.getByTestId('product-quantity').fill('3');
    await page.getByRole('button', { name: 'Přidat do košíku' }).click();
    await expect(page.getByText('Bug Mug přidán do košíku')).toBeVisible();

    await page.getByRole('link', { name: 'Košík' }).click();

    await expect(page.getByTestId('cart-total')).toHaveText('897 Kč');
  });
});
