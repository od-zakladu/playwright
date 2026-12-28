/**
 * ============================================
 * Vzorové řešení m09-c01 · Třída Kosik
 * ============================================
 * Lekce: M9 · Proč architektura – a třídy v TypeScriptu (m09-l01)
 *
 * Zadání a specifikace jsou v kostře: cviceni/m09/01-tridy.spec.ts
 * Komentáře tady vysvětlují PROČ je řešení napsané právě takhle.
 */
import { test, expect } from '@playwright/test';

type Polozka = { nazev: string; cena: number; pocet: number };

class Kosik {
  // readonly: po vytvoření košíku se zákazník nemění. Kdyby se o to někdo
  // pokusil (kosik.zakaznik = 'jiny'), VS Code to podtrhne červeně (TS2540).
  readonly zakaznik: string;

  // Pravidla e-shopu jako pojmenované vlastnosti místo „magických čísel“
  // 99 a 1000 rozesetých po metodách. Změní-li se pravidlo, mění se tady.
  readonly cenaDopravy = 99;
  readonly limitDopravyZdarma = 1000;

  // private: zvenku jde košík měnit jen přes pridej(). Kdo by chtěl obejít
  // pravidlo „stejný produkt = vyšší počet“ přímým kosik.polozky.push(...),
  // dostane typovou chybu (TS2341).
  // Pozor: readonly by tu nestačilo – readonly brání jen přiřazení nového pole,
  // ne volání push() na existujícím poli.
  private polozky: Polozka[] = [];

  constructor(zakaznik: string) {
    // Bez `this.` by se parametr `zakaznik` přiřadil sám do sebe a vlastnost
    // instance by zůstala undefined (tsc by hlásil TS2564).
    this.zakaznik = zakaznik;
  }

  pridej(nazev: string, cena: number, pocet = 1): void {
    const existujici = this.polozky.find((p) => p.nazev === nazev);
    if (existujici) {
      // find vrací odkaz na objekt v poli, takže úprava se projeví přímo v košíku.
      existujici.pocet += pocet;
    } else {
      this.polozky.push({ nazev, cena, pocet });
    }
  }

  pocetKusu(): number {
    return this.polozky.reduce((soucet, p) => soucet + p.pocet, 0);
  }

  pocetDruhu(): number {
    return this.polozky.length;
  }

  mezisoucet(): number {
    return this.polozky.reduce((soucet, p) => soucet + p.cena * p.pocet, 0);
  }

  doprava(): number {
    if (this.polozky.length === 0) return 0;
    // >= odpovídá implementaci e-shopu (cart.html: total >= 1000).
    return this.mezisoucet() >= this.limitDopravyZdarma ? 0 : this.cenaDopravy;
  }

  celkem(): number {
    // Metoda volá jiné metody téže instance – vždy přes `this.`.
    return this.mezisoucet() + this.doprava();
  }
}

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

  expect(kosik.pocetKusu()).toBe(3);
  expect(kosik.pocetDruhu()).toBe(2);
  expect(kosik.celkem()).toBe(2 * 299 + 199 + 99);
});

test('každá instance má vlastní položky', () => {
  const kosikTestera = new Kosik('tester');
  const kosikStudentky = new Kosik('student');
  kosikTestera.pridej('Testing Laptop', 25999);

  expect(kosikTestera.pocetKusu()).toBe(1);
  expect(kosikStudentky.pocetKusu()).toBe(0);
});

test('hraniční hodnoty dopravy zdarma', () => {
  // Těsně pod hranicí: doprava se platí.
  const podHranici = new Kosik('tester');
  podHranici.pridej('Zboží za 999', 999);
  expect(podHranici.doprava()).toBe(99);
  expect(podHranici.celkem()).toBe(1098);

  // Přesně na hranici: specifikace říká „od 1 000 Kč včetně“ → zdarma.
  // Kdyby někdo v doprava() napsal > místo >=, selže právě tenhle řádek.
  const naHranici = new Kosik('tester');
  naHranici.pridej('Zboží za 500', 500, 2);
  expect(naHranici.doprava()).toBe(0);
  expect(naHranici.celkem()).toBe(1000);
});
