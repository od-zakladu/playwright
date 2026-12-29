---
id: m07-l02
nazev: Izolace, hooky a testovací data
cas: 75
cil: |
  Po této lekci:
  - rozlišíš, co má každý test vlastní (browser context) a co sdílí s ostatními (server a jeho data),
  - poznáš závislé testy a vysvětlíš, proč s jedním workerem projdou a jindy padají,
  - zvolíš správný hook (`beforeEach`, `afterEach`, `beforeAll`, `afterAll`) a znáš rizika `beforeAll`,
  - oddělíš testovací data do vlastního modulu a tam, kde test data vytváří, použiješ jedinečná,
  - napíšeš parametrizovaný test, jeden test na řádek dat, a víš, proč nestačí smyčka uvnitř testu.
pojmy:
  - pojem: Izolace testů
    anglicky: test isolation
    vysvetleni: |
      Vlastnost sady, kdy výsledek testu nezávisí na jiných testech ani na pořadí spuštění.
      Každý test si připraví vše, co potřebuje, a od ostatních nic nepřebírá.
  - pojem: Browser context
    anglicky: browser context
    vysvetleni: |
      Izolovaný profil uvnitř spuštěného prohlížeče s vlastními cookies a úložištěm, podobně
      jako anonymní okno. Playwright vytváří pro každý test nový; fixture `page` je karta v něm.
  - pojem: Hook
    anglicky: hook
    vysvetleni: |
      Funkce, kterou Playwright spustí sám v určitém okamžiku: `beforeEach` a `afterEach` před
      a po každém testu, `beforeAll` a `afterAll` v každém workeru před testy skupiny a po nich.
  - pojem: Parametrizovaný test
    anglicky: parameterized test, data-driven test
    vysvetleni: |
      Jeden postup spuštěný pro více řádků dat. V Playwrightu smyčka kolem `test(...)`, která
      při načtení souboru zaregistruje samostatný test pro každý řádek.
