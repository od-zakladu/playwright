/**
 * ============================================
 * Cvičení m01-c04 · První zelený test
 * ============================================
 * Lekce: M1 · Anatomie projektu a první spuštění testů (m01-l04)
 *
 * SITUACE
 *   Kolega napsal dva testy domovské stránky e-shopu. První je zelený,
 *   druhý červený. Než nahlásíš bug, zjisti, kdo má pravdu – aplikace,
 *   nebo test. Přesně jako při triáži: nejdřív ověřit, pak hlásit.
 *
 * SPECIFIKACE (jako by byla v Jiře)
 *   - Titulek karty prohlížeče na domovské stránce: „QA E-Shop | Playwright Learning“
 *   - Hlavní nadpis domovské stránky: „Vítejte v QA E-Shopu“
 *
 * ZADÁNÍ (mini test case)
 *   Předpoklady: e-shop běží (Playwright si ho případně spustí sám).
 *   Kroky:
 *     1. Spusť tento soubor v terminálu (příkaz níže) a přečti výstup.
 *     2. U červeného testu najdi v hlášce řádky Expected a Received.
 *     3. Porovnej obojí se SPECIFIKACÍ výše a rozhodni, kde je chyba.
 *     4. Oprav JEDEN řetězec v tomto souboru (nic jiného neměň), ulož (Ctrl+S)
 *        a spusť test znovu.
 *   Očekávaný výsledek: oba testy jsou zelené (2 passed).
 *
 * JAK ZAČÍT
 *   Spusť test dřív, než v souboru cokoli změníš. Červený výsledek je tady
 *   v pořádku, hláška ukáže, kde hledat.
 *
 * JAK SPUSTIT (v terminálu VS Code, v kořeni projektu)
 *   npx playwright test cviceni/m01/04-prvni-zeleny.spec.ts
 *
 * Až bude zelený, klikni v učebnici na „Ověřit“. Učebnice test spustí
 * ještě jednou se zapnutým bugem „Překlep v hlavním nadpisu“. Opravený
 * test musí v tu chvíli ZČERVENAT, jinak překlep nehlídá.
 *
 * Řádkům kódu zatím nemusíš rozumět do detailu – anatomii testu rozebereme
 * v M3 a syntaxi v M4. Teď jde o to umět test spustit a přečíst výsledek.
 */
import { test, expect } from '@playwright/test';

test('domovská stránka má správný titulek', async ({ page }) => {
  // Relativní adresa stačí: http://localhost:3000 doplní playwright.config.ts
  // (volba baseURL).
  await page.goto('/');

  // Ověřuje <title>, tedy text na záložce prohlížeče, ne nadpis na stránce.
  await expect(page).toHaveTitle('QA E-Shop | Playwright Learning');
});

test('domovská stránka vítá zákazníka nadpisem', async ({ page }) => {
  await page.goto('/');

  // Najde hlavní nadpis stránky (nadpis 1. úrovně, v HTML <h1>)
  // a ověří, že jeho text je PŘESNĚ uvedený řetězec.
  // TODO: Test je červený. Porovnej Expected/Received ze hlášky se specifikací
  //       v hlavičce souboru a oprav řetězec na řádku níže.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vítejte v QA Eshopu');
});
