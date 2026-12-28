/**
 * ============================================
 * Vzorové řešení m07-c05 · Code review: testy přihlášení
 * ============================================
 * Lekce: M7 · Negativní scénáře a anti-patterny (m07-l03)
 *
 * NÁLEZY Z REVIEW (původní soubor → co bylo špatně)
 *   AP 1  test.only v commitu (v kostře zůstal jako komentář) – lokálně by se
 *         v celém běhu spustil jen tenhle test a ostatní by se tiše přeskočily;
 *         na CI by běh spadl (forbidOnly). Lokálně žádná chyba – proto je to zrádné.
 *   AP 2  Absolutní URL 'http://localhost:3000/...' – obchází baseURL z configu;
 *         při spuštění proti jinému prostředí by test mířil jinam.
 *   AP 3  XPath z DevTools (//*[@id="login-form"]/button) – vázaný na strukturu DOM.
 *   AP 4  Lokátory přes id a CSS třídy (#password, .btn-primary) – testují
 *         implementaci, ne to, co vidí uživatel. Přejmenování třídy (bug
 *         refaktor-css) by test rozbilo, přestože uživatel nic nepozná.
 *   AP 5  waitForTimeout – pevné čekání: zbytečně pomalé, a přesto nespolehlivé.
 *   AP 6  Test „přihlášení“ nemá žádnou aserci – projde, i kdyby přihlášení nefungovalo.
 *   AP 7  Sdílená proměnná prihlaseno + závislost testu „odhlášení“ na jiném
 *         testu. Navíc mylný předpoklad: přihlášení se mezi testy nepřenáší
 *         (každý test má nový browser context bez cookies).
 *   AP 8  if (!prihlaseno) return a if (isVisible) click – test, který se tiše
 *         „vypne“ nebo přeskočí krok, o kterém je, a vypadá jako zelený.
 *   AP 9  expect(await ...textContent()).toContain(...) – jednorázové čtení
 *         místo web-first aserce, navíc přes vnitřní id #auth-section.
 *   AP 10 if (await ...isVisible()) – isVisible() nečeká; hláška obvykle ještě
 *         není vykreslená, podmínka je false a aserce uvnitř se přeskočí. Když
 *         se hláška neukáže nikdy (bug login-bez-hlasky), test projde vždy.
 *   AP 11 forEach s async callbackem – forEach na nic nečeká, test skončí dřív,
 *         než iterace doběhnou („Test ended.“); tři pokusy se navíc míchají
 *         na jedné stránce. waitForTimeout(2000) za smyčkou ten závod jen
 *         maskuje („občas to padalo, tak jsem tam dal čekání“) – dvě chyby
 *         místo jedné.
 *   AP 12 try/catch polykající chybu – aserce, která nemůže selhat, nic neověřuje.
 *   AP 13 Slabý negativní test: „různá špatná hesla“ ověřují jen toHaveURL(/login/).
 *         Ta je splněná okamžitě (i kdyby aplikace za vteřinu přesměrovala)
 *         a hlášku vůbec nekontroluje – chybí pozitivní důkaz odmítnutí.
 *
 * Spuštění: npx playwright test reseni/m07/05-code-review.spec.ts
 */
import { test, expect, type Page } from '@playwright/test';

/**
 * Vyplní a odešle přihlašovací formulář. Výsledek (úspěch / hláška) záměrně
 * neověřuje – to dělá každý test sám, protože pro správné a špatné údaje
 * očekáváme něco jiného.
 */
async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}

const SPATNA_HESLA = [
  { popis: 'úplně jiné heslo', heslo: 'spatne' },
  { popis: 'jiná velikost písmen', heslo: 'TEST123' },
  { popis: 'heslo s mezerou navíc', heslo: 'test 123' },
];

test.describe('Přihlášení', () => {
  test('správné údaje přihlásí uživatele a přesměrují ho na domovskou stránku', async ({ page }) => {
    await prihlas(page, 'tester', 'test123');

    // Web-first aserce čekají samy – i na přesměrování po 1 s. Žádný waitForTimeout.
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
  });

  test('odhlášení vrátí uživatele do nepřihlášeného stavu', async ({ page }) => {
    // Test si přihlášení zajistí SÁM – nezávisí na jiném testu.
    await prihlas(page, 'tester', 'test123');
    await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();

    await page.getByRole('button', { name: 'Odhlásit' }).click();

    // Po odhlášení e-shop za 1 s načte domovskou stránku znovu – aserce počká.
    await expect(page.getByRole('link', { name: 'Přihlásit' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeHidden();
  });

  // Místo forEach uvnitř jednoho testu: samostatný test pro každé heslo.
  // Každý má čistou stránku a vlastní výsledek v reportu.
  for (const { popis, heslo } of SPATNA_HESLA) {
    test(`špatné heslo (${popis}) zobrazí chybovou hlášku`, async ({ page }) => {
      await prihlas(page, 'tester', heslo);

      // Bez podmínky: hláška se zobrazit MUSÍ. Když se nezobrazí, test spadne –
      // přesně to chceme při bugu login-bez-hlasky.
      await expect(page.getByRole('alert')).toHaveText('Neplatné přihlašovací údaje');
    });
  }

  test('prázdný formulář zobrazí chyby u obou polí', async ({ page }) => {
    await page.goto('/login.html');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();

    // Bez try/catch: když se hláška nezobrazí, je to chyba a test má spadnout.
    await expect(page.getByText('Vyplňte uživatelské jméno')).toBeVisible();
    await expect(page.getByText('Vyplňte heslo')).toBeVisible();
  });
});
