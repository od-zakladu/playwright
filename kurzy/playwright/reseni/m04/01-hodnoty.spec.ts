/**
 * ============================================
 * Vzorové řešení m04-c01 · Hodnoty, typy a proměnné
 * ============================================
 * Lekce: M4 · Jak program běží: hodnoty, typy, proměnné (m04-l01)
 *
 * Komentáře vysvětlují PROČ. Než řešení zavřeš, zkus si u každého TODO
 * říct nahlas, jaký typ má výsledná hodnota (string / number / boolean).
 */
import { test, expect } from '@playwright/test';

test('texty: pozdrav a titulek stránky', () => {
  const zobrazeneJmeno = 'Test Analytik';
  const nazevStranky = 'Přihlášení';

  // Template literal: ${...} vloží hodnotu proměnné do textu.
  // Kdyby se jméno změnilo, pozdrav se změní s ním – proto ne napevno 'Ahoj, Test Analytik!'.
  const pozdrav = `Ahoj, ${zobrazeneJmeno}!`;

  // Stejně dobře by fungovalo nazevStranky + ' | QA E-Shop',
  // template literal je ale čitelnější, jakmile se skládá víc kousků.
  const titulek = `${nazevStranky} | QA E-Shop`;

  expect(pozdrav).toBe('Ahoj, Test Analytik!');
  expect(titulek).toBe('Přihlášení | QA E-Shop');
});

test('čísla: cena košíku a doprava zdarma', () => {
  const cenaZaKus = 299; // Bug Mug
  const pocetKusu = 3;
  const limitDopravyZdarma = 1000;

  const celkem = cenaZaKus * pocetKusu;
  const zbyvaDoDopravyZdarma = limitDopravyZdarma - celkem;

  // Porovnání vrací boolean. >= (ne >), protože e-shop dává dopravu zdarma
  // od 1 000 Kč včetně (eshop/public/cart.html: data.total >= 1000).
  // Tady se tvoje znalost hraničních hodnot hodí: 1000 je přesně ta hranice.
  const dopravaZdarma = celkem >= limitDopravyZdarma;

  expect(celkem).toBe(897);
  expect(zbyvaDoDopravyZdarma).toBe(103);
  expect(dopravaZdarma).toBe(false);
});

test('const vs let: počítadlo košíku', () => {
  // let, protože hodnotu dál měníme. U const by JavaScript při běhu hlásil
  // „TypeError: Assignment to constant variable.“ a VS Code by řádek podtrhl už předem.
  let pocetVKosiku = 0;
  pocetVKosiku = pocetVKosiku + 1;
  pocetVKosiku = pocetVKosiku + 2;

  expect(pocetVKosiku).toBe(3);
});

test('převod textu na číslo a přísné porovnání', () => {
  const cenaZeStranky = '599';

  // Number() převede text na číslo. Kdyby text obsahoval i „Kč“, dostali bychom NaN
  // (Not a Number) – s tím si poradíme v M5, až budeme číst ceny ze stránky.
  const cena = Number(cenaZeStranky);

  expect(cena + 99).toBe(698);
  expect(typeof cena).toBe('number');

  // === porovná hodnotu i typ bez jakéhokoli převodu.
  // cenaZeStranky === 599 by bylo false (text vs číslo) a TypeScript by ho
  // rovnou označil jako nesmyslné porovnání.
  const jeToHandbook = cena === 599;
  expect(jeToHandbook).toBe(true);
});
