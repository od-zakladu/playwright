---
id: m00-l03
nazev: Jak se mění role testera
cas: 40
cil: |
  Po této lekci:
  - rozlišíš, které dovednosti z manuálního testování si neseš a co je potřeba se doučit,
  - popíšeš, čím se v týmu zabývá QA automation engineer a čím SDET,
  - vysvětlíš, co je Playwright, co v něm dělá knihovna a co test runner a jak test ovládá prohlížeč,
  - porovnáš Playwright se Seleniem a Cypressem v čekání a v podpoře prohlížečů a víš, co přináší
    jeho izolace a nástroje,
  - víš, jakou dovednost přidává který modul kurzu.
pojmy:
  - pojem: Playwright
    vysvetleni: |
      Open-source nástroj od Microsoftu pro automatizaci prohlížečů s enginy Chromium, Firefox
      a WebKit. V kurzu z něj používáš hlavně testovací framework **Playwright Test** (balíček
      `@playwright/test`).
  - pojem: Test runner
    anglicky: test runner
    vysvetleni: |
      Program, který najde testy, spustí je, připraví jim prostředí a sebere výsledky.
      V kurzu je součástí Playwright Test a spouští se příkazem `npx playwright test`.
  - pojem: Knihovna vs. framework
    anglicky: library vs. framework
    vysvetleni: |
      **Knihovnu** volá tvůj kód, když ji potřebuje. **Framework** obrací směr: ty dodáš kód
      podle jeho pravidel a on rozhodne, kdy ho zavolá.
  - pojem: SDET
    anglicky: Software Development Engineer in Test
    vysvetleni: |
      Vývojářsky zaměřená testerská role: kromě testů staví to, na čem testy stojí, například
      vlastní nástroje, zapojení do CI a úpravy aplikace pro lepší testovatelnost.
