/**
 * Testovací data pro cvičení m07-c02, vzorové řešení.
 *
 * Každý řádek = jedna třída ekvivalence podle velikosti písmen a místa shody
 * = jeden samostatný test.
 */

export type PripadHledani = {
  /** Krátký popis třídy ekvivalence, bude součástí názvu testu. */
  popis: string;
  /** Co uživatel napíše do pole Hledat. */
  dotaz: string;
  /** Názvy produktů, které se mají zobrazit: přesně tyhle, v tomhle pořadí. */
  ocekavane: string[];
};

const PLAYWRIGHT_PRODUKTY = ['Playwright Handbook', 'Selenium vs Playwright Poster'];

export const PRIPADY_HLEDANI: PripadHledani[] = [
  // Kontrolní řádek: projde i s bugem a ukazuje, že vyhledávání samo funguje.
  { popis: 'stejná velikost písmen jako v názvu', dotaz: 'Playwright', ocekavane: PLAYWRIGHT_PRODUKTY },
  { popis: 'malá písmena', dotaz: 'playwright', ocekavane: PLAYWRIGHT_PRODUKTY },
  { popis: 'velká písmena', dotaz: 'PLAYWRIGHT', ocekavane: PLAYWRIGHT_PRODUKTY },
  // „hub“ je v názvu „USB-C Hub“ s velkým H a v popisu není. „bug“ by byla
  // špatná volba: popis Bug Mugu obsahuje „bug“ malými písmeny, takže by ho
  // e-shop našel i s bugem.
  { popis: 'jiný produkt malými písmeny', dotaz: 'hub', ocekavane: ['USB-C Hub'] },
  // „cherry“ je jen v popisu (Cherry MX): ověřuje druhou větev hledání.
  { popis: 'shoda jen v popisu', dotaz: 'cherry', ocekavane: ['Mechanická klávesnice'] },
];
