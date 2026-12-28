/**
 * ============================================
 * Cvičení m06-c02 · Košík počítá správně
 * ============================================
 * Lekce: M6 · Web-first aserce (m06-l02)
 *
 * SITUACE
 *   Účetní hlásí, že některé objednávky vycházejí levněji, než mají:
 *   za tři hrnky se platí jako za jeden. Napiš test, který výpočet ceny
 *   v košíku hlídá.
 *
 * SPECIFIKACE
 *   - Cena položky = cena za kus × množství.
 *   - Doprava 99 Kč, při ceně zboží od 1 000 Kč zdarma.
 *   - „Celkem“ = zboží + doprava.
 *   - Bug Mug stojí 299 Kč.
 *
 * ZADÁNÍ (mini test case)
 *   Předpoklady: uživatel tester / test123 je přihlášený, košík je prázdný
 *   (každý test má nový prohlížečový kontext a nové přihlášení = nový košík).
 *   Kroky:
 *     1. Otevři detail produktu Bug Mug (/product.html?id=6).
 *     2. Nastav množství na 3 a klikni „Přidat do košíku“.
 *     3. Otevři košík.
 *   Očekávaný výsledek: v košíku je 1 položka s množstvím 3, souhrn ukazuje
 *   „Položky (3)“, do dopravy zdarma zbývá 103 Kč a „Celkem“ je 996 Kč
 *   (3 × 299 = 897 Kč za zboží + 99 Kč doprava, protože 897 < 1 000).
 *
 * JAK ZAČÍT
 *   - Přihlášení už je napsané (funkce prihlas). Po kliknutí na „Přihlásit se“
 *     e-shop asi 1 s ukazuje hlášku a pak přesměruje, proto funkce počká na
 *     pozdrav v hlavičce, který je vidět až po přesměrování.
 *   - Pole množství má roli „spinbutton“ (getByLabel najde i tlačítka, viz M5).
 *   - Po kliknutí na „Přidat do košíku“ NEPŘECHÁZEJ hned do košíku: požadavek
 *     na server ještě nemusí být hotový. Počkej na výsledek viditelný
 *     uživateli – počítadlo v hlavičce (data-testid="cart-count") ukáže 3.
 *   - Celkovou cenu najdeš přes data-testid="cart-total".
 *   - Mezivýsledky ověř SOFT asercemi (expect.soft): když test spadne,
 *     v reportu uvidíš najednou, co sedí a co ne – jako v dobrém bug reportu.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m06/02-kosik-soucet.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m06/02-kosik-soucet.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu; s bugem „Košík špatně sčítá
 * cenu“ musí spadnout.
 */
import { test, expect, type Page } from '@playwright/test';

/** Přihlásí uživatele přes formulář a počká, až je přihlášení vidět. */
async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  // Pozdrav se vykreslí až na domovské stránce po přesměrování (~1 s).
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}

test('košík násobí cenu množstvím a přičte dopravu', async ({ page }) => {
  await prihlas(page, 'tester', 'test123');

  // TODO: otevři detail produktu Bug Mug

  // TODO: nastav množství na 3 (fill) a klikni „Přidat do košíku“

  // TODO: počkej, až počítadlo košíku v hlavičce ukáže 3

  // TODO: otevři košík (klikem na odkaz Košík v hlavičce, nebo page.goto)

  // TODO: soft asercemi (expect.soft) ověř mezivýsledky, které pomohou při diagnostice:
  //   - pole Množství u položky má hodnotu 3 (toHaveValue),
  //   - je vidět text „Položky (3)“,
  //   - je vidět text „Do dopravy zdarma zbývá 103 Kč“ (1 000 − 897).

  // TODO: nakonec obyčejnou (ne soft) web-first asercí ověř Celkem (cart-total) = 996 Kč
});
