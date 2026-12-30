/**
 * Vzorové řešení m04-c05: testovací data.
 *
 * Oprava: konstantě `produkty` chybělo slovo export. Bez něj je vidět jen uvnitř
 * tohoto souboru.
 *   tsc:  TS2724 '"./data"' has no exported member named 'produkty'. Did you mean 'Produkt'?
 *         K tomu dvě následné chyby TS7006 v testu (bez typu produktů nezná
 *         TypeScript ani typ p). Zmizí s touž opravou.
 *   běh:  import dodal undefined, tedy „Cannot read properties of undefined (reading 'filter')“.
 *
 * Přesun: `ucty` sem přišly z testu, také s exportem.
 */

export type Produkt = {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
};

export const produkty: Produkt[] = [
  { id: 1, name: 'Playwright Handbook', price: 599, category: 'knihy', stock: 10 },
  { id: 2, name: 'TypeScript Masterclass', price: 799, category: 'knihy', stock: 5 },
  { id: 3, name: 'Testing Laptop', price: 25999, category: 'elektronika', stock: 3 },
  { id: 4, name: 'Mechanická klávesnice', price: 2499, category: 'elektronika', stock: 15 },
  { id: 5, name: 'QA T-Shirt', price: 499, category: 'oblečení', stock: 50 },
  { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky', stock: 100 },
  { id: 7, name: 'Selenium vs Playwright Poster', price: 199, category: 'doplňky', stock: 25 },
  { id: 8, name: 'USB-C Hub', price: 899, category: 'elektronika', stock: 8 },
];

export const ucty = {
  tester: { jmeno: 'tester', heslo: 'test123', zobrazeneJmeno: 'Test Analytik' },
  student: { jmeno: 'student', heslo: 'student', zobrazeneJmeno: 'Studentka' },
};
