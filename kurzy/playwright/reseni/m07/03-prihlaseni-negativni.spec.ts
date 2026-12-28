/**
 * ============================================
 * Vzorové řešení m07-c03 · Negativní testy přihlášení
 * ============================================
 * Lekce: M7 · Negativní scénáře a anti-patterny (m07-l03)
 *
 * Spuštění: npx playwright test reseni/m07/03-prihlaseni-negativni.spec.ts
 */
import { test, expect } from '@playwright/test';

// Třída ekvivalence „neplatné přihlašovací údaje“ a její zástupci.
// Každý zástupce ověřuje jinou podmínku na serveru:
//   - existující jméno + úplně jiné heslo,
//   - existující jméno + heslo lišící se jen velikostí písmen (citlivost na velikost),
//   - neexistující jméno (jiná větev kódu: uživatel se vůbec nenajde).
const NEPLATNE_UDAJE = [
  { popis: 'špatné heslo', jmeno: 'tester', heslo: 'spatneheslo' },
  { popis: 'heslo s jinou velikostí písmen', jmeno: 'tester', heslo: 'TEST123' },
  { popis: 'neexistující uživatel', jmeno: 'neexistujici', heslo: 'test123' },
];

test.describe('Přihlášení – negativní scénáře', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login.html');
  });

  for (const udaje of NEPLATNE_UDAJE) {
    test(`${udaje.popis} – zobrazí se hláška a uživatel zůstane nepřihlášený`, async ({ page }) => {
      await page.getByLabel('Uživatelské jméno').fill(udaje.jmeno);
      await page.getByLabel('Heslo').fill(udaje.heslo);
      await page.getByRole('button', { name: 'Přihlásit se' }).click();

      // 1) Pozitivní důkaz odmítnutí – MUSÍ být první. Tahle aserce čeká,
      //    dokud se hláška neobjeví; když aplikace uživatele pustí dovnitř
      //    (bug login-libovolne-heslo), hláška se neobjeví nikdy a test spadne.
      await expect(page.getByRole('alert')).toHaveText('Neplatné přihlašovací údaje');

      // 2) „Nic se nezměnilo“ – samotná by byla slabá (projde okamžitě, i když
      //    by aplikace za vteřinu přesměrovala). Po kroku 1 už má smysl.
      await expect(page).toHaveURL(/\/login\.html$/);

      // 3) Stav na serveru: session nevznikla. Ověřujeme tam, kde se to
      //    uživateli projeví – v hlavičce domovské stránky.
      await page.goto('/');
      await expect(page.getByRole('link', { name: 'Přihlásit' })).toBeVisible();
      // Až když je hlavička vykreslená (odkaz „Přihlásit“ je vidět), má
      // kontrola nepřítomnosti „Odhlásit“ vypovídací hodnotu.
      await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeHidden();
    });
  }

  test('prázdný formulář – chyby u polí a nic se neodešle', async ({ page }) => {
    await page.getByRole('button', { name: 'Přihlásit se' }).click();

    await expect(page.getByText('Vyplňte uživatelské jméno')).toBeVisible();
    await expect(page.getByText('Vyplňte heslo')).toBeVisible();
    // Aplikace přesune fokus na první chybné pole – i to je chování pro uživatele.
    await expect(page.getByLabel('Uživatelské jméno')).toBeFocused();
    // Hláška ze serveru vidět není – formulář zastavila klientská validace.
    // Kontrola nepřítomnosti je až na konci: po předchozích asercích víme,
    // že validace proběhla, takže tahle kontrola neprojde jen proto, že
    // „ještě nic nestihlo proběhnout“.
    await expect(page.getByRole('alert')).toBeHidden();
  });
});
