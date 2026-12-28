/**
 * ============================================
 * Cvičení m09-c01 · Třída Kosik
 * ============================================
 * Lekce: M9 · Proč architektura – a třídy v TypeScriptu (m09-l01)
 *
 * SITUACE
 *   Než začneš psát Page Objecty pro skutečné stránky, potřebuješ mít v ruce
 *   samotnou stavebnici: třídu, konstruktor, vlastnosti, metody, `this`,
 *   `readonly` a `private`. Testy v tomto cvičení neotevírají prohlížeč,
 *   ověřují čistou logiku, stejně jako v M4.
 *
 * SPECIFIKACE (pravidla košíku, stejná jako v e-shopu – viz eshop/public/cart.html)
 *   - Košík patří jednomu zákazníkovi (jméno se zadá při vytvoření a nemění se).
 *   - Položka = název, cena za kus, počet kusů.
 *   - Přidání produktu, který už v košíku je, jen zvýší počet kusů (nevznikne
 *     druhá položka).
 *   - Mezisoučet = součet (cena × počet) přes všechny položky.
 *   - Doprava 99 Kč. Od mezisoučtu 1 000 Kč VČETNĚ je doprava zdarma
 *     (e-shop to počítá `total >= 1000`).
 *   - Prázdný košík dopravu nemá (0 Kč) – e-shop u něj souhrn vůbec neukazuje.
 *   - Celkem = mezisoučet + doprava.
 *
 * ZADÁNÍ (mini test case)
 *   Předpoklady: žádné, test nepracuje s prohlížečem ani s obsahem e-shopu.
 *   Kroky:
 *     1. Doplň třídu Kosik níže podle TODO (vlastnosti, konstruktor, metody).
 *     2. Spusť testy a opravuj, dokud nejsou všechny zelené.
 *     3. Napiš poslední test (TODO 8) – hraniční hodnoty dopravy zdarma.
 *        Dokud ho nenapíšeš, schválně padá.
 *   Očekávaný výsledek: všechny testy v souboru projdou.
 *
 * JAK ZAČÍT
 *   Podívej se v lekci na třídu TestovaciBeh – má stejnou stavbu (soukromé pole,
 *   readonly vlastnost, konstruktor, metody, které čtou `this`).
 *   `find` a `for...of` znáš z M4 (objekty a pole), `reduce` je popsaný v lekci.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m09/01-tridy.spec.ts
 *   Pak v učebnici u cvičení klikni na „Ověřit“.
 */
import { test, expect } from '@playwright/test';

// Typ jedné položky košíku (type znáš z M4).
type Polozka = { nazev: string; cena: number; pocet: number };

class Kosik {
  // TODO 1: Vlastnost `zakaznik` typu string, která nejde po vytvoření změnit
  //         (klíčové slovo readonly). Hodnotu jí přiřadíš v konstruktoru.

  // TODO 2: Dvě readonly vlastnosti s pravidly e-shopu, rovnou s hodnotou:
  //         cenaDopravy = 99, limitDopravyZdarma = 1000.

  // TODO 3: Soukromá (private) vlastnost `polozky` – pole typu Polozka[],
  //         na začátku prázdné. Soukromá proto, aby ji nikdo zvenku neměnil
  //         jinak než přes metodu pridej().

  constructor(zakaznik: string) {
    // TODO 4: Ulož jméno zákazníka do vlastnosti (pozor na `this.`).
  }

  pridej(nazev: string, cena: number, pocet = 1): void {
    // TODO 5: Pokud položka s tímto názvem v košíku už je, zvyš jí počet kusů.
    //         Jinak přidej novou položku { nazev, cena, pocet }.
  }

  pocetKusu(): number {
    // TODO 6: Součet kusů přes všechny položky.
    return 0;
  }

  pocetDruhu(): number {
    // TODO 6: Počet různých položek (druhů zboží).
    return 0;
  }

  mezisoucet(): number {
    // TODO 7: Součet cena × počet přes všechny položky.
    return 0;
  }

  doprava(): number {
    // TODO 7: 0 pro prázdný košík, 0 od limitu dopravy zdarma (včetně),
    //         jinak cena dopravy. Použij vlastnosti, ne čísla 99 a 1000 –
    //         pravidlo pak žije na jednom místě.
    return 0;
  }

  celkem(): number {
    // TODO 7: Mezisoučet + doprava. Zavolej vlastní metody přes `this.`.
    return 0;
  }
}

// ---------------------------------------------------------------
// Testy – připravené, nemusíš je měnit (kromě TODO 8 na konci).
// ---------------------------------------------------------------

test('nový košík je prázdný a patří zadanému zákazníkovi', () => {
  const kosik = new Kosik('tester');

  expect(kosik.zakaznik).toBe('tester');
  expect(kosik.pocetKusu()).toBe(0);
  expect(kosik.mezisoucet()).toBe(0);
  expect(kosik.doprava()).toBe(0);
  expect(kosik.celkem()).toBe(0);
});

test('3× Bug Mug stojí 897 Kč + 99 Kč doprava', () => {
  const kosik = new Kosik('tester');
  kosik.pridej('Bug Mug', 299, 3);

  expect(kosik.pocetKusu()).toBe(3);
  expect(kosik.pocetDruhu()).toBe(1);
  expect(kosik.mezisoucet()).toBe(897);
  expect(kosik.doprava()).toBe(99);
  // Stejné číslo uvidíš v e-shopu v košíku jako „Celkem“.
  expect(kosik.celkem()).toBe(996);
});

test('opakované přidání stejného produktu jen zvýší počet kusů', () => {
  const kosik = new Kosik('tester');
  kosik.pridej('Bug Mug', 299, 2);
  kosik.pridej('Bug Mug', 299);

  expect(kosik.pocetDruhu()).toBe(1);
  expect(kosik.pocetKusu()).toBe(3);
});

test('dva druhy zboží: kusy a druhy jsou různá čísla', () => {
  const kosik = new Kosik('tester');
  kosik.pridej('Bug Mug', 299, 2);
  kosik.pridej('Selenium vs Playwright Poster', 199);

  // Rozdíl mezi kusy a druhy je přesně to, co rozbíjí bug „kosik-pocitadlo“.
  expect(kosik.pocetKusu()).toBe(3);
  expect(kosik.pocetDruhu()).toBe(2);
  expect(kosik.celkem()).toBe(2 * 299 + 199 + 99);
});

test('každá instance má vlastní položky', () => {
  const kosikTestera = new Kosik('tester');
  const kosikStudentky = new Kosik('student');
  kosikTestera.pridej('Testing Laptop', 25999);

  expect(kosikTestera.pocetKusu()).toBe(1);
  // Druhý košík vznikl ze stejné třídy, ale je to jiný objekt s vlastním polem.
  expect(kosikStudentky.pocetKusu()).toBe(0);
});

test('hraniční hodnoty dopravy zdarma', () => {
  // TODO 8: Napiš test hraničních hodnot pro dopravu zdarma (technika, kterou
  //         znáš z manuálního testování). Vytvoř dva košíky:
  //           - s mezisoučtem 999 Kč  → doprava 99, celkem 1098,
  //           - s mezisoučtem 1000 Kč → doprava 0,  celkem 1000.
  //         Ceny si klidně vymysli (třída nekontroluje, jestli produkt existuje).
  //         Potom následující řádek smaž. Bez něj by prázdný test prošel,
  //         přestože nic neověřuje.
  throw new Error('TODO 8: test hraničních hodnot zatím chybí');
});
