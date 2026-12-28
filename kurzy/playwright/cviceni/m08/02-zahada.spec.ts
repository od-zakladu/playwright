/**
 * ============================================
 * Cvičení m08-c02 · Záhada prázdného košíku
 * ============================================
 * Lekce: M8 · Trace Viewer a krokování (m08-l02)
 *
 * SITUACE
 *   Test nákupu od kolegy padá a jeho autor je přesvědčený, že chyba je v
 *   e-shopu: „Po přidání do košíku se počítadlo vůbec nezmění. Zakládám bug.“
 *   Než ho založí, chce druhý názor. Hláška je matoucí: tvrdí, že počítadlo
 *   neexistuje, a přitom v Call logu je vidět, že ho Playwright několikrát
 *   našel.
 *
 * SPECIFIKACE
 *   - Účet: student. Testovací účty a hesla vypisuje přihlašovací stránka.
 *   - Po přihlášení ukazuje hlavička „Ahoj, Studentka!“.
 *   - Bug Mug stojí 299 Kč. Doprava 99 Kč, od 1 000 Kč za zboží zdarma.
 *   - Po přidání do košíku ukazuje počítadlo v hlavičce celkový počet kusů.
 *
 * CO UDĚLAT
 *   1. Spusť test a přečti si hlášku. Zformuluj, co je na ní divné.
 *   2. Kód zatím podrobně nečti. Otevři trace (HTML report, u testu část
 *      Traces, nebo npx playwright show-trace <cesta k trace.zip>) a projdi ho
 *      od první akce: snapshoty Before a After, záložky Network a Console.
 *   3. Najdi první krok, po kterém se skutečnost rozešla s tím, co test
 *      předpokládá. Není to krok, na kterém test spadl.
 *   4. Nad test napiš komentář: příčina, kde je v trace vidět, a jestli se má
 *      bug opravdu založit.
 *   5. Test oprav tak, aby (a) prošel a (b) kdyby se stejná chyba stala znovu,
 *      spadl hned v místě příčiny se srozumitelnou hláškou.
 *   6. Ověř, že opravený test s bugem kosik-soucet spadne.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m08/02-zahada.spec.ts
 *   report:  npx playwright show-report
 *   s bugem:
 *   $env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m08/02-zahada.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: test musí na zdravém e-shopu projít a s bugem „Košík
 * špatně sčítá cenu“ spadnout.
 */
import { test, expect } from '@playwright/test';

const ZAKAZNIK = { jmeno: 'student', heslo: 'student123' };

// TODO: DIAGNÓZA
//   Příčina:
//   Kde je v trace vidět:
//   Založit bug na e-shop?
test('po přidání 2 hrnků ukazuje košík správnou cenu', async ({ page }) => {
  // Přihlášení: kliknout a počkat, až server odpoví (waitForResponse z M6)
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(ZAKAZNIK.jmeno);
  await page.getByLabel('Heslo').fill(ZAKAZNIK.heslo);
  const odpovedPrihlaseni = page.waitForResponse('**/api/login');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await odpovedPrihlaseni;

  // Přidání 2 ks Bug Mug z detailu produktu
  await page.goto('/product.html?id=6');
  await page.getByTestId('product-quantity').fill('2');
  await page.getByRole('button', { name: 'Přidat do košíku' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');

  // Košík: 2 × 299 = 598 Kč + 99 Kč doprava
  await page.getByRole('link', { name: 'Košík' }).click();
  await expect(page.getByTestId('cart-total')).toHaveText('697 Kč');
});
