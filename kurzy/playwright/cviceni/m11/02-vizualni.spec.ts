/**
 * ============================================
 * Cvičení m11-c02 · Vizuální kontrola karty a formuláře
 * ============================================
 * Lekce: M11 · Vizuální testy (m11-l02)
 *
 * SITUACE
 *   Frontend chystá refaktoring CSS (přejmenování tříd) a slibuje, že se
 *   vzhled nezmění. To jde ověřit automaticky.
 *
 * ZADÁNÍ (mini test case)
 *   Předpoklad: běží e-shop, nikdo není přihlášený.
 *   Test 1: na /products.html porovnej kartu produktu „Bug Mug“ s baseline
 *           karta-bug-mug.png. Na snímku musí být i obrázek.
 *   Test 2: na /login.html porovnej prázdný přihlašovací formulář
 *           (id="login-form") s baseline prihlasovaci-formular.png.
 *
 * JAK ZAČÍT
 *   Doplň TODO a smaž řádky s throw.
 *
 * BASELINE MUSÍ EXISTOVAT PŘED OVĚŘENÍM
 *   1. První spuštění: oba testy selžou s „A snapshot doesn't exist …,
 *      writing actual.“ Snímky se uloží do složky
 *      02-vizualni.spec.ts-snapshots/ vedle tohoto souboru.
 *   2. Otevři obě PNG a zkontroluj, že je na nich to, co má test hlídat.
 *   3. Druhé spuštění musí projít.
 *   4. Potom klikni v učebnici na ověření. Spouští test bez
 *      --update-snapshots, i s bugem refaktor-css. Vzhled se nemění,
 *      takže test musí zůstat zelený.
 *   5. Složku se snímky commitni spolu s testem.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m11/02-vizualni.spec.ts --project=chromium
 */
import { test, expect } from '@playwright/test';

// Tag @vizualni nech tady: snímky platí jen pro systém, kde vznikly,
// a CI na Linuxu je podle tagu vynechá (M12).
test.describe('Vizuální kontrola', { tag: '@vizualni' }, () => {
  test('produktová karta Bug Mug vypadá jako v baseline', async ({ page }) => {
    await page.goto('/products.html');

    // TODO 1: Lokátor karty „Bug Mug“ (data-testid product-card a filtr
    //         textem, ne podle pořadí).

    // TODO 2: Počkej, až je obrázek na kartě stažený.

    // TODO 3: Porovnej snímek karty s 'karta-bug-mug.png'.

    throw new Error('TODO: doplň snímek karty a tento řádek smaž');
  });

  test('prázdný přihlašovací formulář vypadá jako v baseline', async ({ page }) => {
    await page.goto('/login.html');

    // TODO 4: Porovnej snímek formuláře (id="login-form") s
    //         'prihlasovaci-formular.png'. Proč tu nejde getByRole('form')?

    throw new Error('TODO: doplň snímek formuláře a tento řádek smaž');
  });
});
