---
id: m01-l04
nazev: Anatomie projektu a první spuštění testů
cas: 70
cil: |
  Po této lekci:
  - najdeš v projektu testy, e-shop a svoje cvičení a víš, co z toho se upravuje,
  - spustíš vybraný testovací soubor a přečteš výstup reporteru `list`,
  - u červeného testu najdeš Expected, Received a řádek selhání,
  - spustíš testy s viditelným oknem, otevřeš HTML report a panel Testing,
  - vysvětlíš, co spouští tlačítko **Ověřit** u cvičení a co má test udělat u bugu typu
    *chyba* a *stabilita*.
pojmy:
  - pojem: Testovací soubor (.spec.ts)
    anglicky: test file
    vysvetleni: |
      Soubor s testy. Playwright za testovací považuje ve výchozím nastavení soubory, jejichž
      jméno končí například `.spec.ts` nebo `.test.ts`. „Spec“ je zkratka slova
      *specification*.
  - pojem: Reporter
    anglicky: reporter
    vysvetleni: |
      Část Playwrightu, která z výsledků běhu vytvoří výstup v určité podobě. `list` vypisuje
      do terminálu řádek za každý test, `html` sestaví report do prohlížeče, `json` zapíše
      výsledky pro strojové zpracování.
  - pojem: Headed / headless
    vysvetleni: |
      **Headless** znamená, že prohlížeč běží bez viditelného okna. Tak testy běží ve výchozím
      stavu. **Headed** je běh s oknem, zapíná se přepínačem `--headed`.
  - pojem: HTML report
    anglicky: HTML report
    vysvetleni: |
      Přehled běhu testů jako webová stránka: výsledky, filtry a u selhaných testů hláška, kroky
      a přílohy. Otevře se příkazem `npx playwright show-report`.
