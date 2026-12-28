/**
 * ============================================
 * Vzorové řešení m04-c04 · Chybějící await
 * ============================================
 * Lekce: M4 · Async/await do hloubky (m04-l04)
 *
 * Chování ověřené na Playwrightu 1.65. U každého testu je popsáno, co se
 * dělo bez await a proč.
 */
import { test, expect, type Page } from '@playwright/test';

async function prihlasTestera(page: Page) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}

test('1) otevření přihlašovací stránky', async ({ page }) => {
  // Bez await: goto() jen odeslala pokyn a vrátila Promise. page.url() se ptala
  // hned, prohlížeč byl ještě na prázdné stránce („about:blank“).
  await page.goto('/login.html');
  expect(page.url()).toContain('/login.html');
  // Web-first varianta (M6): await expect(page).toHaveURL(/login/);
  // S ní by test prošel i bez await u goto, chyba by v kódu jen zůstala skrytá.
});

test('2) přihlášení: ověření pozdravu', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  // Bez await: funkce testu skončila, zatímco aserce čekala na pozdrav po
  // přesměrování. Playwright ji po testu ukončil („- Test ended.“ v Call logu).
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});

test('3) titulek domovské stránky', async ({ page }) => {
  await page.goto('/');
  // Bez await: toBe porovnávala Promise s textem („Received: Promise {}“).
  const titulek = await page.title();
  expect(titulek).toBe('QA E-Shop | Playwright Learning');
  // Web-first varianta: await expect(page).toHaveTitle('QA E-Shop | Playwright Learning');
});

test('4) nadpis domovské stránky', async ({ page }) => {
  await page.goto('/');
  // Bez await dostala toBeTruthy() objekt Promise, který je pravdivý vždy,
  // i s bugem nadpis-preklep. Minimální oprava patří dovnitř expect:
  //   expect(await lokátor.isVisible()).toBeTruthy();
  // isVisible() se ale podívá jen jednou. Web-first aserce čeká, opakuje a při
  // selhání ukáže skutečný text nadpisu.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vítejte v QA E-Shopu');
});

test('5) košík po přihlášení', async ({ page }) => {
  // Bez await: další goto přerušilo navigaci uvnitř funkce a hláška
  // („net::ERR_ABORTED“ u login.html) ukázala na řádek ve funkci, ne na tenhle.
  await prihlasTestera(page);
  await page.goto('/cart.html');
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});
