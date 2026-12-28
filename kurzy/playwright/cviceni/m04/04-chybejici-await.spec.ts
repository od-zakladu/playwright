/**
 * ============================================
 * Cvičení m04-c04 · Chybějící await
 * ============================================
 * Lekce: M4 · Async/await do hloubky (m04-l04)
 *
 * V pěti testech chybí await. Každý test ukazuje jiný důsledek té samé chyby:
 *   1. další řádek běží dřív, než prohlížeč něco udělal,
 *   2. test skončí, zatímco aserce ještě běží,
 *   3. místo hodnoty se porovnává Promise,
 *   4. aserce nic neověří a test je zelený vždycky,
 *   5. vlastní funkce běží dál, zatímco test už dělá další krok.
 *
 * ZADÁNÍ
 *   Předpoklady: e-shop běží (Playwright ho případně spustí sám).
 *   Kroky:
 *     1. Spusť soubor a u každého červeného testu si PŘEČTI hlášku, než
 *        začneš opravovat. Zkus z ní odvodit, co se stalo.
 *     2. Doplň chybějící await. Nic jiného neměň, jen v testu 4 smíš přepsat
 *        aserci na lepší (viz TODO). Funkci prihlasTestera neupravuj.
 *     3. Až budou všechny testy zelené, ověř cvičení v učebnici. Ta spustí
 *        testy ještě s bugem „nadpis-preklep“ (překlep v nadpisu domovské
 *        stránky) a aspoň jeden test ho musí chytit.
 *   Očekávaný výsledek: 5 zelených testů na zdravém e-shopu, s bugem aspoň
 *   jeden červený.
 *
 * Pozor na past: test 4 je zelený už teď. To neznamená, že je v pořádku.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m04/04-chybejici-await.spec.ts
 *   s bugem (PowerShell):
 *     $env:ESHOP_BUG="nadpis-preklep"; npx playwright test cviceni/m04/04-chybejici-await.spec.ts
 *     Remove-Item Env:ESHOP_BUG
 */
import { test, expect, type Page } from '@playwright/test';

// Přihlásí testera a skončí až ve chvíli, kdy je v hlavičce vidět pozdrav,
// tedy když je přihlášení opravdu hotové. Uvnitř funkce nic nechybí.
async function prihlasTestera(page: Page) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}

test('1) otevření přihlašovací stránky', async ({ page }) => {
  // TODO: Chybí await. Co říká v hlášce „Received string“? Kde prohlížeč byl?
  page.goto('/login.html');
  expect(page.url()).toContain('/login.html');
});

test('2) přihlášení: ověření pozdravu', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  // TODO: Chybí await. Všimni si v hlášce posledního řádku Call logu.
  expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});

test('3) titulek domovské stránky', async ({ page }) => {
  await page.goto('/');
  // TODO: Chybí await. Co je v hlášce u „Received“?
  const titulek = page.title();
  expect(titulek).toBe('QA E-Shop | Playwright Learning');
});

test('4) nadpis domovské stránky', async ({ page }) => {
  await page.goto('/');
  // TODO: Chybí await, a test přesto prochází. Proč? (Co je „truthy“ hodnota?)
  //       Minimální oprava: doplnit await na správné místo (přemýšlej, na které).
  //       Lepší oprava: nahradit řádek web-first asercí, která čeká a opakuje:
  //       await expect(lokátor).toHaveText('…')
  expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' }).isVisible()).toBeTruthy();
});

test('5) košík po přihlášení', async ({ page }) => {
  // TODO: Chybí await. Na který řádek ukazuje hláška a na kterém je chyba?
  //       Test vypíše dvě chyby. Rozhoduje ta první, další je jen její následek.
  prihlasTestera(page);
  await page.goto('/cart.html');
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});
