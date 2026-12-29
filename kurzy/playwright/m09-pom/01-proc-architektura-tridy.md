---
id: m09-l01
nazev: Proč architektura – a třídy v TypeScriptu
cas: 70
cil: |
  Po této lekci:
  - ukážeš v testech kurzu, která znalost se opakuje a co by stála změna UI,
  - rozlišíš v testu vrstvu **CO** (chování jazykem uživatele) a **JAK** (lokátory, akce, čekání),
  - přečteš a napíšeš třídu v TypeScriptu: `class`, `constructor`, `this`, vlastnosti, metody, `new`,
  - víš, co hlídají `readonly` a `private` a kdy tu kontrolu nikdo nepustí,
  - napíšeš třídu `Kosik` a ověříš ji testy, které prohlížeč neotevírají.
pojmy:
  - pojem: Třída
    anglicky: class
    vysvetleni: |
      Šablona pro vytváření objektů stejného druhu. Popisuje, jaká data (vlastnosti) objekt
      má a co umí (metody). Pracuje se s objekty, které z ní vzniknou. Zápis:
      `class Kosik { … }`.
  - pojem: Instance
    anglicky: instance
    vysvetleni: |
      Konkrétní objekt vytvořený ze třídy pomocí `new`: `const kosik = new Kosik('tester')`.
      Každá instance má vlastní hodnoty vlastností.
  - pojem: Konstruktor
    anglicky: constructor
    vysvetleni: |
      Speciální metoda `constructor(…)`, která proběhne při `new`. Naplní vlastnosti nové
      instance, typicky z parametrů.
  - pojem: Metoda
    anglicky: method
    vysvetleni: |
      Funkce, která patří třídě a pracuje s daty instance přes `this`. Volá se tečkou:
      `kosik.pridej('Bug Mug', 299)`.
  - pojem: this
    vysvetleni: |
      Uvnitř metody odkaz na instanci, na které byla metoda zavolána. `this.polozky` znamená
      „položky tohoto košíku“.
