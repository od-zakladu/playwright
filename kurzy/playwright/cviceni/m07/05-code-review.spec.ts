/**
 * ============================================
 * Cvičení m07-c05 · Code review: testy přihlášení (volitelné)
 * ============================================
 * Lekce: M7 · Negativní scénáře a anti-patterny (m07-l03)
 *
 * SITUACE
 *   Do review přišla sada testů přihlášení s popiskem „všechno je zelené“.
 *   A opravdu: na zdravém e-shopu soubor projde. Jenže když vývojáři omylem
 *   rozbili zobrazování chybové hlášky (bug login-bez-hlasky), sada to
 *   nepoznala. Tvůj úkol: udělat review a testy opravit.
 *
 * SPECIFIKACE (co mají testy hlídat)
 *   - Správné údaje (tester / test123): uživatel je přesměrován na /,
 *     v hlavičce vidí „Ahoj, Test Analytik!“ a tlačítko „Odhlásit“.
 *   - Odhlášení: po kliknutí na „Odhlásit“ je v hlavičce znovu odkaz „Přihlásit“.
 *   - Špatné heslo: zobrazí se hláška (role „alert“) „Neplatné přihlašovací údaje“.
 *     Platí pro každé špatné heslo, včetně hesla lišícího se velikostí písmen.
 *   - Prázdný formulář: u polí se zobrazí „Vyplňte uživatelské jméno“
 *     a „Vyplňte heslo“.
 *
 * CO UDĚLAT
 *   1. Projdi soubor jako reviewer. Nad každý problém napiš komentář
 *      // AP: <název anti-patternu> – <proč to vadí>
 *      V souboru je jich přes deset (katalog je v lekci m07-l03, některé
 *      nálezy znáš z dřívějška).
 *   2. Testy přepiš tak, aby:
 *      - každý test byl nezávislý (šel spustit sám, v libovolném pořadí),
 *      - používaly user-facing lokátory a web-first aserce,
 *      - neobsahovaly pevné čekání, podmínky ani polykání chyb,
 *      - každý ověřoval výsledek viditelný uživateli.
 *   3. Ověř: na zdravém e-shopu vše projde, s bugem login-bez-hlasky aspoň
 *      jeden test spadne.
 *
 * JAK ZAČÍT
 *   Nejdřív soubor spusť (projde) a pak ho spusť s bugem – zase projde.
 *   U každého testu se zeptej: co by se muselo pokazit, aby spadl? Pokud
 *   odpověď zní „skoro nic“, test nic nehlídá. Zkus taky spustit jen test
 *   „odhlášení“ (-g "odhlášení") a podívej se, co se v něm doopravdy stalo.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m07/05-code-review.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="login-bez-hlasky"; npx playwright test cviceni/m07/05-code-review.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu; s bugem „Chybí chybová
 * hláška při špatném přihlášení“ musí aspoň jeden test spadnout.
 */
import { test, expect } from '@playwright/test';

let prihlaseno = false;

// Při ladění tu stálo test.only('přihlášení', …) a zůstalo to i v commitu.
// (Tady je to už jen komentář, aby .only neovlivnilo tvoje ostatní cvičení.)
// Proč je to problém?
test('přihlášení', async ({ page }) => {
  await page.goto('http://localhost:3000/login.html');
  await page.locator('//*[@id="username"]').fill('tester');
  await page.locator('#password').fill('test123');
  await page.locator('.btn-primary').click();
  await page.waitForTimeout(3000);
  prihlaseno = true;
});

test('odhlášení', async ({ page }) => {
  if (!prihlaseno) {
    return;
  }
  await page.goto('/');
  if (await page.locator('#logout-btn').isVisible()) {
    await page.locator('#logout-btn').click();
  }
  await page.waitForTimeout(2000);
  expect(await page.locator('#auth-section').textContent()).toContain('Přihlásit');
});

test('špatné heslo', async ({ page }) => {
  await page.goto('/login.html');
  await page.locator('#username').fill('tester');
  await page.locator('#password').fill('spatne');
  await page.locator('//*[@id="login-form"]/button').click();
  if (await page.locator('#login-alert').isVisible()) {
    await expect(page.locator('#login-error-message')).toHaveText('Neplatné přihlašovací údaje');
  }
});

test('různá špatná hesla', async ({ page }) => {
  await page.goto('/login.html');
  ['spatne', 'TEST123', 'test 123'].forEach(async (heslo) => {
    await page.locator('#username').fill('tester');
    await page.locator('#password').fill(heslo);
    await page.locator('.btn-primary').click();
    await expect(page).toHaveURL(/login/);
  });
  await page.waitForTimeout(2000);
});

test('prázdný formulář', async ({ page }) => {
  await page.goto('/login.html');
  await page.locator('.btn-primary').click();
  try {
    await expect(page.getByText('Vyplňte heslo')).toBeVisible({ timeout: 1000 });
  } catch (e) {
    console.log('Hláška se nezobrazila, ale to nevadí.');
  }
});
