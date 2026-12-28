/**
 * ============================================
 * Cvičení m05-c02 · Filtry katalogu user-facing lokátory
 * ============================================
 * Lekce: M5 · getByRole a spol. v praxi (m05-l02)
 *
 * SITUACE
 *   Product owner nahlásil podezření: „Zákazníci si stěžují, že hledání
 *   nefunguje, když napíšou název malými písmeny.“ Napiš testy filtrů
 *   katalogu (/products.html), které tohle hlídají – a k tomu dva další
 *   běžné scénáře filtrování.
 *
 * SPECIFIKACE
 *   - Hledání nerozlišuje velká a malá písmena a hledá v názvu i popisu.
 *   - Filtry se kombinují (kategorie + cena).
 *   - Když nic nevyhovuje, zobrazí se nadpis „Žádné produkty nenalezeny“.
 *
 * ZADÁNÍ (tři mini test casy, jeden test = jeden test case)
 *   TC1 Hledání malými písmeny
 *     Kroky: otevři katalog, do pole Hledat napiš „playwright“ (malými).
 *     Očekávaný výsledek: zobrazí se právě 2 produkty: Playwright Handbook
 *     a Selenium vs Playwright Poster.
 *   TC2 Kombinace filtrů
 *     Kroky: Kategorie = Elektronika, Cena do = 1000.
 *     Očekávaný výsledek: zobrazí se právě 1 produkt – USB-C Hub.
 *   TC3 Hledání bez výsledku
 *     Kroky: do pole Hledat napiš „kvantový počítač“.
 *     Očekávaný výsledek: nadpis „Žádné produkty nenalezeny“ je vidět,
 *     žádná karta produktu.
 *     Pořadí asercí dodrž: „žádná karta“ platí i dřív, než se katalog načte.
 *
 * JAK ZAČÍT
 *   - Prozkoumej filtry v DevTools → Accessibility nebo přes „Pick locator“:
 *     jakou roli má pole Hledat? A jaké má PŘÍSTUPNÉ jméno? (Pozor, není to
 *     totéž, co text popisku nad ním – lekce vysvětluje proč.)
 *   - Když popis sedí na víc prvků (dvě pole s „Cena“), napiš jméno celé.
 *   - Pole: .fill('text'). Rozbalovací seznam (<select>):
 *     .selectOption('Viditelný text volby') – akce podrobně v M6.
 *   - Kartu produktu najdeš přes roli „article“, název produktu je nadpis.
 *   - Výsledky se po změně filtru načítají ze serveru (s malou prodlevou).
 *     Aserce toHaveCount / toBeVisible na ně počkají samy.
 *   - Žádné CSS třídy ani id. Lokátory piš user-facing.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m05/02-formulare-lokatory.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="vyhledavani-velikost-pismen"; npx playwright test cviceni/m05/02-formulare-lokatory.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: testy musí projít na zdravém e-shopu a se zapnutým
 * bugem „Vyhledávání rozlišuje velká a malá písmena“ musí aspoň jeden spadnout.
 */
import { test, expect } from '@playwright/test';

test.describe('Filtry katalogu', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products.html');
  });

  test('hledání nerozlišuje velikost písmen', async ({ page }) => {
    // TODO: najdi vyhledávací pole user-facing lokátorem a vyplň „playwright“

    // TODO: ověř, že jsou vidět právě 2 karty produktů (toHaveCount)

    // TODO: ověř, že jsou vidět nadpisy obou očekávaných produktů
  });

  test('kategorie a maximální cena se kombinují', async ({ page }) => {
    // TODO: v seznamu Kategorie vyber „Elektronika“

    // TODO: do pole Cena do napiš 1000
    //       (pozor: popisek „Cena“ mají dvě pole – jak to vyřešíš?)

    // TODO: ověř, že je vidět právě 1 karta a že je to USB-C Hub
  });

  test('hledání bez výsledku ukáže hlášku', async ({ page }) => {
    // TODO: do vyhledávacího pole napiš „kvantový počítač“

    // TODO: ověř nadpis „Žádné produkty nenalezeny“

    // TODO: ověř, že na stránce není žádná karta produktu
  });
});
