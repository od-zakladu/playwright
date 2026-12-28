/**
 * ============================================
 * Cvičení m07-c03 · Negativní testy přihlášení
 * ============================================
 * Lekce: M7 · Negativní scénáře a anti-patterny (m07-l03)
 *
 * SITUACE
 *   Bezpečnostní audit chce mít jistotu, že se do e-shopu nedostane nikdo
 *   s neplatnými údaji – a že se to po každém releasu ověří automaticky.
 *
 * SPECIFIKACE
 *   - Účty: tester / test123 (a další, viz stránka přihlášení).
 *   - Heslo rozlišuje velká a malá písmena.
 *   - Neplatné jméno nebo heslo: zobrazí se hláška (role „alert“) s textem
 *     „Neplatné přihlašovací údaje“, uživatel zůstane na /login.html
 *     a NENÍ přihlášený.
 *   - Prázdné pole: u pole se zobrazí „Vyplňte uživatelské jméno“ /
 *     „Vyplňte heslo“, formulář se neodešle.
 *
 * ZADÁNÍ
 *   TC-LOG-N01 Neplatné přihlašovací údaje (třída ekvivalence se třemi zástupci)
 *     Data: (tester, špatné heslo), (tester, TEST123 – jiná velikost písmen),
 *           (neexistující uživatel, test123)
 *     Kroky: vyplň jméno a heslo, klikni „Přihlásit se“.
 *     Očekávaný výsledek: hláška „Neplatné přihlašovací údaje“, URL zůstane
 *     /login.html, na domovské stránce je pak vidět „Přihlásit“, ne „Odhlásit“.
 *   TC-LOG-N02 Prázdný formulář
 *     Kroky: klikni „Přihlásit se“ bez vyplnění.
 *     Očekávaný výsledek: u obou polí chybová hláška, kurzor v poli
 *     Uživatelské jméno, žádná hláška „Neplatné přihlašovací údaje“.
 *
 * JAK ZAČÍT
 *   - TC-LOG-N01 napiš jako parametrizovaný test (m07-l02): pole objektů +
 *     for...of. Jeden zástupce třídy = jeden test.
 *   - POŘADÍ ASERCÍ je u negativních testů zásadní. Nejdřív pozitivní důkaz,
 *     že aplikace odmítla (hláška), teprve potom „nic se nezměnilo“ (URL).
 *     Aserce na nepřítomnost nebo „pořád stejnou URL“ projde OKAMŽITĚ –
 *     i u rozbité aplikace, která za vteřinu přesměruje. Proč, je v lekci.
 *   - „Není přihlášený“ ověř tam, kde se to projeví: na domovské stránce
 *     (/) je v hlavičce odkaz „Přihlásit“ (je to odkaz, ne tlačítko).
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m07/03-prihlaseni-negativni.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="login-libovolne-heslo"; npx playwright test cviceni/m07/03-prihlaseni-negativni.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu; s bugem „Přihlášení
 * s libovolným heslem“ musí aspoň jeden test spadnout.
 */
import { test, expect } from '@playwright/test';

// TODO 1: Připrav pole testovacích dat pro TC-LOG-N01 (popis, jmeno, heslo).

test.describe('Přihlášení – negativní scénáře', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login.html');
  });

  // TODO 2: Z tohoto testu udělej parametrizovaný test pro všechna data z TODO 1.
  test('neplatné údaje – uživatel zůstane nepřihlášený', async ({ page }) => {
    // TODO: vyplň jméno a heslo, klikni „Přihlásit se“

    // TODO: ověř hlášku „Neplatné přihlašovací údaje“ (role alert)

    // TODO: ověř, že URL zůstala /login.html

    // TODO: přejdi na / a ověř, že je vidět odkaz „Přihlásit“ a není vidět tlačítko „Odhlásit“

    // Až test dopíšeš, tenhle řádek smaž.
    throw new Error('TODO: doplň kroky a aserce negativního testu');
  });

  test('prázdný formulář – chyby u polí a nic se neodešle', async ({ page }) => {
    // TODO: klikni „Přihlásit se“ bez vyplnění

    // TODO: ověř obě chybové hlášky u polí

    // TODO: ověř, že je kurzor (fokus) v poli Uživatelské jméno
    //       a že hláška „Neplatné přihlašovací údaje“ vidět není

    // Až test dopíšeš, tenhle řádek smaž.
    throw new Error('TODO: doplň test prázdného formuláře');
  });
});
