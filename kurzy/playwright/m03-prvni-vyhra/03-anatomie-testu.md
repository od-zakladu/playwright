---
id: m03-l03
nazev: Anatomie testu řádek po řádku
cas: 70
cil: |
  Po této lekci:
  - rozumíš, co znamená každá část jednoduchého testu: `import`, `test`, `page`, `await`, `goto`, akce a `expect`,
  - víš, odkud se bere adresa e-shopu (`baseURL`) a proč každý test začíná s čistou stránkou,
  - přepíšeš test case do testu se skupinou `test.describe` a přípravou v `test.beforeEach`,
  - víš, v jakém pořadí Playwright test provádí a co se stane, když jedno ověření selže,
  - napíšeš test ručně, bez nahrávání.
pojmy:
  - pojem: Test (funkce test)
    anglicky: test
    vysvetleni: |
      `test('název', async ({ page }) => { … })` zaregistruje jeden test: název, pod kterým ho
      uvidíš ve výpisu, a kroky, které Playwright provede.
  - pojem: Fixture page
    anglicky: page fixture
    vysvetleni: |
      Objekt karty prohlížeče, který Playwright připraví a předá testu. Každý test dostane
      vlastní, v novém kontextu bez cookies a uložených dat z jiných testů.
  - pojem: baseURL
    vysvetleni: |
      Základní adresa aplikace v `playwright.config.ts`, u nás `http://localhost:3000`. Díky ní
      stačí v testu psát relativní adresy: `page.goto('/contact.html')`.
  - pojem: describe
    anglicky: test.describe
    vysvetleni: |
      Skupina testů se společným názvem. Ve výpisu stojí název skupiny před názvem testu.
  - pojem: beforeEach
    anglicky: test.beforeEach (hook)
    vysvetleni: |
      Hook, tedy kód, který Playwright spustí **před každým** testem ve skupině nebo v souboru.
      Hodí se na společné předpoklady, například otevření stránky.
