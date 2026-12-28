/**
 * ============================================
 * Vzorové řešení m06-c01 · Kontaktní formulář
 * ============================================
 * Lekce: M6 · Akce: jak Playwright kliká a píše (m06-l01)
 *
 * Spuštění:
 *   npx playwright test reseni/m06/01-kontaktni-formular.spec.ts
 *   $env:ESHOP_BUG="kontakt-kratka-zprava"; npx playwright test reseni/m06/01-kontaktni-formular.spec.ts
 */
import { test, expect, type Page } from '@playwright/test';

/**
 * Vyplní kontaktní formulář platnými údaji a zadanou zprávou.
 * Oba testy se liší jen zprávou – zbytek je předpoklad, ne předmět testu,
 * proto je v pomocné funkci (M4 · Funkce).
 */
async function vyplnFormular(page: Page, zprava: string) {
  // fill = nastaví hodnotu celou najednou (a vyvolá událost input).
  // Před fill Playwright ověří, že je pole vidět, povolené, editovatelné
  // a není inert – proto žádné čekání předem.
  await page.getByLabel('Jméno').fill('Test Analytik');
  await page.getByLabel('Email').fill('test@example.com');

  // selectOption přijme hodnotu (value="product") i viditelný text volby.
  // Viditelný text je user-facing – value by byla vazba na implementaci.
  await page.getByLabel('Předmět').selectOption('Dotaz k produktu');

  await page.getByLabel('Zpráva').fill(zprava);

  // check() místo click(): check je idempotentní (zaškrtnuté nechá
  // zaškrtnuté) a po akci ověří, že checkbox opravdu zaškrtnutý je.
  await page.getByLabel('Souhlasím se zpracováním osobních údajů').check();
}

test.describe('Kontaktní formulář', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact.html');
  });

  test('zpráva s přesně 10 znaky se odešle', async ({ page }) => {
    // „Dobrý den!“ = 10 znaků (ý je jeden znak, mezera a vykřičník se počítají).
    // Hraniční hodnota: nejkratší zpráva, která má projít.
    await vyplnFormular(page, 'Dobrý den!');
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();

    // Výsledek viditelný uživateli: potvrzení a číslo tiketu (to je důkaz,
    // že odpověď opravdu přišla ze serveru, ne jen že se skryl formulář).
    await expect(page.getByText('Zpráva odeslána!')).toBeVisible();
    await expect(page.getByText(/Číslo tiketu: TKT-\d+/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Odeslat zprávu' })).toBeHidden();
  });

  test('zpráva s 9 znaky se neodešle', async ({ page }) => {
    // Hraniční hodnota o jedna pod limitem – nejpravděpodobnější místo chyby
    // (< vs <=). S bugem „kontakt-kratka-zprava“ formulář zprávu přijme.
    await vyplnFormular(page, 'Dobrý den');
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();

    await expect(page.getByText('Zpráva musí mít alespoň 10 znaků')).toBeVisible();
    // Druhá polovina negativního testu: nic se neodeslalo. Při odesílání by
    // tlačítko hned po kliknutí změnilo text na „Odesílání...“ a po úspěchu
    // by zmizelo s celým formulářem. Tlačítko s původním textem proto
    // dokazuje, že se zpráva neodeslala.
    await expect(page.getByRole('button', { name: 'Odeslat zprávu' })).toBeVisible();
    // toBeHidden() projde hned, i když odpověď serveru teprve přijde.
    // Samo o sobě by nic nedokázalo, tady jen doplňuje předchozí ověření.
    await expect(page.getByText('Zpráva odeslána!')).toBeHidden();
  });
});