kviz:
  - otazka: |
      Test selhal s `Expected: "Přidat do košíku"` a `Received: "Do košíku"`. Podle zadání se
      tlačítko jmenuje „Přidat do košíku“. Co s tím?
    moznosti:
      - text: Nahlásit bug v aplikaci a test ponechat, protože jeho očekávání odpovídá zadání.
        spravne: true
        proc: |
          Ano. Expected se shoduje se zadáním, Received se od něj liší. Test udělal, co měl.
      - text: Přepsat v testu očekávaný text na „Do košíku“, protože přesně to je teď na stránce.
        proc: |
          Ne. Received je stav aplikace, ne správná hodnota. Po takové úpravě by test chybu
          potvrzoval.
      - text: Zjistit, proč Playwright text „Přidat do košíku“ na stránce našel, a přesto selhal.
        proc: |
          Ne. Na stránce našel „Do košíku“. Expected je hodnota zapsaná v testu.
      - text: Spouštět test tak dlouho, dokud neprojde, protože se stránka asi načítala pomalu.
        proc: |
          Ne. Ověření na správný text čekalo a opakovalo se až do limitu. Když je i pak jiný,
          je to nález k prověření, ne důvod k dalším pokusům.
  - otazka: |
      U některého pozdějšího cvičení s bugem „Vývojáři přejmenovali CSS třídy“ běh 1 prošel a
      běh 2 spadl. Jak to číst?
    moznosti:
      - text: Test změnu v aplikaci zachytil, takže dělá přesně to, co má, a cvičení je splněné.
        proc: |
          Ne. Přejmenování CSS tříd uživateli nic nerozbije. Je to změna typu *stabilita* a
          dobrý test ji má přežít.
      - text: E-shop je se zapnutou změnou rozbitý. Patří z toho bug report pro vývojáře.
        proc: |
          Ne. Vzhled i chování zůstávají stejné, zákazník by nic nepoznal. Upravit je potřeba
          test.
      - text: V běhu 2 má test spadnout vždy. Rozhoduje jen výsledek na zdravém e-shopu.
        proc: |
          To platí jen pro bugy typu *chyba*. U typu *stabilita* je to obráceně: všechny testy
          musí projít.
      - text: Test se opírá o něco, co uživatel nevidí. Je křehký a je potřeba ho upravit.
        spravne: true
        proc: |
          Ano. Texty, role a `data-testid` zůstaly stejné, změnily se jen třídy. Test, který
          spadl, se o ně zjevně opíral. Jak tomu předejít, ukáže M5 s lokátory.
  - otazka: |
      Zelený test trval 0,4 s, červený v témže souboru 5,7 s. V hlášce je
      `14 × locator resolved to <h1>…</h1>`. Čím je ten rozdíl?
    moznosti:
      - text: Čas zabral screenshot, video a trace, které Playwright ukládá u selhaných testů.
        proc: |
          Ne. Přílohy něco trvají, ale kroky v HTML reportu ukazují, že 5 s zabralo samotné
          ověření.
      - text: Červený test se podle konfigurace zopakoval a sečetly se časy obou jeho pokusů.
        proc: |
          Ne. Na tvém počítači jsou opakování vypnutá (`retries` je 0 mimo CI). Opakovaný pokus
          by ve výpisu byl vidět jako `retry #1`.
      - text: Ověření text kontrolovalo opakovaně, jestli nezačne odpovídat, a po 5 s to vzdalo.
        spravne: true
        proc: |
          Ano. Ověření na splnění čeká, v naší konfiguraci nejvýš 5 s. Čtrnáct záznamů v call
          logu jsou opakované pokusy.
      - text: Červený test čekal na doběhnutí zeleného, protože oba otevírají stejnou stránku.
        proc: |
          Ne. Oba testy běžely souběžně, první řádek výpisu hlásí dva workery.
  - otazka: |
      Testy z terminálu prošly, ale žádné okno prohlížeče se neukázalo. Kolega z toho usuzuje,
      že se nic neotestovalo. Co platí?
    moznosti:
      - text: Testy proběhly v prohlížeči, který stránky načetl, jen nic nekreslil na obrazovku.
        spravne: true
        proc: |
          Ano. To je režim headless, výchozí pro `npx playwright test`.
      - text: Bez `--headed` se jen zkontroluje kód testů a prohlížeč se vůbec nespouští.
        proc: |
          Ne. Kontrola kódu by nenašla překlep v nadpisu. Prohlížeč běží i bez okna.
      - text: Okno se otevřelo, ale testy doběhly dřív, než ho Windows stihly vykreslit.
        proc: |
          Ne. Ve výchozím stavu se žádné okno neotevírá. S `--headed` se okno ukáže i u
          krátkých testů.
      - text: Playwright poslal požadavky rovnou na server e-shopu a prohlížeč vynechal.
        proc: |
          Ne. Testy z dnešní lekce klikají a čtou nadpisy na stránce, a to dělají v
          prohlížeči.
  - otazka: |
      Chceš ověřit dnešní cvičení a spustíš `npx playwright test` bez dalšího argumentu. Co se
      stane?
    moznosti:
      - text: Poběží testy celého kurzu kromě řešení, i s nedodělanými kostrami cvičení.
        spravne: true
        proc: |
          Ano. Je jich přes dvě stě a výsledek tvého cvičení se v tom ztratí. Napiš, co chceš
          spustit.
      - text: Poběží jen testy ze souboru, který máš právě otevřený v editoru VS Code.
        proc: |
          Ne. Příkaz v terminálu o otevřených záložkách editoru neví.
      - text: Poběží testy, které minule selhaly, protože si je Playwright pamatuje.
        proc: |
          Ne. To dělá jen přepínač `--last-failed`.
      - text: Skončí to chybou, protože Playwright bez cesty k souboru neví, co má spustit.
        proc: |
          Ne. Bez filtru spustí všechno, co podle konfigurace najde.
  - otazka: |
      V terminálu spustíš cvičení a jeden test selže. Potom tam pustíš ukázkový soubor, projde
      všech osm, a až pak `npx playwright show-report`. Co uvidíš?
    moznosti:
      - text: Oba běhy za sebou, takže starší selhání najdeš v reportu pod prošlými testy.
        proc: |
          Ne. Report neskládá historii, popisuje jeden běh.
      - text: Jen dřívější selhaný test, protože report vzniká pouze po neúspěšném běhu.
        proc: |
          Ne. Náš reporter `html` report zapisuje po zeleném i červeném běhu. Po selhání se ve
          výchozím nastavení liší jen to, jestli se sám otevře.
      - text: Osm prošlých testů z posledního běhu, dřívější selhání v reportu není.
        spravne: true
        proc: |
          Ano. Druhý běh z terminálu zapsal report znovu. Kdo chce selhání zkoumat, otevře report
          dřív, než spustí něco dalšího.
      - text: Report prvního běhu, protože zelený běh starší nález nepřepisuje.
        proc: |
          Ne. Zelený běh přepíše report stejně jako červený.
