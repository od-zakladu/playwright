/**
 * ============================================
 * Cvičení m04-c01 · Hodnoty, typy a proměnné
 * ============================================
 * Lekce: M4 · Jak program běží: hodnoty, typy, proměnné (m04-l01)
 *
 * Tohle cvičení NEPOUŽÍVÁ prohlížeč. Testy ověřují obyčejné hodnoty
 * v paměti pomocí expect(hodnota).toBe(očekávaná). Proto v hlavičce testů
 * chybí { page } i async – proč přesně, pochopíš v lekcích 03 a 04.
 *
 * ZADÁNÍ (jako mini test case)
 *   Předpoklady: žádné (e-shop ani prohlížeč nejsou potřeba).
 *   Kroky:       Doplň místa označená TODO. Piš VÝRAZY z připravených
 *                proměnných, ne hotové výsledky (ne `const celkem = 897`,
 *                ale výpočet z ceny a počtu kusů). Výsledek musí sedět,
 *                i kdyby se vstupní hodnoty změnily.
 *   Očekávaný výsledek: všechny 4 testy jsou zelené.
 *
 * JAK ZAČÍT
 *   1. Spusť test a přečti si hlášky (Expected / Received):
 *        npx playwright test cviceni/m04/01-hodnoty.spec.ts
 *   2. Opravuj jeden test po druhém. Červené podtržení ve VS Code ti
 *      napoví ještě před spuštěním (najeď na něj myší).
 *   3. Až bude vše zelené, ověř cvičení v učebnici tlačítkem „Ověřit“.
 *
 * Hodnoty v testech odpovídají skutečnému e-shopu (Bug Mug za 299 Kč,
 * pozdrav „Ahoj, Test Analytik!“ po přihlášení, doprava zdarma od 1 000 Kč).
 */
import { test, expect } from '@playwright/test';

test('texty: pozdrav a titulek stránky', () => {
  const zobrazeneJmeno = 'Test Analytik';
  const nazevStranky = 'Přihlášení';

  // TODO 1: Pomocí template literalu (zpětné apostrofy a ${...}) slož pozdrav,
  //         který e-shop ukazuje v hlavičce po přihlášení. Použij zobrazeneJmeno.
  const pozdrav = '';

  // TODO 2: Slož titulek přihlašovací stránky: název stránky, svislítko, název e-shopu.
  //         Použij nazevStranky.
  const titulek = '';

  expect(pozdrav).toBe('Ahoj, Test Analytik!');
  expect(titulek).toBe('Přihlášení | QA E-Shop');
});

test('čísla: cena košíku a doprava zdarma', () => {
  const cenaZaKus = 299; // Bug Mug
  const pocetKusu = 3;
  const limitDopravyZdarma = 1000;

  // TODO 3: Celková cena za všechny kusy.
  const celkem = 0;

  // TODO 4: Kolik ještě chybí do dopravy zdarma (košík to píše jako „Do dopravy zdarma zbývá …“).
  const zbyvaDoDopravyZdarma = 0;

  // TODO 5: true/false – je doprava zdarma? Pravidlo e-shopu: od 1 000 Kč VČETNĚ.
  //         Použij porovnání, ne napevno napsané true/false.
  const dopravaZdarma = true;

  expect(celkem).toBe(897);
  expect(zbyvaDoDopravyZdarma).toBe(103);
  expect(dopravaZdarma).toBe(false);
});

test('const vs let: počítadlo košíku', () => {
  // TODO 6: Tento test spadne s chybou „Assignment to constant variable.“
  //         Přečti si hlášku, najdi řádek a oprav deklaraci tak, aby šla hodnota měnit.
  const pocetVKosiku = 0;
  pocetVKosiku = pocetVKosiku + 1;
  pocetVKosiku = pocetVKosiku + 2;

  expect(pocetVKosiku).toBe(3);
});

test('převod textu na číslo a přísné porovnání', () => {
  // Text přečtený ze stránky je vždycky string – i když vypadá jako číslo.
  const cenaZeStranky = '599';

  // TODO 7: Převeď cenaZeStranky na číslo (funkce Number(...)).
  const cena = cenaZeStranky;

  // Tohle sčítání ukáže, jestli převod funguje: '599' + 99 by dalo text '59999'.
  expect(cena + 99).toBe(698);
  expect(typeof cena).toBe('number');

  // TODO 8: Porovnej přísně (===), jestli je cena rovna 599. Výsledek je boolean.
  const jeToHandbook = false;
  expect(jeToHandbook).toBe(true);
});