kviz:
  - otazka: |
      Test obsahuje tři aserce za sebou. Druhá selže. Co se stane s třetí?
    moznosti:
      - text: Provede se taky a Playwright na konci nahlásí jedno selhání ze tří.
        proc: |
          Tak se chovají soft aserce, které přijdou v M6. Běžná aserce test při selhání ukončí.
      - text: Neprovede se, selhání druhé aserce test v tom místě ukončí.
        spravne: true
        proc: |
          Ano. O třetí podmínce se z tohoto běhu nic nedozvíš. Proto se vyplatí nezávislé věci
          ověřovat v samostatných testech.
      - text: Provede se až při opakování druhé aserce, dokud neuplyne limit 5 sekund.
        proc: |
          Ne. Opakuje se jen podmínka té aserce, která právě čeká. Na další řádek se jde teprve
          po jejím splnění.
      - text: Neprovede se ona ani žádný další test v souboru, běh tím skončí.
        proc: |
          Ne. Selhání ukončí jen tenhle test. Ostatní běží dál, každý se svou `page`.
  - otazka: |
      Skupina má `beforeEach` s `page.goto('/contact.html')` a dva testy. První test po ověření
      klikne v menu na „Produkty“. Na jaké stránce začne druhý test?
    moznosti:
      - text: Na stránce Produkty, protože na ní první test skončil.
        proc: |
          Ne. Testy stránku nesdílejí. Kam se dostal první test, druhý neovlivní.
      - text: Na prázdné stránce, protože `beforeEach` proběhl jen před prvním testem skupiny.
        proc: |
          Ne. `beforeEach` běží před každým testem. Jiný hook, `beforeAll`, ke kterému se vrátí M7,
          před každým testem neběží: každý worker ho provede jednou, před prvním testem skupiny, který dostane.
      - text: Na stránce Kontakt, protože dostane novou `page` a `beforeEach` ji znovu otevře.
        spravne: true
        proc: |
          Ano. Druhý test dopadne stejně, ať první projde, selže, nebo se vůbec nespustí.
  - otazka: |
      Test case má předpoklad „na přihlašovací stránce“, který sdílí všechny testy v souboru.
      Jak ho v Playwrightu vyjádříš?
    moznosti:
      - text: Napíšu ho do názvu testu, aby bylo z výpisu vidět, kde test začíná.
        proc: |
          Název popisuje, co test ověřuje. Žádnou stránku neotevře.
      - text: Zapíšu ho do `expect`, který adresu přihlašovací stránky zkontroluje.
        proc: |
          Aserce stav jen ověřuje, nevytvoří ho. Na čisté `page` by taková kontrola selhala.
      - text: Otevřu stránku ručně v prohlížeči dřív, než testy z terminálu spustím.
        proc: |
          Ne. Test si tvoje otevřené okno nevezme, má vlastní prohlížeč a novou `page`.
      - text: Dám `page.goto` do `beforeEach`, aby ho provedl každý test sám pro sebe.
        spravne: true
        proc: |
          Ano. Předpoklad se v automatizovaném testu musí aktivně připravit a společná
          příprava patří do `beforeEach`.
  - otazka: |
      Stránka Kontakt má titulek `Kontakt | QA E-Shop`. Řádek
      `await expect(page).toHaveTitle('QA E-Shop');` po 5 sekundách selže. Proč?
    moznosti:
      - text: Titulek se načítá pomalu a pět sekund na něj při prvním otevření nestačí.
        proc: |
          Ne. V hlášce je `Received: "Kontakt | QA E-Shop"`, titulek tedy načtený byl. Aserce ho
          po celou dobu četla a porovnávala.
      - text: Řetězec znamená celý titulek. Na „obsahuje“ je potřeba výraz `/QA E-Shop/`.
        spravne: true
        proc: |
          Ano. Text v uvozovkách se porovnává s celým titulkem, regulární výraz se v něm
          hledá.
      - text: "`toHaveTitle` se má volat nad lokátorem nadpisu, a ne nad celou `page`."
        proc: |
          Ne. Titulek patří stránce, takže `expect(page)` je správně. Nadpis na stránce je něco
          jiného než text v záložce.
      - text: Svislá čára v titulku má pro Playwright zvláštní význam a porovnání rozbije.
        proc: |
          Ne. V řetězci je to obyčejný znak. `toHaveTitle('Kontakt | QA E-Shop')` projde.
  - otazka: |
      Kolega má dva testy. První se přihlásí jako `tester` a vloží do košíku Bug Mug. Druhý
      jde rovnou na `/cart.html` a čeká, že tam hrnek bude. Co druhý test uvidí? (Vzpomeň si na
      cookies z M2.)
    moznosti:
      - text: Hrnek v košíku, protože server si obsah košíku drží i po skončení prvního testu.
        proc: |
          Ne. Košík patří k přihlášené session a tu server pozná podle cookie. Druhý test ji
          nemá.
      - text: Hrnek v košíku, ale jen při `--workers=1`, kdy testy běží po sobě v jednom okně.
        proc: |
          Ne. Nový kontext dostane každý test i s jedním workerem.
      - text: Výzvu k přihlášení, protože má vlastní nový kontext a v něm žádnou cookie.
        spravne: true
        proc: |
          Ano. Cookie `sessionId` zůstala v kontextu prvního testu a ten je zavřený. Přihlášení
          i vložení do košíku si druhý test musí zařídit sám.
      - text: Prázdný košík přihlášeného uživatele, protože se přenáší jen přihlášení.
        proc: |
          Ne. Nepřenáší se ani přihlášení, to je uložené právě v cookie.
  - otazka: |
      Stejnou sadu testů je potřeba spustit proti testovacímu prostředí na jiné adrese. Testy
      používají zápis `page.goto('/contact.html')`. Co se musí upravit?
    moznosti:
      - text: Každé volání `goto` v testech, protože v něm musí stát celá nová adresa.
        proc: |
          Ne. To by platilo pro testy s celou adresou v kódu, jak ji zapisuje Codegen.
      - text: Názvy skupin v `test.describe`, protože podle nich Playwright adresu vybírá.
        proc: |
          Ne. Název skupiny je jen popisek ve výpisu.
      - text: Jen `baseURL` v konfiguraci, relativní adresy v testech se doplní podle ní.
        spravne: true
        proc: |
          Ano. Kvůli tomu se v testech píšou relativní adresy a začátek adresy je na jednom
          místě.
      - text: Řádek `import`, ve kterém se uvádí adresa prostředí, proti němuž testy běží.
        proc: |
          Ne. `import` bere nástroje z balíčku `@playwright/test`, s adresou aplikace
          nesouvisí.