cviceni:
  - id: m01-c04
    nazev: První zelený test
    soubor: cviceni/m01/04-prvni-zeleny.spec.ts
    reseni: reseni/m01/04-prvni-zeleny.spec.ts
    bug: nadpis-preklep
---

{{grafika m01-l04-kresba | Spusť test a sleduj výsledek. Fajfka u testu ti říká, že prošel.}}

V [lekci 2](#/lekce/m01-l02/npm-skripty) už testy běžely, jen z výstupu stačilo vědět, kolik jich
spadlo. Tady přijde na řadu zbytek: kde testy v projektu leží, jak je spustit a co přesně
Playwright odpoví, když některý neprojde. Na konci opravíš první červený test.

:::proc
Práce s testy je smyčka **spustit, přečíst, upravit, spustit znovu**. V ní se bude zkoušet
všechno další: lokátory, ověřování i ladění.

Nejvíc záleží na kroku „přečíst“. Playwright u selhaného ověření napíše, co čekal, co našel a
na kterém řádku. Bez toho zbývá zkoušet úpravy naslepo. Navazuje na to
[M3 · UI Mode](#/lekce/m03-l02/jak-cist-padajici-test) a hlavně [M8 · Čtení chyb a HTML report](#/lekce/m08-l01),
kde se diagnostika selhání probírá do hloubky.
:::

:::tester
**Exekuce test casů a report z běhu** v TestRailu nebo Xray: seznam se stavy passed a failed,
u selhaného očekávaný a skutečný výsledek a přiložený screenshot. Playwright takový přehled
sestaví sám.

A **triáž selhání**: nejdřív se zjišťuje, jestli je chyba v aplikaci, nebo ve scénáři. U
automatického testu je to stejná otázka.
:::

## Prohlídka projektu

Otevři Explorer ve VS Code (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>E</kbd>). Kořen projektu má
tuhle stavbu (zjednodušeně, bez některých souborů):

```text
playwright-kurz/
├── engine/                  učebnice (server a stránky)
├── kurzy/
│   └── playwright/
│       ├── m00-vitej/ …     lekce po modulech (Markdown)
│       ├── eshop/           cvičný e-shop: server.js, bugs.js, public/
│       ├── ukazky/          ukázkové testy
│       ├── cviceni/         kostry cvičení po modulech
│       ├── reseni/          vzorová řešení
│       └── projekt/         závěrečný projekt
├── node_modules/            stažené balíčky
├── hub.yaml                 nastavení učebnice: které kurzy nabízí
├── package.json             skripty a závislosti
├── playwright.config.ts     konfigurace Playwrightu
├── tsconfig.json            nastavení TypeScriptu (M4)
└── README.md                úvod a návod ke spuštění
```

Po prvním běhu testů přibudou složky `test-results/` a `playwright-report/`. Co z toho je
tvoje:

| Místo | Upravuješ? | Proč |
|---|---|---|
| `kurzy/playwright/cviceni/` | **ano** | tady vznikají tvoje testy |
| `kurzy/playwright/projekt/` | až v M14 | závěrečná sada testů |
| `kurzy/playwright/ukazky/` | čteš a spouštíš | vzory |
| `kurzy/playwright/eshop/` | ne | testovaná aplikace. Test ji má ověřovat, ne si ji přizpůsobit |
| `kurzy/playwright/reseni/` | ne | řešení se otevírá z karty cvičení |
| `node_modules/`, `test-results/`, `playwright-report/` | ne | vytváří je npm a Playwright |

Soubory, které Playwright spouští jako testy, mají jméno končící `.spec.ts` (nebo například
`.test.ts`). Jsou to **testovací soubory**. „Spec“ je zkratka slova *specification*: test
zapisuje, jak se má aplikace chovat. Soubory v `ukazky/pages/` tuhle příponu nemají, testy je
jen používají.

## První spuštění

Z kořene projektu spusť ukázkový soubor, se kterým pracovala [lekce 2](#/lekce/m01-l02/pracovni-adresar-a-cesty):

```powershell
npx playwright test ukazky/basic/01-prvni-test.spec.ts
```

Po Enteru se stane zhruba tohle:

```mermaid
flowchart TB
  subgraph A["Příprava"]
    direction LR
    P["npx playwright test"] --> K["Čtení<br/>konfigurace"]
    K --> E["E-shop běží,<br/>nebo se spustí"]
  end
  subgraph B["Běh"]
    direction LR
    W["Testy<br/>v prohlížeči"] --> R["Výpis v terminálu<br/>a HTML report"]
  end
  A --> B
```

Výstup vypadá takto (cesty jsou zkrácené a ze seznamu jsou vidět jen tři testy):

```text
Running 8 tests using 8 workers

  ✓  1 [chromium] › …\basic\01-prvni-test.spec.ts:26:1 › otevření domovské stránky (1.1s)
  ✓  2 [chromium] › …\basic\01-prvni-test.spec.ts:118:3 › Navigační menu › obsahuje odkaz na O nás (802ms)
  ✓  3 [chromium] › …\basic\01-prvni-test.spec.ts:110:3 › Navigační menu › obsahuje odkaz na Produkty (737ms)
  …

  8 passed (2.5s)
```

- **`using 8 workers`**: testy se rozdělily mezi osm procesů (*workerů*), které běží
  souběžně. Výchozí počet odpovídá polovině logických jader procesoru (stav k prosinci 2026),
  u tebe může být jiný.
- **Řádek je jeden test.** `✓` prošel, `✘` selhal. Pak pořadové číslo, projekt `[chromium]`
  (nastavení prohlížeče), soubor, řádek a sloupec, kde test začíná (`:26:1`), případně
  skupina, název a doba trvání.
- **Pořadí neodpovídá souboru**: druhý v pořadí je test z řádku 118. Testy běží souběžně, a
  proto na sobě nesmí záviset (izolaci testů rozebírá [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)).

Tomuhle formátu se říká reporter **`list`**. **Reporter** je část Playwrightu, která z
výsledků vytvoří výstup v určité podobě. Naše konfigurace má dva: `list` do terminálu a
`html`, o kterém je řeč níže. Ve starém samostatném okně PowerShellu uvidíš místo `✓` a `✘`
znaky `ok` a `x`.

### Co o běhu rozhoduje konfigurace

Soubor `playwright.config.ts` se rozebírá v [M11](#/lekce/m11-l01/nas-config-volba-po-volbe). Teď z něj stačí čtyři
věci:

- **Kde hledat testy:** ve složce `kurzy/playwright/`. Řešení v `reseni/` přeskakuje, takže se
  sama nespustí.
- **E-shop:** když na portu 3000 žádný neběží, Playwright ho spustí a po testech zase ukončí.
  Běžící e-shop, třeba od učebnice, použije.
- **Prohlížeč:** jediný projekt, `chromium`. Bez přepínače `--project` běží všechny projekty z
  konfigurace, tady tedy jen tento. Firefox a WebKit přijdou v M11.
- **Limity:** jeden test smí trvat 30 s a jedno ověření čeká na splnění nejvýš 5 s.

Argument za slovem `test` je filtr, to vysvětlila
[lekce 2](#/lekce/m01-l02/anatomie-prikazu). Bez něj se spustí všechno, co Playwright najde, k prosinci
2026 přes dvě stě testů včetně nedodělaných koster cvičení. Proto piš, co chceš spustit:
soubor, složku (`cviceni/m01`), nebo soubor s číslem řádku.

:::zkus Jeden test z osmi
Najdi ve výpisu řádek, na kterém začíná test „na stránce je uvítací text“, a spusť jen jej. Co
ohlásí první řádek výstupu?

:::odpoved
`npx playwright test ukazky/basic/01-prvni-test.spec.ts:45` ohlásí
`Running 1 test using 1 worker`. Číslo za dvojtečkou je řádek, na kterém test začíná.
:::
:::

## Headless a headed

Během běhu se neukázalo žádné okno. Testy ve výchozím stavu běží **headless**: prohlížeč
stránku načítá, spouští JavaScript a kliká, jen nic nekreslí na obrazovku. **Headed** je běh s
viditelným oknem:

```powershell
npx playwright test ukazky/basic/01-prvni-test.spec.ts --headed --workers=1
```

`--workers=1` pustí testy po jednom, takže se díváš na jedno okno. Bez něj jich vyskočí víc
najednou. I tak se okna jen mihnou. Na sledování krok za krokem slouží UI Mode,
který ukáže [M3](#/lekce/m03-l02), a ladicí režim, k němuž se dostaneš v [M8 · Trace Viewer a krokování](#/lekce/m08-l02/debug-mod-a-playwright-inspector).

Výchozí headless dává smysl: souběžné testy by zaplnily obrazovku okny a na serveru, kde
běží automaticky po změně kódu (takový běh nastavíš v [M12](#/lekce/m12-l01/workflow-projektu-krok-za-krokem)), obvykle žádná obrazovka není.

## Červený test: jak ho číst

Teď spusť kostru svého cvičení, zatím beze změn:

```powershell
npx playwright test cviceni/m01/04-prvni-zeleny.spec.ts
```

Jeden test projde a druhý selže. Výpis (zkráceno):

```text
Running 2 tests using 2 workers

  ✓  1 [chromium] › …\04-prvni-zeleny.spec.ts:42:1 › domovská stránka má správný titulek (403ms)
  ✘  2 [chromium] › …\04-prvni-zeleny.spec.ts:51:1 › domovská stránka vítá zákazníka nadpisem (5.7s)

  1) [chromium] › …\04-prvni-zeleny.spec.ts:51:1 › domovská stránka vítá zákazníka nadpisem

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByRole('heading', { level: 1 })
    Expected: "Vítejte v QA Eshopu"
    Received: "Vítejte v QA E-Shopu"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByRole('heading', { level: 1 }) with timeout 5000ms
      - waiting for getByRole('heading', { level: 1 })
        14 × locator resolved to <h1>Vítejte v QA E-Shopu</h1>
           - unexpected value "Vítejte v QA E-Shopu"

    > 58 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vítejte v QA Eshopu');
         |                                                         ^
        at …\cviceni\m01\04-prvni-zeleny.spec.ts:58:57

    attachment #1: screenshot (image/png)
    …

  1 failed
  1 passed (7.7s)
```

Čti to shora jako bug report:

1. **Který test:** číslovaný nadpis se souborem, řádkem a názvem.
2. **Co selhalo:** `toHaveText`, tedy ověření, že prvek má daný text.
3. **Na čem:** `Locator` popisuje hledaný prvek, tady nadpis první úrovně. Lokátory a role
   vysvětlí M2 a M3.
4. **Expected** je to, co test čekal, hodnota zapsaná v testu.
5. **Received** je to, co na stránce našel, tedy stav aplikace.
6. **Timeout a Call log:** Playwright to nevzdal hned. Prvek kontroloval opakovaně, jestli se
   text nezmění na očekávaný, a skončil po 5 s. Proto trval červený test 5,7 s a zelený 0,4 s.
   Toto čekání rozebírá [M6](#/lekce/m06-l02/jak-funguje-auto-retry).
7. **Úryvek kódu:** řádek se znakem `>` je místo selhání a `^` ukazuje přesněji. Zápis
   `…spec.ts:58:57` znamená řádek 58, sloupec 57. V terminálu VS Code na cestu klikni s
   <kbd>Ctrl</kbd> a otevře se soubor.
8. **Přílohy:** u selhaného testu se do `test-results/` ukládá screenshot, video a trace
   (záznam průběhu, který se naučíš číst v [M8](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika)).

Test nepadá jen na ověření. Selže i tehdy, když některý krok nejde provést nebo vyprší
jeho čas. Proto čti vždycky nejdřív řádek `Error`.

### Červená není automaticky bug v aplikaci

Expected a Received se liší, jenže kdo má pravdu, neví test ani Playwright. Rozhoduje
**specifikace**. Když jí neodpovídá aplikace, patří z toho bug report a test zůstane, jak je.
Když jí neodpovídá očekávání v testu, opravuje se test. Kdo bez tohoto kroku přepíše Expected
na to, co přišlo v Received, naučí test potvrzovat cokoli, co aplikace právě dělá.

## HTML report

U dvou testů výpis v terminálu stačí, u stovky už je nepřehledný. **HTML report** je přehled
běhu z terminálu jako webová stránka:

```powershell
npx playwright show-report
```

Report se otevře v prohlížeči. Nahoře má filtry *All*, *Passed*, *Failed*, *Flaky* a
*Skipped* a vyhledávání. Po kliknutí na selhaný test uvidíš hlášku se zvýrazněným rozdílem
mezi Expected a Received, kroky testu s časy, screenshot, video a trace.

- Příkaz spustí server, který drží terminál (takové chování popsala [lekce 2](#/lekce/m01-l02/kdyz-to-nic-nedela)).
- Každý další `npx playwright test` z terminálu (bez přepínače `--reporter`) zapíše report
  znovu do `playwright-report/`. Selhání z předchozího běhu v něm pak nezůstane.
- Playwright by report po selhání ve výchozím nastavení otevřel sám. Naše konfigurace to
  vypíná, proto ho otevíráš příkazem.

## Panel Testing ve VS Code

Rozšíření Playwright Test for VSCode z [M1 · Nástroje](#/lekce/m01-l01/rozsireni-pro-playwright) přidává testy do
panelu **Testing**, který otevře ikona baňky v Activity Bar:

- strom testovacích souborů a testů,
- zelený trojúhelník u testu nebo souboru ho spustí, pak se u něj ukáže fajfka nebo křížek a
  doba trvání,
- dole se otevře panel Test Results se souhrnem a u selhaného testu je přímo v editoru hláška
  s očekávanou a skutečnou hodnotou,
- v části Playwright pod stromem je volba **Show browser**, obdoba `--headed`.

Řešení v `reseni/` v panelu nenajdeš, konfigurace je skrývá. Testy s bugem spouštěj
z terminálu, jak ukázala [lekce 2](#/lekce/m01-l02/cesta-bugu-z-terminalu-do-e-shopu). Panel se hodí na rychlé spuštění jednoho testu při
psaní, terminál na celou složku a na přesný výpis.

## Co dělá tlačítko Ověřit

U cvičení se souborem má karta tato tlačítka:

- <svg class="i" aria-hidden="true"><use href="/ikony.svg#folder-open"/></svg> **Otevřít v editoru**
  otevře soubor s kostrou cvičení ve VS Code.
- <svg class="i" aria-hidden="true"><use href="/ikony.svg#play"/></svg> **Ověřit** spustí tvůj test
  Playwrightem, headless. Test sám jde spustit i z terminálu příkazem
  `npx playwright test <soubor>`, kontrolu bugem ale automaticky dělá jen učebnice.
- <svg class="i" aria-hidden="true"><use href="/ikony.svg#key-round"/></svg> **Řešení** se objeví
  po prvním pokusu. Dokud cvičení nemáš splněné, učebnice se před zobrazením ještě zeptá.

Učebnice spustí nad tvým souborem Playwright se stejným `playwright.config.ts`, jen s několika
přepínači navíc (viz Pod kapotou). Ověření má jeden nebo dva běhy:

```mermaid
flowchart LR
  A["Běh 1:<br/>zdravý e-shop"] -->|"zelený"| B["Běh 2:<br/>s bugem"]
  A -->|"červený"| X["Neprošlo"]
  B -->|"podle typu"| OK["Splněno"]
  B -->|"jinak"| X
```

Druhý běh mají jen cvičení s bugem, ostatní jsou splněná po zeleném prvním běhu. Co se od
druhého běhu čeká, záleží na typu bugu: u typu *chyba* musí aspoň jeden test selhat, u typu
*stabilita* musí projít všechny.

Výsledek vypadá jako výstup z testovacího nástroje: řádek za každý běh, počet prošlých a
spadlých testů, chybová hláška a věta, co dál. Některá pozdější cvičení přidávají další
podmínku a ta se ukáže jako další řádek. Na kartě pak zůstane štítek **splněno**, nebo
**neprošlo** s počtem pokusů. Ověření čte soubor z disku, takže neuloženou změnu nevidí.

:::kapota Co učebnice k příkazu přidá
Přepínače `--reporter=json --project=chromium --output=<dočasná složka>` a proměnnou
`ESHOP_BUG`. Reporter `json` zapíše výsledky tak, aby je šlo strojově přečíst, a nahradí
`list` i `html` z konfigurace. Ověření proto nepřepíše tvůj HTML report ani `test-results/`.
:::

### Bug mód v ověření

Test dělá dvě věci: **provádí akce** a **ověřuje stav proti očekávání**. Když druhá část chybí,
test spadne jen tehdy, když některý krok vůbec nejde provést. Špatné ceny, špatného textu ani
chybějící hlášky si nevšimne a zůstane zelený.

Jak to poznat? Aplikaci schválně pokazíš a sleduješ, jestli test zčervená. Stejnou myšlenku má
**mutační testování**: nástroj drobně změní kód a spustí testy, a pokud neselžou, změnu
nehlídají. Kurz to dělá jednodušeji, s připravenými chybami v e-shopu. Bugy jsou dvojího typu:

| Typ | Co se stane | Co má dobrý test |
|---|---|---|
| **chyba** | Skutečná regrese, například košík ignoruje při výpočtu počet kusů. | Zčervenat. |
| **stabilita** | Změna, která uživateli nic nerozbije: pomalejší server, přejmenované CSS třídy. | Zůstat zelený. |

Test, který kvůli neškodné změně spadne, je *křehký*: v týmu by hlásil planý poplach.

Globální přepínač na stránce [Bug mód](#/bugy) platí i pro testy, které spustíš z terminálu bez
vlastního nastavení bugu. Ověření v učebnici ho ignoruje: pro každý běh si stav vyžádá samo.

:::zkus Odhadni výsledek
Test se přihlásí, přidá do košíku tři kusy zboží Bug Mug, otevře košík a tam skončí, žádnou
hodnotu nezkontroluje. Zapneš bug „Košík špatně sčítá cenu“. Projde test, nebo spadne?

:::odpoved
**Projde.** Všechny kroky jdou provést i nad rozbitým košíkem a nic neporovnává cenu s
očekáváním. Teprve test s ověřením celkové ceny by zčervenal.
:::
:::

U dnešního cvičení poběží test nejdřív na zdravém e-shopu. Jen když tam projde, spustí se
podruhé, s bugem „Překlep v hlavním nadpisu“.

## Cvičení: první zelený test

{{cviceni m01-c04}}

Soubor obsahuje dva testy domovské stránky, jeden zelený a jeden červený. Zjisti, jestli má
pravdu aplikace, nebo test. Specifikace je v hlavičce souboru.

1. Na kartě klikni na **Otevřít v editoru** a přečti hlavičkový komentář.
2. Spusť test: `npx playwright test cviceni/m01/04-prvni-zeleny.spec.ts`
3. Najdi **Expected** a **Received** a obojí porovnej se specifikací.
4. Oprav jeden řetězec, ulož soubor a spusť test znovu. Má vyjít `2 passed`.
5. Na kartě klikni na **Ověřit**.

Potom si druhý běh ověření udělej ručně:

```powershell
$env:ESHOP_BUG="nadpis-preklep"; npx playwright test cviceni/m01/04-prvni-zeleny.spec.ts
Remove-Item Env:ESHOP_BUG
```

Opravený test teď musí selhat. Co přišlo v Received tentokrát? A proč první test zůstal
zelený? Dobrý test padá jen tehdy, když je rozbité to, co hlídá.

Hotovou opravu můžeš uložit commitem (commit ukázala lekce [M1 · Git](#/lekce/m01-l03/commit-a-commit-zprava)).

:::omyly
- **`Error: No tests found.`** Zpětná lomítka ve filtru (psaní cest ukázala [lekce 2](#/lekce/m01-l02/absolutni-a-relativni-cesty)). Stejně
  skončí i cesta do `reseni/`.
- **V hlášce je po opravě pořád stará hodnota Expected.** Soubor není uložený. Zapni Auto Save
  (nastavení popisuje [M1 · Nástroje](#/lekce/m01-l01/automaticke-ukladani)).
- **Ověření hlásí „se zapnutým bugem … test pořád prošel“.** Test po úpravě kontroluje jen
  část nadpisu, nebo jiný prvek. Porovnej celé znění.
- **Received je „Vítejte v QA E-Shpou“, i když bug nechceš.** Zapomenutý bug
  (vypnutí proměnné ukázala [lekce 2](#/lekce/m01-l02/promenne-prostredi)).
- **Report ukazuje jiné testy, než čekáš.** Je z posledního běhu z terminálu.
- **Testy z terminálu padají, ale ověření prošlo.** Zkontroluj, jestli nezůstal zapnutý globální
  Bug mód.
- **`Nepodařilo se spustit VS Code (příkaz „code“).`** Složka s příkazy VS Code není v
  systémové proměnné `PATH`. Přidej ji tam a spusť učebnici z nového terminálu, nebo soubor
  otevři ručně.
- **`Právě běží jiné ověřování, chvilku počkej.`** Učebnice ověřuje vždy jen jedno cvičení.
  Počkej, až doběhne.
- **`Executable doesn't exist at …`** Chybí prohlížeč Playwrightu, postup je v
  [M1 · Nástroje](#/lekce/m01-l01/prohlizece-playwrightu).
:::

:::shrnuti
- Tvoje testy jsou v `kurzy/playwright/cviceni/`, `eshop/` je testovaná aplikace a `ukazky/`
  jsou vzory.
- `npx playwright test <filtr>` spouští vybrané testovací soubory. Bez filtru běží celý kurz.
- Reporter `list`: řádek za test, `✓` nebo `✘`, soubor s řádkem, název a čas.
- U selhání čti `Error`, prvek, **Expected (test)**, **Received (aplikace)** a řádek se `>`.
- Jestli je chyba v aplikaci, nebo v testu, rozhodne specifikace.
- `--headed` ukáže okno, `npx playwright show-report` otevře report posledního běhu
  z terminálu.
- **Ověřit** je stejný Playwright s reporterem `json`. U cvičení s bugem po zeleném běhu
  následuje druhý, s bugem.
:::

:::zdroje
- Playwright: [Running and debugging tests](https://playwright.dev/docs/running-tests) a
  [Command line](https://playwright.dev/docs/test-cli) – spouštění, filtr souborů a řádků,
  `--headed`, `--project`, `--last-failed`, počet workerů (stav k prosinci 2026).
- Playwright: [Reporters](https://playwright.dev/docs/test-reporters) a
  [zdrojový kód reporteru list](https://raw.githubusercontent.com/microsoft/playwright/main/packages/playwright/src/reporters/list.ts)
  – `list`, `json`, HTML report, kdy se otevírá a na jakém portu, znaky `ok` a `x` (stav k
  prosinci 2026).
- Playwright: [Configuration](https://playwright.dev/docs/test-configuration),
  [Web server](https://playwright.dev/docs/test-webserver) a
  [Assertions](https://playwright.dev/docs/test-assertions) – které soubory jsou testy, limity,
  spuštění serveru a opakování ověření (stav k prosinci 2026).
- [Playwright: VS Code](https://playwright.dev/docs/getting-started-vscode) a
  [Continuous Integration](https://playwright.dev/docs/ci) – panel Testing, Show browser a běh
  s oknem na serveru bez obrazovky (stav k prosinci 2026).
- Visual Studio Code: [Terminal basics](https://code.visualstudio.com/docs/terminal/basics) a
  [Command Line Interface](https://code.visualstudio.com/docs/configure/command-line) –
  otevření souboru z cesty v terminálu, příkaz `code` a `PATH`; k mutačnímu testování
  [Stryker Mutator](https://stryker-mutator.io/docs/) (stav k prosinci 2026).
:::
