/**
 * Testovací data pro cvičení m04-c05.
 *
 * Tenhle soubor není test (nekončí na .spec.ts), Playwright ho sám nespouští.
 * Načte se jen tehdy, když ho nějaký test importuje.
 *
 * TODO A: přesuň sem z 05-moduly.spec.ts účty `ucty` a exportuj je.
 *
 * Pozor: je tu jedna záměrná chyba. Najdeš ji podle hlášky v testu
 * nebo podle typové kontroly.
 */

// Typ exportujeme, aby ho mohly použít i jiné soubory (pomocnici.ts).
export type Produkt = {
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
