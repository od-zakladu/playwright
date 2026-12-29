---
id: m04-l02
nazev: Objekty a pole
cas: 65
cil: |
  Po této lekci:
  - vytvoříš objekt a přečteš i změníš jeho vlastnosti, včetně vnořených,
  - vysvětlíš, co dělá destrukturalizace a co znamená `({ page })` v hlavičce testu,
  - pracuješ s polem: index od 0, `length`, `for...of`, `includes`, `map`, `filter`, `find`,
  - popíšeš tvar objektu přes `type` a rozlišíš JSON text od objektu v paměti,
  - porovnáš objekty a pole v testu podle obsahu (`toEqual`, `toMatchObject`), ne přes `toBe`.
pojmy:
  - pojem: Objekt
    anglicky: object
    vysvetleni: |
      Hodnota složená z pojmenovaných vlastností: `{ name: 'Bug Mug', price: 299 }`.
      Popisuje jednu „věc“, například produkt, účet nebo nastavení.
  - pojem: Vlastnost
    anglicky: property
    vysvetleni: |
      Dvojice název a hodnota v objektu. Čte se tečkou (`mug.price`) nebo hranatými
      závorkami (`mug['price']`). Neexistující vlastnost má hodnotu `undefined`.
  - pojem: Pole
    anglicky: array
    vysvetleni: |
      Uspořádaný seznam hodnot: `[599, 799, 299]`. Prvky mají index **od 0**, počet prvků
      udává `length`. Typ se zapisuje například `number[]` nebo `Produkt[]`.
  - pojem: Destrukturalizace
    anglicky: destructuring
    vysvetleni: |
      Zkrácený zápis, který z objektu vytáhne vlastnosti do stejnojmenných proměnných:
      `const { name, price } = mug;`. Stejný tvar má `({ page })` v hlavičce testu.
