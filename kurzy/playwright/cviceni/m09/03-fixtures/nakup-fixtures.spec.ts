/**
 * ============================================
 * Cvičení m09-c03 · Fixtures pro Page Objecty a přihlášení
 * ============================================
 * Lekce: M9 · Fixtures (m09-l03)
 *
 * SITUACE
 *   V m09-c02 začínal každý test třemi řádky `new …Page(page)` a dvěma řádky
 *   přihlášení. Přesuneš to do fixtures: test si o Page Objecty a o přihlášenou
 *   stránku jen „řekne“ v parametrech a Playwright mu je připraví.
 *
 * SOUBORY V TÉHLE SLOŽCE
 *   fixtures.ts              – vlastní `test` s fixtures (doplň podle TODO)
 *   nakup-fixtures.spec.ts   – tento soubor s testy (doplň podle TODO)
 *   Page Objecty se berou z ../02-page-objects/pages/ (tvoje cvičení m09-c02).
 *
 * ZADÁNÍ
 *   Test 1 – Počítadlo a cena pro dva druhy zboží
 *     Předpoklady: přihlášený tester (fixture prihlasenaStranka).
 *     Kroky: přidej 2× Bug Mug (id 6, 299 Kč) a 1× Selenium vs Playwright
 *            Poster (id 7, 199 Kč), otevři košík.
 *     Očekávaný výsledek:
 *       - počítadlo u ikonky košíku v hlavičce ukazuje 3 (kusy, ne druhy!),
 *       - Celkem 896 Kč (2 × 299 + 199 = 797, + doprava 99).
 *   Test 2 – Nepřihlášený uživatel
 *     Kroky: bez přihlášení otevři košík.
 *     Očekávaný výsledek: text „Pro zobrazení košíku se prosím přihlaste.“
 *     Tenhle test si přihlášenou stránku NEvyžádá – a díky tomu se v něm
 *     přihlášení vůbec neprovede (fixtures jsou líné).
 *
 * JAK ZAČÍT
 *   1. Doplň fixtures.ts (vzor loginPage tam je).
 *   2. V testech níže si fixtures vyžádej v parametrech, např.
 *      async ({ prihlasenaStranka, productPage, cartPage }) => { … }
 *   3. Import je z './fixtures' – už je připravený.
 *   Dokud testy nedopíšeš, schválně padají (řádek throw na jejich konci).
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m09/03-fixtures
 *   Ověření v učebnici spustí test i s bugem „Počítadlo košíku počítá druhy,
 *   ne kusy“ – test musí zčervenat.
 */
import { test, expect } from './fixtures';

test('dva druhy zboží: počítadlo ukazuje 3 kusy a Celkem 896 Kč', async ({ prihlasenaStranka }) => {
  // TODO: Doplň do parametrů productPage a cartPage (prihlasenaStranka tam nech –
  //       i když ji v těle nepoužiješ, její uvedení zajistí přihlášení).
  // TODO: Přidej 2× Bug Mug a 1× plakát přes productPage.
  // TODO: Otevři košík a ověř počítadlo (3) a Celkem (896 Kč).

  // Bez akcí a asercí by test prošel naprázdno. Až bude hotový, řádek smaž.
  throw new Error('TODO: doplň první test a tenhle řádek smaž.');
});

test('nepřihlášený uživatel vidí v košíku výzvu k přihlášení', async ({ page }) => {
  // TODO: Vyžádej si k `page` i fixture cartPage, otevři košík a ověř text
  //       výzvy k přihlášení přes page.getByText(…).
  //       `page` a stránka uvnitř cartPage jsou TENTÝŽ objekt – fixture `page`
  //       se v rámci jednoho testu vytvoří jen jednou a dostanou ji všichni,
  //       kdo o ni požádají.
  throw new Error('TODO: doplň druhý test a tenhle řádek smaž.');
});
