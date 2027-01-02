---
id: m09-l03
nazev: Fixtures
cas: 70
cil: |
  Po této lekci:
  - víš, co je fixture a v jakém pořadí ji Playwright připraví a uklidí,
  - napíšeš vlastní fixtures přes `test.extend` a `use`: pro Page Objecty i pro přihlášeného uživatele,
  - rozhodneš, kdy stačí `beforeEach` a kdy se vyplatí fixture, a jaký jí dát rozsah,
  - postavíš testy nákupu na fixtures a ověříš, že chytí chybu v počítadle košíku.
pojmy:
  - pojem: Fixture
    vysvetleni: |
      Pojmenovaný předpoklad testu (stránka, objekt, stav), o který si test řekne v parametrech.
      Playwright ho před testem připraví, předá mu hodnotu a potom po sobě uklidí.
  - pojem: test.extend
    vysvetleni: |
      Metoda, která z existujícího `test` vytvoří nový `test` s vlastními fixtures:
      `export const test = base.extend<Typy>({ … })`. Hodnotu fixture předává testu funkce `use()`.
  - pojem: Setup / teardown
    anglicky: setup / teardown
    vysvetleni: |
      Příprava před testem (setup) a úklid po něm (teardown). Ve fixture je setup kód před
      `await use()` a teardown kód za ním.
