/**
 * ============================================
 * Cvičení m04-c02 · Testovací data: objekty a pole
 * ============================================
 * Lekce: M4 · Objekty a pole (m04-l02)
 *
 * Bez prohlížeče. Pracuje se s polem produktů se stejnými názvy vlastností,
 * jaké vrací API e-shopu (GET /api/products, bez obrázku a popisu), proto
 * jsou anglicky: name, price, category, stock.
 *
 * ZADÁNÍ
 *   Předpoklady: pole `produkty` níže (8 produktů e-shopu).
 *   Kroky:       V každém testu doplň TODO tak, aby výsledek vznikl
 *                PRACÍ S DATY (length, index, find, filter, map, for...of,
 *                includes, destrukturalizace), ne opsáním výsledku.
 *                Kontrolní otázka: fungoval by tvůj kód, kdyby e-shop
 *                přidal devátý produkt?
 *   Očekávaný výsledek: všech 6 testů je zelených.
 *
 * JAK ZAČÍT
 *   npx playwright test cviceni/m04/02-testovaci-data.spec.ts
 *   Začni testem „počet produktů“, je nejjednodušší. Řádky s expect neměň.
 *   U find, filter a map použij šipkovou funkci jako v lekci:
 *   produkty.filter((p) => ...).
 *   Co je v proměnné, ukáže console.log(promenna). Výpis uvidíš v terminálu
 *   u výsledku testů.
 *   Až bude vše zelené, ověř cvičení v učebnici tlačítkem „Ověřit“.
 */
import { test, expect } from '@playwright/test';

// Typ jednoho produktu: popis tvaru objektu (jaké má vlastnosti a jakého typu)
type Produkt = {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
};

// Testovací data: pole objektů
const produkty: Produkt[] = [
  { id: 1, name: 'Playwright Handbook', price: 599, category: 'knihy', stock: 10 },
  { id: 2, name: 'TypeScript Masterclass', price: 799, category: 'knihy', stock: 5 },
  { id: 3, name: 'Testing Laptop', price: 25999, category: 'elektronika', stock: 3 },
  { id: 4, name: 'Mechanická klávesnice', price: 2499, category: 'elektronika', stock: 15 },
  { id: 5, name: 'QA T-Shirt', price: 499, category: 'oblečení', stock: 50 },
  { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky', stock: 100 },
  { id: 7, name: 'Selenium vs Playwright Poster', price: 199, category: 'doplňky', stock: 25 },
  { id: 8, name: 'USB-C Hub', price: 899, category: 'elektronika', stock: 8 },
];

test('počet produktů a první produkt', () => {
  // TODO 1: Kolik produktů je v poli? (vlastnost pole)
  const pocet = 0;

  // TODO 2: Název PRVNÍHO produktu (index a tečková notace).
  const prvniNazev = '';

  expect(pocet).toBe(8);
  expect(prvniNazev).toBe('Playwright Handbook');
});

test('najdi produkt podle názvu a rozbal objekt destrukturalizací', () => {
  // TODO 3: Najdi produkt s názvem 'Bug Mug' (metoda find).
  const mug = produkty[0];

  // Ověření výsledku find. Selže i tehdy, když find nic nenašel.
  expect(mug).toMatchObject({ name: 'Bug Mug', price: 299, stock: 100 });

  // TODO 4: Destrukturalizací vytáhni z PRVNÍHO produktu vlastnosti price
  //         a stock do stejnojmenných konstant: const { ... } = ...;
  //         Nahradí oba řádky níže.
  const price = 0;
  const stock = 0;

  expect(price).toBe(599);
  expect(stock).toBe(10);
});

test('vyfiltruj kategorii a získej názvy', () => {
  // TODO 5: Jen produkty z kategorie 'elektronika' (metoda filter).
  const elektronika: Produkt[] = [];

  // TODO 6: Z `elektronika` udělej pole názvů (metoda map).
  const nazvy: string[] = [];

  expect(elektronika).toHaveLength(3);
  // Pole se porovnává přes toEqual (obsah), ne přes toBe (tentýž objekt)
  expect(nazvy).toEqual(['Testing Laptop', 'Mechanická klávesnice', 'USB-C Hub']);
});

test('nejlevnější produkt (cyklus for...of)', () => {
  let nejnizsiCena = produkty[0].price;

  // TODO 7: Projdi všechny produkty cyklem for (const p of produkty) { ... }
  //         a v každém kole ulož menší z obou cen: Math.min(a, b).

  // TODO 8: Najdi (find) produkt, který má cenu nejnizsiCena.
  const nejlevnejsi = produkty[0];

  expect(nejnizsiCena).toBe(199);
  expect(nejlevnejsi).toMatchObject({ name: 'Selenium vs Playwright Poster', price: 199 });
});

test('součet cen knih', () => {
  // TODO 9: Sečti ceny všech produktů z kategorie 'knihy'.
  //         Postup: filter na knihy, pak for...of a přičítání do `soucet`.
  let soucet = 0;

  expect(soucet).toBe(1398);
});

test('JSON z API: z textu na objekt', () => {
  // Zkrácená odpověď serveru na GET /api/products/6 (bez obrázku a popisu)
  const odpovedText = '{"success":true,"product":{"id":6,"name":"Bug Mug","price":299,"category":"doplňky","stock":100}}';

  // TODO 10: Převeď text na objekt (JSON.parse) a vytáhni z něj název produktu.
  const nazev = '';

  // TODO 11: Zjisti přes includes, jestli pole názvů VŠECH produktů obsahuje
  //          `nazev`. (Pole názvů získáš z `produkty` metodou map.)
  const jeVKatalogu = false;

  expect(typeof odpovedText).toBe('string');
  expect(nazev).toBe('Bug Mug');
  expect(jeVKatalogu).toBe(true);
});
