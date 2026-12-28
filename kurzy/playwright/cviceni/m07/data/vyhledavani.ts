/**
 * Testovací data pro cvičení m07-c02 (parametrizované vyhledávání).
 *
 * Každý řádek = jeden testovací případ = jeden samostatný test.
 * Data jsou oddělená od logiky testu: nový případ se přidá jedním řádkem,
 * aniž by se sahalo na kód testu, stejně jako řádek v datové tabulce test casu.
 *
 * Fakta o e-shopu, ze kterých se vychází:
 *   - Vyhledávání hledá v názvu i v popisu produktu a nemá rozlišovat
 *     velká a malá písmena.
 *   - Produkty se vypisují v pořadí podle id (výchozí řazení).
 *   - Názvy a popisy produktů jsou v eshop/server.js (pole products).
 */

export type PripadHledani = {
  /** Krátký popis třídy ekvivalence, bude součástí názvu testu. */
  popis: string;
  /** Co uživatel napíše do pole Hledat. */
  dotaz: string;
  /** Názvy produktů, které se mají zobrazit: přesně tyhle, v tomhle pořadí. */
  ocekavane: string[];
};

export const PRIPADY_HLEDANI: PripadHledani[] = [
  {
    popis: 'stejná velikost písmen jako v názvu',
    dotaz: 'Playwright',
    ocekavane: ['Playwright Handbook', 'Selenium vs Playwright Poster'],
  },
  // TODO: přidej aspoň tyto třídy:
  //   - stejné slovo celé malými písmeny,
  //   - stejné slovo celé velkými písmeny,
  //   - jiný produkt, jehož název obsahuje velké písmeno, hledaný malými,
  //   - shoda jen v popisu produktu, ne v názvu.
  // U každého dotazu si v server.js ověř, že se testovaná vlastnost opravdu
  // projeví: dotaz nesmí jinde v názvu ani popisu stát přesně tak, jak ho píšeš.
];
