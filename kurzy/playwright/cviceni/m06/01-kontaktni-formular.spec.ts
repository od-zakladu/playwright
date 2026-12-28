/**
 * ============================================
 * Cvičení m06-c01 · Kontaktní formulář
 * ============================================
 * Lekce: M6 · Akce: jak Playwright kliká a píše (m06-l01)
 *
 * SITUACE
 *   Kontaktní formulář (/contact.html) má pravidlo: zpráva musí mít
 *   alespoň 10 znaků. V minulém sprintu se validace rozbila a na produkci
 *   chodily zprávy typu „ok“. Napiš testy, které tohle pravidlo hlídají –
 *   včetně hraniční hodnoty.
 *
 * SPECIFIKACE
 *   - Povinná pole: Jméno (min. 2 znaky), Email, Předmět, Zpráva (min. 10
 *     znaků), souhlas se zpracováním osobních údajů.
 *   - Po úspěšném odeslání formulář zmizí a zobrazí se „Zpráva odeslána!“
 *     s číslem tiketu („Číslo tiketu: TKT-…“).
 *   - Je-li zpráva kratší než 10 znaků, u pole se zobrazí
 *     „Zpráva musí mít alespoň 10 znaků“ a nic se neodešle.
 *
 * ZADÁNÍ (dva mini test casy – hraniční hodnoty 10 a 9 znaků)
 *   TC1 Zpráva s přesně 10 znaky projde
 *     Kroky: vyplň Jméno, Email, vyber Předmět „Dotaz k produktu“,
 *     Zpráva = „Dobrý den!“ (přesně 10 znaků), zaškrtni souhlas, klikni
 *     „Odeslat zprávu“.
 *     Očekávaný výsledek: „Zpráva odeslána!“ je vidět, text „Číslo tiketu: TKT-“
 *     je vidět, tlačítko „Odeslat zprávu“ už vidět není.
 *   TC2 Zpráva s 9 znaky neprojde
 *     Kroky: totéž, ale Zpráva = „Dobrý den“ (9 znaků).
 *     Očekávaný výsledek: hláška „Zpráva musí mít alespoň 10 znaků“ je vidět,
 *     tlačítko si nechá text „Odeslat zprávu“ (při odesílání se mění na
 *     „Odesílání...“) a „Zpráva odeslána!“ vidět není.
 *
 * JAK ZAČÍT
 *   - Akce: fill (textová pole), selectOption (seznam Předmět), check (checkbox),
 *     click (tlačítko). Žádné čekání navíc nepotřebuješ – proč, je v lekci.
 *   - Lokátory user-facing (M5). Popisky polí mají na konci hvězdičku
 *     („Jméno *“) – getByLabel('Jméno') je najde, protože hledá podřetězec.
 *   - Negativní test bez kontroly, že se formulář NEODESLAL, je poloviční.
 *     Samotné toBeHidden() na úspěch projde hned po kliknutí, proto ověř
 *     i to, co po odmítnutí na stránce zůstává vidět.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m06/01-kontaktni-formular.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="kontakt-kratka-zprava"; npx playwright test cviceni/m06/01-kontaktni-formular.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu; s bugem „Kontaktní formulář
 * přijme příliš krátkou zprávu“ musí aspoň jeden test spadnout.
 */
import { test, expect } from '@playwright/test';

test.describe('Kontaktní formulář', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact.html');
  });

  test('zpráva s přesně 10 znaky se odešle', async ({ page }) => {
    // TODO: vyplň Jméno a Email

    // TODO: v seznamu Předmět vyber „Dotaz k produktu“

    // TODO: do pole Zpráva napiš „Dobrý den!“ (10 znaků)

    // TODO: zaškrtni souhlas se zpracováním osobních údajů

    // TODO: klikni na „Odeslat zprávu“

    // Tahle aserce je hotová.
    await expect(page.getByText('Zpráva odeslána!')).toBeVisible();

    // TODO: ověř číslo tiketu a že tlačítko „Odeslat zprávu“ zmizelo
  });

  test('zpráva s 9 znaky se neodešle', async ({ page }) => {
    // TODO: vyplň formulář stejně, jen Zpráva = „Dobrý den“ (9 znaků)

    // TODO: klikni na „Odeslat zprávu“

    // TODO: ověř chybovou hlášku u pole Zpráva

    // TODO: ověř, že tlačítko „Odeslat zprávu“ je pořád vidět

    // TODO: ověř, že „Zpráva odeslána!“ vidět NENÍ
  });
});
