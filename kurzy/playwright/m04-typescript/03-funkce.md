---
id: m04-l03
nazev: Funkce
cas: 70
cil: |
  Po této lekci:
  - napíšeš funkci s typovanými parametry, výchozí hodnotou a návratovou hodnotou, jako deklaraci i jako šipkovou funkci,
  - rozvětvíš program podmínkou `if` / `else` a ohlídáš v ní hraniční hodnotu,
  - rozumíš, že funkce je hodnota, co je callback a jak s ním pracují `filter`, `map` a `find`,
  - vysvětlíš zápis `test('název', async ({ page }) => { … })`: kdo tu funkci volá, kdy a s čím,
  - víš, kde je proměnná vidět, a napíšeš pomocnou funkci `prihlas(page, jmeno, heslo)`.
pojmy:
  - pojem: Funkce
    anglicky: function
    vysvetleni: |
      Kus kódu se jménem nebo uložený v proměnné, který se provede, až když ho někdo zavolá
      (`nazev(argumenty)`). Může dostat vstupy a vrátit výsledek.
  - pojem: Parametr / argument
    anglicky: parameter / argument
    vysvetleni: |
      **Parametr** je jméno vstupu v definici funkce (`function prihlas(jmeno: string)`),
      **argument** je konkrétní hodnota předaná při volání (`prihlas('tester')`).
  - pojem: Návratová hodnota
    anglicky: return value
    vysvetleni: |
      Hodnota, kterou funkce vrátí přes `return` a kterou dostane ten, kdo ji zavolal.
      Funkce, která žádnou hodnotu nevrací, dává `undefined`. `return` funkci zároveň ukončí.
  - pojem: Šipková funkce
    anglicky: arrow function
    vysvetleni: |
      Kratší zápis funkce se šipkou `=>`. Bez složených závorek vrací výsledek výrazu sama,
      s tělem v `{ }` je potřeba `return`.
  - pojem: Callback
    anglicky: callback
    vysvetleni: |
      Funkce předaná jako argument jiné funkci, která ji zavolá. `produkty.filter((p) => …)`
      i `test('…', async ({ page }) => …)` dostávají callback.
