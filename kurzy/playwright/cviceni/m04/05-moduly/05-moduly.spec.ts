/**
 * ============================================
 * Cvičení m04-c05 · Moduly, importy a čtení chyb
 * ============================================
 * Lekce: M4 · Moduly, importy a čtení chyb (m04-l05)
 *
 * Složka cviceni/m04/05-moduly/ má tři soubory:
 *   05-moduly.spec.ts  – testy (tento soubor)
 *   data.ts            – testovací data
 *   pomocnici.ts       – pomocné funkce
 * Karta cvičení v učebnici ukazuje jen tento soubor, všechny tři otevři ve VS Code.
 *
 * ZADÁNÍ
 *   Kroky:
 *     1. Spusť typovou kontrolu a testy a přečti si hlášky:
 *          npx tsc --noEmit -p . | Select-String 05-moduly
 *          npx playwright test cviceni/m04/05-moduly
 *     2. TODO A – přesun (označená část níže):
 *          účty `ucty` do data.ts,
 *          funkce cenaSDopravou, formatujCenu a prihlas do pomocnici.ts.
 *        Vše tam exportuj, tady původní kód smaž a nahraď ho importem.
 *     3. Oprav čtyři záměrné chyby: jedna je v data.ts, jedna v pomocnici.ts
 *        a dvě v tomto souboru (TODO B a TODO C).
 *   Očekávaný výsledek: typová kontrola pro tuto složku nevypíše nic, všech
 *   6 testů je zelených a přesunutý kód v tomto souboru nezůstal. Pak cvičení
 *   ověř v učebnici tlačítkem „Ověřit“.
 *
 * Vzorové řešení má stejné tři soubory v reseni/m04/05-moduly/.
 */
import { test, expect, type Page } from '@playwright/test';
import { produkty } from './data';
import { soucetCen } from './pomocnici';
// Celé moduly pod jedním jménem. Potřebuje je jen první test, který hlídá přesun.
import * as modulData from './data';
import * as modulPomocnici from './pomocnici';

// ---------- TODO A: přesunout do data.ts ----------

const ucty = {
  tester: { jmeno: 'tester', heslo: 'test123', zobrazeneJmeno: 'Test Analytik' },
  student: { jmeno: 'student', heslo: 'student', zobrazeneJmeno: 'Studentka' },
};

// ---------- TODO A: přesunout do pomocnici.ts ----------

function cenaSDopravou(cena: number): number {
  if (cena >= 1000) {
    return cena;
  }
  return cena + 99;
}

const formatujCenu = (cena: number, mena: string = 'Kč'): string => `${cena} ${mena}`;

async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}

// ---------- konec přesouvané části ----------

test('přesun: účty jsou v data.ts a funkce v pomocnici.ts', () => {
  expect(Object.keys(modulData), 'data.ts má exportovat ucty').toContain('ucty');
  expect(Object.keys(modulPomocnici), 'pomocnici.ts má exportovat přesunuté funkce').toEqual(
    expect.arrayContaining(['cenaSDopravou', 'formatujCenu', 'prihlas']),
  );
});

test('data: katalog má 8 produktů', () => {
  expect(produkty).toHaveLength(8);
});

test('soucetCen: knihy stojí dohromady 1 398 Kč', () => {
  const knihy = produkty.filter((p) => p.category === 'knihy');
  expect(soucetCen(knihy)).toBe(1398);
});

test('cenaSDopravou: cena přečtená ze stránky', () => {
  // Takhle by cena vypadala po přečtení ze stránky: je to TEXT.
  const cenaZeStranky = '599';
  // TODO B: oprav volání tak, aby funkce dostala číslo (cenaZeStranky neměň).
  expect(cenaSDopravou(cenaZeStranky)).toBe(698);
});

test('formatujCenu: cena Bug Mugu', () => {
  // TODO C: dvě věci v jednom: překlep v hledaném názvu a chybějící kontrola,
  //         že find něco našel (if (!…) throw … z lekce 03).
  const mug = produkty.find((p) => p.name === 'Bug mug');
  expect(formatujCenu(mug.price)).toBe('299 Kč');
});

test('přihlášení testera přes prihlas', async ({ page }) => {
  // Tenhle test je zelený od začátku a po přesunu musí zelený zůstat.
  const { jmeno, heslo, zobrazeneJmeno } = ucty.tester;
  await prihlas(page, jmeno, heslo);
  await expect(page.getByText(`Ahoj, ${zobrazeneJmeno}!`)).toBeVisible();
});
