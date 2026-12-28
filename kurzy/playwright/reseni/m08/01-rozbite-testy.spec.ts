/**
 * ============================================
 * Vzorové řešení m08-c01 · Čtyři rozbité testy
 * ============================================
 * Lekce: M8 · Když test spadne: čtení chyb a HTML report (m08-l01)
 *
 * Spuštění: npx playwright test reseni/m08/01-rozbite-testy.spec.ts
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
  // DIAGNÓZA: chyba v testu, špatná role v lokátoru.
  // Signál: „element(s) not found“ po 5 s a v Call logu jen „waiting for“, tedy
  // lokátor nenašel nic ani jednou. Na snímku přitom „Přihlásit“ je vidět.
  // V HTML je to <a>, odkaz se vzhledem tlačítka. Role se řídí sémantikou.
  test('nepřihlášený návštěvník vidí v hlavičce možnost přihlášení', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('link', { name: 'Přihlásit' })).toBeVisible();
  });

  // DIAGNÓZA: chyba v testu, chybějící await před expect.
  // Signál: test spadl za zlomek času předchozích, v hlášce není řádek
  // „Timeout“ a Call log končí „Test ended.“. Aserce teprve začala čekat,
  // když test skončil, a pozdrav se ukazuje až po přesměrování.
  test('po přihlášení vidí uživatel v hlavičce pozdrav se svým jménem', async ({ page }) => {
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('admin');
    await page.getByLabel('Heslo').fill('admin123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();

    await expect(page.getByText('Ahoj, Administrátor!')).toBeVisible();
  });

  // DIAGNÓZA: chyba v testu, nejednoznačný lokátor (strict mode violation).
  // Signál: „resolved to 8 elements“. Viditelný text tlačítek je „Do košíku“,
  // přístupné jméno je ale „Přidat <název> do košíku“ a „Do košíku“ je
  // podřetězec všech osmi. Správné jméno nabízí i „aka“ u šestého prvku.
  //
  // Tenhle test chytá bug kosik-pocitadlo: po druhém přidání ukáže počítadlo
  // 1 (jeden druh zboží) místo 2.
  test('počítadlo košíku sčítá kusy, ne druhy zboží', async ({ page }) => {
    await prihlas(page);
    await page.goto('/products.html');
    const pridatHrnek = page.getByRole('button', { name: 'Přidat Bug Mug do košíku' });

    // Bug Mug přidáme dvakrát: 1 druh zboží, 2 kusy.
    await pridatHrnek.click();
    // Mezi kliknutími počkáme na výsledek prvního, jinak by se dva požadavky
    // na server mohly předběhnout a počítadlo by ukázalo starší hodnotu.
    await expect(page.getByTestId('cart-count')).toHaveText('1');
    await pridatHrnek.click();
    await expect(page.getByTestId('cart-count')).toHaveText('2');
  });

  // DIAGNÓZA: chyba v testu, špatné očekávání (chybí doprava).
  // Signál: Expected "897 Kč", Received "996 Kč" a v Call logu stále stejná
  // hodnota. Kdo má pravdu, rozhodne specifikace: 3 × 299 = 897 Kč je pod
  // 1 000 Kč, takže se přičte doprava 99 Kč. Aplikace počítá správně.
  test('košík spočítá celkovou cenu za 3 hrnky', async ({ page }) => {
    await prihlas(page);
    await page.goto('/product.html?id=6');
    await page.getByTestId('product-quantity').fill('3');
    await page.getByRole('button', { name: 'Přidat do košíku' }).click();
    // Čekáme na hlášku, ne na počítadlo: počet kusů hlídá jiný test a tenhle
    // ověřuje jen cenu. Jeden bug tak shodí jeden test.
    await expect(page.getByText('Bug Mug přidán do košíku')).toBeVisible();

    await page.getByRole('link', { name: 'Košík' }).click();

    // 897 Kč zboží + 99 Kč doprava
    await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');
  });
});