kviz:
  - otazka: |
      Test má pole `produkty` s cenami 2 499 a 299 a řádek
      `const drahe = produkty.filter((p) => { p.price > 1000; });`. Následné
      `expect(drahe).toHaveLength(1)` selže s `Received array: []`. V čem je chyba?
    moznosti:
      - text: Metoda `filter` porovnává jen texty, na ceny je potřeba cyklus `for...of`.
        proc: |
          `filter` porovnává to, co porovná tvoje funkce, a čísla jí nevadí. Cyklus by stejný
          výsledek jen zapsal delším způsobem.
      - text: Místo `filter` tu patří `find`, protože drahý produkt je v poli jen jeden.
        proc: |
          `find` by vrátil jeden prvek, ne pole. A se stejnou funkcí bez `return` by nenašel
          nic, vrátil by `undefined`.
      - text: Šipková funkce má tělo ve složených závorkách, ale chybí v něm `return`.
        spravne: true
        proc: |
          Ano. Porovnání se spočítá a zahodí, funkce vrátí `undefined` a `filter` nepustí
          žádný prvek. Správně je `(p) => p.price > 1000` nebo `{ return p.price > 1000; }`.
      - text: Parametr `p` nemá napsaný typ, a proto funkce neví, co je vlastnost `price`.
        proc: |
          Typ parametru callbacku TypeScript odvodí z pole. Navíc typy za běhu na výsledek
          nemají vliv.
  - otazka: |
      Pravidlo e-shopu je „od 1 000 Kč včetně je doprava zdarma“. Kolega napsal v
      `cenaSDopravou` podmínku `if (cena > 1000)` a ověřil ji hodnotami 299 a 25 999. Obě
      prošly. Která hodnota chybu odhalí?
    moznosti:
      - text: Hodnota 999, protože leží těsně pod hranicí a doprava se má ještě platit.
        proc: |
          999 dá u `>` i `>=` stejný výsledek, 1 098. Je to užitečná hraniční hodnota, ale
          tenhle rozdíl neukáže.
      - text: Hodnota 1 001, protože je to první celá cena nad hranicí dopravy zdarma.
        proc: |
          1 001 je větší než 1 000 i větší nebo rovno 1 000, obě podmínky se shodnou.
      - text: Hodnota 1 000, protože jen na samotné hranici se `>` a `>=` liší.
        spravne: true
        proc: |
          Ano. S `>` vyjde 1 099 místo 1 000. Analýza hraničních hodnot (999, 1 000, 1 001)
          tu funguje stejně jako v manuálním testu.
      - text: Žádná, protože `>` a `>=` se u celých korun nemohou lišit.
        proc: |
          Liší se přesně v jednom bodě, v hranici samotné.
  - otazka: |
      Pomocná funkce má hlavičku
      `async function prihlas(page: Page, jmeno: string, heslo: string)`. V testu je
      `await prihlas(page, 'tester');`. Co se stane po spuštění testu?
    moznosti:
      - text: Playwright test vůbec nespustí, protože při načtení zjistí chybějící argument.
        proc: |
          Playwright typy nekontroluje (jak ukázala [lekce 01](#/lekce/m04-l01/javascript-a-typescript)). Chybějící argument
          ohlásí VS Code a `tsc`, běh to nezastaví.
      - text: Playwright si heslo doplní z konfigurace projektu a přihlášení proběhne.
        proc: |
          Nic takového se neděje. Funkce dostane jen to, co jí volání předá.
      - text: Funkce se rozběhne, v `heslo` bude `undefined` a `fill` uvnitř ní na tom skončí chybou.
        spravne: true
        proc: |
          Ano: `locator.fill: value: expected string, got undefined`. VS Code to hlásí předem
          jako *Expected 3 arguments, but got 2.*
      - text: Pole Heslo zůstane prázdné a přihlašovací formulář ukáže hlášku u pole.
        proc: |
          `fill` nedostane prázdný text, ale `undefined`, a to Playwright odmítne dřív, než
          dojde na tlačítko.
  - otazka: |
      Kolegyně spustila `npx playwright test --list` a viděla názvy všech testů, i když
      e-shop se v žádném z nich neotevřel. Kde byla v tu chvíli těla testů?
    moznosti:
      - text: Proběhla bez prohlížeče, protože `--list` jen potlačí otevření okna.
        proc: |
          Okno se neotevírá ani při běžném běhu. `--list` testy nespouští vůbec.
      - text: Uložená jako callbacky, které funkce `test` přijala a nikdo je nezavolal.
        spravne: true
        proc: |
          Ano. Při načtení souboru funkce `test` jen zaregistruje název a tvoji funkci.
          Volá ji až Playwright, když test spouští.
      - text: Playwright je ze souboru přeskočil a přečetl jen řetězce s názvy testů.
        proc: |
          Soubor se opravdu vykoná shora dolů, i volání `test(…)`. Neprovede se jen funkce
          předaná jako druhý argument.
      - text: Zavolala se všechna, ale bez fixtures, takže skončila hned na prvním řádku.
        proc: |
          To by v nich vznikaly chyby. Žádné volání neproběhne.
  - otazka: |
      Soubor s testy má nahoře `test.beforeEach(async ({ page }) => { … })`, jako v
      [M3](#/lekce/m03-l03/vic-testu-test-describe-a-test-beforeeach). Kdo tu šipkovou funkci volá a kdy?
    moznosti:
      - text: Volá ji Playwright před každým testem a předá jí fixtures.
        spravne: true
        proc: |
          Ano. Je to callback jako tělo testu, proto má stejnou hlavičku `({ page })`
          a dostane stejnou stránku jako test, který po ní následuje.
      - text: Volá ji každý test sám na svém prvním řádku, proto mají stejnou hlavičku.
        proc: |
          V testu žádné takové volání není. Spouštění hooků řídí Playwright.
      - text: Volá ji `beforeEach` jednou, ve chvíli, kdy Playwright soubor načítá.
        proc: |
          Při načtení se hook jen zaregistruje. V tu chvíli žádná stránka ještě neexistuje.
      - text: Volá ji Playwright jednou před celým souborem a stránku pak testy sdílejí.
        proc: |
          Jednou před testy běží `beforeAll`. `beforeEach` se opakuje a každý test má
          vlastní stránku.
  - otazka: |
      Nad testy stojí `let pocetPolozek = 0;`. Test A do ní zapíše 3, test B čeká 0.
      Na tvém počítači oba procházejí, na CI je test B v reportu označený jako *flaky*.
      Config je z projektu kurzu. Co se děje?
    moznosti:
      - text: Na CI běží testy v jednom workeru a sdílejí proměnnou, opakování běží v novém.
        spravne: true
        proc: |
          Ano. Na CI je `workers: 1`, takže B vidí 3 a selže. Opakovaný pokus spustí nový
          worker, soubor se načte znovu a B projde. Lokálně testy dostaly každý svůj worker.
      - text: Proměnná `let` se mezi testy vždy sama vynuluje, takže chyba musí být v aplikaci.
        proc: |
          Nevynuluje se. Žije tak dlouho jako worker, který soubor načetl. Do aplikace navíc
          nepatří, je jen v testovacím kódu.
      - text: CI má jiný TypeScript, který proměnné mimo testy vyhodnocuje v jiném pořadí.
        proc: |
          Verze TypeScriptu pořadí běhu neurčuje. Typy se před spuštěním odstraní.
      - text: Test B je na CI pomalejší a vypršel mu časový limit dřív, než dostal hodnotu.
        proc: |
          Porovnání čísla v paměti na nic nečeká. Hláška by ukázala `Received: 3`, ne
          timeout.
cviceni:
  - id: m04-c03
    nazev: Funkce a pomocná funkce prihlas
    soubor: cviceni/m04/03-funkce.spec.ts
    reseni: reseni/m04/03-funkce.spec.ts
    bug: login-libovolne-heslo
---

{{grafika m04-l03-kresba | Když zavoláš `cenaSDopravou(999)`, funkce přičte 99 Kč za dopravu a vrátí ti 1 098 Kč.}}

[Lekce 02](#/lekce/m04-l02/map-filter-find) předávala metodám pole krátké funkce `(p) => p.price < 500` a
vysvětlila, že `({ page })` v hlavičce testu je destrukturalizace. Dnes přijde druhá polovina:
jak se funkce píšou, jak se v nich program rozhoduje a kdo vlastně volá tvůj test.

:::proc
Funkce řeší dvě potíže, které znáš z testování. **Opakování:** přihlášení je krokem v polovině
test casů. **Pojmenování:** krok „přihlas se jako tester“ se čte lépe než čtyři řádky lokátorů.
Pomocné funkce jsou první stupeň architektury testů a [M9](#/lekce/m09-l01/proc-nestaci-funkce) z nich staví Page
Objecty a fixtures.

Druhý důvod je důležitější. Playwright Test stojí na tom, že mu **předáváš funkce**: `test(…)`,
`test.beforeEach(…)` i `test.describe(…)` dostanou kus kódu a zavolají ho ve chvíli, kdy je na
řadě. Jakmile je jasné, kdo koho volá, přestane být hlavička testu z
[M3](#/lekce/m03-l03/test-radek-po-radku) zaklínadlem.
:::

:::tester
- **Funkce jako sdílený krok.** V TestRailu nebo Xray se „Přihlášení uživatele“ sepíše jednou
  a odkazuje se na ně z dvaceti test casů. Změna se opraví na jednom místě.
- **Parametry jako parametrizovaný krok.** „Přihlas se jako *uživatel* s heslem *heslo*“ je
  šablona, konkrétní hodnoty se doplní při exekuci.
- **Podmínka jako rozhodovací tabulka.** „Když je cena aspoň 1 000 Kč, doprava 0, jinak 99“ jsou
  dvě pravidla jedné tabulky. Hraniční hodnoty se volí stejně jako vždy.
- **Callback jako delegace.** Sepíšeš postup a předáš ho s instrukcí „spusť to, až bude prostředí
  nasazené“. Kdy přesně, rozhodne ten, komu ho dáš.
:::

## Proč funkce

Deset testů, které všechny začínají stejně:

```ts
await page.goto('/login.html');
await page.getByLabel('Uživatelské jméno').fill('tester');
await page.getByLabel('Heslo').fill('test123');
await page.getByRole('button', { name: 'Přihlásit se' }).click();
```

Když se tlačítko přejmenuje na „Přihlásit“, opravuješ deset míst a jedno zapomenuté znamená
červený test bez chyby v aplikaci. Funkce ty čtyři řádky schová pod jedno jméno. Oprava je pak
na jednom místě a v testu stojí `await prihlas(page, 'tester', 'test123')`.

## Deklarace funkce

```ts
function cenaPoSleve(cena: number, sleva: number): number {
  return cena - sleva;
}

const prvni = cenaPoSleve(599, 100);  // 499
const druha = cenaPoSleve(299, 50);   // 249
```

Zápis má pevné části:

- `function` a **jméno**, nejlépe sloveso nebo popis výsledku (`prihlas`, `cenaPoSleve`).
- **Parametry** v závorkách, každý s typem. U parametru bez výchozí hodnoty nemá TypeScript typ
  odkud odvodit a v projektu kurzu (`strict` v `tsconfig.json`) je chybějící typ chyba:
  *Parameter 'cena' implicitly has an 'any' type.*
- **Návratový typ** za závorkou, `: number`. Dá se vynechat, TypeScript ho odvodí z `return`.
  Napsaný ale říká záměr a ohlídá zapomenutý `return`:
  *A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value.*
- **Tělo** ve složených závorkách. `return` vrátí hodnotu a funkci ukončí, řádky za ním už
  neproběhnou.

**Volání** je jméno a závorky s argumenty: `cenaPoSleve(599, 100)`. Samotné jméno bez závorek
funkci nespustí, jen na ni ukazuje. To se bude hodit u callbacků.

Funkce nemusí vracet nic, jen něco udělat (vypsat, kliknout). Její návratový typ je `void` a za
běhu z volání vyjde `undefined`.

## Podmínky: `if` a `else`

Výpočet dopravy se musí rozhodnout. K tomu slouží `if`: tělo v závorkách `{ }` se provede, jen
když podmínka platí. Volitelná větev `else` se provede v opačném případě.

```ts
function cenaSDopravou(cena: number): number {
  if (cena >= 1000) {
    return cena;       // od 1 000 Kč včetně je doprava zdarma
  } else {
    return cena + 99;
  }
}

cenaSDopravou(999);   // 1098
cenaSDopravou(1000);  // 1000
```

Protože `return` funkci ukončí, `else` tu jde vynechat a druhý `return` napsat rovnou za
podmínku. Obě podoby dělají totéž. Více větví se řetězí přes `else if`, a podmínky se skládají
operátory z [lekce 01](#/lekce/m04-l01/operatory): `if (prihlasen && cena >= 1000)` platí, jen když platí
obě části, `||` stačí jedna.

Pravidlo je vzaté z kódu e-shopu: `kurzy/playwright/eshop/public/cart.html` i `checkout.html`
porovnávají `total >= 1000` a jinak přičtou 99 Kč. Úvodní stránka přitom slibuje dopravu zdarma
slovy „Nad 1000 Kč“. Takový rozdíl mezi textem a kódem stojí za dotaz na záměr. Přes stránku ho
neověříš: všechny ceny v katalogu končí devítkou a žádný košík z nich nedá přesně 1 000 Kč.
Hraniční hodnotu proto ověříš jen na funkci. Ta je ale tvůj model pravidla, tedy výpočet
očekávaného výsledku, a její test sám e-shop neověřuje.

### `if` a hodnota, která možná chybí

[Lekce 02](#/lekce/m04-l02/kdyz-find-nic-nenajde) nechala otevřenou jednu věc: po `find` VS Code podtrhuje `mug.price`
hláškou *'mug' is possibly 'undefined'.* Podmínka to vyřeší. Uvnitř `if (mug)` TypeScript ví,
že `mug` není `undefined`, a typ zúží (*narrowing*):

```ts
const mug = produkty.find((p) => p.name === 'Bug Mug');
if (mug) {                    // objekt je v podmínce pravda, undefined nepravda
  console.log(mug.price);     // tady už bez podtržení
}
```

V testu pozor: co je v `if`, se při nesplněné podmínce tiše přeskočí a test zůstane zelený.
Aserce do podmínek neschovávej. Existenci ověř přes `expect`, nebo podmínku obrať a v chybějícím
případě test ukonči:

```ts
const mug = produkty.find((p) => p.name === 'Bug Mug');
if (!mug) {
  throw new Error('Bug Mug v datech chybí');
}
console.log(mug.price);       // bez podtržení
```

`throw` vyhodí chybu, test na tom místě spadne s tvou hláškou a za podmínkou už TypeScript ví,
že `mug` není `undefined`.

## Parametry: typy, výchozí a volitelné

Typy parametrů hlídají volání ještě před spuštěním:

```ts
cenaSDopravou('599');  // Argument of type 'string' is not assignable to parameter of type 'number'.
cenaSDopravou();       // Expected 1 arguments, but got 0.
```

VS Code oba řádky podtrhne, spustit se ale dají. První vrátí text `'59999'` (podmínka neplatí a
`+` texty spojí), druhý `NaN` (`undefined + 99`). Kontrola typů tak chytí to, co by běh ukázal
jen jako nesmyslné číslo.

Parametr může mít **výchozí hodnotu**. Použije se, když argument chybí nebo je `undefined`:

```ts
function formatujCenu(cena: number, mena: string = 'Kč'): string {
  return `${cena} ${mena}`;
}
formatujCenu(299);         // '299 Kč'
formatujCenu(12, 'EUR');   // '12 EUR'
```

Druhá možnost je otazník, `mena?: string`: argument smí chybět a v `mena` je pak `undefined`, se
kterým se tělo musí vypořádat. Kde existuje rozumná běžná hodnota, je výchozí hodnota
jednodušší. Parametry se přiřazují podle pořadí, proto nepovinné patří na konec.

## Šipková funkce

Tutéž funkci jde zapsat kratším způsobem a uložit do konstanty:

```ts
const formatujCenu = (cena: number, mena: string = 'Kč'): string => `${cena} ${mena}`;

const jeZdarma = (cena: number) => {
  const hranice = 1000;
  return cena >= hranice;
};
```

Šipka `=>` odděluje parametry od těla. Tělo má dvě podoby a záleží na závorkách:

- **Výraz bez `{ }`**: jeho výsledek se vrátí automaticky.
- **Blok v `{ }`**: obyčejné tělo s více instrukcemi, a **`return` musíš napsat**.

Zapomenutý `return` v bloku je nenápadný: `(p) => { p.price > 1000; }` porovnání spočítá,
zahodí a funkce vrátí `undefined`. VS Code to u `filter` nepodtrhne.

:::kapota Kde se deklarace a šipková funkce liší
- **Hoisting:** funkci zapsanou deklarací `function prihlas() {}` lze v jejím oboru zavolat i
  z řádku nad ní. Šipková funkce uložená v `const` existuje až od svého řádku, dřívější volání
  skončí `ReferenceError: Cannot access 'prihlas' before initialization`.
- **`this`:** šipková funkce nemá vlastní `this`, bere ho z okolí. Na tom bude záležet u tříd
  v [M9](#/lekce/m09-l01/this-na-ktere-instanci-se-pracuje).

Pro všechno v téhle lekci jsou oba zápisy zaměnitelné. Kurz píše pojmenované pomocné funkce
jako deklarace a šipkové funkce tam, kde se funkce předává jako argument.
:::

## Funkce je hodnota

Funkce je hodnota jako číslo nebo text. Jde uložit do proměnné a **předat jiné funkci jako
argument**. Takové funkci se říká **callback**:

```ts
const jeLevny = (p: Produkt) => p.price < 500;

produkty.filter(jeLevny);                // předaná funkce, bez závorek
produkty.filter((p) => p.price < 500);   // totéž, zapsané přímo na místě
```

`jeLevny` bez závorek znamená „tady je funkce, zavolej si ji“. Zápis `filter(jeLevny(mug))` by
ji zavolal hned a `filter` by dostal jen `true` nebo `false`.

Co `filter` dělá uvnitř, jde napsat z toho, co už znáš: smyčka z lekce 02, `if` a volání
předané funkce.

```ts
// zjednodušený model, ne skutečný zdrojový kód metody filter
function vyber(ceny: number[], vyhovuje: (cena: number) => boolean): number[] {
  const vysledek: number[] = [];
  for (const cena of ceny) {
    if (vyhovuje(cena)) {
      vysledek.push(cena);
    }
  }
  return vysledek;
}

vyber([599, 25999, 299], (c) => c < 1000);  // [599, 299]
```

Zápis `(cena: number) => boolean` je **typ funkce**: přijme číslo a vrátí `true` nebo `false`.
Ty říkáš, *co* se má posoudit, `filter` řeší, *jak* projít pole. Stejně fungují další dvě
metody, liší se jen v tom, co s výsledkem callbacku udělají:

| Metoda | Co očekává od callbacku | Co s tím udělá |
|---|---|---|
| `filter` | ano nebo ne | prvky s „ano“ dá do nového pole |
| `find` | ano nebo ne | vrátí první prvek s „ano“ a skončí |
| `map` | novou hodnotu | z výsledků složí pole stejné délky |

U callbacku psaného přímo na místě typ parametru psát nemusíš. TypeScript ho odvodí z toho,
kam funkce jde (*contextual typing*): v `produkty.filter((p) => …)` ví, že `p` je `Produkt`, a po
`p.` napovídá vlastnosti. U `jeLevny` uloženého zvlášť tu souvislost nemá, proto tam typ je.

## `test('název', async ({ page }) => { … })` po částech

Teď máš všechny dílky:

```ts
test('nadpis domovské stránky', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vítejte v QA E-Shopu');
});
```

1. **`test`** je funkce, kterou importuješ z `@playwright/test` (importy rozebírá
   [lekce 05](#/lekce/m04-l05/import-z-balicku)).
2. **`test(…)`** je její volání se dvěma argumenty oddělenými čárkou.
3. **První argument** je `string`, název testu.
4. **Druhý argument** je šipková funkce, tedy **callback**. Tělo testu je tělo téhle funkce.
5. **`async`** říká, že funkce uvnitř čeká přes `await` na prohlížeč. Co to přesně dělá,
   vysvětlí [lekce 04](#/lekce/m04-l04/await-a-async).
6. **`({ page })`** je první parametr té funkce: Playwright předá objekt s fixtures a
   destrukturalizace z [lekce 02](#/lekce/m04-l02/destrukturalizace-proc-page) z něj vytáhne `page`.

Testy bez prohlížeče z lekce 01, `test('cena košíku', () => { … })`, mají stejnou stavbu, jen
jejich callback nic nebere ani na nic nečeká.

Kdo tu funkci zavolá? Ty ne. Zjednodušený model v pár řádcích:

```ts
function spustTest(telo: (fixtures: { page: string }) => void) {
  telo({ page: 'čistá stránka' });   // argument dodá ten, kdo callback volá
}

spustTest(({ page }) => console.log(page));  // vypíše „čistá stránka“
```

Parametr tedy nevytváříš: hodnotu do něj dodá volající. Skutečný Playwright to dělá ve dvou
krocích:

```mermaid
sequenceDiagram
  participant R as Playwright
  participant S as Soubor spec.ts
  participant W as Worker
  R->>S: načte soubor
  S->>R: volání test() předá název a callback
  Note over R: zatím se nic nespustilo
  R->>W: spusť tenhle test
  W->>W: připraví fixtures, nový kontext a page
  W->>S: zavolá callback s objektem fixtures
  S-->>W: callback doběhne
  W->>R: výsledek passed nebo failed
```

1. **Sběr.** Playwright vykoná soubor shora dolů. Volání `test(…)` si jen zapamatuje název a
   callback. Proto `npx playwright test --list` vypíše testy, aniž by spustil jejich těla.
2. **Běh.** Pro každý test Playwright připraví to, o co si hlavička říká, zavolá callback a
   počká, až doběhne. Potom uklidí. Odtud čistá stránka v každém testu, o které mluvila M3.

`test.beforeEach(async ({ page }) => { … })` je totéž: callback, který Playwright volá před každým
testem. U `test.describe('Košík', () => { … })` je to jinak. Jeho callback běží **už při sběru**,
aby se zaregistrovaly testy uvnitř, a žádnou `page` nedostává.

:::pozor Kód mimo testy se provede víckrát
Worker je samostatný proces, a proto si testovací soubor načte znovu. `console.log` napsaný
mimo `test` se u dvou testů ve dvou workerech vypíše třikrát: při sběru a v každém workeru.
Na úrovni souboru proto drž jen deklarace (importy, konstanty, funkce), nic, co něco *dělá*,
jako zápis do souboru nebo volání API.
:::

## Kde je proměnná vidět

Oblasti platnosti proměnné se říká **scope**. Proměnná vytvořená uvnitř funkce nebo bloku `{ }`
(i v `if` nebo `for`) je vidět jen uvnitř:

```ts
function spocitej() {
  const mezisoucet = 100;
  return mezisoucet * 2;
}
console.log(mezisoucet);   // chyba: Cannot find name 'mezisoucet'.
```

Totéž platí pro testy: `const jmeno` z jednoho testu v druhém neexistuje. Opačným směrem vidět
je, funkce čte i proměnné z úrovně souboru. Konstanta, kterou nikdo nemění, tam může být.
Proměnná `let`, do které testy zapisují, je past: kdo poběží ve stejném workeru po kom, rozhodne
o výsledku. Data jednoho testu proto patří **dovnitř testu**. Tenhle anti-pattern rozebírá
[M7](#/lekce/m07-l03/anti-patterny).

## Pomocná funkce, která ovládá prohlížeč

Funkce mimo test nevidí jeho `page`, takže ji musí dostat jako argument:

```ts
import { test, expect, type Page } from '@playwright/test';

async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}

test('přihlášení testera', async ({ page }) => {
  await prihlas(page, 'tester', 'test123');
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});
```

- **`Page`** je typ z Playwrightu (slovo `type` v importu říká, že jde jen o typ). Díky němu VS
  Code i uvnitř funkce napovídá `page.goto` nebo `page.getByLabel`.
- Funkce je **`async`** a volá se s **`await`**. Proč, vysvětlí [lekce 04](#/lekce/m04-l04/await-a-async).
  Zatím platí: bez `await` test pokračuje, i když přihlášení ještě běží.
- **Aserce nech v testu.** Funkce provede kroky, test rozhodne, co je správný výsledek. Tutéž
  funkci pak použije pozitivní test (pozdrav) i negativní (chybová hláška).

:::zkus Funkce na hřišti
1. Z kořene projektu spusť `node kurzy/playwright/cviceni/m04/hriste.ts` a najdi sekci
   *Lekce 03*.
2. Ve funkci `cenaSDopravou` v hřišti změň `>=` na `>`. Co vypíše řádek `1000 ->`?
3. Vrať `>=` zpátky.
4. Proč se `callback zavolán` vypíše dvakrát? Najdi `provedDvakrat`.

:::odpoved
Ad 2: `1000 -> 1099`. Řádek `999 ->` se nezmění, rozdíl se projeví jen na hranici.

Ad 4: `provedDvakrat` dostane callback v parametru `krok` a dvakrát ho zavolá. Kolikrát se
callback provede, určuje funkce, která ho dostala.
:::
:::

{{cviceni m04-c03}}

Cvičení má dvě části. V **části A** napíšeš `cenaSDopravou` a `formatujCenu`. Testy pro ně jsou
hotové, včetně hraničních hodnot 999, 1 000 a 1 001, takže z nich vyčteš, co funkce dostávají a
co mají vracet. V **části B** doplníš `prihlas(page, jmeno, heslo)` a zavoláš ji ve třech
testech s různými daty. Na začátku je všech šest testů červených. Kroky přihlášení můžeš
nahrát v Codegenu (nahrávání ukázala [M3](#/lekce/m03-l01/nahravani-akci)) a napevno zapsané hodnoty nahradit parametry.

```powershell
npx playwright test cviceni/m04/03-funkce.spec.ts
```

Až budou testy zelené, klikni na kartě cvičení na **Ověřit**. Ověření spustí testy ještě jednou
s bugem `login-libovolne-heslo`, kdy server přijme jakékoli heslo. Negativní test musí
zčervenat.

:::omyly
- **`Received: undefined`** nebo prázdné pole z `filter`: v šipkové funkci se složenými
  závorkami chybí `return`.
- **`Received: [Function cenaSDopravou]`**: chybí závorky, do aserce šla funkce, ne její
  výsledek.
- **`Expected 3 arguments, but got 2.`** Při volání chybí argument a za běhu by byl `undefined`.
- **`locator.fill: value: expected string, got undefined`**: totéž při běhu, uvnitř pomocné
  funkce.
- **`Cannot find name 'page'.`** Pomocná funkce nevidí do testu. Stránku jí předej parametrem.
- **`First argument must use the object destructuring pattern`**: v hlavičce testu je `(page)`
  místo `({ page })`. Soubor se nenačte, neproběhne žádný jeho test.
- **`Function lacks ending return statement and return type does not include 'undefined'.`**
  `return` je jen uvnitř `if`; když podmínka neplatí, funkce skončí bez hodnoty.
:::

:::shrnuti
- **Funkce** je znovupoužitelný krok. Parametry z definice dostanou argumenty z volání, `return`
  vrátí výsledek a funkci ukončí.
- **`if` / `else`** větví program. Hranici (`>` nebo `>=`) ověřuj hodnotou přesně na ní.
- Parametry deklarovaných funkcí piš s typem. Výchozí hodnota dělá parametr nepovinným.
- Šipková funkce: `=> výraz` vrací sama, **`=> { … }` potřebuje `return`**.
- **Callback** je funkce předaná jako argument (`filter`, `map`, `find`, `test`, `beforeEach`).
  Volá ho ten, komu byl předán, a dodá mu argumenty.
- `test(…)` při sběru callback jen zaregistruje, při běhu ho zavolá s fixtures.
- Proměnná uvnitř funkce není vidět venku. Data jednoho testu patří do testu.
- Pomocná funkce dostane **`page: Page`**, je `async`, volá se s `await` a aserce nechává testu.
:::

:::zdroje
- MDN: [Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions),
  [Arrow functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions),
  [Default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters),
  [return](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return),
  [if...else](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else),
  [throw](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) a
  [Callback function](https://developer.mozilla.org/en-US/docs/Glossary/Callback_function) –
  deklarace, `return`, scope, hoisting, šipkový zápis, výchozí hodnoty, podmínky, vyhození chyby
  a callbacky (stav k prosinci 2026).
- TypeScript Handbook: [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html),
  [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) a
  [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) – typy parametrů,
  volitelné parametry, odvození typu u callbacku a zúžení typu podmínkou (stav k prosinci 2026).
- Playwright: [Test](https://playwright.dev/docs/api/class-test),
  [Fixtures](https://playwright.dev/docs/test-fixtures) a
  [Parallelism](https://playwright.dev/docs/test-parallel) – `test`, `beforeEach`, `describe`,
  předání fixtures a workery (stav k prosinci 2026).
:::