kviz:
  - otazka: |
      Vedle testu leží `fixtures.ts` s fixture `loginPage`. V novém souboru stojí:
      ```ts
      import { test, expect } from '@playwright/test';

      test('špatné heslo', async ({ loginPage }) => { … });
      ```
      Co udělá Playwright?
    moznosti:
      - text: Playwright najde fixture v sousedním souboru a test proběhne.
        proc: |
          Playwright v projektu fixtures nehledá. Test zná jen ty, které má objekt `test`,
          ze kterého je vytvořený.
      - text: Soubor se nenačte a Playwright ohlásí neznámý parametr `loginPage`.
        spravne: true
        proc: |
          Ano: `Test has unknown parameter "loginPage".` Vlastní fixtures má jen `test`
          vrácený z `base.extend`, takže import musí vést na `./fixtures`.
      - text: Test proběhne, jen v `loginPage` bude `undefined` a spadne až první metoda.
        proc: |
          K běhu testu nedojde. Neznámý parametr Playwright odmítne už při načítání souboru.
  - otazka: |
      Fixture pro přihlášení má za sebou úklid, ale před `use` chybí `await`:
      ```ts
      prihlasenaStranka: async ({ page, loginPage }, use) => {
        await loginPage.otevri();
        await loginPage.prihlas('tester', 'test123');
        use(page);
        await page.request.post('/api/logout');
      },
      ```
      Test otevře košík a čeká nadpis „Váš košík je prázdný“. Jaký bude výsledek?
    moznosti:
      - text: Test projde, protože `use` jen předá hodnotu a na `await` u něj nezáleží.
        proc: |
          Záleží. Bez `await` fixture nepočká na konec testu a pokračuje rovnou na odhlášení.
      - text: Playwright soubor odmítne, protože volání `use` bez `await` neumí spustit.
        proc: |
          Takovou kontrolu neprovádí. Soubor se načte, test se spustí a chyba se ukáže
          jinde, než vznikla.
      - text: Test selže, protože se uživatel odhlásí ještě během testu.
        spravne: true
        proc: |
          Ano. Kód za `use` běží souběžně s testem a smaže session na serveru. Odhlášení
          proběhne hned na začátku testu a nadpis se neobjeví.
  - otazka: |
      Kolega má v souboru hook `test.beforeEach(async ({ page }) => page.goto('/cart.html'))`
      a test `async ({ prihlasenaStranka }) => …`, který čeká prázdný košík. Proč test neprojde?
    moznosti:
      - text: Přihlášení proběhne až po hooku a z košíku odejde jinam.
        spravne: true
        proc: |
          Ano. Fixture, kterou chce jen test, se připravuje po `beforeEach`. Přihlášení proto
          z košíku odejde. Pomůže otevřít košík v testu, nebo si fixture vyžádat už v hooku.
      - text: Hook a fixture dostanou každý vlastní kartu, takže přihlášení v košíku chybí.
        proc: |
          Kartu mají stejnou. `page` existuje v jednom testu jen jednou a dostanou ji hook,
          fixtures i test.
      - text: Fixtures se nedají kombinovat s hooky, proto Playwright přihlášení přeskočí.
        proc: |
          Kombinovat je jde a hooky si fixtures mohou samy vyžádat
          ([M3 · Anatomie testu](#/lekce/m03-l03/vzor-stranka-prihlaseni) ukázala hook s `page`).
  - otazka: |
      Soubor má dva testy. První chce `{ prihlasenaStranka, cartPage }`, druhý jen `{ cartPage }`.
      Kolikrát se při běhu souboru provede přihlášení?
    moznosti:
      - text: Dvakrát, protože fixtures z jednoho `test.extend` se chystají pro každý test.
        proc: |
          Pro každý test se chystá jen to, co si test řekne, a to, na čem to závisí.
          `cartPage` na přihlášení nezávisí.
      - text: Jednou, v prvním testu. Druhý si přihlášení nevyžádal a zůstane nepřihlášený.
        spravne: true
        proc: |
          Ano. Druhý test má navíc vlastní browser context
          (jak ukázala [M7 · Izolace](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)), takže cookie z prvního nevidí.
      - text: Jednou, a druhý test dostane stránku po prvním, takže je přihlášený také.
        proc: |
          Stránka se mezi testy nepředává. Každý test dostane novou a po testu se zavře.
  - otazka: |
      Test chce `{ hrnekVKosiku, cartPage }`, kde `hrnekVKosiku` závisí na `prihlasenaStranka`.
      Aserce v testu selže. Jak dopadne úklid?
    moznosti:
      - text: Neproběhne, protože chyba v testu ukončí i funkci fixture na řádku s `use`.
        proc: |
          Teardown po neúspěšném testu proběhne. Proto se na něj dá spolehnout víc než na
          poslední řádky testu, které chyba přeskočí.
      - text: Proběhne ve stejném pořadí jako setup, takže se nejdřív ze všeho odhlásí uživatel.
        proc: |
          Pořadí je obrácené. Fixture se uklízí dřív než ta, na které stojí, aby při úklidu
          ještě měla, co potřebuje.
      - text: Proběhne obráceně než setup, takže přihlášení se uklidí až po `hrnekVKosiku`.
        spravne: true
        proc: |
          Ano. Závislá fixture se uklízí první, odhlášení z `prihlasenaStranka` přijde po ní.
  - otazka: |
      Aby se přihlašovalo jen jednou za worker, dostala fixture s parametrem `page` volbu
      `{ scope: 'worker' }`. Co se stane?
    moznosti:
      - text: Přihlášení proběhne jednou a testy ve workeru dál sdílejí tutéž stránku.
        proc: |
          Stránka patří jednomu testu. Sdílet ji mezi testy by rušilo izolaci z
          [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili), a Playwright to nedovolí.
      - text: Playwright soubor odmítne, protože worker fixture nesmí záviset na `page`.
        spravne: true
        proc: |
          Ano: `cannot depend on a test fixture "page"`. Sdílené přihlášení se řeší uloženým
          stavem (`storageState`), ne sdílenou stránkou.
      - text: Volba se u fixture se stránkou nepoužije a přihlášení běží pro každý test.
        proc: |
          Playwright rozsah potichu nemění. Konflikt ohlásí chybou při načítání souboru.
cviceni:
  - id: m09-c03
    nazev: Fixtures pro Page Objecty a přihlášení
    soubor: cviceni/m09/03-fixtures/nakup-fixtures.spec.ts
    reseni: reseni/m09/03-fixtures/nakup-fixtures.spec.ts
    bug: kosik-pocitadlo
    bez_preskocenych: true
---

{{grafika m09-l03-kresba | Fixture ti pro test prostře stůl. Připraví, co si test vyžádá, a po jeho skončení uklidí, i když test selže.}}

V [minulém cvičení](#/lekce/m09-l02/cviceni-nakup-pres-page-objecty) začínal každý test třemi řádky `new …Page(page)` a
pokračoval dvěma řádky přihlášení. Page Objecty odstranily opakované lokátory, ale přípravu
testu ne. Tu převezmou fixtures: test jen řekne, co potřebuje, a dostane to hotové.

:::proc
S fixtures pracuješ od [M3 · Anatomie testu](#/lekce/m03-l03/page-cista-karta-prohlizece): `page` v
`async ({ page }) =>` je jedna z nich. Playwright ji pro test vytvoří a po testu zavře.
Teď napíšeš vlastní.

Page Objecty určují, **jak** se se stránkou mluví. Fixtures určují, **jak se k testu
dostanou** a v jakém stavu, třeba s přihlášeným uživatelem. Když se změní způsob přípravy,
upraví se fixture a testy zůstanou. V [M10](#/lekce/m10-l02/fixture-z-m9-tentokrat-pres-api) tak přepíšeš přihlášení na
rychlejší přes API a na fixtures bude stát i závěrečný projekt.
:::

:::tester Z manuálního testování už znáš
Test case mívá **předpoklady**: „uživatel je přihlášený, v košíku je jedna položka“. Někdo
je před exekucí připraví a po ní případně uklidí testovací data. Sdílené předpoklady se
neopisují do každého test casu, stačí se na ně odkázat.

Fixture je takový předpoklad v kódu, i s úklidem. Test ho uvede v parametrech a nestará se,
jak vznikl.
:::

## Co fixture dělá

**Fixture** připraví prostředí, předá testu hodnotu a po testu uklidí. Vestavěné už čekají:
`page` (karta), `context` (izolovaný profil, do kterého karta patří), `browser` (prohlížeč
sdílený mezi testy) a `request` (HTTP klient, přijde v [M10](#/lekce/m10-l01/fixture-request)).

Test si o fixture říká jménem uvnitř destrukturalizace v parametrech
(tu vysvětlila [M4 · Objekty a pole](#/lekce/m04-l02/destrukturalizace-proc-page)). Podle těch jmen Playwright pozná, co má chystat.
Proto se parametr nedá pojmenovat jedním slovem a rozebrat až uvnitř: zápis
`async (fixtures) => { const { page } = fixtures; await page.goto('/'); }` skončí chybou, která
začíná `First argument must use the object destructuring pattern`.

## Vlastní fixture: test.extend a use

Fixture pro `LoginPage` z [minulé lekce](#/lekce/m09-l02/anatomie-cela-loginpage):

```ts
import { test as base } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

// jaké fixtures přidávám a jaký typ v nich test dostane
type ObchodFixtures = {
  loginPage: LoginPage;
};

export const test = base.extend<ObchodFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page); // setup
    await use(loginPage);                  // tady běží test
    // teardown by stál tady
  },
});
```

- **`test as base`** přejmenuje vestavěný `test` při importu, aby jméno `test` zbylo pro
  rozšířený.
- **`base.extend<ObchodFixtures>`** vrátí nový `test`. Zápis v lomených závorkách předává
  TypeScriptu typ, takže VS Code za `loginPage.` napoví metody třídy. Původní `test` se
  nemění.
- **`({ page }, use)`**: první parametr jsou závislosti fixture, zapsané stejně jako u testu.
  Druhý je funkce `use`.
- **`await use(hodnota)`** předá hodnotu testu a počká, až test skončí. Všechno před ním je
  **setup**, všechno za ním **teardown**.

Když fixture `use` vůbec nezavolá, test selže s hláškou
`use() was not called in fixture "loginPage"`.

### Export vlastního `test` z modulu

Nový `test` žije v modulu `fixtures.ts` a testy ho importují odtud, ne z
`@playwright/test`. Do stejného souboru patří i re-export `expect`, aby test vystačil s
jedním importem:

```ts
// ve fixtures.ts
export { expect } from '@playwright/test';

// v testu
import { test, expect } from './fixtures';
```

Když import zůstane na `@playwright/test`, Playwright vlastní fixture nezná a ohlásí
`Test has unknown parameter`. Typová kontrola to vidí také, jako
`error TS2339: Property 'cartPage' does not exist on type …`.

## Pořadí: setup, test, teardown

Mechanismus je nejlíp vidět na dvou fixtures bez prohlížeče, kde `b` závisí na `a`:

```ts
import { test as base } from '@playwright/test';

const test = base.extend<{ a: string; b: string }>({
  a: async ({}, use) => {
    console.log('setup a');
    await use('A');
    console.log('teardown a');
  },
  b: async ({ a }, use) => {
    console.log('setup b');
    await use('B');
    console.log('teardown b');
  },
});

test('jen a', async ({ a }) => {
  console.log('TEST jen a');
});

test('b', async ({ b }) => {
  console.log('TEST b');
});

test('nic', async () => {
  console.log('TEST nic');
});
```

Výpis z běhu s jedním workerem, bez řádků s výsledky testů:

```text
setup a
TEST jen a
teardown a
setup a
setup b
TEST b
teardown b
teardown a
TEST nic
```

Z výpisu jdou vyčíst čtyři pravidla:

1. **Závislosti se chystají první.** Test `b` o `a` neřekl, a přesto se připravilo.
2. **Uklízí se obráceně.** `b` se uklidí dřív než `a`, takže při úklidu `b` ještě `a`
   existuje.
3. **Fixtures jsou líné.** Test `nic` žádný setup nespustil.
4. **Každý test má vlastní.** `a` se v každém testu připravilo znovu. Uvnitř jednoho testu
   ale vznikne jen jednou a všichni, kdo ji chtějí, dostanou tentýž objekt.

O pořadí rozhodují závislosti. Na pořadí fixtures, které na sobě nezávisí, se nespoléhej.

```mermaid
sequenceDiagram
  participant P as Playwright
  participant F as Fixture
  participant T as Test
  P->>F: setup (kód před use)
  F->>T: await use() předá hodnotu
  T-->>F: test skončil, úspěšně i neúspěšně
  F-->>P: teardown (kód za use)
```

Teardown proběhne i po selhání testu. Čas setupu se počítá do limitu testu (výchozích 30 s),
teardowny mají spolu s `afterEach` ještě jeden stejně dlouhý limit.

:::pozor await před use
Bez `await` fixture na test nečeká a běh testu to sám neohlásí. S `use('A')` bez
`await` vypíše test `b` řádky `setup a`, `teardown a`, `setup b`, `TEST b`, `teardown b` a
zůstane zelený. Fixture `a` se „uklidila“ dřív, než ji kdokoli použil.
:::

## Fixtures pro Page Objecty a přihlášeného uživatele

Celý soubor vedle složky `pages/`. Page Objecty jsou ty z minulé lekce, `use` dostává
jejich instance:

```ts
import { test as base, type Page } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';

type ObchodFixtures = {
  loginPage: LoginPage;
  productPage: ProductPage;
  cartPage: CartPage;
  prihlasenaStranka: Page;
  hrnekVKosiku: void;
};

export const test = base.extend<ObchodFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  prihlasenaStranka: async ({ page, loginPage }, use) => {
    // setup
    await loginPage.otevri();
    await loginPage.prihlas('tester', 'test123');

    await use(page); // tady běží test

    // teardown
    await page.request.post('/api/logout');
  },

  // fixture postavená na fixtures: předpoklad „v košíku je hrnek“
  hrnekVKosiku: async ({ prihlasenaStranka, productPage }, use) => {
    await productPage.otevri(6);
    await productPage.pridejDoKosiku(1);
    await use(); // nepředává nic, typ je void
  },
});

export { expect } from '@playwright/test';
```

A test nad nimi:

```ts
import { test, expect } from './fixtures';

test('jeden hrnek: Celkem 398 Kč', async ({ hrnekVKosiku, cartPage }) => {
  await cartPage.otevri();
  await expect(cartPage.celkem).toHaveText('398 Kč');
});
```

Test nemá jediné `new` ani přihlašovací krok a čte se jako test case. Tři věci stojí za
rozbor.

**Skládání.** `hrnekVKosiku` stojí na `prihlasenaStranka` a `productPage`, a ty zase na
`loginPage` a `page`. Test řekne jen o nejvyšší předpoklad, zbytek dopočítá Playwright.

**Stačí jméno v parametrech.** `prihlasenaStranka` je obyčejná `page`, jen už přihlášená,
a `cartPage` pracuje s toutéž kartou. Test ji proto nemusí v těle použít: uvedením v
parametrech říká, že přihlášení potřebuje.

**Teardown uklízí na serveru.** Browser context Playwright po testu zahodí sám
(to ukázala [M7 · Izolace](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)), ale session na serveru e-shopu by v paměti zůstala.
`page.request` posílá požadavek se stejnými cookies jako stránka (podrobně to
rozebere [M10](#/lekce/m10-l02/page-request-api-se-stejnymi-cookies-jako-stranka)), takže odhlášení smaže právě tuhle session i s košíkem.

Přihlašování přes formulář v každém testu stojí čas. Playwright umí stav přihlášení uložit
do souboru (`storageState`) a testům ho rovnou nahrát. To vyloží
[M10 · Sdílené přihlášení](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou) a nastavení v configu
[M11 · Konfigurace](#/lekce/m11-l01/kam-patri-storagestate). Tady zůstáváme u formuláře.

## Rozsah: test, nebo worker

Dosud vznikala každá fixture pro jeden test. Volba `{ scope: 'worker' }` ji připraví jednou
pro celý worker, tedy proces z [M7](#/lekce/m07-l02/zavisle-testy), a sdílí ji mezi testy, které v něm
běží. I worker fixture je líná: vzniká jednou za worker, a to až ve chvíli, kdy ji chce
první test.

| | rozsah `test` (výchozí) | rozsah `worker` |
|---|---|---|
| Setup | před každým testem, který ji chce | jednou za worker |
| Teardown | po testu | při ukončení workeru |
| Smí záviset na | testových i worker fixtures | jen worker fixtures |
| Hodí se na | stránky, Page Objecty, přihlášení | drahou přípravu, kterou testy nemění |

Worker fixtures mají typ ve druhém parametru `extend` a zapisují se jako pole
`[funkce, volby]`:

```ts
export const test = base.extend<{}, { cisloWorkeru: number }>({
  cisloWorkeru: [async ({}, use, workerInfo) => {
    console.log(`worker setup ${workerInfo.workerIndex}`);
    await use(workerInfo.workerIndex);
    console.log(`worker teardown ${workerInfo.workerIndex}`);
  }, { scope: 'worker' }],
});
```

„Jednou za worker“ neznamená jednou za běh. Se dvěma workery proběhne setup dvakrát. A po
neúspěšném testu Playwright celý worker zahodí a spustí nový, takže v běhu se třemi testy,
z nichž druhý spadl, běžel setup před prvním testem a znovu před třetím.

Worker fixture nedosáhne na `page`. Pokus skončí chybou
`worker fixture "prihlaseni" cannot depend on a test fixture "page"`. Je to stejný důvod,
proč `page` není v `beforeAll`: stránka patří jednomu testu.

## beforeEach, nebo fixture?

Hook `beforeEach` zavedla [M3 · Anatomie testu](#/lekce/m03-l03/vzor-stranka-prihlaseni). Na přípravu testu teď máš
dva nástroje a liší se takhle:

| | `beforeEach` | fixture |
|---|---|---|
| Kdy běží | před každým testem v souboru nebo `describe` | jen když ji někdo chce |
| Předání hodnoty | přes proměnnou `let` mimo test | parametrem s typem |
| Použití v jiném souboru | zkopírovat | importovat `test` |
| Úklid | zvlášť v `afterEach` | v téže funkci za `use` |

**Hook** stačí na krok, který potřebují všechny testy jednoho souboru a který nic nevrací,
typicky otevření stránky, kterou soubor testuje. **Fixture** se vyplatí, když se
předpoklad opakuje mezi soubory, vrací hodnotu, potřebuje úklid, nebo ho chce jen část
testů.

Obojí jde kombinovat: hook si fixtures vyžádá v parametrech, pokud je na rozšířeném
`test`. Pořadí si ale pohlídej. Na hooku s fixture `proHook` a testu s fixture `proTest`
vyšlo:

```text
setup proHook
beforeEach
setup proTest
TEST
teardown proTest
teardown proHook
```

Fixture, kterou chce jen test, se tedy chystá **až po** `beforeEach`. Když hook otevře
košík a test si vyžádá `prihlasenaStranka`, přihlášení z košíku odejde a test ověřuje
domovskou stránku. Pomůže vyžádat si přihlášení už v hooku:

```ts
test.beforeEach(async ({ prihlasenaStranka }) => {
  await prihlasenaStranka.goto('/cart.html');
});
```

:::kapota Přepsání vestavěné fixture a automatické fixtures
Vlastní fixture smí mít jméno vestavěné a tím ji **přepíše**. Dokumentace ukazuje `page`,
která před testem otevře `baseURL`. Uvnitř přepsané fixture znamená parametr `page` tu
původní. Čtenář testu ale nevidí, že `page` dělá něco navíc, takže to používej střídmě.
Stejný trik v M10 nahradí volbu `storageState` vlastní fixture.

Fixture s volbou `{ auto: true }` se spustí pro každý test, i když ji nikdo neuvede.
Zapisuje se také jako `[funkce, volby]` a hodí se na věci typu sběr logů po selhání.
:::

:::zkus Rozbij pořadí
Ulož ukázku s `a` a `b` jako `kurzy/playwright/cviceni/m09/zkus-fixtures.spec.ts` a spusť:

```powershell
npx playwright test cviceni/m09/zkus-fixtures --workers=1
```

Potom do testu `b` za výpis přidej `throw new Error('bum');`. Než spustíš, odhadni, které
řádky s `teardown` se vypíšou. Nakonec soubor smaž.

:::odpoved
Vypíšou se oba, `teardown b` i `teardown a`, a to po řádku `TEST b`. Test skončí červeně,
úklid přesto proběhne. Po selhání Playwright spustí nový worker a v něm dojede test `nic`.
:::
:::

## Cvičení: fixtures pro Page Objecty a přihlášení

{{cviceni m09-c03}}

Postavíš testy nákupu na fixtures. Page Objecty a přihlášení z c02 přesuneš do nich a napíšeš
dva testy: počítadlo a cenu pro dva druhy zboží a košík nepřihlášeného uživatele. Přesné kroky
a očekávané hodnoty jsou v hlavičce souboru `nakup-fixtures.spec.ts`.

1. **`fixtures.ts`**: `loginPage` je hotová. `productPage` a `cartPage` jsou obdoba,
   `prihlasenaStranka` potřebuje setup, `use` i teardown.
2. **Page Objecty** se berou z `../02-page-objects/pages/`, tedy z tvého c02. Musí být
   hotové, jinak chyba přijde z nich.
3. **Testy**: doplň do parametrů fixtures, které potřebuješ, a smaž řádky `throw`.

Ověření v učebnici spustí testy i s bugem `kosik-pocitadlo`, kdy počítadlo u ikonky
košíku počítá druhy zboží místo kusů. Proto má první test v košíku dva druhy a tři kusy.

:::omyly
- **`Test has unknown parameter "cartPage".`** po správném importu: fixture je jen v typu,
  v objektu `extend` chybí. Typová kontrola v tomhle případě mlčí.
- **`error TS2353: Object literal may only specify known properties`**: opačný případ,
  fixture je v objektu, ale ne v typu.
- **`use() was not called in fixture "productPage"`**: fixture je nedoplněná. Uvidíš to
  v kostře cvičení.
- **Test je nepřihlášený, i když fixture existuje**: nemá `prihlasenaStranka` v parametrech
  a nestojí na ní žádná jiná použitá fixture.
- **Fixture pojmenovaná `request` nebo `context`**: nechtěně přepíše vestavěnou. Jména
  vlastních fixtures volej z domény obchodu.
- **Test projde i s bugem počítadla**: od každého druhu zboží je v košíku jen jeden kus, nebo
  se ověřuje jen cena.
:::

:::shrnuti
- **Fixture** je předpoklad s úklidem. Test si ho vyžádá jménem v parametrech.
- `base.extend<Typy>({ … })` vrátí nový `test`. Testy ho importují z vlastního modulu.
- Před `await use()` je setup, za ním teardown. `await` nevynechávej.
- Chystá se jen potřebné, závislosti první, uklízí se obráceně, i po selhání.
- Rozsah `test` je výchozí a izolovaný. `worker` je jednou za worker a nevidí `page`.
- `beforeEach` pro místní krok souboru, fixture pro sdílený předpoklad. Fixtures vyžádané
  jen testem se chystají až po hooku.
:::

:::zdroje
- Playwright: [Fixtures](https://playwright.dev/docs/test-fixtures) – `test.extend`, `use`,
  líné chystání, pořadí setupu a teardownu, rozsahy, přepsání a automatické fixtures
  (stav k prosinci 2026).
- Playwright: [Timeouts](https://playwright.dev/docs/test-timeouts) a
  [Retries](https://playwright.dev/docs/test-retries) – limity pro setup a teardown a nový
  worker po neúspěšném testu (stav k prosinci 2026).
- Playwright: [APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext) a
  [Authentication](https://playwright.dev/docs/auth) – `page.request` sdílí cookies se
  stránkou a uložený stav přihlášení (stav k prosinci 2026).
:::
