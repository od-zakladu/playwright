/**
 * ============================================
 * Vzorové řešení m04-c05 · Moduly, importy a čtení chyb
 * ============================================
 * Lekce: M4 · Moduly, importy a čtení chyb (m04-l05)
 *
 * Přesun: účty jsou v data.ts, funkce v pomocnici.ts a tady zůstaly jen testy
 * a importy. Opravy: data.ts (chybějící export), pomocnici.ts (překlep
 * prize -> price) a tento soubor (TODO B a C).
 */
// Import z balíčku: název nezačíná tečkou, hledá se v node_modules.
import { test, expect } from '@playwright/test';
// Import z vlastních souborů: cesta od tohoto souboru, bez přípony .ts.
import { produkty, ucty } from './data';
import { cenaSDopravou, formatujCenu, prihlas, soucetCen } from './pomocnici';
// Celé moduly pod jedním jménem. Potřebuje je jen první test, který hlídá přesun.
import * as modulData from './data';
import * as modulPomocnici from './pomocnici';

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
  const cenaZeStranky = '599';
  // TODO B, původně cenaSDopravou(cenaZeStranky):
  //   tsc:  TS2345 Argument of type 'string' is not assignable to parameter of type 'number'.
  //   běh:  '599' >= 1000 je false, '599' + 99 = '59999', tedy Received: "59999".
  // Typy se za běhu nekontrolují, funkce s anotací number klidně dostane text.
  expect(cenaSDopravou(Number(cenaZeStranky))).toBe(698);
});

test('formatujCenu: cena Bug Mugu', () => {
  // TODO C, původně 'Bug mug' (=== rozlišuje velká a malá písmena) a rovnou mug.price:
  //   tsc:  TS18048 'mug' is possibly 'undefined'.
  //   běh:  TypeError: Cannot read properties of undefined (reading 'price')
  const mug = produkty.find((p) => p.name === 'Bug Mug');
  // Když produkt chybí, test spadne se srozumitelnou hláškou, a TypeScript ví,
  // že pod tímto řádkem už mug nemůže být undefined.
  if (!mug) throw new Error('Produkt Bug Mug v datech není');
  expect(formatujCenu(mug.price)).toBe('299 Kč');
});

test('přihlášení testera přes prihlas', async ({ page }) => {
  const { jmeno, heslo, zobrazeneJmeno } = ucty.tester;
  await prihlas(page, jmeno, heslo);
  await expect(page.getByText(`Ahoj, ${zobrazeneJmeno}!`)).toBeVisible();
});