kviz:
  - otazka: |
      Test má pole `produkty` se všemi osmi produkty e-shopu v pořadí podle `id`. Řádek
      `const prvni = produkty[1];` má vybrat první produkt. Co v `prvni` bude?
    moznosti:
      - text: Playwright Handbook, protože číslo 1 označuje první položku seznamu.
        proc: |
          Ne. Indexy polí začínají od **0**. První produkt je `produkty[0]`.
      - text: TypeScript Masterclass, protože index 1 patří druhému produktu.
        spravne: true
        proc: |
          Ano. `produkty[0]` je první, `produkty[1]` druhý a poslední je
          `produkty[produkty.length - 1]`. Jde o známou chybu o jedna na hranici.
      - text: "`undefined`, protože pod indexem 1 pole nic nemá."
        proc: |
          Pole má 8 prvků, tedy indexy 0 až 7. `undefined` by vrátil třeba `produkty[8]`.
      - text: Nic, test skončí chybou, protože index musí být název produktu.
        proc: |
          Index pole je číslo pořadí. Hledání podle názvu dělá metoda `find`.
  - otazka: |
      Hlavičku `async ({ page }) => …` znáš z M3. Který řádek udělá s obyčejným objektem
      `mug` totéž, co složené závorky v hlavičce udělají s objektem od Playwrightu?
    moznosti:
      - text: "`const name = { mug };`"
        proc: |
          Tady vzniká **nový objekt** s vlastností `mug`. Závorky vpravo objekt skládají,
          rozebírá se jen vlevo od `=`.
      - text: "`const { name } = mug;`"
        spravne: true
        proc: |
          Ano. Z objektu `mug` se vezme vlastnost `name` do proměnné `name`. Hlavička testu
          takhle bere `page` z objektu, který dostane jako parametr.
      - text: "`const mug = { name };`"
        proc: |
          Opačný směr: z proměnné `name` se skládá objekt `mug`. Nic se z objektu nevytahuje.
      - text: "`const name = mug;`"
        proc: |
          Do `name` se dostane celý objekt, ne jeho vlastnost. Přesně tenhle rozdíl by byl
          mezi `page` a `{ page }`.
  - otazka: |
      Test obsahuje `expect(nazvy).toBe(['Testing Laptop', 'USB-C Hub']);`. Pole `nazvy` má
      přesně tyhle dva texty ve stejném pořadí. Co se stane?
    moznosti:
      - text: Test projde, protože obě pole mají stejný obsah ve stejném pořadí.
        proc: |
          `toBe` neporovnává obsah, ale to, jestli jde o **tentýž** objekt. Dvě pole se
          stejným obsahem jsou dva různé objekty.
      - text: "Test selže a výpis uvede `Received: serializes to the same string`."
        spravne: true
        proc: |
          Ano. Hodnoty vypadají stejně, ale nejsou to tatáž pole. Na porovnání obsahu patří
          `toEqual`.
      - text: Test se vůbec nespustí, protože pole do `toBe` předat nejde.
        proc: |
          Spustí se. `toBe` přijme cokoli, jen u objektů a polí porovnává odkaz.
      - text: Test projde, ale jen když se obě pole předtím seřadí podle abecedy.
        proc: |
          Seřazení nic nezmění, pořád půjde o dvě různá pole.
  - otazka: |
      V testu je `const mug = produkty.find((p) => p.name === 'Bug mug');` a o řádek níž
      `mug.price`. Produkt v katalogu se jmenuje „Bug Mug“. Jak test dopadne?
    moznosti:
      - text: "`find` produkt najde, protože na velikosti písmen v názvu nezáleží."
        proc: |
          `===` porovnává texty přesně. `'Bug mug' === 'Bug Mug'` je `false`.
      - text: "`find` vrátí prázdné pole a v `mug.price` bude `undefined`."
        proc: |
          Prázdné pole vrací `filter`. `find` vrací jeden prvek, nebo `undefined`.
      - text: "`find` vyhodí chybu už na svém řádku, protože takový produkt neexistuje."
        proc: |
          „Nenašlo se“ je pro `find` běžná odpověď. Chyba vznikne, až když se z `undefined`
          něco čte.
      - text: "`find` vrátí `undefined` a čtení `mug.price` skončí chybou `TypeError`."
        spravne: true
        proc: |
          Ano: `Cannot read properties of undefined (reading 'price')`. Chyba se ukáže až
          o řádek pod příčinou. VS Code předem hlásí `'mug' is possibly 'undefined'.`
  - otazka: |
      Na kartě Network v [M2](#/lekce/m02-l03/panel-network) má odpověď `GET /api/products/6` tvar
      `{"success":true,"product":{…}}`. Test ji má jako text v proměnné `odpovedText`. Jak se
      dostane k názvu produktu?
    moznosti:
      - text: "`odpovedText.product.name`, protože text už má tvar objektu."
        proc: |
          Vypadá tak, ale je to `string`. Text vlastnost `product` nemá a čtení `name` z
          `undefined` skončí chybou.
      - text: "`JSON.parse(odpovedText).product.name`"
        spravne: true
        proc: |
          Ano. `JSON.parse` z textu vytvoří objekt a na něm funguje tečková notace i do
          hloubky.
      - text: "`JSON.stringify(odpovedText).product.name`"
        proc: |
          `stringify` dělá opačný převod, z hodnoty text. Výsledkem je zase `string`.
      - text: "`odpovedText['product']['name']`, hranaté závorky text převedou."
        proc: |
          Hranaté závorky jsou jen druhý zápis čtení vlastnosti. Nic nepřevádějí.
  - otazka: |
      Test má `const data: Produkt = JSON.parse(odpovedText);`, kde `Produkt` říká
      `price: number`. Server kvůli chybě pošle `"price":"299"`. Co se stane?
    moznosti:
      - text: Test spadne na tomto řádku, protože text do vlastnosti typu `number` nepatří.
        proc: |
          Typ se za běhu nekontroluje, anotace se před spuštěním odstraní.
      - text: Řádek projde a v `data.price` je dál text. Chybu odhalí až aserce.
        spravne: true
        proc: |
          Ano. Typ je popis pro kontrolu kódu. Co opravdu přišlo, ověří
          `expect(data.price).toBe(299)`.
      - text: VS Code řádek podtrhne, protože cena v odpovědi má špatný typ.
        proc: |
          VS Code data ze serveru nevidí, kontroluje jen zapsaný kód. `JSON.parse` navíc
          vrací typ `any`, u kterého se nehlídá nic.
      - text: Text `"299"` se při přiřazení sám převede na číslo, protože to typ žádá.
        proc: |
          Typ nic nepřevádí. `data.price + 99` by dalo `'29999'`, stejná past jako
          v [lekci 01](#/lekce/m04-l01/operatory).
cviceni:
  - id: m04-c02
    nazev: "Testovací data: objekty a pole"
    soubor: cviceni/m04/02-testovaci-data.spec.ts
    reseni: reseni/m04/02-testovaci-data.spec.ts
---

{{grafika m04-l02-kresba | V objektu najdeš vlastnost podle jména na štítku. V poli vybíráš podle indexu a první místo má číslo 0.}}

[Lekce 01](#/lekce/m04-l01) pracovala s jednotlivými hodnotami. Skutečná data ale jednotlivá
nejsou: produkt má název, cenu, kategorii a sklad a katalog má produktů osm. Tahle lekce přidává
dva způsoby, jak hodnoty skládat, **objekty** a **pole**, a cestou vysvětlí složené závorky
v `({ page })`.

:::proc
Velká část toho, s čím test pracuje, je objekt nebo pole. `page` je objekt. Konfigurace
v `playwright.config.ts` je objekt. Volby v `getByRole('button', { name: 'Přihlásit se' })` jsou
objekt a [M5](#/lekce/m05-l02/getbyrole-role-a-volby) je rozebere. Testovací data bývají pole objektů, ze kterého
[M7](#/lekce/m07-l02/parametrizovane-testy) vyrobí parametrizované testy. A odpovědi API, o kterých mluvila
[M2](#/lekce/m02-l03/api-a-json-data-misto-stranek), jsou objekty a pole zapsané jako text.

Metody `map`, `filter` a `find` jsou navíc první místo, kde se funkce předává jako hodnota. Na
tom stojí [lekce 03](#/lekce/m04-l03/funkce-je-hodnota).
:::

:::tester
- **Objekt jako ticket v Jiře.** Má pojmenované položky (*Summary*, *Priority*, *Status*) a ke
  každé se dostaneš jménem, ne pořadím. Položka *Environment* s prohlížečem a verzí je objekt
  v objektu.
- **Pole objektů jako tabulka testovacích dat.** Řádky jdou popořadě a mají stejné sloupce.
  V tabulkovém editoru má první řádek číslo 1, v poli index 0.
- **`filter` a `find` jako hledání v Jiře.** „Všechny bugy s prioritou High“ vrátí seznam, klidně
  prázdný. „Ticket QA-142“ je jeden, nebo žádný.
:::

## Objekty

Objekt se zapisuje do složených závorek jako seznam dvojic `název: hodnota` oddělených čárkou.
Každá dvojice je **vlastnost** (*property*).

```ts
const mug = {
  id: 6,
  name: 'Bug Mug',
  price: 299,
  category: 'doplňky',
};

console.log(mug.name);     // 'Bug Mug' – tečková notace
console.log(mug['price']); // 299 – hranaté závorky, hodí se, když je název v proměnné
console.log(mug.color);    // undefined – taková vlastnost není (VS Code řádek podtrhne)

mug.price = 249;           // změna hodnoty vlastnosti
```

Čtení neexistující vlastnosti za běhu chybu nevyhodí, jen vrátí `undefined`. Na velikosti písmen
záleží: `mug.Price` je jiná vlastnost než `mug.price`.

Názvy vlastností jsou tady anglicky, protože přesně takhle je posílá API e-shopu. Hodnotou
vlastnosti může být i další objekt nebo pole. Takhle vypadá zkrácená odpověď
`GET /api/products/6`:

```ts
const odpoved = {
  success: true,
  product: { id: 6, name: 'Bug Mug', price: 299 },
};
console.log(odpoved.product.name); // 'Bug Mug' – tečky se řetězí do hloubky
```

:::pozor `const` nezamyká obsah
`const mug = { … }` znamená, že jméno `mug` bude vždy ukazovat na **tentýž objekt**. Jeho obsah
měnit jde: `mug.price = 249` je v pořádku. Zakázané je jen přiřadit jiný objekt (`mug = { … }`).
S polem je to stejné, do `const` pole můžeš přidávat prvky.
:::

### Objekty jako konfigurace

Objekt se často používá jako **balík nastavení**. Místo řady hodnot v pevném pořadí se předá
jeden objekt, ve kterém je každá volba pojmenovaná:

```ts
page.getByRole('button', { name: 'Přihlásit se', exact: true });

await page.getByTestId('slow-load-btn').click();   // na stránce /about.html
await expect(page.getByTestId('slow-data')).toBeVisible({ timeout: 10000 });
```

Díky názvům je vidět, co která hodnota znamená, a volby, které nepotřebuješ, vynecháš. Celý
`playwright.config.ts` je jeden velký objekt předaný do `defineConfig({ … })`. Uvnitř najdeš
vnořený objekt `use` s adresou e-shopu a pole `projects`.

### Destrukturalizace: proč `({ page })`

Když chceš z objektu víc vlastností do samostatných proměnných, jde to po jedné:

```ts
const name = mug.name;
const price = mug.price;
```

**Destrukturalizace** (*destructuring*) to zapíše jedním řádkem. Vlevo od `=` se do složených
závorek vyjmenují vlastnosti, které chceš vytáhnout:

```ts
const { name, price } = mug;       // totéž co dva řádky výše
const { name: nazev } = mug;       // jiné jméno proměnné: nazev
```

A teď hlavička testu. Playwright tvé testovací funkci předá **objekt** s připravenými věcmi,
kterým se říká fixtures, například `page`. Zápis `{ page }` v kulatých závorkách z něj vytáhne
vlastnost `page` do proměnné `page`. Zároveň tím Playwrightu říkáš, co má připravit:

```ts
test('nadpis', async ({ page }) => {   // chci stránku v prohlížeči
  await page.goto('/');
});

test('API', async ({ request }) => {   // chci klienta pro API, stránku ne; probírá M10
  // ...
});
```

```mermaid
flowchart LR
  H["Hlavička říká<br/>({ page })"] --> P["Playwright připraví<br/>fixture page"]
  P --> T["V těle testu je<br/>proměnná page"]
```

Složené závorky se tu vynechat nedají. Playwright zápis `async (page) => …` nepřijme: soubor se
nenačte, neproběhne žádný jeho test, a výpis začíná *First argument must use the object
destructuring pattern*. Kdo testovací funkci volá a kdy, vysvětlí [lekce 03](#/lekce/m04-l03/test-nazev-async-page-po-castech).

## Pole

Pole je seznam hodnot v hranatých závorkách:

```ts
const ceny = [599, 799, 299];

console.log(ceny[0]);               // 599 – první prvek má index 0
console.log(ceny[2]);               // 299 – třetí prvek
console.log(ceny[ceny.length - 1]); // 299 – poslední prvek při jakékoli délce
console.log(ceny[3]);               // undefined – mimo rozsah
console.log(ceny.length);           // 3 – počet prvků
console.log(ceny.includes(799));    // true – je v poli tahle hodnota?
ceny.push(199);                     // přidá prvek na konec
```

Čtení mimo rozsah chybu nevyhodí a ani VS Code tu nic nepodtrhne. Potíž se projeví teprve tam,
kde se s `undefined` dál pracuje. Příčina a projev defektu tak nejsou na stejném místě.

### Procházení: `for...of`

**Smyčka** (cyklus) opakuje kus kódu. Nejčitelnější je `for...of`:

```ts
const ceny = [599, 799, 299];
let soucet = 0;

for (const cena of ceny) {
  soucet = soucet + cena; // 599, potom 1398, potom 1697
}
console.log(soucet);      // 1697
```

Čti: „pro každou `cena` z pole `ceny` proveď tělo“. Tělo se provede jednou pro každý prvek a
`cena` je pokaždé ten další. Stejným postupem se hledá nejvyšší hodnota. `Math.max` je hotová
funkce, která z předaných čísel vrátí to největší (`Math.min` to nejmenší):

```ts
let nejvyssi = ceny[0];
for (const cena of ceny) {
  nejvyssi = Math.max(nejvyssi, cena); // ponechá větší z obou
}
console.log(nejvyssi);                 // 799
```

### `map`, `filter`, `find`

Tři metody pole, které budeš v testech potkávat pořád. Každé předáš **krátkou šipkovou funkci**
a pole ji zavolá pro jednotlivé prvky. Zápis `(p) => p.price < 500` čti: „pro prvek `p` vrať, zda
je jeho cena menší než 500“. Jak šipková funkce funguje, rozebere
[lekce 03](#/lekce/m04-l03/sipkova-funkce), teď stačí tenhle vzor.

| Metoda | Co vrací |
|---|---|
| `filter` | **nové pole** prvků, pro které funkce vrátila `true` (klidně prázdné) |
| `map` | **nové pole** stejné délky, místo každého prvku je výsledek funkce |
| `find` | **první prvek**, pro který funkce vrátila `true`, jinak `undefined` |

```ts
const produkty = [
  { id: 1, name: 'Playwright Handbook', price: 599, category: 'knihy' },
  { id: 2, name: 'TypeScript Masterclass', price: 799, category: 'knihy' },
  { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky' },
];

const knihy = produkty.filter((p) => p.category === 'knihy'); // dva objekty
const nazvy = produkty.map((p) => p.name);      // tři texty, názvy všech produktů
const mug = produkty.find((p) => p.id === 6);   // jeden objekt: Bug Mug
const nic = produkty.find((p) => p.id === 99);  // undefined
```

Výsledkem `filter` je zase pole, takže se metody dají řetězit:
`produkty.filter((p) => p.price < 700).map((p) => p.name)` dá názvy levnějších produktů.

:::kapota Nové pole, ale stejné objekty
`filter` vytvoří nové pole, objekty v něm ale nekopíruje. V proměnné totiž není objekt samotný,
jen **odkaz** na něj, a do nového pole se zkopíruje ten odkaz (*shallow copy*, mělká kopie).

```ts
const mug = { name: 'Bug Mug', price: 299 };
const levne = [mug].filter((p) => p.price < 500);
levne[0].price = 1;
console.log(mug.price); // 1 – je to tentýž objekt
```

V testu to znamená, že úprava dat „jen ve vyfiltrovaném seznamu“ změní i původní data.
:::

### Když `find` nic nenajde

Stačí překlep a `find` vrátí `undefined`:

```ts
const mug = produkty.find((p) => p.name === 'Bug mug'); // malé m
console.log(mug);       // undefined
console.log(mug.price); // TypeError: Cannot read properties of undefined (reading 'price')
```

VS Code na to upozorní dřív než běh: poslední řádek podtrhne hláškou
*'mug' is possibly 'undefined'.* V testu je nejjednodušší ověřit výsledek `find` rovnou celý:

```ts
expect(mug).toMatchObject({ name: 'Bug Mug', price: 299 });
```

`toMatchObject` zkontroluje vyjmenované vlastnosti a ostatní nechá být. Když `find` nic nenašel,
aserce selže s `Received has value: undefined`. Samotnou existenci ověří
`expect(mug).toBeDefined()`. Podtržení u dalšího `mug.price` ale nezmizí, protože TypeScript si
z aserce neodvodí, že hodnota existuje. Umí to z podmínky, a tu zavede
[lekce 03](#/lekce/m04-l03/if-a-hodnota-ktera-mozna-chybi).

### Pole objektů jako testovací data

Pole objektů je přirozený tvar testovacích dat, jeden objekt je jeden řádek tabulky:

```ts
const ucty = [
  { jmeno: 'tester', heslo: 'test123', pozdrav: 'Ahoj, Test Analytik!' },
  { jmeno: 'admin', heslo: 'admin123', pozdrav: 'Ahoj, Administrátor!' },
];

for (const ucet of ucty) {
  console.log(`Po přihlášení účtu ${ucet.jmeno} čekám „${ucet.pozdrav}“`);
}
```

Z takové tabulky vzniknou v [M7](#/lekce/m07-l02/parametrizovane-testy) data-driven testy, jeden test na řádek.

## Typ objektu

TypeScript umí popsat i **tvar** objektu. Slovo `type` dá takovému popisu jméno:

```ts
type Produkt = {
  id: number;
  name: string;
  price: number;
  category: string;
  stock?: number; // ? = volitelná vlastnost, smí chybět
};

const mug: Produkt = { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky' };
const produkty: Produkt[] = [mug]; // Produkt[] = pole produktů
```

Získáš tím napovídání po napsání `mug.` a kontrolu ještě před spuštěním:

- překlep `mug.prize`: *Property 'prize' does not exist on type 'Produkt'. Did you mean 'price'?*
- produkt bez ceny: *Property 'price' is missing in type …*
- cena jako text `'299'`: *Type 'string' is not assignable to type 'number'.*

Stejně jako ostatní typy z [lekce 01](#/lekce/m04-l01/javascript-a-typescript) `type` za běhu neexistuje. V cizím kódu
potkáš i `interface Produkt { … }`, pro popis tvaru objektu slouží velmi podobně.

## JSON vs. objekt

V [M2](#/lekce/m02-l03/api-a-json-data-misto-stranek) zaznělo, že se JSON objektům v TypeScriptu nápadně podobá. Rozdíl je
ale zásadní: **JSON je text**, který cestuje po síti, **objekt je hodnota v paměti** programu.
Mezi nimi se převádí:

```ts
const text = '{"success":true,"product":{"id":6,"name":"Bug Mug","price":299}}';
console.log(typeof text);      // 'string' – text.product nefunguje

const odpoved = JSON.parse(text);                   // text → objekt
console.log(odpoved.product.price);                 // 299

console.log(JSON.stringify({ name: 'Bug Mug' }));   // objekt → text {"name":"Bug Mug"}
```

JSON má přísnější pravidla než zápis objektu v kódu: názvy vlastností i texty jsou v dvojitých
uvozovkách, za poslední položkou nesmí být čárka a komentáře ani `undefined` v něm nejsou. Text,
který pravidla poruší, `JSON.parse` odmítne. U apostrofů hlásí
`SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)`.

Výsledek `JSON.parse` má v TypeScriptu typ `any`, tedy „cokoli“. U takové hodnoty se nehlídá nic,
ani překlep `odpoved.product.prize`. A připsaný typ (`const data: Produkt = JSON.parse(…)`) data
**neověří**, jen slíbí VS Code, že tak vypadají. Co server opravdu poslal, ověří až aserce.

## Porovnávání v asercích: `toBe` vs. `toEqual`

Na čísla a texty stačí `toBe`. Objekty a pole se ale porovnávají podle **odkazu**: `toBe` se ptá,
jestli jde o tentýž objekt. Dva objekty se stejným obsahem jsou dva různé objekty.

```ts
expect(['Bug Mug']).toBe(['Bug Mug']);    // selže
expect(['Bug Mug']).toEqual(['Bug Mug']); // projde, porovná obsah
```

Hláška prvního řádku (Playwright 1.65) na to sama upozorní:

```text
Error: expect(received).toBe(expected) // Object.is equality

If it should pass with deep equality, replace "toBe" with "toStrictEqual"

Expected: ["Bug Mug"]
Received: serializes to the same string
```

| Aserce | Co ověří |
|---|---|
| `toEqual(ocekavane)` | stejný obsah do hloubky; vlastnosti s hodnotou `undefined` přehlíží |
| `toStrictEqual(ocekavane)` | totéž přísněji, například `undefined` vlastnost se nerovná chybějící |
| `toMatchObject(cast)` | objekt obsahuje aspoň vyjmenované vlastnosti |
| `toContain(prvek)` | pole obsahuje hodnotu, text obsahuje podřetězec |
| `toContainEqual(objekt)` | pole obsahuje objekt se stejným obsahem |
| `toHaveLength(n)` | pole nebo text má délku `n` |

Když `toEqual` selže, vypíše rozdíl po řádcích: `- Expected` je očekávání, `+ Received`
skutečnost.

:::zkus Objekty a pole na hřišti
1. Z kořene projektu spusť `node kurzy/playwright/cviceni/m04/hriste.ts` a projdi sekci
   *Lekce 02*.
2. Ve funkci `lekce2()` změň u `find` hledaný text `'Handbook'` na `'handbook'`. Co vypíše řádek
   `Handbook:`?
3. Do pole `produkty` tamtéž přidej řádek pro USB-C Hub (`id` 8, cena 899, kategorie
   `elektronika`). Které výpisy se změní?

:::odpoved
Ad 2: `Handbook: undefined`. `includes` u textu, kde na rozdíl od pole hledá podřetězec, rozlišuje
velikost písmen, takže `find` nenajde nic.

Ad 3: Změní se `Počet`, ve výpisu smyčky přibude řádek a v `názvy` čtvrtý text. `Knihy: 2`
zůstane. Kód, který pracuje s polem obecně, se datům přizpůsobí sám.
:::
:::

{{cviceni m04-c02}}

Kostra obsahuje všech osm produktů e-shopu s vlastnostmi `id`, `name`, `price`, `category` a
`stock`. V šesti testech zjistíš počet, najdeš produkt, vyfiltruješ kategorii, určíš
nejlevnější, sečteš ceny a přečteš JSON. Kontrolní otázka: fungoval by tvůj kód i po přidání
devátého produktu? Pracuj po jednom testu a obsah proměnné si vypisuj přes `console.log`.

```powershell
npx playwright test cviceni/m04/02-testovaci-data.spec.ts
```

Až budou všechny testy zelené, klikni na kartě cvičení na **Ověřit**.

:::omyly
- **Index o jedna vedle.** `pole[1]` je druhý prvek, poslední je `pole[pole.length - 1]`.
- **`toBe` u polí a objektů** končí na *serializes to the same string*. Patří tam `toEqual`.
- **`toContain` s objektem** selže, i když v poli „stejný“ objekt je. Hláška radí
  `toContainEqual`.
- **`Cannot read properties of undefined (reading 'price')`.** `find` nic nenašel, nejčastěji
  kvůli překlepu nebo velikosti písmen v hledaném textu.
- **`filter` místo `find`.** `filter` vrací pole, i když v něm je jediný prvek:
  *Property 'name' does not exist on type 'Produkt[]'.*
- **Překlep ve vlastnosti** (`p.prize`) dá za běhu `undefined` a ve výpočtu `NaN`. S typem
  `Produkt` ho VS Code podtrhne.
- **`JSON.parse` na textu s apostrofy** skončí `SyntaxError`. JSON vyžaduje dvojité uvozovky.
:::

:::shrnuti
- **Objekt** má pojmenované vlastnosti: `mug.price`, do hloubky `odpoved.product.name`.
  Neexistující vlastnost je `undefined`.
- **Destrukturalizace** `const { name, price } = mug;`. Hlavička `({ page })` si tak bere
  fixture `page` a říká Playwrightu, co připravit.
- **Pole** má index od 0 a `length`. Prochází se přes `for...of`.
- `filter` vrací pole, `map` pole stejné délky, `find` prvek nebo **`undefined`**.
- **`type`** popisuje tvar objektu pro kontrolu kódu. Data ze serveru neověří.
- **JSON je text**: `JSON.parse` z něj udělá objekt, `JSON.stringify` naopak.
- Objekty a pole porovnávej přes `toEqual` nebo `toMatchObject`, ne `toBe`.
:::

:::zdroje
- MDN: [Working with objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects)
  a [Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring)
  – vlastnosti, vnoření, odkazy na objekty a rozebrání do proměnných (stav k prosinci 2026).
- MDN: [Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array),
  [find](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find),
  [filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter),
  [map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map),
  [for...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of) a
  [Math.max](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/max)
  – indexy, metody polí a smyčka (stav k prosinci 2026).
- MDN: [JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)
  – převod textu a pravidla zápisu (stav k prosinci 2026).
- TypeScript Handbook: [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) a
  [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) – `type`,
  volitelné vlastnosti, `interface` a `any` (stav k prosinci 2026).
- Playwright: [Fixtures](https://playwright.dev/docs/test-fixtures) a
  [GenericAssertions](https://playwright.dev/docs/api/class-genericassertions) – `{ page }`
  v hlavičce testu a aserce nad objekty a poli (stav k prosinci 2026).
:::