kviz:
  - otazka: |
      Tým má 300 E2E testů, všechny zelené, a přesto se v pokladně opakovaně objevují chyby.
      Kde začít?
    moznosti:
      - text: Zjistit, co testy v pokladně porovnávají a která rizika nechávají bez kontroly.
        spravne: true
        proc: |
          Ano. Zelená říká jen to, že platí zapsaná očekávání. Chybějící porovnání odhalí
          rozbor rizik a pokus se záměrně zanesenou chybou, jako v Bug módu.
      - text: Přepsat sadu do jiného nástroje. Když chyby procházejí, nástroj je zjevně nedokáže zachytit.
        proc: |
          Ne. Test, který neporovnává částku, ji nezkontroluje v žádném nástroji. Nejdřív je
          potřeba vědět, co testy ověřují.
      - text: Přidat další E2E testy stejným způsobem, dokud pokladnu neprojdou všemi cestami.
        proc: |
          Ne. Další průchody bez porovnání jsou stejně slepé a sada bude pomalejší a dražší na
          údržbu.
      - text: Zapnout opakování neúspěšných testů, aby se na výsledky sady dalo víc spolehnout.
        proc: |
          Ne. Testy tu neselhávají. Opakování se týká nestabilních výsledků, ne míst, kam se
          sada nedívá.
  - otazka: |
      V souboru `kosik.spec.ts` je `test('košík', async ({ page }) => { ... })`. Kolega ho
      spustil příkazem `node kosik.spec.ts` a místo výsledku dostal chybu. Co nepochopil?
    moznosti:
      - text: Na konec souboru je potřeba dopsat volání testovací funkce, aby ji Node.js vůbec spustil.
        proc: |
          Ne. Takhle by to fungovalo u vlastního skriptu s knihovnou. Test se jen zaregistruje
          a o jeho spuštění rozhoduje někdo jiný.
      - text: Test je potřeba vložit do stránky e-shopu, protože jen tam existuje objekt `page`.
        proc: |
          Ne. Test běží mimo stránku a `page` mu dodá runner, ne testovaná aplikace.
      - text: Chybí instalace prohlížečů. Po `npx playwright install` bude stejný příkaz fungovat.
        proc: |
          Ne. Prohlížeče jsou potřeba k běhu testu, ale `node` soubor nespustí jako test ani
          s nimi.
      - text: Soubor má vyhledat a spustit test runner, příkazem `npx playwright test`.
        spravne: true
        proc: |
          Ano. Playwright Test je framework. Runner soubor načte, test zaregistruje, připraví
          mu `page` a teprve potom ho zavolá.
  - otazka: |
      Dva testy běží paralelně, oba se přihlásí jako stejný zákazník. Aplikace ukládá košík na
      serveru k uživatelskému účtu. První čeká jednu položku, občas jich vidí víc. Proč?
    moznosti:
      - text: Playwright dal oběma testům stejný browser context, protože se přihlašují stejným účtem.
        proc: |
          Ne. Playwright Test vytváří kontext pro každý test zvlášť, ať se přihlásí kdokoli.
      - text: Kontext odděluje stav prohlížeče. Data na serveru pod stejným účtem testy sdílejí.
        spravne: true
        proc: |
          Ano. Izolace v prohlížeči nevyčistí databázi. Testům pomůže vlastní účet nebo vlastní
          data, k tomu se vrátí M7.
      - text: Cookies se mezi paralelními testy přenášejí, takže druhý test pokračuje v relaci prvního.
        proc: |
          Ne. Cookies patří ke kontextu a ten má každý test vlastní.
      - text: Izolace platí jen pro testy, které běží po sobě. Paralelní běh je potřeba vypnout.
        proc: |
          Ne. Kontexty jsou oddělené i při souběhu. Vypnutí paralelního běhu by problém jen
          zakrylo, sdílená data zůstanou.
  - otazka: |
      Po odeslání formuláře je tlačítko „Zaplatit“ dvě sekundy zakázané a potom se povolí.
      Test na něj hned zavolá `click()`. Co Playwright udělá?
    moznosti:
      - text: Klikne okamžitě. Zakázané tlačítko klik ignoruje a test spadne až na dalším kroku.
        proc: |
          Ne. Před kliknutím se kontroluje mimo jiné to, že je prvek povolený (*enabled*).
      - text: Selže hned, protože tlačítko není v okamžiku volání připravené na klik.
        proc: |
          Ne. Kontroly se opakují, dokud neprojdou nebo nevyprší časový limit.
      - text: Neudělá nic, dokud v testu před klikem nepřibude pevná pauza na dvě sekundy.
        proc: |
          Ne. Pevná pauza je zbytečná, a když se tlačítko povolí později, ani nepomůže.
      - text: Počká, až se tlačítko povolí, a klikne. Po vypršení limitu by akce selhala.
        spravne: true
        proc: |
          Ano. To je automatické čekání (*auto-waiting*). Podrobně ho rozebere M6.
  - otazka: |
      Zákazníci e-shopu často nakupují v Safari. Sada prošla v projektu s enginem WebKit.
      Co z toho můžeš tvrdit?
    moznosti:
      - text: E-shop je ověřený v Safari, protože Playwright si pro WebKit stahuje právě Safari.
        proc: |
          Ne. Playwright si stahuje vlastní sestavení WebKitu. Značkové Safari ovládat neumí.
      - text: Nic, engine WebKit se Safari nemá společného a výsledek je pro něj bez hodnoty.
        proc: |
          Ne. WebKit je jádro, na kterém Safari stojí, takže běh v něm část problémů odhalí.
      - text: Scénáře prošly v sestavení WebKitu od Playwrightu. V samotném Safari ověřené nejsou.
        spravne: true
        proc: |
          Ano. Jádro je příbuzné, produkt je jiný. Pokud je riziko velké, patří do plánu i
          kontrola v opravdovém Safari, ručně nebo jiným nástrojem.
      - text: E-shop funguje v Safari i na iPhonu, protože jedno API pokrývá všechny prohlížeče.
        proc: |
          Ne. Jedno API znamená stejný zápis testu pro tři enginy, ne ověření každého
          prohlížeče a zařízení.
  - otazka: |
      Test v noci spadl v CI, u tebe prochází a nevíš, jestli je to chyba aplikace, nebo
      nestabilita. Běh uložil trace. Který krok dá nejvíc informací?
    moznosti:
      - text: Otevřít trace a projít akce, snímky stránky, síťové požadavky a konzoli.
        spravne: true
        proc: |
          Ano. Trace je záznam právě toho běhu, který spadl. Takhle se hledá příčina, kterou
          u flaky testů nenahradí opakované spuštění.
      - text: Nahrát scénář znovu v Codegenu a novým kódem nahradit ten, který spadl.
        proc: |
          Ne. Codegen zapíše nový test z toho, co proklikáš teď. O nočním běhu neřekne nic a
          přepsáním přijdeš o stopu.
      - text: Pouštět test lokálně pořád dokola, dokud se chyba neukáže také u tebe.
        proc: |
          Někdy to pomůže, ale nemusí se to povést nikdy. Prostředí v CI se může lišit a
          záznam z něj už máš.
      - text: Zapnout v CI opakování. Pokud test napodruhé projde, je vyřízeno.
        proc: |
          Ne. Průchod napodruhé jen ukazuje, že výsledek kolísá. Proč, to z něj nevyčteš.
