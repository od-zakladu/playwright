/**
 * ============================================
 * Cvičení m03-c01: Nahraj svůj první test
 * ============================================
 * Lekce: M3 · Codegen: nahraj svůj první test (učebnice → M3 → lekce 1)
 *
 * ZADÁNÍ (jako test case)
 *   Předpoklady: e-shop běží na http://localhost:3000
 *   Kroky:
 *     1. Otevři domovskou stránku.
 *     2. Ověř, že je vidět nadpis „Vítejte v QA E-Shopu“.
 *     3. V horním menu klikni na „Produkty“.
 *     4. Ověř, že je vidět nadpis „Produkty“.
 *   Očekávaný výsledek: test projde na zdravém e-shopu a selže, když je
 *   v nadpisu domovské stránky překlep (bug „nadpis-preklep“).
 *
 * JAK ZAČÍT
 *   Předem ověř, že e-shop běží (Codegen si ho sám nespustí): npm run eshop,
 *   nebo ho už spustila učebnice.
 *
 *   Varianta A (VS Code, „Record at cursor“):
 *     1. Panel Testing, část Playwright: zaškrtni „Show browser“ a spusť tento
 *        test, ať se otevře prohlížeč.
 *     2. Postav kurzor na prázdný řádek uvnitř testu, pod poslední TODO.
 *     3. Klikni na „Record at cursor“, v prohlížeči zadej adresu
 *        http://localhost:3000 a proveď kroky.
 *     4. Chybí-li pak v testu řádek page.goto, doplň ho ručně (viz TODO 1).
 *   Varianta B (terminál):
 *     1. Spusť:  npx playwright codegen http://localhost:3000
 *     2. Proveď kroky a v okně Playwright Inspector klikni na „Copy“.
 *     3. Vlož dovnitř testu JEN řádky začínající „await“. Řádek „import“
 *        i obal test(...) už tu jsou.
 *
 *   Nadpisy ověřuj nástrojem „Assert visibility“ nebo „Assert text“ z lišty
 *   v okně prohlížeče.
 *
 * SPUŠTĚNÍ
 *   npx playwright test cviceni/m03/01-codegen.spec.ts
 *   nebo v učebnici tlačítkem „Ověřit“ (ověří i to, že test chytí bug).
 */
import { test, expect } from '@playwright/test';

test('z domovské stránky vede menu na Produkty', async ({ page }) => {
  // TODO 1: otevři domovskou stránku. Pokud po nahrání chybí řádek s page.goto,
  //         doplň ručně: await page.goto('/');
  // TODO 2: ověř nadpis „Vítejte v QA E-Shopu“
  // TODO 3: v horním menu klikni na „Produkty“
  // TODO 4: ověř nadpis „Produkty“
  // Nahrané řádky patří sem, mezi složené závorky.

});