kviz:
  - otazka: |
      Vývojáři přejmenují popisek „Uživatelské jméno“ na „Přihlašovací jméno“. Přihlašovací kroky
      jsou rozkopírované v šesti souborech, některé jako funkce se stejným jménem. Co je hlavní
      příčina drahé opravy?
    moznosti:
      - text: Testy hledají pole podle popisku místo CSS selektorem `#username`.
        proc: |
          `id` se může změnit také a selektor je vázaný na stavbu stránky
          (proč to vadí, vysvětlila [M5](#/lekce/m05-l01/css-selektor-a-xpath-adresa-ve-stromu)). Kdyby se `#username` opakoval v šesti souborech, oprava po
          změně `id` bude stejně drahá.
      - text: Jedna znalost, jak se vyplní přihlášení, je zapsaná na několika místech.
        spravne: true
        proc: |
          Ano. `getByLabel` je správná volba, drahé je opakování. Když je postup na jednom
          místě, mění se jeden řádek.
      - text: Testy nemají `retries`, takže po změně popisku selžou hned napoprvé.
        proc: |
          Opakování běhu pomáhá u nestability. Změněný popisek chybí i napodruhé, test jen
          spadne vícekrát.
  - otazka: |
      V Page Objectu je napsáno:
      ```ts
      class LoginPage {
        readonly page: Page;
        constructor(page: Page) {
          page = page;
        }
        async otevri() {
          await this.page.goto('/login.html');
        }
      }
      ```
      Test zavolá `new LoginPage(page).otevri()`. Co se stane?
    moznosti:
      - text: Stránka se otevře, protože parametr a vlastnost mají stejné jméno.
        proc: |
          Shoda jmen nic nepropojuje. `page = page` přiřadí parametr sám do sebe, vlastnost
          `this.page` zůstane bez hodnoty.
      - text: Playwright soubor odmítne načíst, protože v něm je typová chyba.
        proc: |
          Playwright typy nekontroluje, soubor načte a test spustí. Typovou chybu ukáže jen
          VS Code a `tsc`.
      - text: Test spadne na `TypeError` a `tsc` hlásí u vlastnosti `page` chybu TS2564.
        spravne: true
        proc: |
          Ano. `this.page` je `undefined`, takže běh skončí hláškou
          `Cannot read properties of undefined (reading 'goto')`. Oprava: `this.page = page;`.
  - otazka: |
      Konstruktor Page Objectu uloží `this.tlacitko = page.getByRole('button', { name: 'Přihlásit se' })`.
      Objekt vzniká na začátku testu, kdy je v kartě ještě prázdná stránka `about:blank`. Co to
      znamená pro test?
    moznosti:
      - text: Nevadí to, prvek se hledá až při akci nebo aserci, a to pokaždé znovu.
        spravne: true
        proc: |
          Ano, lokátor je jen popis
          (to vysvětlila [M5 · Proč na lokátorech stojí všechno](#/lekce/m05-l01/lokator-je-popis-ne-prvek)). Po otevření stránky
          i po jejím překreslení poslouží stejná vlastnost.
      - text: V proměnné zůstane prázdný výsledek, protože na prázdné stránce tlačítko není.
        proc: |
          V tu chvíli se nic nehledá. `getByRole` jen zapíše, co se bude hledat, proto před ním
          ani nestojí `await`.
      - text: Lokátor se musí vytvářet znovu v každé metodě, která s tlačítkem pracuje.
        proc: |
          Šlo by to, ale není to potřeba. Lokátor ve vlastnosti se při každém použití vyhodnotí
          nad aktuální stránkou.
  - otazka: |
      Ve třídě `Kosik` je `private readonly polozky: Polozka[] = [];`. Test obsahuje
      `kosik.polozky.push({ nazev: 'X', cena: 1, pocet: 1 })` a spustíš ho přes
      `npx playwright test`. Co se stane?
    moznosti:
      - text: Test spadne na tom řádku, protože `readonly` pole za běhu zamkne.
        proc: |
          `readonly` je pravidlo pro typovou kontrolu a brání jen přiřazení nového pole do
          vlastnosti. Za běhu je to obyčejné pole.
      - text: Položka se přidá. Porušení `private` ukáže jen VS Code a `tsc` (TS2341).
        spravne: true
        proc: |
          Ano. Playwright typy odstraní a spustí zbytek. Proto se červené podtržení nemá
          ignorovat, ani když je test zelený.
      - text: Playwright běh zastaví hned na začátku s hláškou o soukromé vlastnosti.
        proc: |
          Žádnou typovou kontrolu Playwright nedělá. Hlášku `is private` vypíše `tsc`, když ho
          pustíš.
  - otazka: |
      V testu je:
      ```ts
      const kosik1 = new Kosik('tester');
      const kosik2 = kosik1;
      kosik2.pridej('Bug Mug', 299);
      ```
      Kolik kusů vrátí `kosik1.pocetKusu()`?
    moznosti:
      - text: 1, protože obě proměnné ukazují na tutéž instanci.
        spravne: true
        proc: |
          Ano. V proměnné je jen odkaz na objekt (to ukázala [M4 · Objekty a pole](#/lekce/m04-l02/objekty)).
          Nový košík vznikne jedině přes `new`.
      - text: 0, protože `kosik2` je samostatná kopie prvního košíku.
        proc: |
          Přiřazení objektu do další proměnné nekopíruje. Vznikne druhé jméno pro stejný objekt.
      - text: Nic, řádek s `const kosik2` skončí chybou o konstantě.
        proc: |
          `const` brání jen pozdějšímu přiřazení do téhož jména. Založit další konstantu se
          stejným objektem jde.
  - otazka: |
      Kolegyně si zkrátí zápis: `const zapis = smoke.zaznamenej;` a pak zavolá `zapis(true);`.
      Metoda uvnitř píše do `this.vysledky`. Co se stane?
    moznosti:
      - text: Výsledek se zapíše do `smoke`, metoda si svou instanci pamatuje.
        proc: |
          Metoda si instanci nepamatuje. `this` se určuje při volání podle toho, co stojí před
          tečkou, a tady před `zapis` nic není.
      - text: VS Code řádek podtrhne a `tsc` ohlásí chybějící instanci.
        proc: |
          V tomto případě `tsc` nic neohlásí. Chyba se ukáže až při spuštění, proto ji tahle
          lekce zmiňuje zvlášť.
      - text: Volání skončí `TypeError`, protože `this` je uvnitř metody `undefined`.
        spravne: true
        proc: |
          Ano: `Cannot read properties of undefined (reading 'vysledky')`. Oprava je volat
          metodu přes instanci, třeba `() => smoke.zaznamenej(true)`.
cviceni:
  - id: m09-c01
    nazev: Třída Kosik
    soubor: cviceni/m09/01-tridy.spec.ts
    reseni: reseni/m09/01-tridy.spec.ts
    bez_preskocenych: true
---

{{grafika m09-l01-kresba | Jeden vypínač místo deseti drátů. Když přihlašovací kroky soustředíš do jedné třídy, změnu popisku pole opravíš na jednom místě.}}

Po modulech 3 až 8 umíš napsat test, který je stabilní, něco opravdu ověřuje a dá se odladit.
Tenhle modul řeší, co se s takovými testy stane, když jich přibude. Začíná u opakovaných kroků
v testech, které už v projektu máš, a pokračuje stavebním kamenem, na kterém se v Playwrightu
sada uspořádává: **třídou**.

:::proc
Dokud je testů pět, nevadí, že každý mluví se stránkou sám: `page.getByLabel(…).fill(…)`. Ve
větší sadě se objeví dvě potíže. **Údržba:** stejný postup je zkopírovaný v mnoha souborech a
jedna změna aplikace znamená mnoho oprav. **Čitelnost:** test plný lokátorů se čte jako
technický návod a z něj se těžko pozná, co se vlastně ověřuje.

První lék nabídly už lekce [M4 · Funkce](#/lekce/m04-l03/proc-funkce) a [M4 · Moduly](#/lekce/m04-l05/export-a-import): pomocná
funkce v samostatném souboru. Tahle lekce přidá třídu, která drží pohromadě data (stránku,
lokátory) a operace nad nimi. V [další lekci](#/lekce/m09-l02) z tříd vzniknou **Page
Objecty** (třída pro jednu stránku aplikace) a ve [třetí lekci](#/lekce/m09-l03) je testy
dostanou připravené přes fixtures. Stejná stavba se pak použije v závěrečném projektu.
:::

:::tester Z manuálního testování už znáš
Ve správě testů (TestRail, Xray, Azure Test Plans) bývají **sdílené kroky** (*shared steps*).
Postup „přihlášení do aplikace“ je zapsaný jednou a test casy se na něj jen odkazují. Když se
přihlašování změní, upravuje se jedno místo. Kdo má kroky zkopírované do každého test casu,
ten po releasu přepisuje desítky záznamů a u některého na to zapomene.

Druhá paralela: dobrý test case popisuje **chování** („tester se přihlásí, přidá tři hrnky,
celkem je 996 Kč“), ne na které políčko kliknout. Kód testu může mít stejné rozdělení.
:::

## Problém: stejná znalost na mnoha místech

Nemusíš si nic vymýšlet, stačí otevřít vzorová řešení z dřívějších modulů. Tady jsou tři
místa, kde se přihlašuje (ukázky jsou bez komentářů):

```ts
// kurzy/playwright/reseni/m04/04-chybejici-await.spec.ts
async function prihlasTestera(page: Page) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}
```

```ts
// kurzy/playwright/reseni/m05/01-prepis-lokatory.spec.ts, přímo uvnitř testu
await page.goto('/login.html');
await page.getByLabel('Uživatelské jméno').fill('tester');
await page.getByLabel('Heslo').fill('test123');
await page.getByRole('button', { name: 'Přihlásit se' }).click();
await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
```

```ts
// kurzy/playwright/reseni/m06/02-kosik-soucet.spec.ts
async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}
```

Kolik takových míst je v řešeních modulů 3 až 6, spočítá PowerShell z kořene projektu:

```powershell
Select-String -Path kurzy/playwright/reseni/m0[3-6]/*.ts, kurzy/playwright/reseni/m04/05-moduly/*.ts -Pattern "'Uživatelské jméno'"
```

Vypíše sedm řádků v šesti souborech. A to jsou jen čtyři moduly: v M7 a M8 přibývají další
přihlášení a stejně se opakuje i přidání do košíku.

Teď si představ ticket „popisek pole přejmenovat na Přihlašovací jméno“. Aplikace bude
fungovat, ale každý z těch testů bude na poli čekat, dokud mu po 30 sekundách nevyprší čas,
a v Call logu zůstane `waiting for getByLabel('Uživatelské jméno')`. Ranní report je červený
kvůli jedné změně textu a opravuje se soubor po souboru.

Kopie mají ještě jednu vlastnost: časem se rozejdou. Funkce `prihlas` z M6 vypadá obecně,
bere jméno i heslo, ale na konci čeká na pozdrav „Ahoj, Test Analytik!“. Zavolej ji s účtem
`student` a spadne, přestože přihlášení proběhlo v pořádku. Funkce stejného jména z M4
(`pomocnici.ts`) nečeká na nic. Kdo čte `prihlas(…)` v testu, neví, kterou z nich má před
sebou.

## CO a JAK: dvě vrstvy testu

Takhle bude tentýž nákup vypadat, až budou po [další lekci](#/lekce/m09-l02) hotové třídy pro
tři stránky e-shopu:

```ts
test('3× Bug Mug: Celkem 996 Kč', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);

  await loginPage.otevri();
  await loginPage.prihlas('tester', 'test123');
  await productPage.otevri(6);
  await productPage.pridejDoKosiku(3);
  await cartPage.otevri();

  await expect(cartPage.celkem).toHaveText('996 Kč');
});
```

Test říká **CO**: přihlas se, přidej tři kusy, otevři košík, celkem má být 996 Kč. Čte se jako
test case. **JAK** se to dělá (který popisek, které tlačítko, na co se čeká) je schované o
vrstvu níž.

```mermaid
flowchart LR
  T["Test<br/>CO se ověřuje"] --> P["Page Objecty<br/>JAK se to dělá"]
  P --> B["Stránka v prohlížeči"]
```

Z toho rozdělení plynou tři věci:

- Změna popisku se opraví v `LoginPage`, ne v testech.
- Test je krátký a při selhání je z řádku poznat, který krok chování neprošel.
- Když je přihlášení na jednom místě, vyplatí se ho napsat pořádně. Opravené čekání pak
  platí pro všechny testy, které ho používají.

## Proč nestačí funkce

Funkce z [M4 · Funkce](#/lekce/m04-l03/proc-funkce) v samostatném souboru problém s jedním postupem řeší
dobře. Potíž přijde, když k jedné stránce patří víc operací a víc prvků:

```ts
export async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}

export async function odesliBezHesla(page: Page, jmeno: string) {
  await page.getByLabel('Uživatelské jméno').fill(jmeno);   // lokátor podruhé
  await page.getByRole('button', { name: 'Přihlásit se' }).click(); // a tenhle taky
}
```

Kroky už se neopakují v testech, ale **lokátory** se opakují mezi funkcemi. Každá funkce navíc
chce `page` jako první parametr a test, který ověřuje chybovou hlášku, si její lokátor napíše
sám. Chybí místo, kde by žily lokátory jedné stránky a operace nad nimi pohromadě. To umí
třída. Na jeden izolovaný krok ji nepotřebuješ, tam funkce stačí.

## Třídy od nuly

Mechanismus je nejlíp vidět bez prohlížeče. Příklad: souhrn testovacího běhu. Z
[M4 · Objekty a pole](#/lekce/m04-l02/objekty) umíš popsat jeden běh objektem
`{ nazev: 'Smoke', vysledky: [true, false] }`. Funkce pro zápis výsledku a výpočet úspěšnosti
by ale ležely jinde a každý další běh by se musel poskládat ručně. Třída obojí spojí.

### Třída je šablona, instance je konkrétní objekt

```ts
class TestovaciBeh {
  // vlastnosti: jaká data má každý běh
  readonly nazev: string;
  private vysledky: boolean[] = [];

  // konstruktor: proběhne při `new`
  constructor(nazev: string) {
    this.nazev = nazev;
  }

  // metody: co běh umí
  zaznamenej(prosel: boolean): void {
    this.vysledky.push(prosel);
  }

  pocetSelhani(): number {
    return this.vysledky.filter((prosel) => prosel === false).length;
  }

  uspesnost(): number {
    if (this.vysledky.length === 0) return 0;
    const prosle = this.vysledky.length - this.pocetSelhani();
    return Math.round((prosle / this.vysledky.length) * 100);
  }
}

const smoke = new TestovaciBeh('Smoke 2.4.0');
const regrese = new TestovaciBeh('Regrese 2.4.0');

smoke.zaznamenej(true);
smoke.zaznamenej(false);
regrese.zaznamenej(true);

console.log(smoke.nazev, smoke.uspesnost());     // Smoke 2.4.0 50
console.log(regrese.nazev, regrese.uspesnost()); // Regrese 2.4.0 100
```

Vztah třídy a instance je jako vztah šablony bug reportu a vyplněného reportu. Šablona říká,
jaká pole report má. Každý vyplněný report má vlastní hodnoty a úprava jednoho se ostatních
nedotkne. `smoke` a `regrese` jsou dvě instance téže třídy, každá má vlastní pole `vysledky`.

| Zápis | Co znamená |
|---|---|
| `class TestovaciBeh { … }` | definice šablony, sama žádný běh nevytvoří |
| `readonly nazev: string;` | vlastnost s typem, hodnotu dostane v konstruktoru |
| `private vysledky: boolean[] = [];` | vlastnost s výchozí hodnotou, každá instance dostane vlastní prázdné pole |
| `constructor(nazev: string) { … }` | kód, který připraví novou instanci |
| `zaznamenej(prosel: boolean) { … }` | metoda, píše se bez slova `function` |
| `new TestovaciBeh('Smoke 2.4.0')` | vytvoření instance |
| `smoke.zaznamenej(true)` | volání metody na konkrétní instanci |

Slovo `new` udělá zjednodušeně tři věci: založí prázdný objekt, spustí nad ním konstruktor a
hotový objekt vrátí.

### `this`: na které instanci se pracuje

Metoda `zaznamenej` je napsaná jednou, ale volá se na různých instancích. Do kterého pole má
zapisovat, pozná z `this`. Při `smoke.zaznamenej(true)` je uvnitř metody `this` objekt
`smoke`, při `regrese.zaznamenej(true)` objekt `regrese`.

Ke svým vlastnostem a metodám se uvnitř třídy přistupuje vždy přes `this.`, proto `uspesnost()`
volá `this.pocetSelhani()` s tečkou před jménem. Holé jméno `vysledky` by TypeScript hledal
mezi obyčejnými proměnnými, žádnou takovou nenajde a ohlásí:

```text
error TS2663: Cannot find name 'vysledky'. Did you mean the instance member 'this.vysledky'?
```

V [M4 · Funkce](#/lekce/m04-l03/sipkova-funkce) zaznělo, že šipková funkce nemá vlastní `this`. Tady se to
hodí: šipka uvnitř metody, třeba v `filter` nebo `find`, vidí stejné `this` jako metoda kolem
ní. Proto se ve třídách callbacky píšou jako šipky.

:::kapota Kdy `this` chybí
`this` se určuje **při volání**, podle toho, co stojí před tečkou. Když metodu z objektu
vytrhneš a zavoláš samostatně, před tečkou nic není:

```ts
const zapis = smoke.zaznamenej;
zapis(true); // TypeError: Cannot read properties of undefined (reading 'vysledky')
```

`tsc` na to neupozorní, chyba se ukáže až za běhu. Volej metodu přes instanci, nebo ji zabal
do šipky: `() => smoke.zaznamenej(true)`.

Druhý případ je `function` použitá jako callback uvnitř metody:

```ts
class Limit {
  limit = 1000;
  doby = [200, 1500];

  pocetPomalych(): number {
    return this.doby.filter(function (doba) { return doba > this.limit; }).length;
  }
}
```

`filter` takovou funkci zavolá bez objektu. `tsc` ohlásí `error TS2683: 'this' implicitly has
type 'any' because it does not have a type annotation.` a běh skončí na `Cannot read
properties of undefined (reading 'limit')`. S `(doba) => doba > this.limit` obojí zmizí.
:::

### Konstruktor

Konstruktor připraví výchozí stav instance. Typicky převezme parametry a uloží je do
vlastností:

```ts
constructor(nazev: string) {
  this.nazev = nazev;   // vlastnost instance = hodnota parametru
}
```

Parametr `nazev` a vlastnost `this.nazev` jsou dvě různé věci se stejným jménem. Parametr
existuje jen během konstruktoru, vlastnost žije s instancí. Zápis `nazev = nazev` přiřadí
parametr sám do sebe a vlastnost zůstane bez hodnoty: hřiště pak místo názvu vypíše
`undefined`. Typová kontrola to v režimu `strict` (v `tsconfig.json` projektu je zapnutý)
pozná a u deklarace vlastnosti hlásí:

```text
error TS2564: Property 'nazev' has no initializer and is not definitely assigned in the constructor.
```

Zapomenuté `new` (`TestovaciBeh('Noční')`) ohlásí `tsc` jako `error TS2348: Value of type
'typeof TestovaciBeh' is not callable. Did you mean to include 'new'?` a za běhu skončí
`TypeError: Class constructor TestovaciBeh cannot be invoked without 'new'`.

### `readonly` a `private`: co hlídají

Obě slova říkají TypeScriptu, co se s vlastností smí.

- **`readonly`**: hodnotu dostane při deklaraci nebo v konstruktoru a pak už ji nejde
  přepsat. Pokus `smoke.nazev = 'Jiný'` skončí chybou `error TS2540: Cannot assign to 'nazev'
  because it is a read-only property.` Chrání jen **přiřazení**, ne obsah, podobně jako
  `const` z [M4 · Objekty a pole](#/lekce/m04-l02/objekty): u `readonly vysledky: boolean[]` neprojde
  `smoke.vysledky = []`, ale `smoke.vysledky.push(true)` ano.
- **`private`**: vlastnost nebo metoda je dostupná jen uvnitř třídy. Čtení `smoke.vysledky`
  zvenku hlásí `error TS2341: Property 'vysledky' is private and only accessible within class
  'TestovaciBeh'.` Výsledky se tak mění jen přes `zaznamenej()`. Kdyby metoda časem
  zapisovala i čas, volající ji nemůže obejít.
- Bez modifikátoru je vlastnost veřejná (`public`): čte i mění ji kdokoli.

U Page Objectů se tím zapisuje záměr. Lokátory bývají `readonly`, protože se po vytvoření
neměnit mají, a vnitřní pomůcky, které testy nemají volat, bývají `private`.

:::pozor Playwright typy nekontroluje
Playwright TypeScript převede na JavaScript a spustí, typovou kontrolu nedělá
(to ukázala [M4 · Typy](#/lekce/m04-l01/javascript-a-typescript)). Test, který čte soukromou vlastnost a přepisuje `readonly`,
v Playwrightu 1.65 projde bez jediné hlášky. Ochranu dává jen VS Code (červené podtržení) a
`npx tsc --noEmit -p .`. Soukromí, které platí i za běhu, má v JavaScriptu zápis `#vysledky`,
v testech ho potkáš zřídka.
:::

### Async metody

Metoda může být `async` stejně jako funkce z [M4 · Async/await](#/lekce/m04-l04/await-a-async). Vrací pak
Promise a při volání potřebuje `await`:

```ts
async otevri() {
  await this.page.goto('/login.html');
}
// v testu:
await loginPage.otevri();
```

U Page Objectu je `async` skoro každá metoda, která mluví s prohlížečem. Chybějící `await`
má stejné následky jako jinde.

:::zkus Rozbij třídu na hřišti
Vytvoř soubor `kurzy/playwright/cviceni/m09/hriste.ts`, zkopíruj do něj třídu `TestovaciBeh`
i s ukázkou použití a spusť ho z kořene projektu:

```powershell
node kurzy/playwright/cviceni/m09/hriste.ts
```

Po každém kroku spusť hřiště a pak typovou kontrolu
`npx tsc --noEmit -p . | Select-String m09/hriste`. Napřed odhadni, co každý z nich ukáže:

1. V metodě `zaznamenej` smaž `this.` před `vysledky`, potom ho vrať.
2. Na konec přidej `smoke.nazev = 'Jiný';` a `console.log(smoke.nazev, smoke.vysledky);`.
3. Místo toho přidej `const zapis = smoke.zaznamenej;` a `zapis(true);`.

:::odpoved
1. Běh: `ReferenceError: vysledky is not defined`. Kontrola: TS2663.
2. Běh projde a vypíše `Jiný [ true, false ]`. Kontrola: TS2540 a TS2341. Node typy jen
   odstraní.
3. Běh: `TypeError: Cannot read properties of undefined (reading 'vysledky')`. Kontrola
   nevypíše nic.
:::
:::

## Třída se stránkou: první Page Object

Teď totéž s Playwrightem. Instance dostane v konstruktoru `page`, tedy fixture z
[M3 · Anatomie testu](#/lekce/m03-l03/page-cista-karta-prohlizece), uloží si ji a popíše lokátory:

```ts
import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly jmeno: Locator;
  readonly heslo: Locator;
  readonly tlacitkoPrihlasit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.jmeno = page.getByLabel('Uživatelské jméno');
    this.heslo = page.getByLabel('Heslo');
    this.tlacitkoPrihlasit = page.getByRole('button', { name: 'Přihlásit se' });
  }

  async otevri() {
    await this.page.goto('/login.html');
  }

  async vyplnAOdesli(jmeno: string, heslo: string) {
    await this.jmeno.fill(jmeno);
    await this.heslo.fill(heslo);
    await this.tlacitkoPrihlasit.click();
  }
}
```

Metodu `prihlas`, kterou volá ukázka „3× Bug Mug“ výše a která navíc počká na přesměrování po
přihlášení, doplní [další lekce](#/lekce/m09-l02/anatomie-cela-loginpage).

Test si vytvoří instanci a mluví s ní:

```ts
test('špatné heslo zobrazí hlášku', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.otevri();
  await loginPage.vyplnAOdesli('tester', 'spatne-heslo');
  await expect(page.getByRole('alert')).toHaveText('Neplatné přihlašovací údaje');
});
```

Za pozornost stojí čtyři věci:

1. **Lokátory vznikají v konstruktoru, kdy je v kartě ještě prázdná stránka.** To nevadí.
   Z [M5 · Proč na lokátorech stojí všechno](#/lekce/m05-l01/lokator-je-popis-ne-prvek) víš, že lokátor je jen popis.
   Prvek se hledá až při `fill`, `click` nebo `expect`, pokaždé znovu.
2. **Instance vzniká uvnitř testu.** Každý test má vlastní `page`
   (jak ukázala [M7 · Izolace](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)), takže i vlastní `LoginPage`. Jedna sdílená instance pro
   celý soubor by držela stránku jiného testu.
3. **`Page` a `Locator` jsou typy z Playwrightu.** Slovo `type` v importu říká, že se za běhu
   nic neimportuje. Díky anotacím VS Code za `this.jmeno.` napovídá metody.
4. **Přejmenovaný popisek se opraví na jednom řádku**, v konstruktoru. Testy se nemění.

Co do Page Objectu patří, jak má čekat na výsledek a jestli do něj patří aserce, rozebírá
[další lekce](#/lekce/m09-l02/aserce-v-testu-nebo-v-page-objectu). Teď stačí, že na něm nic není nad rámec této lekce: obyčejná
třída s vlastností `page`.

## Cvičení: třída Kosik

{{cviceni m09-c01}}

Napíšeš třídu `Kosik` podle pravidel e-shopu: mezisoučet je součet cen krát počet kusů,
doprava stojí 99 Kč a od 1 000 Kč včetně je zdarma, prázdný košík dopravu nemá. Testy v kostře
prohlížeč neotevírají. Poslední test, hraniční hodnoty dopravy, v kostře chybí a schválně padá,
dokud ho nenapíšeš. Postupuj podle TODO:

- Stavbu (soukromé pole, `readonly` vlastnosti, konstruktor s parametrem) ukazuje třída
  `TestovaciBeh`.
- Na hledání položky se hodí `find`, na součty `for...of`
  (obojí ukázala [M4 · Objekty a pole](#/lekce/m04-l02/map-filter-find)).
- Čísla 99 a 1000 dej do pojmenovaných `readonly` vlastností. Až se pravidlo změní, bude se
  měnit na jednom místě.

Součet jde zapsat i kratší metodou pole `reduce`. Kdo chce zůstat u `for...of`, může ji
přeskočit:

```ts
const ceny = [599, 299];
const soucet = ceny.reduce((dosud, cena) => dosud + cena, 0); // 898
```

`reduce` zavolá šipku pro každý prvek, předá jí dosavadní výsledek a to, co šipka vrátí, použije
příště. Druhý argument `0` je počáteční hodnota. Na prázdném poli je rovnou výsledkem, bez něj
by `reduce` na prázdném poli skončil chybou `TypeError`.

:::tip Text na stránce a výpočet se liší
Detail produktu píše „Doprava zdarma nad 1 000 Kč“, výpočet v `kurzy/playwright/eshop/public/cart.html`
i `checkout.html` je ale `total >= 1000`, tedy **od** 1 000 Kč včetně. V práci by to byla otázka
na toho, kdo pravidlo vlastní. Cvičení se drží výpočtu a hraniční test ten rozdíl hlídá.
:::

:::omyly
- **Vlastnost není deklarovaná v těle třídy**: `tsc` hlásí *Property 'zakaznik' does not
  exist on type 'Kosik'*. TypeScript zná jen vlastnosti, které třída uvádí.
- **Pole položek nad `class`** (`const polozky = []`): všechny instance sdílejí jedno pole a
  test „každá instance má vlastní položky“ selže. Data instance patří do vlastností.
- **Čísla 99 a 1000 přímo v metodách**: testy projdou, ale při změně pravidla je hledáš po
  celé třídě.
:::

:::shrnuti
- Cena údržby roste, když je **jedna znalost na mnoha místech**: jedna změna UI, mnoho oprav,
  a kopie se navíc časem rozejdou.
- Test říká **CO** (chování), **JAK** (lokátory, akce, čekání) patří o vrstvu níž.
- **Třída** je šablona, **instanci** vytváří `new`. Každá instance má vlastní data.
- **Konstruktor** připraví instanci, typicky `this.vlastnost = parametr`.
- **`this`** je instance, na které metoda běží. Určuje se při volání, šipková funkce ho
  přebírá z okolí.
- **`readonly`** brání přiřazení, ne změně obsahu. **`private`** skryje vlastnost před okolím.
  Obojí hlídá jen VS Code a `tsc`, ne běh testu.
- **Page Object** je třída, která drží `page`, lokátory jedné stránky a akce uživatele.
:::

:::zdroje
- TypeScript Handbook: [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html)
  – vlastnosti, konstruktor, `this.` v metodách, `readonly`, `private` a jeho kontrola jen při
  typové kontrole (stav k prosinci 2026).
- MDN: [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes),
  [new](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) a
  [this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)
  – třída jako šablona, co dělá `new`, jak se určuje `this` (stav k prosinci 2026).
- MDN: [Array.prototype.reduce](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)
  – skládání pole do jedné hodnoty a role počáteční hodnoty (stav k prosinci 2026).
- Playwright: [Page object models](https://playwright.dev/docs/pom) a
  [TypeScript](https://playwright.dev/docs/test-typescript) – k čemu Page Objecty jsou a že
  Playwright typy nekontroluje (stav k prosinci 2026).
:::
