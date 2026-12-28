/**
 * ============================================
 * Cvičení m07-c02 · Parametrizované vyhledávání
 * ============================================
 * Lekce: M7 · Izolace, hooky a testovací data (m07-l02)
 *
 * SITUACE
 *   Zákazníci hlásí, že „vyhledávání občas nic nenajde“. V manuální sadě je
 *   na vyhledávání jeden test case s datovou tabulkou (dotaz a očekávané
 *   produkty). Automatizuj ho jako parametrizovaný test: jeden řádek
 *   tabulky = jeden samostatný test.
 *
 * SPECIFIKACE
 *   - Pole „Hledat“ na /products.html (přístupné jméno „Vyhledat produkt“)
 *     hledá v názvu i v popisu produktu.
 *   - Vyhledávání nerozlišuje velká a malá písmena.
 *   - Když nic neodpovídá, zobrazí se nadpis „Žádné produkty nenalezeny“.
 *
 * ZADÁNÍ
 *   Předpoklady: nepřihlášený uživatel na /products.html.
 *   Kroky: do pole Hledat napiš dotaz.
 *   Očekávaný výsledek: zobrazí se přesně produkty z tabulky (podle názvu,
 *   v pořadí podle id).
 *   Tabulka případů: cviceni/m07/data/vyhledavani.ts
 *
 * CO UDĚLAT
 *   1. Doplň do cviceni/m07/data/vyhledavani.ts další řádky (viz TODO v tom
 *      souboru).
 *   2. Nahraď rozdělaný test níže smyčkou
 *      for (const pripad of PRIPADY_HLEDANI) { test(...) }.
 *      Název každého testu musí být jedinečný a musí obsahovat dotaz.
 *   3. Přidej samostatný test pro dotaz bez výsledku. Má jiné očekávání,
 *      proto do tabulky nepatří.
 *
 * JAK ZAČÍT
 *   - Kolik testů ze souboru vznikne, ukáže výpis bez spuštění:
 *     npx playwright test cviceni/m07/02-vyhledavani-parametrizace.spec.ts --list
 *   - toHaveText umí porovnat i seznam prvků: když dostane pole textů, ověří,
 *     že prvků je přesně tolik a mají přesně tyhle texty v tomhle pořadí.
 *     Aserce se opakuje, takže počká i na výsledek hledání.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m07/02-vyhledavani-parametrizace.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="vyhledavani-velikost-pismen"; npx playwright test cviceni/m07/02-vyhledavani-parametrizace.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: testy projdou na zdravém e-shopu a s bugem „Vyhledávání
 * rozlišuje velká a malá písmena“ aspoň jeden spadne.
 */
import { test, expect } from '@playwright/test';
import { PRIPADY_HLEDANI } from './data/vyhledavani';

test.describe('Vyhledávání produktů', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products.html');
  });

  // TODO: místo tohoto testu napiš smyčku nad PRIPADY_HLEDANI.
  //       V každém testu vyplň pole dotazem a ověř nadpisy produktových karet:
  //       page.getByTestId('product-card').getByRole('heading')
  test('parametrizované vyhledávání', async () => {
    throw new Error('TODO: nahraď tento test smyčkou nad PRIPADY_HLEDANI');
  });

  // TODO: samostatný test pro dotaz, který nic nenajde: nadpis „Žádné produkty
  //       nenalezeny“ a potom žádná produktová karta.
});