kviz:
  - otazka: |
      V souboru první test zaregistruje uživatele a jméno uloží do proměnné `let jmeno`, druhý
      se jím přihlásí. S `--workers=1` projdou oba. Ve výchozím běhu druhý padá na
      `locator.fill: value: expected string, got undefined`. Proč?
    moznosti:
      - text: Server účet nestihne uložit dřív, než se druhý test pokusí o přihlášení.
        proc: |
          Ne. Chyba vzniká dřív: `fill` nedostal žádný text, takže se o přihlášení server
          vůbec nedozvěděl.
      - text: Playwright po každém testu vrací proměnné v souboru na výchozí hodnotu.
        proc: |
          Ne. Nic se nevynuluje. Ve stejném workeru hodnota přežije, proto s jedním
          workerem oba testy projdou.
      - text: Testy dostaly různé workery a proměnnou z jednoho druhý nevidí.
        spravne: true
        proc: |
          Ano. Worker je samostatný proces a soubor si načítá sám. Řešením je, aby si druhý
          test připravil účet, který potřebuje.
      - text: Nový browser context druhého testu smazal i proměnné testovacího souboru.
        proc: |
          Ne. Kontext patří prohlížeči. Proměnné testu žijí v procesu Node.js a kontext na
          ně nesahá.
  - otazka: |
      V `beforeAll` se zakládá účet s pevným jménem `sdileny` a testy se jím přihlašují. S
      `--workers=1` je sada zelená, se dvěma workery část testů spadne na založení účtu. Co se
      děje?
    moznosti:
      - text: "`beforeAll` běží souběžně s testy, takže se přihlašují dřív, než účet vznikne."
        proc: |
          Ne. Testy ve workeru počkají, až jeho `beforeAll` doběhne. Selhává samo založení.
      - text: "`beforeAll` běží v každém workeru a podruhé už server jméno odmítne."
        spravne: true
        proc: |
          Ano. Proměnné ani hooky se mezi workery nesdílejí, ale server je jeden. Totéž by
          nastalo i s jedním workerem po selhání některého testu, protože nový worker spustí
          `beforeAll` znovu.
      - text: Server neumí dvě registrace naráz a druhou zahodí bez ohledu na jméno.
        proc: |
          Ne. Souběžné registrace různých jmen procházejí. Vadí shodné jméno.
      - text: Účet se po prvním testu smaže, protože další test začíná s čistým stavem.
        proc: |
          Ne. Čistý je jen kontext prohlížeče. Účet na serveru zůstává až do restartu.
  - otazka: |
      Skupina `Košík` i do ní vnořená skupina `s hrnkem` mají po jednom `beforeEach` a
      `afterEach`. Test ve vnořené skupině selže na aserci. Jak hooky proběhnou?
    moznosti:
      - text: Příprava Košík a s hrnkem, po selhání úklid ve stejném pořadí, od Košíku.
        proc: |
          Ne. Úklid jde obráceně: co se připravilo naposled, uklízí se jako první.
      - text: Příprava Košík a s hrnkem, selhání test ukončí a žádný úklid už neproběhne.
        proc: |
          Ne. Selhání ukončí tělo testu (to už víš z [M3](#/lekce/m03-l03/aserce-expect)), ale `afterEach` běží i po
          neúspěšném testu.
      - text: Příprava Košík a s hrnkem, po selhání úklid s hrnkem a potom Košík.
        spravne: true
        proc: |
          Ano. Příprava jde zvenku dovnitř, úklid zevnitř ven a selhání testu `afterEach`
          nezruší. Vnější hooky platí i pro testy vnořené skupiny.
      - text: Jen hooky skupiny s hrnkem, protože vnitřní nastavení nahrazuje to vnější.
        proc: |
          Ne. Hooky se nenahrazují, ale sčítají. Test ve vnořené skupině dostane obě úrovně.
  - otazka: |
      Dva testy běží souběžně, oba pod účtem `tester`. Jeden objedná hrnek, druhý
      knihu. Která aserce je tím ohrožená?
    moznosti:
      - text: V košíku je po přidání zboží právě jedna položka.
        proc: |
          Ne. Košík v tomhle e-shopu patří k session a každé přihlášení má vlastní.
      - text: Po objednání má účet právě o jednu objednávku víc než před ním.
        spravne: true
        proc: |
          Ano. Objednávky se ukládají k uživatelskému jménu, takže mezi oběma čteními může
          přibýt objednávka z druhého testu.
      - text: Hned po přihlášení je košík prázdný, v ikonce je nula.
        proc: |
          Ne. Nová session začíná s prázdným košíkem, ať běží cokoli jiného.
      - text: Žádná, protože oddělený kontext odděluje i data uložená na serveru.
        proc: |
          Ne. Kontext odděluje jen prohlížeč. Server a jeho data sdílejí všechny testy.
  - otazka: |
      Test projde pole `['hub', 'nesmysl']` přes `forEach(async …)` a po vyplnění každého dotazu
      čeká 8 karet produktů. Je zelený, přestože `nesmysl` nic nenajde. Proč?
    moznosti:
      - text: Web-first aserce se ve `forEach` neopakuje a jen jednou přečte starý počet.
        proc: |
          Ne. Aserce se chová stejně jako jinde. Prošla hned napoprvé, protože v tu chvíli
          na stránce 8 karet bylo.
      - text: "`forEach` zpracuje jen první prvek, takže na `nesmysl` vůbec nedojde."
        proc: |
          Ne. `forEach` zavolá callback pro každý prvek. Jen nečeká, až některý doběhne.
      - text: Na callbacky se nečeká a aserce prošly dřív, než se spustilo hledání.
        spravne: true
        proc: |
          Ano. Vyhledávání se spouští 300 ms po posledním vstupu a do té doby je na stránce
          všech 8 produktů. Test skončil a o výsledku hledání neověřil nic.
      - text: Playwright chyby z callbacků zahazuje, takže se neúspěch nikam nezapíše.
        proc: |
          Ne. S očekávanou jednou kartou stejný test spadne s hláškou, že test skončil.
  - otazka: |
      Pět dotazů pro vyhledávání má dát v reportu pět samostatných výsledků. Který zápis to
      udělá?
    moznosti:
      - text: Jeden test, uvnitř smyčka `for...of` přes dotazy s `fill` a asercí.
        proc: |
          Ne. Je to jeden test s jedním výsledkem. První selhání ho ukončí a stránka si mezi
          průchody nese předchozí výsledek.
      - text: Smyčka přes dotazy kolem `test(...)` s dotazem v názvu testu.
        spravne: true
        proc: |
          Ano. Při načtení souboru vznikne pět testů, každý s vlastním kontextem a výsledkem.
      - text: Smyčka přes dotazy kolem `test('hledání', …)` se stejným názvem.
        proc: |
          Ne. Playwright soubor nenačte a ohlásí `duplicate test title`.
      - text: Smyčka přes dotazy v `beforeEach` a za ní jeden test s asercí.
        proc: |
          Ne. Hook jen připravuje stav před testem. Výsledek by byl pořád jeden.
cviceni:
  - id: m07-c02
    nazev: Parametrizované vyhledávání
    soubor: cviceni/m07/02-vyhledavani-parametrizace.spec.ts
    reseni: reseni/m07/02-vyhledavani-parametrizace.spec.ts
    bug: vyhledavani-velikost-pismen
---

{{grafika m07-l02-kresba | V prohlížeči má každý test vlastní pískoviště, server ale sdílí s ostatními. Připrav mu proto vlastní data, ať nespoléhá na kyblík od souseda.}}

[Minulá lekce](#/lekce/m07-l01/od-radku-test-casu-k-radku-kodu) řekla, že předpoklady test nesmí jen předpokládat, ale musí je
zajistit. Teď jde o to, co má test jen pro sebe, co sdílí s ostatními, kam patří opakovaná
příprava a jak jeden postup spustit pro celou tabulku dat.

:::proc
Jeden test spuštěný samostatně odpustí skoro všechno. Sada se desítkami testů běží souběžně
a v pořadí, které neurčuješ. Test, který spoléhá na to, co po sobě nechal jiný, pak jednou
projde a podruhé ne, a tým se naučí červenou ignorovat.

Navazuje to na věci, které znáš: přihlášení je cookie ([M2 · HTTP a cookies](#/lekce/m02-l03/cookie-a-session)),
`describe`, `beforeEach` a čistá `page` pro každý test
([M3 · Anatomie testu](#/lekce/m03-l03/vic-testu-test-describe-a-test-beforeeach)), pole objektů jako testovací data
([M4 · Objekty a pole](#/lekce/m04-l02/pole-objektu-jako-testovaci-data)) a `await`
([M4 · Async/await](#/lekce/m04-l04/kam-await-patri)). Na M7 naváže
[M9 · Fixtures](#/lekce/m09-l03/co-fixture-dela): fixtures převezmou přípravu sdílenou mezi soubory, místní
krok jednoho souboru nebo `describe` zůstane v hooku.
:::

:::tester
Pravidlo, že test case má jít provést samostatně, znáš. Když TC-042 začíná „pokračuj se
stavem po TC-041“, nejde spustit sám a chyba v TC-041 ho strhne s sebou. Znáš i sdílené
testovací prostředí, kde si lidé navzájem přepisují data, a proto má každý vlastní účty nebo
prefix. Automatizace řeší totéž, jen se testy potkávají po milisekundách.
:::

## Co má test pro sebe a co sdílí

Playwright rozdělí testy mezi **workery**, samostatné procesy, které běží souběžně (paralelně),
jak ukázala [M1 · První běh](#/lekce/m01-l04/co-o-behu-rozhoduje-konfigurace). Každý worker má svůj prohlížeč a pro **každý test** v něm
vytvoří nový **browser context**.

```mermaid
flowchart TD
  R["npx playwright test"] --> W1["Worker 1, proces Node.js"]
  R --> W2["Worker 2, proces Node.js"]
  W1 --> C1["Context testu A, vlastní cookies"]
  W1 --> C2["Context testu C, vlastní cookies"]
  W2 --> C3["Context testu B, vlastní cookies"]
  C1 --> S[("Server e-shopu, společný pro všechny")]
  C2 --> S
  C3 --> S
```

Že po testu v prohlížeči nic nezůstane, jsme si ověřili dvojicí testů. První se přihlásí a
zapíše si hodnotu do `localStorage`, druhý se jen podívá, co zdědil:

```ts
test('A: přihlásí se', async ({ page, context }) => {
  // … přihlášení účtem tester jako v M3
  await page.evaluate(() => localStorage.setItem('pokus', 'A'));
  console.log((await context.cookies()).map((c) => c.name));   // [ 'sessionId' ]
});

test('B: začíná čistý', async ({ page, context }) => {
  console.log(await context.cookies());                        // []
  await page.goto('/');
  console.log(await page.evaluate(() => localStorage.getItem('pokus')));   // null
});
```

Spuštěno s `--workers=1` šly po sobě v jednom workeru a prohlížeči, přesto druhý test nedostal
cookie ani úložiště. Stejná izolace ale neplatí za hranicí prohlížeče:

| Co | Kde to žije | Uvidí to jiný test? |
|---|---|---|
| cookies, `localStorage`, otevřená stránka | browser context | ne |
| proměnná v testovacím souboru | paměť workeru | jen test ve stejném workeru |
| košík | server, podle session | ne, každé přihlášení má vlastní session |
| registrované účty | server | ano, až do restartu e-shopu |
| objednávky | server, podle uživatelského jména | ano, když sdílí účet |

Poslední dva řádky jsou past. Ve zkoušce si dva souběžné testy objednaly po jedné věci pod
účtem `tester`. Každý našel v košíku jen své zboží, ale v seznamu objednávek oba viděli dvě
nové, svou i cizí. Aserce „mám o jednu objednávku víc“ proto spadla oběma.

To, že košík patří k session, je vlastnost tohohle e-shopu (`kurzy/playwright/eshop/server.js`).
Jinde bývá uložený k účtu a testy se v něm potkají. Takové věci se zjišťují z dokumentace
nebo od vývojářů, neodhadují se.

## Závislé testy

**Izolace testů** znamená, že výsledek testu nezávisí na tom, co běželo před ním. Takhle se
poruší nejčastěji:

```ts
// ŠPATNĚ: druhý test spoléhá na první
let jmeno: string;

test('registrace nového uživatele', async ({ page }) => {
  jmeno = `novak${Date.now()}`;
  // … vyplnění a odeslání registrace
  await expect(page.getByRole('alert')).toContainText('Registrace úspěšná!');
});

test('přihlášení registrovaného uživatele', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  // …
});
```

Vypadá to úsporně: první test účet vytvoří, druhý ho použije. Stejný soubor ale dopadne podle
toho, jak ho spustíš:

| Spuštění | Výsledek našeho běhu |
|---|---|
| `--workers=1` | oba testy prošly |
| bez přepínačů (u nás dva workery) | `1 failed`, `1 passed` |
| jen druhý test (`-g "přihlášení"`) | `1 failed` |
| `--workers=1` a chybná aserce v prvním testu | `2 failed` |

Druhý test padá pokaždé na stejném místě:

```text
Error: locator.fill: value: expected string, got undefined
```

Náš config má `fullyParallel: true`, takže i testy z jednoho souboru mohou dostat různé
workery, a ty proměnné nesdílejí. Poslední řádek tabulky ukazuje **kaskádové selhání**: po
neúspěšném testu Playwright worker zahodí a spustí nový, v němž je `jmeno` zase prázdné.
Jedna příčina pak dá dvě červené položky a druhá hláška o ní nic neříká. U deseti
navazujících testů je červených deset a skutečná chyba se hledá mezi nimi.

Nejhorší je ten zelený běh s jedním workerem. Config kurzu nastavuje pro CI právě jeden, takže
tam může závislost zůstat dlouho skrytá.

**Oprava:** test si potřebný stav připraví sám. Test přihlášení použije účet, který existuje
vždy (`tester`), nebo si účet v přípravě založí; opakované kroky patří do funkce
(psát je naučila [M4 · Funkce](#/lekce/m04-l03/proc-funkce)) nebo do hooku. Přípravu přes API, bez klikání ve formuláři,
ukáže [M10 · Hybridní testy](#/lekce/m10-l02/hybridni-test).

:::kapota Testy vynuceně za sebou
`test.describe.configure({ mode: 'serial' })` pustí testy skupiny v jednom workeru popořadě.
Závislost tím nezmizí, jen se přizná: když jeden test selže, zbylé se neprovedou a výpis je
uvede jako `did not run`. Dokumentace Playwrightu tento režim nedoporučuje a radí testy
izolovat.
:::

## Hooky: opakovaná příprava na jednom místě

`beforeEach` z [M3](#/lekce/m03-l03/vic-testu-test-describe-a-test-beforeeach) má tři příbuzné:

| Hook | Kdy běží | K čemu |
|---|---|---|
| `test.beforeEach` | před každým testem | otevřít stránku, přihlásit se |
| `test.afterEach` | po každém testu, i neúspěšném | úklid na serveru, záznam k selhání |
| `test.beforeAll` | ve workeru před prvním testem skupiny | příprava bez stránky |
| `test.afterAll` | ve workeru po testech skupiny | úklid po `beforeAll` |

V prohlížeči po sobě uklízet nemusíš, kontext se zavře sám. `afterEach` má smysl pro to, co
zůstane na serveru. S jedinečnými daty ale často není co uklízet, protože zbytky nikomu
nepřekážejí.

### Rozsah a pořadí

Hook platí tam, kde je zapsaný: na úrovni souboru pro všechny testy souboru, uvnitř
`test.describe` jen pro skupinu. Skupiny se dají vnořit:

```ts
import { test, expect } from '@playwright/test';

test.describe('Košík', () => {
  // vnější hook: platí pro všechny testy skupiny Košík
  test.beforeEach(async ({ page }) => {
    await page.goto('/login.html');
    await page.getByLabel('Uživatelské jméno').fill('tester');
    await page.getByLabel('Heslo').fill('test123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    // kontrola přípravy: nepovedené přihlášení se ukáže tady, ne o pět kroků dál
    await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
  });

  test('prázdný košík ukazuje výzvu k nákupu', async ({ page }) => {
    await page.goto('/cart.html');
    await expect(page.getByRole('heading', { name: 'Váš košík je prázdný' })).toBeVisible();
  });

  test.describe('s hrnkem v košíku', () => {
    // vnitřní hook: běží po vnějším, uživatel už je přihlášený
    test.beforeEach(async ({ page }) => {
      await page.goto('/product.html?id=6');
      await page.getByRole('button', { name: 'Přidat do košíku' }).click();
      await expect(page.getByTestId('cart-count')).toHaveText('1');
    });

    test('košík přičte dopravu k ceně pod 1 000 Kč', async ({ page }) => {
      await page.goto('/cart.html');
      await expect(page.getByTestId('cart-total')).toHaveText('398 Kč');
    });
  });
});
```

Pořadí ukáže pokus se stejnou stavbou a navíc s hooky na úrovni souboru, ve kterém každý hook
a test jen vypíše své jméno. Pro test ve vnořené skupině, který schválně selhal:

```text
  beforeEach soubor
  beforeEach Košík
  beforeEach s hrnkem
    test padá
  afterEach s hrnkem
  afterEach Košík
  afterEach soubor
```

Příprava jde zvenku dovnitř, úklid zevnitř ven a selhání testu `afterEach` nezruší. Víc hooků
téhož druhu na stejné úrovni běží v pořadí zápisu.

### beforeAll a jeho háčky

`beforeAll` láká jako úspora: připravit jednou a používat ve všech testech. Narazíš na tři
potíže.

**Nemá `page`.** Stránka a kontext vznikají pro každý test, takže
`test.beforeAll(async ({ page }) => …)` skončí chybou:

```text
Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
```

Přihlásit se jednou pro všechny testy touhle cestou nejde. Sdílené přihlášení řeší
`storageState` v [M10 · Sdílené přihlášení](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou).

**Běží v každém workeru znovu.** Soubor se čtyřmi testy a `beforeAll`, který vypíše číslo
workera, dal s `--workers=1` jeden řádek a s `--workers=2` dva:

```text
beforeAll ve workeru 0
beforeAll ve workeru 1
```

Znovu se spustí i s jedním workerem, když nějaký test selže a Playwright worker vymění. Kdo v
`beforeAll` zakládá „jeden společný účet“, dostane tedy druhý pokus o totéž jméno a server ho
odmítne.

**Selhání zasáhne celou skupinu.** Když `beforeAll` s jedním workerem spadl, první test byl
červený a u ostatních stálo `did not run`.

`beforeAll` proto patří jen k přípravě, kterou lze bezpečně opakovat. V tomhle kurzu si
vystačíš s `beforeEach`. Přípravu jednou za worker umí i fixtures
(ty ukáže [M9 · Fixtures](#/lekce/m09-l03/rozsah-test-nebo-worker)).

## Testovací data

### Pevná a jedinečná

Rozliš data, která už existují, od dat, která test vytváří. Účet `tester` nebo produkt Bug Mug
mohou být zapsané natvrdo. Všechno, co test na serveru **zakládá**, má být v každém běhu jiné.
Jméno složené z času a čísla workera zavedla [minulá lekce](#/lekce/m07-l01/test-v-kodu).

Takové jméno vyráběj **funkcí uvnitř testu**. Konstanta `const jmeno = …` na začátku souboru se
spočítá jednou při načtení ve workeru a všechny jeho testy dostanou totéž.

### Data v samostatném modulu

Účty, produkty nebo ceny, které používá víc testů, patří do vlastního souboru
(jak na to, ukázala [M4 · Moduly](#/lekce/m04-l05/export-a-import)):

```ts
// cviceni/m07/data/ucty.ts
export const UCTY = {
  tester: { jmeno: 'tester', heslo: 'test123', zobrazeneJmeno: 'Test Analytik' },
  admin: { jmeno: 'admin', heslo: 'admin123', zobrazeneJmeno: 'Administrátor' },
};
```

```ts
import { UCTY } from './data/ucty';

await page.getByLabel('Uživatelské jméno').fill(UCTY.tester.jmeno);
```

Změní-li se heslo, opravíš jeden řádek, a test se čte v řeči týmu (`UCTY.tester`). Do modulu
patří i funkce, která vyrábí nového uživatele s jedinečným jménem. Hesla skutečných účtů do
kódu nepatří; tady jde o cvičný e-shop.

## Parametrizované testy

Test case s datovou tabulkou má jeden postup a několik řádků dat s očekávaným výsledkem.
V Playwrightu mu odpovídá **parametrizovaný test**, smyčka kolem `test(...)`:

```ts
import { test, expect } from '@playwright/test';

const PRIPADY = [
  { dotaz: 'Poster', ocekavane: ['Selenium vs Playwright Poster'] },
  { dotaz: 'klávesnice', ocekavane: ['Mechanická klávesnice'] },
  { dotaz: 'testery', ocekavane: ['Testing Laptop', 'Selenium vs Playwright Poster'] },
];

for (const pripad of PRIPADY) {
  test(`hledání „${pripad.dotaz}“`, async ({ page }) => {
    await page.goto('/products.html');
    await page.getByLabel('Vyhledat produkt').fill(pripad.dotaz);
    await expect(page.getByTestId('product-card').getByRole('heading')).toHaveText(pripad.ocekavane);
  });
}
```

Smyčka neběží během testu, ale při **načítání souboru**, kdy `test(...)` jen zaregistruje
callback (registraci popsala [M3](#/lekce/m03-l03/test-radek-po-radku)). Vzniknou tři samostatné testy, což ukáže `--list`:

```text
Listing tests:
  [chromium] › cviceni\m07\pokus-hledani.spec.ts:10:3 › hledání „Poster“
  [chromium] › cviceni\m07\pokus-hledani.spec.ts:10:3 › hledání „klávesnice“
  [chromium] › cviceni\m07\pokus-hledani.spec.ts:10:3 › hledání „testery“
Total: 3 tests in 1 file
```

Každý má vlastní kontext a vlastní výsledek, může běžet v jiném workeru a jde spustit sám
(`-g "testery"`). Aserce nad polem textů je z [M5](#/lekce/m05-l03/3-porovnej-se-serazenou-kopii).

Platí tři pravidla:

- **Název musí být jedinečný**, proto v něm stojí dotaz. Se stejným názvem Playwright soubor
  nenačte: `Error: duplicate test title "hledání", first declared in …`.
- **Data musí být při každém načtení stejná.** Soubor si čte i každý worker. S `Date.now()` v
  názvu test nenajde: `Test not found in the worker process. Make sure test title does not
  change.`
- **Řádky sdílejí postup i druh očekávání.** „Nic nenalezeno“ se ověřuje hláškou, ne seznamem,
  takže je to samostatný test. V tabulce by si vynutil `if` uvnitř testu, o tom
  [další lekce](#/lekce/m07-l03/podminka-v-testu).

Hooky piš mimo smyčku. Uvnitř ní se bez `describe` sečtou: tři řádky dat znamenají tři
`beforeEach` před každým testem. Smyčkou kolem
`test(...)` může být `for...of` i `forEach`, dokud callback `forEach` jen registruje testy.

### Proč ne smyčka uvnitř jednoho testu

Nabízí se projít dotazy uvnitř testu. S `forEach` a `async` callbackem vznikne tohle:

```ts
// ŠPATNĚ: oba dotazy „najdou 8 produktů“ a test je zelený
test('hledání', async ({ page }) => {
  await page.goto('/products.html');
  await expect(page.getByTestId('product-card')).toHaveCount(8);
  ['hub', 'nesmysl'].forEach(async (dotaz) => {
    await page.getByLabel('Vyhledat produkt').fill(dotaz);
    await expect(page.getByTestId('product-card')).toHaveCount(8);
  });
});
```

`forEach` na Promise nečeká (proč, ukázala [M4](#/lekce/m04-l04/promise-all-na-vic-veci-najednou)). Obě aserce prošly dřív, než se po 300 ms
spustilo hledání, test došel na konec a s configem kurzu skončil **zelený**, pětkrát z pěti.
Když aserce neplatí hned napoprvé, stejný zápis naopak spadne. Stačí v ukázce změnit `toHaveCount(8)`
uvnitř smyčky na `toHaveCount(1)`: test dojde na konec, zatímco aserce ještě čeká, a
Playwright ji ukončí:

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('product-card')
Expected: 1
Received: 8

Call log:
  - Expect "toHaveCount" getByTestId('product-card') with timeout 5000ms
  - waiting for getByTestId('product-card')
    3 × locator resolved to 8 elements
      - unexpected value "8"
  - Test ended.
```

Počet na začátku řádku s `×` se běh od běhu mění. Poslední řádek `Test ended.` říká, že aserce
neskončila na svém limitu 5 sekund: test doběhl na konec, zatímco ona ještě čekala.

`for...of` s `await` čeká správně, ale pořád je to jeden test: první selhání ho ukončí a o
dalších dotazech nic nevíš. Navíc stránka mezi průchody zůstává. Zkusili jsme dotazy `hub`,
`nesmysl` a `kvantum` a po každém čekali jednu kartu. Test **prošel**, přestože poslední dva
nic nenajdou: aserce pokaždé proběhla nad výsledkem pro `hub`, který na stránce ještě stál.
Samostatný test začíná na čisté stránce, takže starý výsledek nemá odkud vzít.

:::zkus Jeden dotaz, který nic nehlídá
Na stránce Bug mód v učebnici zapni „Vyhledávání rozlišuje velká a malá písmena“.
V e-shopu zkus hledat `bug` a potom `hub`. Který dotaz chybu prozradí a proč? Nakonec bug
vypni.

:::odpoved
Jen `hub`, ten nenajde nic. Na `bug` se Bug Mug ukáže i s chybou, protože hledání jde i přes
popis a v něm stojí „bug“ malými písmeny. Test s dotazem `bug` by tedy prošel i na rozbité
aplikaci. Zástupce třídy se vybírá tak, aby se na něm testovaná vlastnost projevila.
:::
:::

## Cvičení: vyhledávání jako datová tabulka

V kostře `kurzy/playwright/cviceni/m07/02-vyhledavani-parametrizace.spec.ts` je jen příprava a
rozdělaný test, v `data/vyhledavani.ts` vedle ní tabulka s jedním řádkem. Stejný bug hlídalo
[cvičení s filtry](#/lekce/m05-l02/cviceni-filtry-katalogu) z M5; tady jde o to, aby každá třída dat měla vlastní test.
Doplň řádky (malá a velká písmena, jiný produkt, shoda jen v popisu), napiš smyčku a přidej
test pro dotaz bez výsledku. Začni výpisem `--list`: počet testů má odpovídat počtu řádků plus
jeden.

```powershell
npx playwright test cviceni/m07/02-vyhledavani-parametrizace.spec.ts --list
npx playwright test cviceni/m07/02-vyhledavani-parametrizace.spec.ts --repeat-each=3 --workers=4
```

Potom spusť testy s bugem podle hlavičky souboru. Aspoň jeden musí spadnout a výpis ukáže
které: z názvů poznáš, které dotazy aplikace nezvládá, ještě než otevřeš kód.

{{cviceni m07-c02}}

:::omyly
- **Obyčejné uvozovky** v názvu `'hledání ${pripad.dotaz}'` proměnnou nedosadí. Všechny testy
  se pak jmenují stejně a v hlášce o duplicitním názvu stojí doslova `${pripad.dotaz}`. Patří
  tam zpětné apostrofy.
- **Prázdná tabulka dat** nezaregistruje žádný test. Když jsou v souboru i jiné testy, projdou
  a nic na to neupozorní. Počet testů zkontroluj přes `--list`.
- **`test(...)` uvnitř jiného testu**, typicky smyčka zapsaná o úroveň hlouběji, skončí
  hláškou `Error: Playwright Test did not expect test() to be called here.`
- **`toHaveCount(0)` jako první aserce** platí i dřív, než se katalog načte. U prázdného
  výsledku nejdřív ověř nadpis.
:::

:::shrnuti
- Každý test má vlastní browser context, proto začíná nepřihlášený. Server a jeho data jsou
  společné.
- Test nesmí stavět na tom, co po sobě nechal jiný. S jedním workerem se závislost neukáže.
- `beforeEach` a `afterEach` patří k testu, `beforeAll` k workeru: nemá `page` a opakuje se.
- Hooky platí pro soubor nebo `describe`; příprava jde zvenku dovnitř, úklid obráceně.
- Co test zakládá, dostane jedinečné jméno z funkce; sdílená data patří do modulu.
- Jeden řádek dat = jeden test: smyčka kolem `test(...)` s dotazem v názvu.
- Smyčka uvnitř testu dá jeden výsledek a `forEach(async …)` může skončit zelený bez ověření.
:::

:::zdroje
- [Playwright: Isolation](https://playwright.dev/docs/browser-contexts) a
  [Parallelism](https://playwright.dev/docs/test-parallel) – browser context pro každý test,
  workery, `fullyParallel` a sériový režim (stav k prosinci 2026).
- [Playwright: test (hooky)](https://playwright.dev/docs/api/class-test#test-before-all) a
  [Retries](https://playwright.dev/docs/test-retries) – `beforeAll`, pořadí hooků a nový
  worker po selhání (stav k prosinci 2026).
- [Playwright: Parameterize tests](https://playwright.dev/docs/test-parameterize) – testy ze
  smyčky, jedinečné názvy a hooky mimo smyčku (stav k prosinci 2026).
- [MDN: Array.prototype.forEach](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)
  – `forEach` na Promise nečeká (stav k prosinci 2026).
:::
