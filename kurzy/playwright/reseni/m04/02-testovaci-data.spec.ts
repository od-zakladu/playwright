/**
 * ============================================
 * Vzorové řešení m04-c02 · Testovací data: objekty a pole
 * ============================================
 * Lekce: M4 · Objekty a pole (m04-l02)
 */
import { test, expect } from '@playwright/test';

type Produkt = {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
};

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
  const pocet = produkty.length;
  // Index začíná od 0: produkty[0] je první, poslední je na length - 1
  const prvniNazev = produkty[0].name;

  expect(pocet).toBe(8);
  expect(prvniNazev).toBe('Playwright Handbook');
});

test('najdi produkt podle názvu a rozbal objekt destrukturalizací', () => {
  // find vrací první vyhovující prvek, nebo undefined
  const mug = produkty.find((p) => p.name === 'Bug Mug');

  // Ověří nalezení i obsah najednou, bez čtení vlastností z možného undefined
  expect(mug).toMatchObject({ name: 'Bug Mug', price: 299, stock: 100 });

  // Stejný tvar zápisu má hlavička testu: async ({ page }) => ...
  const { price, stock } = produkty[0];

  expect(price).toBe(599);
  expect(stock).toBe(10);
});

test('vyfiltruj kategorii a získej názvy', () => {
  // filter vrací nové pole vyhovujících prvků, i prázdné
  const elektronika = produkty.filter((p) => p.category === 'elektronika');
  // map vrací nové pole stejné délky, z každého produktu jeho název
  const nazvy = elektronika.map((p) => p.name);

  expect(elektronika).toHaveLength(3);
  expect(nazvy).toEqual(['Testing Laptop', 'Mechanická klávesnice', 'USB-C Hub']);
});

test('nejlevnější produkt (cyklus for...of)', () => {
  let nejnizsiCena = produkty[0].price;

  for (const p of produkty) {
    // Math.min ponechá menší z obou čísel, takže po cyklu zbude nejnižší cena
    nejnizsiCena = Math.min(nejnizsiCena, p.price);
  }

  const nejlevnejsi = produkty.find((p) => p.price === nejnizsiCena);

  expect(nejnizsiCena).toBe(199);
  expect(nejlevnejsi).toMatchObject({ name: 'Selenium vs Playwright Poster', price: 199 });
});

test('součet cen knih', () => {
  let soucet = 0;
  for (const kniha of produkty.filter((p) => p.category === 'knihy')) {
    soucet = soucet + kniha.price; // zkráceně: soucet += kniha.price;
  }

  expect(soucet).toBe(1398);
});

test('JSON z API: z textu na objekt', () => {
  const odpovedText = '{"success":true,"product":{"id":6,"name":"Bug Mug","price":299,"category":"doplňky","stock":100}}';

  // JSON.parse udělá z textu objekt, potom funguje tečková notace i do hloubky
  const odpoved = JSON.parse(odpovedText);
  const nazev = odpoved.product.name;

  const jeVKatalogu = produkty.map((p) => p.name).includes(nazev);

  expect(typeof odpovedText).toBe('string');
  expect(nazev).toBe('Bug Mug');
  expect(jeVKatalogu).toBe(true);
});
