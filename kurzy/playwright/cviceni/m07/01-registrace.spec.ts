/**
 * ============================================
 * Cvičení m07-c01 · Registrace podle test casu
 * ============================================
 * Lekce: M7 · Od test casu k automatizovanému testu (m07-l01)
 *
 * SITUACE
 *   V manuální regresní sadě je test case TC-REG-01 (v lekci jako tabulka).
 *   Prochází se před každým releasem. Převeď ho na automatizovaný test.
 *
 * ZADÁNÍ: TC-REG-01 · Registrace nového uživatele a první přihlášení
 *   Předpoklady: uživatel není přihlášený; uživatelské jméno v systému
 *   neexistuje.
 *   Kroky:
 *     1. Otevři /register.html.
 *     2. Vyplň Uživatelské jméno.
 *     3. Vyplň Email, Heslo a Potvrzení hesla.
 *     4. Zaškrtni „Souhlasím s obchodními podmínkami“.
 *     5. Klikni na „Zaregistrovat se“.
 *     6. V hlášce klikni na odkaz „přihlásit“.
 *     7. Přihlas se novým jménem a heslem.
 *   Očekávaný výsledek (bez mezikroků a vzhledu, celý test case je v lekci):
 *     - po kroku 5: hláška „Registrace úspěšná!“ a formulář zmizí,
 *     - po kroku 7: domovská stránka (/), v hlavičce „Ahoj, <jméno>!“
 *       a tlačítko „Odhlásit“.
 *
 * JAK ZAČÍT
 *   - TC si nejdřív projdi ručně v prohlížeči na http://localhost:3000.
 *   - Jméno musí být jiné při každém běhu i v každém workeru, například
 *     `novak${Date.now()}-${test.info().workerIndex}`.
 *   - Pole hledej přes getByLabel, hlášku po registraci přes roli alert.
 *   - Zmizení formuláře ověř na některém poli, ne na tlačítku.
 *   - Po splnění všech TODO smaž řádek s throw na konci testu.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m07/01-registrace.spec.ts
 *   Souběžně a opakovaně (musí projít pokaždé):
 *   npx playwright test cviceni/m07/01-registrace.spec.ts --repeat-each=5 --workers=4
 *   Jen testy s tagem (v PowerShellu tag v uvozovkách):
 *   npx playwright test cviceni/m07 --grep "@smoke"
 *
 * V učebnici ověř cvičení tlačítkem u zadání.
 */
import { test, expect } from '@playwright/test';

test.describe('Registrace', () => {
  // TODO 1: přidej testu tag @smoke a anotaci s ID test casu. Patří do objektu
  //         mezi název a funkci: { tag: '...', annotation: { type: '...', description: '...' } }
  // TODO 2: přepiš název tak, aby popisoval chování.
  test('test registrace', async ({ page }) => {
    // --- Arrange ---
    // TODO 3: připrav unikátní jméno a heslo (nejméně 6 znaků)
    // TODO 4: otevři stránku registrace

    // --- Act: kroky 2 až 5 ---
    // TODO 5: vyplň formulář, zaškrtni souhlas a odešli ho

    // --- Assert: výsledek kroku 5 ---
    // TODO 6: ověř hlášku a zmizení formuláře

    // --- Act: kroky 6 a 7 ---
    // TODO 7: přes odkaz v hlášce přejdi na přihlášení a přihlas se

    // --- Assert: výsledek kroku 7 ---
    // TODO 8: ověř adresu, pozdrav se jménem a tlačítko „Odhlásit“
    throw new Error('TODO: převeď TC-REG-01 a smaž tento řádek');
  });
});