cviceni:
  - id: m03-c03
    nazev: Test stránky Kontakt napsaný ručně
    soubor: cviceni/m03/03-kontakt.spec.ts
    reseni: reseni/m03/03-kontakt.spec.ts
    bug: refaktor-css
    bez_preskocenych: true
---

{{grafika m03-l03-kresba | Když rozkrojíš test jako dort, uvidíš tři vrstvy. Nejdřív připravíš výchozí stav, pak provedeš akci a nakonec ověříš výsledek.}}

Test už máš nahraný z [Codegenu](#/lekce/m03-l01/cviceni-nahraj-svuj-prvni-test) a umíš ho zkoumat v
[UI Mode](#/lekce/m03-l02). Teď přijde na řadu kód samotný: co která část znamená a v jakém
pořadí se provede. Na konci lekce napíšeš test ručně.

:::proc
Nahraný kód funguje, ale bez porozumění ho nejde upravit, opravit ani rozšířit o to, co
nahrávání neumí. Lekce vysvětluje **význam** jednotlivých částí. **Syntaxi**, tedy proč zrovna
tyhle závorky, šipka a slova, rozebere [M4](#/lekce/m04-l01) na TypeScriptu. Kde je výklad
zjednodušený, je to řečeno.

Navazuje to na [accessibility tree](#/lekce/m02-l02/role-co-prvek-je), ze kterého se berou role a jména, a na
[cookies](#/lekce/m02-l03/cookie-a-session), bez kterých nejde pochopit, proč si testy nic nepředávají.
:::

:::tester
Test case má **název**, **předpoklady**, **kroky** a **očekávané výsledky**. Test v
Playwrightu má totéž, jen jako kód. A sady se složkami, do kterých test casy řadíš v TestRailu
nebo Xray, tady zastupují soubory a skupiny testů. Nový je hlavně zápis, ne myšlenka.
:::

## Test řádek po řádku

Je to scénář z cvičení s Codegenem po úklidu: popisný název, relativní adresa a ověření nadpisů.

```ts
import { test, expect } from '@playwright/test';

test('domovská stránka vede na stránku Produkty', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Produkty' }).click();
  await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
});
```

U posledního ověření je `exact: true`. Bez něj stačí část jména, takže by `'Produkty'` sedělo už na
domovské stránce na nadpis „Doporučené produkty“ a ověření by prošlo i bez kliknutí.

### `import`: co si soubor půjčuje

*„Z balíčku `@playwright/test` vezmi `test` a `expect`.“* Balíček je nainstalovaný v projektu
(instalaci popsala [M1](#/lekce/m01-l01/npm-a-balicky)). `test` definuje testy, `expect` ověřuje výsledky. Řádek stojí v
souboru jednou, nahoře. Importy a moduly do hloubky probírá [M4](#/lekce/m04-l05/export-a-import).

### `test(…)`: jeden test

Řádek začínající `test(` je hlavička testu. Celé volání až po závěrečné `});` dostává v kulatých
závorkách dvě věci oddělené čárkou:

1. **Název**, tady `'domovská stránka vede na stránku Produkty'`. Uvidíš ho ve výpisu v
   terminálu, v UI Mode i v reportu. Piš ho jako název test casu: říká, co se ověřuje.
2. **Kroky**, tedy všechno od `async` po uzavírací `}`. Zapisují se jako funkce: balík
   příkazů, který provede někdo jiný, až přijde čas.

Zjednodušeně: „Tady je test s tímto názvem, a až na něj přijde řada, proveď tyhle kroky.“
Slovo **až** je důležité, při načtení souboru se kroky ještě neprovádějí.

| Zápis | Co teď stačí vědět | Podrobně |
|---|---|---|
| `'…'` | text | [M4 · hodnoty](#/lekce/m04-l01/hodnoty-a-jejich-typy) |
| `({ page })` | „z připravených věcí chci `page`“ | [M4 · objekty](#/lekce/m04-l02/destrukturalizace-proc-page) |
| `=> { … }` | funkce: kroky, které se provedou | [M4 · funkce](#/lekce/m04-l03/sipkova-funkce) |
| `async` | uvnitř se bude čekat, patří k `await` | [M4 · async/await](#/lekce/m04-l04/await-a-async) |

### `page`: čistá karta prohlížeče

`page` je **fixture**: věc, kterou Playwright pro test připraví a po testu uklidí. Představ si
novou kartu v novém anonymním okně.

- **Každý test dostane vlastní.** Bez cookies, bez historie, bez přihlášení z jiného testu.
  Proto e-shop každému testu ukáže v hlavičce odkaz „Přihlásit“, i kdyby se jiný test přihlásil.
- **Všechno v prohlížeči se dělá přes ni:** `page.goto`, `page.getByRole`, `expect(page)`.

Je to jako čerstvě obnovené testovací prostředí pro každý test case. Jiné fixtures,
třeba `request` pro API testy, přijdou v M10 a vlastní si napíšeš v M9.

### `await`: počkej, než to doběhne

Test a prohlížeč jsou dva programy. Když test řekne „klikni“, prohlížeči to chvíli trvá:
prvek se musí najít, stránka zareaguje, možná se načte nová. `await` znamená **počkej, až se
tohle dokončí, a teprve pak pokračuj**. Pro teď platí pravidlo: `await` patří před každou akci
a každou aserci nad `page` nebo lokátorem. Proč je jeho vynechání zrádné, ukáže
[M4](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi).

### `page.goto` a `baseURL`

`await page.goto('/');` otevře stránku. Adresa `'/'` je **relativní** a Playwright ji doplní
o **`baseURL`** z `playwright.config.ts`:

```ts
use: {
  // Díky tomu stačí v testu psát page.goto('/login.html')
  baseURL: 'http://localhost:3000',
},
```

`page.goto('/contact.html')` tedy otevře `http://localhost:3000/contact.html`. Codegen zapsal
celou adresu, protože tu viděl v prohlížeči. V testech piš relativní: při jiné adrese
prostředí se pak mění jeden řádek v configu, ne každý test.

`goto` počká na událost **load**, tedy na načtení stránky se styly a obrázky. Na data, která si
skript potom vyžádá od API, už nečeká: když API s produkty odpovídá pomalu, hned po `goto`
na stránce ještě žádná karta není. To řeší čekání v akcích a asercích.

Pozor, `goto` neselže ani na adrese, která neexistuje. Odpověď 404 je pro něj taky načtená
stránka, chyba se projeví až na dalším kroku.

### Akce: lokátor a co s ním

Řádek s akcí má dvě části. **Lokátor** popisuje, který prvek, a za tečkou je, co s ním.

- `page.getByRole('link', { name: 'Produkty' })` znamená „odkaz se jménem Produkty“. Role a
  jméno jsou tytéž, které popsala lekce o [accessibility tree](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere).
- Lokátory jdou řetězit: `getByRole('navigation', …).getByRole('link', …)` hledá odkaz jen
  **uvnitř** navigace. Tady to je nutné, odkaz „Produkty“ je na stránce i v patičce a kliknout
  jde jen na jeden prvek.
- `.click()`, `.fill('…')` nebo `.check()` jsou akce. Před kliknutím Playwright sám čeká, až se
  prvek objeví, je vidět, nehýbe se, nic ho nepřekrývá a není zakázaný. Proto test s chybným
  jménem z [lekce 2](#/lekce/m03-l02/jak-cist-padajici-test) čekal do limitu testu. Když lokátoru odpovídá víc prvků,
  skončí chybou hned.

### Aserce: `expect`

Ověření má tvar `await expect(co).jaké_to_má_být(očekávaná hodnota)`. Do první závorky jde
lokátor nebo `page`, do druhé hodnota, pokud ji aserce potřebuje.

| Aserce | Ověřuje | Příklad |
|---|---|---|
| `toBeVisible()` | prvek je vidět | `await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();` |
| `toContainText(…)` | prvek obsahuje text | `await expect(page.locator('h1')).toContainText('Produkty');` |
| `toHaveTitle(…)` | titulek stránky, text v záložce | `await expect(page).toHaveTitle(/QA E-Shop/);` |
| `toHaveURL(…)` | adresa stránky | `await expect(page).toHaveURL(/products/);` |

**Aserce nad stránkou čeká.** Když podmínka hned neplatí, Playwright ji zkouší znovu, ve
výchozím nastavení i u nás nejdéle 5 s. Teprve potom test selže. Podrobně to
rozebere [M6](#/lekce/m06-l02/jak-funguje-auto-retry).

### Text v uvozovkách, nebo mezi lomítky

U titulku na tom záleží:

- `toHaveTitle('Kontakt | QA E-Shop')`: **řetězec znamená přesnou shodu** s celým titulkem,
  včetně velikosti písmen.
- `toHaveTitle(/QA E-Shop/)`: mezi lomítky je **regulární výraz**, vzor pro hledání v textu.
  Tady znamená **titulek obsahuje** „QA E-Shop“.

Na stránce Kontakt proto `toHaveTitle('QA E-Shop')` selže, ačkoli titulek ten text obsahuje:

```text
Error: expect(page).toHaveTitle(expected) failed

Expected: "QA E-Shop"
Received: "Kontakt | QA E-Shop"
Timeout:  5000ms
```

Je to jinak než u `name` v `getByRole`, kde stačí část jména a na velikosti písmen nezáleží.
Regulární výraz velikost rozlišuje. Víc o něm řekne [M5](#/lekce/m05-l02/regularni-vyrazy-minimum-pro-lokatory).

## Víc testů: `test.describe` a `test.beforeEach`

V souboru bývá testů víc a často začínají stejně. Na to slouží skupina a příprava před každým
testem.

### Vzor: stránka Přihlášení

```ts
import { test, expect } from '@playwright/test';

test.describe('Stránka Přihlášení', () => {
  test.beforeEach(async ({ page }) => {
    // předpoklad všech testů ve skupině
    await page.goto('/login.html');
  });

  test('titulek stránky obsahuje Přihlášení', async ({ page }) => {
    await expect(page).toHaveTitle(/Přihlášení/);
  });

  test('je vidět hlavní nadpis Přihlášení', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Přihlášení' })).toBeVisible();
  });

  test('formulář obsahuje pole Heslo', async ({ page }) => {
    await expect(page.getByRole('textbox', { name: 'Heslo' })).toBeVisible();
  });
});
```

- **`test.describe('název', …)`** dá testům společný název. Ve výpisu stojí
  `Stránka Přihlášení › je vidět hlavní nadpis Přihlášení`.
- **`test.beforeEach(…)`** je **hook** (háček): kód, který Playwright spustí **před každým**
  testem ve skupině a předá mu stejnou `page`, jakou pak dostane test. Stránka se proto otevře
  třikrát, pro každý test zvlášť. Bez skupiny, přímo v souboru, platí pro všechny testy souboru.

Existují i další hooky (`afterEach`, `beforeAll`, `afterAll`). Kdy se hodí a čím mohou uškodit,
řeší [M7](#/lekce/m07-l02/hooky-opakovana-priprava-na-jednom-miste).

:::tip Proč tři malé testy
Všechny tři kontroly by se vešly do jednoho testu. Kdyby ale selhala první, zbylé dvě by se
neprovedly a nic by o nich nebylo známo. Tři testy dají tři samostatné výsledky. Kolik ověření
do jednoho testu patří, je otázka návrhu testů, kterou řeší M7.
:::

## Z test casu do testu

| Test case | Test v Playwrightu | Příklad |
|---|---|---|
| Sada nebo sekce | soubor, `test.describe` | `test.describe('Stránka Přihlášení', …)` |
| Název test casu | název testu | `test('titulek stránky obsahuje Přihlášení', …)` |
| Předpoklady | `test.beforeEach` | `await page.goto('/login.html');` |
| Kroky | akce | `await page.getByRole('textbox', { name: 'Heslo' }).fill('test123');` |
| Očekávané výsledky | `expect` | `await expect(page).toHaveTitle(/Přihlášení/);` |
| Pass nebo fail | zelený nebo červený řádek výpisu | `3 passed` |

Předpoklad jednoho jediného testu může být i jeho první řádek. Podstatný rozdíl proti ruční
práci je, že **předpoklady se musí aktivně připravit**. Větu „uživatel je přihlášen“ test sám
nesplní: začíná s čistou stránkou, takže přihlášení musí být napsané v testu nebo v
`beforeEach`.

## Jak Playwright test spouští

Po `npx playwright test cviceni/m03` se stane tohle:

```mermaid
flowchart TB
  subgraph P1["Jednou za běh"]
    direction LR
    A["npx playwright<br/>test"] --> B["Načte<br/>konfiguraci"]
    B --> C["Zaregistruje<br/>testy"]
    C --> D["Spustí<br/>workery"]
  end
  subgraph P2["Pro každý test"]
    direction LR
    E["Nový kontext<br/>a čistá page"] --> F["beforeEach<br/>a řádky testu"]
    F --> G["Prošel, nebo končí<br/>prvním selháním"]
    G --> J["Zavře<br/>kontext"]
  end
  P1 --> P2
```

- **Načtení souboru není spuštění testů.** Nejdřív Playwright soubory přečte a zjistí, jaké
  testy v nich jsou. Vnitřek `describe` se přitom provede, vnitřek testů ne. Proto `--list`
  testy vypíše, aniž by otevřel prohlížeč, a chyba v zápisu souboru se ukáže ještě před
  prvním testem.
- **Testy běží souběžně** ve workerech, o kterých byla řeč u [prvního běhu](#/lekce/m01-l04/co-o-behu-rozhoduje-konfigurace). Náš
  config má `fullyParallel: true`, takže souběžně mohou běžet i testy z jednoho souboru.
  Spoléhat na pořadí proto nejde.
- **Uvnitř testu se jde po řádcích** a každý `await` čeká na dokončení.
- **První selhání test ukončí.** Stane se to u akce, která se nepovede, i u neprošlé aserce.
  Výpis ukáže, kde:

```text
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Napište nám!' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found
```

Nadpis na stránce Kontakt je „Napište nám“ bez vykřičníku, takže jméno s vykřičníkem v něm
obsažené není. Řádky pod touto asercí se už neprovedly. Ověření, které test nezastaví,
existují: soft aserce, které ukáže [M6](#/lekce/m06-l02/soft-aserce).

:::kapota Kontext, worker a co se nemaže
**Kontext** (*browser context*) si představ jako samostatný anonymní profil: vlastní cookies
a úložiště. Playwright ho vytváří pro každý test, je to levné a dva kontexty v jednom
prohlížeči o sobě nevědí. Po selhaném testu jde Playwright ještě dál: celý worker i s
prohlížečem zahodí a další testy spustí v novém.

Čistý kontext ale nemaže nic na serveru. Uživatel, kterého test zaregistruje, zůstane v paměti
e-shopu až do jeho restartu. S takovými daty pracuje [M7](#/lekce/m07-l02/testovaci-data).
:::

:::zkus Skupina ve skutečném souboru
1. Spusť `npx playwright test ukazky/basic/01-prvni-test.spec.ts --list`.
2. Otevři ten soubor ve VS Code a najdi `test.describe` a `test.beforeEach`. Kterých testů z
   výpisu se `beforeEach` týká?
3. Testy tam volají `page.goto('http://localhost:3000')`. Jak by ten řádek vypadal s `baseURL`?

:::odpoved
`beforeEach` je uvnitř skupiny „Navigační menu“, takže platí jen pro čtyři testy, které mají ve
výpisu před názvem `Navigační menu ›`. První čtyři testy si stránku otevírají samy. Kratší zápis
je `page.goto('/')`.
:::
:::

## Cvičení: test stránky Kontakt

{{cviceni m03-c03}}

Napiš test stránky [Kontakt](http://localhost:3000/contact.html) podle vzoru „Stránka
Přihlášení“. Zadání jako test case:

| Část | Obsah |
|---|---|
| Předpoklad | otevřená stránka `/contact.html` |
| Ověření 1 | titulek stránky obsahuje „QA E-Shop“ |
| Ověření 2 | je vidět hlavní nadpis „Kontaktujte nás“ |
| Ověření 3 | ve formuláři je vidět pole „Email“ |

Kostra `cviceni/m03/03-kontakt.spec.ts` už má skupinu, `beforeEach` a tři testy s komentáři
`TODO`. Testy jsou zapsané jako **`test.fixme`**, což znamená „rozepsaný test, přeskoč ho“.
Jakmile test dopíšeš, **smaž u něj `.fixme`**, jinak se nespustí. S `test.fixme` se potkáš
znovu v [M12](#/lekce/m12-l02/flaky-testy-v-tymu) u nestabilních testů.

Vzor nepřepisuj naslepo, stránka Kontakt má jiné texty. Role a jména ověř v DevTools nebo
nástrojem Pick locator. Pak spusť:

```powershell
npx playwright test cviceni/m03/03-kontakt.spec.ts
```

Po zeleném běhu zkontroluj, že testy umějí i selhat: dočasně změň v jednom očekávané jméno a
spusť znovu. Potom klikni na kartě na **Ověřit**. Učebnice spustí testy na zdravém e-shopu a
pak se změnou `refaktor-css`, která přejmenuje CSS třídy. Oba běhy musí projít.

:::omyly
- **`Expected: "QA E-Shop"`, `Received: "Kontakt | QA E-Shop"`.** Řetězec chce přesnou shodu.
  Na „obsahuje“ patří `/QA E-Shop/`.
- **`element(s) not found` u nadpisu nebo pole.** Jméno nesedí. Pole se na stránce jmenuje
  „Email *“: `name: 'Email'` ho najde, protože stačí část, `name: 'E-mail'` už ne.
- **Nadpis ani pole se nenajdou, ale titulek projde.** Zkontroluj adresu. Překlep jako
  `/kontakt.html` projde přes `goto` bez chyby a server vrátí stránku 404 „Tady nic není“.
  Ta má v titulku taky „QA E-Shop“.
- **Výpis hlásí `skipped` a učebnice cvičení neuzná.** U některého testu zůstalo `.fixme`.
  Když zůstalo u všech, hlásí „není žádný spustitelný test“, když jen u některých, neprojde
  krok „Žádný test není přeskočený“.
- **Test je zelený a nic neověřuje.** Test, ve kterém zůstal jen komentář `TODO`, po smazání
  `.fixme` projde. Každý potřebuje `await expect(…)`.
- **V call logu stojí `Test ended.`** Před `expect` chybí `await`, test doběhl dřív než
  ověření. Chybějící `await` se ale nemusí projevit vůbec, a to je horší
  (proč, ukáže [M4](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi)).
- **`SyntaxError: … Unexpected token` a `No tests found`.** Typicky chybí uzavírací `});`.
  Každé `test(` a `test.describe(` musí mít svoje.
:::

:::shrnuti
- `import { test, expect }` bere nástroje z `@playwright/test`, `test('název', …)` je jeden
  test case.
- `page` je fixture: nová karta v novém kontextu pro každý test, bez cookies.
- `await` čeká na dokončení; patří před akce i aserce nad stránkou.
- `baseURL` z configu doplní relativní adresu v `page.goto('/cesta')`.
- `toHaveTitle('text')` je přesná shoda, `toHaveTitle(/text/)` znamená obsahuje.
- `test.describe` seskupuje, `test.beforeEach` připraví předpoklady před každým testem.
- Název testu je název TC, `beforeEach` předpoklady, akce kroky, `expect` očekávané výsledky.
- První selhání ukončí test, ostatní testy to neovlivní.
:::

:::zdroje
- Playwright: [Writing tests](https://playwright.dev/docs/writing-tests),
  [Isolation](https://playwright.dev/docs/browser-contexts) a
  [Fixtures](https://playwright.dev/docs/test-fixtures) – stavba testu, čekání na load,
  fixture `page` a nový kontext pro každý test (stav k prosinci 2026).
- Playwright: [test](https://playwright.dev/docs/api/class-test),
  [baseURL](https://playwright.dev/docs/api/class-testoptions#test-options-base-url) a
  [page.goto](https://playwright.dev/docs/api/class-page#page-goto) – `describe`, `beforeEach`,
  `fixme`, skládání adresy a chování při 404 (stav k prosinci 2026).
- Playwright: [Assertions](https://playwright.dev/docs/test-assertions),
  [toHaveTitle](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-title),
  [Auto-waiting](https://playwright.dev/docs/actionability) a
  [getByRole](https://playwright.dev/docs/api/class-page#page-get-by-role) – opakování aserce,
  ukončení testu při selhání, kontroly před akcí a porovnávání jména (stav k prosinci 2026).
- Playwright: [Parallelism](https://playwright.dev/docs/test-parallel) a
  [Retries](https://playwright.dev/docs/test-retries) – workery, `fullyParallel` a nový worker
  po selhání (stav k prosinci 2026).
:::