---

{{grafika m00-l03-kresba | Odlož razítko s fajfkou a vezmi si lupu. Co ti zelený výsledek testu opravdu dokazuje?}}

Víš už, proč a kdy automatizovat. Teď jde o to, kdo to bude dělat: co z manuálního
testování použiješ dál, co je nové a jak může práce vypadat. Druhá polovina lekce představí
Playwright, nástroj, na kterém celý kurz stojí.

:::proc
Při přechodu k automatizaci je snadné vidět jen to, co neumíš, tedy programovat. Jenže test
má hodnotu podle toho, co ověřuje, a to je testerské rozhodnutí. Z lekce [M0 · Jak tento kurz
funguje](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci) víš, že test bez porovnání zůstane zelený i nad rozbitou aplikací,
a z [M0 · Proč automatizovat](#/lekce/m00-l02/kolik-to-stoji-roi-automatizace), že vybrat, co automatizovat, je samostatná
úvaha.

Na architekturu z druhé poloviny lekce se odvolají pozdější moduly: proč se v testech píše
`await` ([M4](#/lekce/m04-l04/await-a-async)) a proč se testy v prohlížeči neovlivňují
([M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)).
:::

:::tester
Rozhodnutí, která dělají test dobrým, už znáš: co ověřit, jaká data zvolit, která rizika
pokrýt, jak poznat špatný výsledek a jak chybu popsat, aby šla opravit. V automatizaci se
nemění. Mění se to, kdo provádí kroky, a že očekávaný výsledek musí být zapsaný tak přesně,
aby ho porovnal program.
:::

## Co si neseš z manuálního testování

Sylabus ISTQB uvádí mezi dovednostmi důležitými pro testera znalost testování a technik,
důkladnost, komunikaci, analytické a kritické myšlení, technické znalosti a znalost domény.
Žádná z nich s příchodem automatizace neztrácí použití:

| Dovednost | Jak se projeví v automatickém testu | Kde v kurzu |
|---|---|---|
| Návrh test casů | Předpoklady, kroky a očekávaný výsledek dávají testu kostru | M7 |
| Testovací techniky | Hraniční hodnoty a třídy ekvivalence určují data a negativní scénáře | M7 |
| Analýza rizik | Co automatizovat první a kde musí být ověření nejpřísnější | M7, M14 |
| Znalost domény | Realistická data a odhad, co se v aplikaci nejspíš rozbije | celý kurz |
| Bug reporty | Z padlého testu vznikne popis, podle kterého jde chybu opravit | M8 |
| Kritické myšlení | Otázka, jestli zelený výsledek opravdu něco dokazuje | M13 |

Proč na nich tolik záleží? Zápis příkazu si dohledáš v dokumentaci a na překlep tě nástroje
upozorní. Že po přidání do košíku nestačí zkontrolovat, že se stránka načetla, ale je potřeba
porovnat částku, z dokumentace nevyčteš. To plyne z toho, co má aplikace dělat a kde to nejspíš
selže.

## Co je nového

- **Kód a jeho údržba.** Test je software. Když je v něm totéž na deseti místech, opravuje se
  na deseti místech. Programovat v rozsahu potřebném pro testy naučí
  [M4](#/lekce/m04-l01), uspořádání větší sady pak probírá [M9](#/lekce/m09-l01/problem-stejna-znalost-na-mnoha-mistech).
- **Nástroje.** Editor VS Code, terminál a Node.js nainstaluješ v [M1](#/lekce/m01-l01),
  s DevTools prohlížeče začne pracovat [M2](#/lekce/m02-l01/devtools-okno-do-dom).
- **Verzování.** Testy se ukládají do Gitu, často vedle kódu aplikace
  (Git si nastavíš v [M1](#/lekce/m01-l03)).
- **CI.** Testy se spouštějí automaticky po změně kódu a výsledky někdo musí číst
  (takový běh nastavíš v [M12](#/lekce/m12-l01/workflow-projektu-krok-za-krokem)).
- **Testovatelnost.** S vývojáři se domlouváš, co test potřebuje: prvky se srozumitelnými
  názvy, `data-testid` tam, kde jiný spolehlivý způsob chybí, a cestu, jak připravit testovací
  data. Stejný požadavek můžeš mít i při ručním testování, teď na něm závisí i stabilita sady.

## Jak může vypadat den s automatizací

Následující den je ilustrace činností, ne popis konkrétní firmy:

1. **Výsledky nočního běhu.** Tři testy jsou červené. U každého rozhodneš, jestli je chyba
   v aplikaci (bug report), v testu (oprava), v prostředí (domluva s tím, kdo ho spravuje),
   nebo jde o nestabilitu (hledání příčiny).
2. **Plánování.** U nové funkce se ptáš, jak se bude testovat, co z toho automatizovat a co
   k tomu potřebuje aplikace umět.
3. **Nové testy.** Navrhneš scénáře, napíšeš je a ověříš, že umějí zčervenat.
4. **Code review.** Čteš testy kolegů: ověřují to podstatné a nezávisí jeden na druhém?
5. **Údržba.** Registrační formulář dostal nové povinné pole a dva testy je potřeba upravit.
6. **Explorace.** Nové funkce pořád zkoumáš ručně. Automat hledá jen to, co má zapsané.

### QA automation engineer a SDET

Názvy rolí se překrývají, proto u pozice čti hlavně náplň práce. V kurzu je používáme takto:

- **QA automation engineer** (také *test automation engineer*) navrhuje, píše a udržuje
  automatické testy a vyhodnocuje jejich výsledky. Sem kurz míří.
- **SDET** (*Software Development Engineer in Test*) dělá víc vývojářské práce na tom, na čem
  testy stojí: nástroje a knihovny pro ostatní, zapojení testů do CI, úpravy aplikace, aby šla
  testovat.

## Co je Playwright

**Playwright** je open-source nástroj od Microsoftu pro automatizaci prohlížečů a testování
webových aplikací. Umí pracovat s enginy Chromium, Firefox a WebKit (jádro, na kterém stojí
Safari).

Playwright se dá psát ve čtyřech jazycích: JavaScript a TypeScript (běží v Node.js), Python, Java
a .NET. Všechny stojí na stejném jádru a umí stejné základní ovládání prohlížeče.
Liší se tím, čím se testy spouštějí. Pro JavaScript a TypeScript má Playwright vlastní test runner
Playwright Test se souběžným během, HTML reportem a trace. V Pythonu se doporučuje plugin pro pytest,
v Javě si vybereš třeba JUnit nebo TestNG a pro .NET jsou připravené základní třídy pro MSTest, NUnit
a xUnit. Kurz používá TypeScript s Playwright Test. Jazyk vybírá tým podle toho, v čem píše aplikaci
a co znají lidé, kteří budou testy udržovat.

### Knihovna a test runner

Pod jedním jménem se skrývají dvě vrstvy. **Knihovna** dává příkazy pro ovládání prohlížeče:
spusť ho, otevři stránku, klikni. O testování nerozhoduje. Skript s knihovnou vypadá
například takhle (jen pro srovnání, testy v kurzu tak nepíšeš):

```ts
// skript.mjs, spouští se příkazem node skript.mjs (e-shop musí běžet)
import { chromium } from 'playwright';

const browser = await chromium.launch(); // spuštění i zavření prohlížeče řídí skript
const page = await browser.newPage();
await page.goto('http://localhost:3000/');
console.log(await page.title());
await browser.close();
```

**Framework** obrací směr řízení. **Playwright Test** (balíček `@playwright/test`) je testovací
framework nad knihovnou: ty popíšeš test podle jeho pravidel a on ho zavolá.

```ts
import { test, expect } from '@playwright/test';

// test() jen zaregistruje funkci, zavolá ji až runner a dodá jí připravenou page
test('z domovské stránky na produkty', async ({ page }) => {
  await page.goto('/'); // adresu e-shopu doplní konfigurace projektu
  await page.getByRole('navigation').getByRole('link', { name: 'Produkty' }).click();
  // ověření: bez něj by test jen proklikal a nic nehlídal
  await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
});
```

Porovnej obě ukázky. V testu chybí `launch`, `newPage` i `close`, protože tuhle přípravu a úklid
obstará runner. V souboru s testem zůstávají jen kroky a očekávaný výsledek, tedy to, co znáš
z test casu.

Jednotlivé řádky teď číst neumíš a nemusíš, rozebere je [M3](#/lekce/m03-l03/test-radek-po-radku). Podstatné je, kdo
co dělá. **Test runner**, součást Playwright Test, najde soubory s testy, spustí je (i souběžně),
každému testu připraví `page`, hlídá časové limity a sestaví report. Proto se testy spouštějí
příkazem `npx playwright test`.

### Cesta od testu k prohlížeči

```mermaid
sequenceDiagram
  participant T as Tvůj test
  participant P as Playwright
  participant B as Prohlížeč
  participant S as E-shop
  T->>P: klikni na odkaz Produkty
  P->>B: je odkaz připravený na klik?
  B-->>P: ano
  P->>B: klikni
  par test pokračuje
    B-->>P: kliknuto
    P-->>T: krok je hotový
  and prohlížeč načítá
    B->>S: HTTP požadavek
    S-->>B: stránka s produkty
  end
  T->>P: ověř nadpis Produkty
  loop dokud nadpis není vidět
    P->>B: je nadpis vidět?
    B-->>P: odpověď
  end
  P-->>T: ověření prošlo
```

Zjednodušeně: tvůj test běží mimo prohlížeč. Prohlížeč je samostatný proces a Playwright mu
posílá příkazy přes **protokol**, tedy dohodnutý tvar zpráv. Každý krok je zpráva tam a odpověď
zpět a stránka se mezitím může teprve načítat. Proto před kroky stojí `await` („počkej na
výsledek“).

:::kapota Které prohlížeče Playwright ovládá
Pro Firefox a WebKit si Playwright stahuje vlastní upravená sestavení. Bez těch úprav (*patches*)
je neovládá, proto nepracuje se značkovým Firefoxem ani Safari. Nainstalovaný
Google Chrome a Microsoft Edge ovládat umí, když si o ně řekneš v konfiguraci (stav k prosinci
2026).
:::

## Playwright, Selenium a Cypress

Všechny tři nástroje automatizují prohlížeč. Pro první srovnání stačí dvě otázky: jak čekají
na stránku a které prohlížeče ovládají. Tabulka shrnuje jejich dokumentaci k prosinci 2026:

| | Playwright | Selenium | Cypress |
|---|---|---|---|
| **Čekání** | před akcí kontroluje prvek, ověření (*assertion*) opakuje | implicitní nebo explicitní, nastavuješ ho ty | dotazy a ověření opakuje |
| **Prohlížeče** | Chromium, Firefox, WebKit; Chrome a Edge | Chrome, Firefox, Edge, Safari | rodina Chrome, Firefox; WebKit experimentálně |

Tři vlastnosti Playwrightu, které kurz využívá nejvíc:

- **Automatické čekání** (*auto-waiting*). Před kliknutím Playwright ověří mimo jiné, že lokátor
  (popis, podle kterého se prvek hledá) ukazuje na jediný prvek, ten je viditelný, nehýbe se,
  nic ho nezakrývá a není zakázaný. Ověření pro web se opakují, dokud podmínka neplatí nebo
  nevyprší limit.
- **Izolace.** *Browser context* je oddělený profil, podobný anonymnímu oknu: vlastní cookies
  i úložiště prohlížeče. Vzniká pro každý test znovu, takže test nezdědí přihlášení ani cookies
  po předchozím.
- **Nástroje.** *Codegen* nahrává tvoje akce a píše z nich kód (vyzkoušíš ho v [M3](#/lekce/m03-l01)).
  *UI Mode* slouží k vývoji a ladění testů na tvém počítači (ukáže ho taky [M3](#/lekce/m03-l02)).
  *Trace Viewer* otevře záznam běhu: akce, snímky stránky, síť a konzoli
  (projdeš ho v [M8](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika)).

Volbu nástroje v týmu ovlivní prohlížeče, které je potřeba pokrýt, jazyk týmu a to, co už
existuje. Kdo potřebuje opravdové Safari nebo má rozsáhlou sadu v jiném nástroji, rozhoduje
jinak než tým, který začíná od nuly. Návrh testů a rozbor selhání si přeneseš ke každému z
nich.

## Cesta kurzem jako pipeline dovedností

Každý krok stojí na předchozím. Tohle jsou moduly M0 až M14 a co v kterém přibude:

```mermaid
flowchart TD
  A["M0 · proč automatizovat<br/>M1 · nástroje a Git<br/>M2 · web pod kapotou"]
  B["M3 · první test<br/>M4 · TypeScript"]
  C["M5 · najdu prvek<br/>M6 · akce a aserce<br/>M7 · navrhnu sadu<br/>M8 · proč test spadl"]
  D["M9 · přehledná sada<br/>M10 · testy přes API<br/>M11 · konfigurace a vzhled<br/>M12 · testy v týmu a CI"]
  E["M13 · důvěra v testy a AI"]
  F["M14 · závěrečný projekt"]
  A --> B --> C --> D --> E --> F
```

M5 až M8 jsou jádro řemesla. Až budeš v M5 hledat tlačítko, použiješ to, co o stránce řekne
M2, a při čtení chyby v M8 se vrátí `await` z M4.

:::zkus Najdi Playwright v projektu
Otevři ve VS Code (klávesy <kbd>Ctrl</kbd>+<kbd>P</kbd> a název souboru) `package.json`
v kořeni projektu a `playwright.config.ts`. Najdi: pod kterým názvem je v projektu Playwright Test a ve kterých
prohlížečích se testy opravdu spouštějí (hledej `projects`).

:::odpoved
V `package.json` je `@playwright/test` v části `devDependencies`, tedy mezi nástroji pro
vývoj. V `playwright.config.ts` je v `projects` zapnutý jen `chromium`. Firefox a WebKit jsou
zakomentované a zapneš je v [M11](#/lekce/m11-l01/projekty-a-prohlizece).
:::
:::

:::omyly
- **Spuštění testu jako programu.** `node` se souborem cvičení skončí hláškou
  `SyntaxError: Cannot use import statement outside a module`. Testy spouští runner:
  `npx playwright test <soubor>`.
- **`ReferenceError: document is not defined`.** V testu je `document`, jako by to byl skript
  stránky. K prvkům stránky vede cesta přes `page`.
- **„Playwright umí tři enginy, takže mám otestované tři prohlížeče.“** Testy běží jen
  v projektech z konfigurace. Report ukazuje u každého testu, o který šlo.
- **„Každý test má vlastní kontext, takže má i vlastní data.“** Účty, objednávky a záznamy
  na serveru zůstávají společné. Souběžné testy se přes ně můžou ovlivnit.
:::

:::shrnuti
- Návrh testů, techniky, rizika, doména, bug reporty a kritické myšlení si neseš. Rozhodují,
  co test ověří.
- Nové je programování a údržba, nástroje, verzování, CI a domluva o testovatelnosti.
- **QA automation engineer** píše a udržuje testy, **SDET** víc staví to, na čem testy stojí.
- **Knihovnu** voláš ty, **framework** volá tebe. Playwright Test má vlastní **test runner**.
- Test běží mimo prohlížeč a ovládá ho přes protokol, proto `await`.
- Playwright přináší automatické čekání, tři enginy, izolaci přes browser context a nástroje
  Codegen, UI Mode a Trace Viewer.
- Izolace prohlížeče neizoluje data na serveru a WebKit není Safari.
:::

:::zdroje
- [ISTQB: Certified Tester Foundation Level Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
  – dovednosti důležité pro testera, oddíl 1.5.1 (stav k prosinci 2026).
- [Playwright: Library](https://playwright.dev/docs/library),
  [Supported languages](https://playwright.dev/docs/languages),
  [Browsers](https://playwright.dev/docs/browsers) a
  [repozitář](https://github.com/microsoft/playwright) – knihovna, podporované jazyky a jejich test runnery, test runner pro Node.js (souběžný
  běh, časové limity, report), Codegen, enginy a sestavení prohlížečů (stav k prosinci 2026).
- [Playwright: Auto-waiting](https://playwright.dev/docs/actionability),
  [Isolation](https://playwright.dev/docs/browser-contexts) a
  [Trace viewer](https://playwright.dev/docs/trace-viewer-intro) – kontroly před akcí, browser
  context, Trace Viewer a UI Mode (stav k prosinci 2026).
- [Selenium: Waiting Strategies](https://www.selenium.dev/documentation/webdriver/waits/) a
  [úvodní stránka](https://www.selenium.dev/) – implicitní a explicitní čekání, podporované
  prohlížeče (stav k prosinci 2026).
- [Cypress: Retry-ability](https://docs.cypress.io/app/core-concepts/retry-ability) a
  [Launching Browsers](https://docs.cypress.io/app/references/launching-browsers) – opakování
  dotazů a ověření, podporované prohlížeče (stav k prosinci 2026).
:::
