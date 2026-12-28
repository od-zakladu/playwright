/**
 * ============================================
 * HŘIŠTĚ – M4 · TypeScript pro testery
 * ============================================
 *
 * Tohle NENÍ test. Je to obyčejný program, na kterém si zkoušíš, jak se chová
 * TypeScript. Spustíš ho v terminálu (z kořene projektu):
 *
 *     node kurzy/playwright/cviceni/m04/hriste.ts
 *
 * Node.js 24 umí TypeScript spustit přímo: typové anotace před spuštěním
 * jednoduše vymaže („type stripping“) a zbytek vykoná jako JavaScript.
 * Typy přitom NEKONTROLUJE – to dělá VS Code (červené podtržení) nebo
 *     npx tsc --noEmit -p .
 * Syntaxi, kterou nejde jen vymazat (například `enum`), Node.js takto nespustí.
 *
 * Jak hřiště používat:
 *   - Každá sekce odpovídá jedné lekci M4. Čti komentáře, uprav hodnoty,
 *     spusť znovu a sleduj, co se vypíše.
 *   - Klidně sem piš vlastní pokusy. Hřiště se neověřuje, nic tu nerozbiješ.
 *   - Když chceš sekci vypnout, zakomentuj její volání úplně dole (Ctrl+/).
 *
 * Proč jsou ukázky zabalené do funkcí (function lekce1() { ... })?
 *   Aby proměnné z jedné sekce nekolidovaly s druhou (scope – lekce 03) a aby
 *   šly sekce jednotlivě vypínat. Proč je async ukázka zvlášť, vysvětluje lekce 04.
 *
 * Proč tu není `import` ani `await` mimo funkci?
 *   Nejbližší package.json (kurzy/playwright/package.json) má "type": "commonjs",
 *   takže Node.js soubor nebere jako ES modul a `import` by skončil chybou
 *   „Cannot use import statement outside a module“. Moduly a importy si vyzkoušíš
 *   v lekci 05 přímo v Playwright testech.
 */

// ============================================
// Lekce 01 – hodnoty, typy, proměnné
// ============================================
function lekce1() {
  console.log('\n=== Lekce 01: hodnoty a typy ===');

  // const = jméno, které už nikdy neukáže na jinou hodnotu
  const jmenoUzivatele = 'tester';
  // let = jméno, kterému můžeš později přiřadit novou hodnotu
  let pocetKusu = 1;
  pocetKusu = pocetKusu + 2;

  // Anotace typu (: number) je nepovinná – TypeScript typ odvodí sám (inference)
  const cena: number = 299;
  const prihlasen = true;

  // typeof prozradí typ hodnoty za běhu programu
  console.log(jmenoUzivatele, typeof jmenoUzivatele);
  console.log(pocetKusu, typeof pocetKusu);
  console.log(cena * pocetKusu, typeof prihlasen);

  // Template literal: zpětné apostrofy a ${...} pro vložení hodnoty
  console.log(`Ahoj, ${jmenoUzivatele}! Košík: ${pocetKusu} ks za ${cena * pocetKusu} Kč`);

  // === vs == : == před porovnáním převádí typy, === ne.
  // (5 as unknown) jen umlčí TypeScript – ten by porovnání textu s číslem rovnou
  // označil za chybu („…have no overlap“). Zkus cast smazat a podívej se.
  console.log("'5' == 5  ->", '5' == (5 as unknown));
  console.log("'5' === 5 ->", '5' === (5 as unknown));

  // Text a číslo se nesčítají, ale spojují. Typická past u cen přečtených ze stránky.
  const cenaZeStranky = '599';
  console.log("'599' + 99 ->", cenaZeStranky + 99);
  console.log("Number('599') + 99 ->", Number(cenaZeStranky) + 99);
  // NaN (Not a Number) = převod na číslo se nepovedl
  console.log("Number('599 Kč') ->", Number('599 Kč'));

  // Porovnání vrací boolean; && = a zároveň, || = nebo, ! = negace
  const celkem = cena * pocetKusu;
  console.log('doprava zdarma:', celkem >= 1000, '| chybí:', 1000 - celkem);
  console.log('přihlášený a košík od 1000:', prihlasen && celkem >= 1000);

  // Desetinná čísla se ukládají dvojkově, ne vždy přesně
  console.log('0.1 + 0.2 ->', 0.1 + 0.2);

  // undefined = hodnota zatím nebyla přiřazena; null = záměrně „nic“
  let vybranyProdukt: string | undefined;
  console.log('vybranyProdukt:', vybranyProdukt);
  console.log('typeof null ->', typeof null); // známá zvláštnost jazyka

  // POKUS: odkomentuj další řádek. VS Code ho podtrhne (typová chyba),
  // ale Node ho klidně spustí – typy za běhu nikdo nekontroluje.
  // pocetKusu = 'tři';
  console.log('po pokusu:', pocetKusu, typeof pocetKusu);
}

// ============================================
// Lekce 02 – objekty a pole
// ============================================
// Tvar produktu odpovídá tomu, co vrací API e-shopu (GET /api/products) –
// proto anglické názvy vlastností.
type Produkt = {
  id: number;
  name: string;
  price: number;
  category: string;
  stock?: number; // ? = volitelná vlastnost
};

function lekce2() {
  console.log('\n=== Lekce 02: objekty a pole ===');

  const mug: Produkt = { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky', stock: 100 };
  console.log(mug.name, mug['price']);

  // Destrukturalizace: vytáhni vlastnosti do proměnných se stejným jménem.
  // Přesně tohle dělá ({ page }) v hlavičce každého testu.
  const { name, price } = mug;
  console.log(`${name} stojí ${price} Kč`);

  const produkty: Produkt[] = [
    { id: 1, name: 'Playwright Handbook', price: 599, category: 'knihy' },
    { id: 2, name: 'TypeScript Masterclass', price: 799, category: 'knihy' },
    { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky' },
  ];

  console.log('Počet:', produkty.length, '| první:', produkty[0].name);

  for (const p of produkty) {
    console.log(` - ${p.name}: ${p.price} Kč`);
  }

  const knihy = produkty.filter((p) => p.category === 'knihy');
  const nazvy = produkty.map((p) => p.name);
  const handbook = produkty.find((p) => p.name.includes('Handbook'));
  const neexistuje = produkty.find((p) => p.name === 'Laptop');

  console.log('Knihy:', knihy.length, '| názvy:', nazvy);
  console.log('Handbook:', handbook);
  console.log('find bez shody vrací:', neexistuje);

  // const nebrání změně obsahu objektu – jen přiřazení jiného objektu
  mug.price = 249;
  console.log('Zlevněný mug:', mug.price);

  // JSON je text. Objekt je hodnota v paměti. Převod tam a zpět:
  const jsonText = JSON.stringify(mug);
  console.log('JSON:', jsonText, typeof jsonText);
  console.log('Zpět na objekt:', JSON.parse(jsonText).name);

  // Proč toBe u polí selže: dvě pole se stejným obsahem jsou dva různé objekty
  // (=== porovnává odkazy, ne obsah). toEqual porovná obsah.
  const a = [1, 2];
  const b = [1, 2];
  console.log('a === b ->', a === b, '| a === a ->', a === a);
}

// ============================================
// Lekce 03 – funkce
// ============================================
function cenaSDopravou(cena: number): number {
  // Pravidlo e-shopu (eshop/public/cart.html): od 1 000 Kč doprava zdarma, jinak 99 Kč
  if (cena >= 1000) {
    return cena;
  }
  return cena + 99;
}

const formatujCenu = (cena: number, mena: string = 'Kč'): string => `${cena} ${mena}`;

function provedDvakrat(krok: () => void) {
  // krok je callback: funkce, kterou nám někdo předal, a my ji zavoláme
  krok();
  krok();
}

function lekce3() {
  console.log('\n=== Lekce 03: funkce ===');
  console.log('999 ->', cenaSDopravou(999));
  console.log('1000 ->', cenaSDopravou(1000));
  console.log(formatujCenu(299), '|', formatujCenu(12, 'EUR'));

  provedDvakrat(() => console.log('  callback zavolán'));

  // Funkce je hodnota: dá se uložit do proměnné a předat dál
  const zdvojnasob = (x: number) => x * 2;
  console.log([1, 2, 3].map(zdvojnasob));
}

// ============================================
// Lekce 04 – async / await
// ============================================

// Simulace „pomalé operace“ – jako když Playwright čeká na prohlížeč
function pockej(ms: number, vysledek: string): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(vysledek), ms);
  });
}

async function lekce4() {
  console.log('\n=== Lekce 04: async/await ===');

  // Bez await dostaneš Promise (slib), ne výsledek
  const slib = pockej(300, 'stránka načtena');
  console.log('Bez await:', slib);

  // S await funkce počká, až se slib splní, a dostane hodnotu
  const hodnota = await slib;
  console.log('S await:', hodnota);

  // Pořadí: synchronní kód → mikroúlohy (Promise) → časovače (setTimeout)
  console.log('A – synchronní');
  setTimeout(() => console.log('D – setTimeout 0 ms'), 0);
  Promise.resolve().then(() => console.log('C – Promise.then'));
  console.log('B – synchronní');
  await pockej(10, '');

  // Zamítnutý slib (rejected) – jako selhaná akce v Playwrightu
  try {
    await Promise.reject(new Error('Prvek nenalezen'));
  } catch (chyba) {
    console.log('Zachycená chyba:', (chyba as Error).message);
  }

  // Dvě operace najednou – Promise.all (využiješ v M6 s waitForResponse)
  const zacatek = Date.now();
  const [a, b] = await Promise.all([pockej(200, 'první'), pockej(200, 'druhá')]);
  console.log(a, b, `– trvalo cca ${Date.now() - zacatek} ms, ne 400`);
}

// ============================================
// Spuštění sekcí – zakomentuj, co zrovna nechceš vidět
// ============================================
lekce1();
lekce2();
lekce3();
lekce4().then(() => console.log('\nHotovo.'));
