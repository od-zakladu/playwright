---
id: m12-l01
nazev: "GitHub Actions: testy při každém pushi"
cas: 75
cil: |
  Po této lekci:
  - vysvětlíš, co je CI a co v něm dělá runner, job a krok,
  - přečteš workflow GitHub Actions pro projekt kurzu a určíš, co má spouštět,
  - spustíš testy na GitHubu po pushi a u pull requestu,
  - najdeš výsledek běhu, stáhneš HTML report a otevřeš ho,
  - popíšeš, čím se běh na CI liší od běhu na tvém počítači,
  - provedeš změnu přes větev a pull request.
pojmy:
  - pojem: CI/CD
    anglicky: continuous integration / continuous delivery
    vysvetleni: |
      **CI** znamená, že změny kódu se často slévají do společného repozitáře a každá se
      automaticky sestaví a otestuje. **CD** na to navazuje: otestovaná verze se automaticky
      připraví k nasazení, nebo rovnou nasadí.
  - pojem: Pipeline
    anglicky: pipeline
    vysvetleni: |
      Řada automatických kroků, kterými změna prochází, například stažení kódu, instalace,
      testy a report. Když krok selže, běh je neúspěšný.
  - pojem: GitHub Actions workflow
    anglicky: workflow
    vysvetleni: |
      Popis pipeline v souboru YAML ve složce `.github/workflows/`. Určuje, kdy se spustí
      (`on`), na jakém stroji (`runs-on`) a co udělá (`steps`).
  - pojem: Artefakt
    anglicky: artifact
    vysvetleni: |
      Soubor nebo složka, kterou běh uloží na GitHub, aby přežila zahození runneru, u nás
      HTML report. Ze stránky běhu se stahuje jako ZIP a po nastavené době se maže.
  - pojem: Pull request
    anglicky: pull request (PR)
    vysvetleni: |
      Návrh na začlenění změn z jedné větve do druhé, typicky do `main`. Na GitHubu je to
      místo pro code review a pro výsledek CI.
kviz:
  - otazka: |
      Z workflow zmizel u uploadu reportu řádek `if: ${{ !cancelled() }}`. Další push obsahuje
      chybu a krok s testy selže. Co bude na stránce běhu?
    moznosti:
      - text: Report, protože upload je poslední krok a ten proběhne po jakémkoli výsledku.
        proc: |
          Ne. Pořadí nic neznamená. Krok bez funkce pro stav má výchozí podmínku `success()`
          a po selhání se přeskočí.
      - text: Žádný report, protože upload se po selhaném kroku přeskočí.
        spravne: true
        proc: |
          Ano. Report na runneru vznikl, ale runner se po běhu zahodí i s ním. Chybí tedy
          přesně ve chvíli, kdy je potřeba.
      - text: Prázdný artefakt `playwright-report`, protože selhaný test report nezapíše.
        proc: |
          Ne. HTML reporter report zapisuje i po selhání testů. Přeskočený krok navíc žádný
          artefakt nevytvoří, ani prázdný.
      - text: Report jen se selhanými testy, protože úspěšné GitHub zahazuje.
        proc: |
          Ne. GitHub obsah reportu neupravuje, ukládá složku tak, jak ji dostane, a to jen
          když krok s uploadem proběhne.
  - otazka: |
      Do `package.json` přibyl ručně zapsaný balíček a commit odešel bez nového
      `package-lock.json`. Na počítači testy dál procházejí. Co udělá workflow?
    moznosti:
      - text: Krok s `npm ci` skončí chybou a testy se nespustí.
        spravne: true
        proc: |
          Ano. Hláška říká, že `package.json` a lock nejsou v souladu. Náprava je
          `npm install` na počítači a commit obou souborů.
      - text: Proběhne celý běh a selže jen test, který nový balíček importuje.
        proc: |
          Ne. Nesoulad se pozná hned při instalaci, na testy vůbec nedojde.
      - text: "`npm ci` chybějící balíček doplní do locku a běh bude pokračovat testy."
        proc: |
          Ne. Lock upravuje `npm install`. `npm ci` do `package.json` ani do locku nezapisuje.
      - text: CI použije `node_modules` z minulého běhu, kde balíček ještě nebyl potřeba.
        proc: |
          Ne. Runner je pokaždé nový a `npm ci` by případné `node_modules` stejně smazal.
  - otazka: |
      Na Windows jsou testy zelené. Na CI stejný commit spadne na importu `./pages/loginPage`
      a soubor se jmenuje `LoginPage.ts`. Proč to na počítači fungovalo?
    moznosti:
      - text: Windows velikost písmen v názvech souborů běžně nerozlišuje, Linux ano.
        spravne: true
        proc: |
          Ano, to je rozdíl popsaný v [M4](#/lekce/m04-l05/cannot-find-module). Na runneru s Ubuntu soubor
          `loginPage.ts` prostě neexistuje.
      - text: Git soubor `LoginPage.ts` na GitHub neposlal, protože začíná velkým písmenem.
        proc: |
          Ne. Git posílá všechny commitnuté soubory bez ohledu na velikost písmen v názvu.
      - text: Runner má jinou verzi TypeScriptu, která importy kontroluje přísněji.
        proc: |
          Ne. `npm ci` nainstaluje verze z locku, takže TypeScript je stejný. Rozhoduje
          souborový systém.
      - text: Config má na CI `retries`, a opakovaný pokus importy načítá jinak.
        proc: |
          Ne. Opakování spouští test znovu, import se tím nezmění.
  - otazka: |
      Běh workflow je zelený, ale na konci logu stojí `1 flaky`. Co se stalo?
    moznosti:
      - text: Test napoprvé spadl a při opakování prošel.
        spravne: true
        proc: |
          Ano. Na CI platí `retries: 2` a tohle je *flaky* test z [M6](#/lekce/m06-l03/flaky-testy).
          Zelený běh ho neopravil, stojí za to otevřít report.
      - text: Dva testy běžely současně, přepsaly si data a report je sloučil do jednoho.
        proc: |
          Ne. Na CI má config jeden worker a report testy neslučuje.
      - text: Test byl na CI přeskočený, protože na runneru chybělo okno prohlížeče.
        proc: |
          Ne. Testy běží headless a chybějící okno nevadí. Přeskočené testy report hlásí jako
          *skipped*.
      - text: Test spadl jen kvůli Linuxu a GitHub jeho výsledek nezapočítal.
        proc: |
          Ne. GitHub výsledky testů nevyhodnocuje po jednom. Zná jen to, jak skončil příkaz.
  - otazka: |
      Workflow spouští `push` i `pull_request` jen pro `main`. Po `git push -u origin test-ci`
      v záložce Actions nic nepřibylo. Proč?
    moznosti:
      - text: GitHub Actions umí testovat jen hlavní větev, vedlejší větve ověřit nejdou.
        proc: |
          Ne. Jde to. Rozhoduje, co je napsané v `on`.
      - text: Push do jiné větve podle tohoto `on` nic nespustí, běh začne až s pull requestem.
        spravne: true
        proc: |
          Ano. `branches` u `push` je větev, do které se posílá. U `pull_request` je to cílová
          větev, proto otevření PR do `main` běh spustí.
      - text: Workflow ve větvi se aktivuje až po prvním sloučení té větve do `main`.
        proc: |
          Ne. Událost `pull_request` spustí běh ještě před sloučením, to je její smysl.
      - text: Chybí `workflow_dispatch`, bez kterého GitHub na push do větve nereaguje.
        proc: |
          Ne. `workflow_dispatch` jen přidává ruční spuštění, na push nemá vliv.
  - otazka: |
      V configu jsou kromě Chromia zapnuté projekty `firefox` a `webkit`
      ([M11](#/lekce/m11-l01/projekty-a-prohlizece)). Workflow instaluje jen Chromium a v příkazu chybí
      `--project=chromium`. Co se stane?
    moznosti:
      - text: Proběhnou jen testy v Chromiu, ostatní projekty Playwright přeskočí.
        proc: |
          Ne. Playwright spouští všechny projekty z configu bez ohledu na to, co je
          nainstalované.
      - text: Testy ve Firefoxu a WebKitu spadnou s `Executable doesn't exist`.
        spravne: true
        proc: |
          Ano. Na runneru je jen to, co nainstaloval workflow. Pomůže přepínač projektu,
          nebo instalace všech tří prohlížečů.
      - text: Chybějící prohlížeče si Playwright při prvním testu stáhne a běh se jen protáhne.
        proc: |
          Ne. Testy nic nestahují. Stahuje jen příkaz `playwright install`.
      - text: Přepínač `--with-deps` doinstaluje zbylé dva prohlížeče spolu se závislostmi.
        proc: |
          Ne. `--with-deps` přidává systémové knihovny pro vyjmenované prohlížeče, ne další
          prohlížeče.
cviceni:
  - id: m12-c01
    nazev: CI ve vlastním repozitáři
    overeni: rucni
---

{{grafika m12-l01-kresba | Po každé změně testy proběhnou samy na GitHubu. Fajfka u pull requestu znamená, že prošly. Před sloučením ještě přijde na řadu review.}}

Sada testů už umí hodně, ale běží jen tehdy, když ji někdo spustí. V téhle lekci ji
dostaneš i na GitHub: po každém pushi do hlavní větve a u každého pull requestu se testy
spustí samy a výsledek bude vidět u změny. Na konci to bude fungovat ve tvém repozitáři.

:::proc
[M0](#/lekce/m00-l02/proc-rucni-regrese-prestava-stacit) popsala automatické testy, které proběhnou po každé změně kódu, a
slíbila, že takové spouštění nastavíš právě tady. Opakování, které musí někdo pustit ručně,
se totiž snadno vynechá, třeba před uzávěrkou.

Lekce skládá věci, které už znáš: `git push` z [M1](#/lekce/m01-l03/push-a-pull), příkazy v terminálu
z [M1](#/lekce/m01-l02), HTML report a trace z [M8](#/lekce/m08-l01/html-report) a config
z [M11](#/lekce/m11-l01). [M1](#/lekce/m01-l04/headless-a-headed) navíc vysvětlila, proč testy běží bez okna:
na serveru, který je teď bude spouštět, obvykle žádná obrazovka není.

V [další lekci](#/lekce/m12-l02) přijde code review testů a práce s flaky testy v týmu.
Obojí stojí na tom, že u každé změny je vidět výsledek CI.
:::

:::tester Z manuálního testování už znáš
**Smoke test po nasazení** i **noční regrese** jsou sady, které se pouštějí pravidelně, ať se
něco změnilo nápadně, nebo nenápadně. CI dělá totéž po každé změně a bez člověka. Místo
„chyba se našla při regresi za dva týdny“ se autor dozví o chybě, dokud má změnu v hlavě.

Známé je i to, že co projde na jednom **testovacím prostředí**, na jiném spadne. CI je
další prostředí, jen se pokaždé staví znovu od nuly.
:::

## Co je CI a proč

**Continuous integration** (CI, průběžná integrace) je průběžné slučování a ověřování změn,
jak ji pojmenovala už [M0](#/lekce/m00-l02/proc-rucni-regrese-prestava-stacit). Tým změny často posílá do společného repozitáře
a každá se automaticky sestaví a otestuje. Časté malé změny mají praktický důsledek: když
se něco rozbije, stačí při hledání příčiny projít málo kódu.

**Continuous delivery** nebo **deployment** (CD) na CI navazuje: verze, která prošla, se
automaticky připraví k nasazení, nebo se rovnou nasadí. V kurzu zůstaneme u CI. Je ale dobré
vědět, že E2E testy bývají jednou z bran, kterými verze před nasazením prochází.

Posloupnosti kroků se říká **pipeline**:

```mermaid
flowchart TB
  subgraph P1["Změna"]
    direction LR
    A["git push nebo<br/>pull request"] --> B["GitHub spustí<br/>workflow"]
  end
  subgraph P2["Na čistém stroji"]
    direction LR
    C["stažení kódu<br/>a instalace"] --> D["testy"] --> E["uložení<br/>reportu"]
  end
  subgraph P3["Výsledek"]
    direction LR
    F["zelená nebo červená<br/>u commitu a PR"]
  end
  P1 --> P2
  P2 --> P3
```

Když krok selže, další se ve výchozím nastavení přeskočí a celý běh je červený. Výsledek
nezmizí v terminálu jednoho člověka: vidí ho každý, kdo má přístup k repozitáři.

## Workflow: soubor, který popisuje pipeline

**GitHub Actions** je CI zabudované do GitHubu. Pipeline se popisuje souborem, kterému se
říká **workflow**. Leží ve složce `.github/workflows/` v kořeni repozitáře, má příponu `.yml`
nebo `.yaml` a verzuje se jako každý jiný soubor.

Zápis je ve formátu **YAML**. Stačí pár pravidel:

- `klíč: hodnota` je nastavení,
- odsazení **mezerami** určuje, co pod co patří (tabulátor YAML v odsazení nepřijme),
- pomlčka `-` začíná položku seznamu,
- `#` uvozuje komentář.

Pět pojmů, ze kterých se workflow skládá:

| Pojem | V souboru | Co to je |
|---|---|---|
| událost (*event*) | `on:` | co běh spustí: push, pull request, ruční tlačítko |
| job | `jobs:` | skupina kroků, která běží na jednom stroji |
| runner | `runs-on:` | stroj, na kterém job běží |
| krok (*step*) | `steps:` | jedna položka seznamu; kroky běží po sobě |
| akce nebo příkaz | `uses:` / `run:` | obsah kroku |

Rozdíl mezi posledními dvěma je podstatný. **`run`** spustí příkaz v terminálu runneru, stejný,
jaký píšeš u sebe. **`uses`** použije hotovou **akci** (*action*), tedy
cizí kousek programu pro běžnou práci, například stažení repozitáře. Podobá se to balíčku
z npm: nepíšeš ho, jen řekneš, který a v jaké verzi.

## Workflow projektu krok za krokem

Hotový soubor je v `kurzy/playwright/cviceni/m12/01-playwright.yml`. Na svém místě neběží,
protože GitHub čte jen `.github/workflows/`. Zkopíruješ ho tam ve cvičení.

```yaml
name: Playwright testy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - name: Stažení kódu repozitáře
        uses: actions/checkout@v7

      - name: Instalace Node.js
        uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - name: Instalace závislostí podle package-lock.json
        run: npm ci

      - name: Instalace Chromia včetně systémových knihoven
        run: npx playwright install --with-deps chromium

      - name: Spuštění testů
        # >- spojí následující řádky mezerami do jednoho příkazu
        run: >-
          npx playwright test
          cviceni/m01/ cviceni/m03/ cviceni/m04/ cviceni/m05/ cviceni/m06/
          cviceni/m07/ cviceni/m08/ cviceni/m09/ cviceni/m10/ cviceni/m11/
          --project=chromium --grep-invert "@vizualni" --global-timeout=1200000

      - name: Uložení HTML reportu
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v7
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
```

`name` pojmenovává workflow i jednotlivé kroky. Pod těmito jmény je pak najdeš na GitHubu.

### Kdy: `on`

- **`push`** s `branches: [main]` spustí běh po každém pushi do `main`.
- **`pull_request`** s `branches: [main]` spustí běh u pull requestu, který míří do `main`.
  Proběhne při otevření i po každém dalším pushi do jeho větve.
- **`workflow_dispatch`** přidá na GitHubu tlačítko *Run workflow* pro ruční spuštění.
  Tlačítko se objeví, až je soubor ve výchozí větvi.

Hlavní větev se v projektu kurzu jmenuje `main`. Ověříš to příkazem
`git branch --show-current`.

### Kde: `runs-on`

`ubuntu-latest` je virtuální počítač s Linuxem, který provozuje GitHub. Každý běh dostane
nový. Není na něm tvůj kód, `node_modules`, prohlížeče ani nic z minulého běhu, a proto má
workflow tolik přípravných kroků.

`timeout-minutes: 30` je pojistka proti zaseknutému jobu. Bez ní smí job běžet až 6 hodin.

### Příprava: kód, Node.js, balíčky, prohlížeč

**`actions/checkout`** stáhne na runner obsah repozitáře. Bez tohoto kroku by nebylo co
testovat.

**`actions/setup-node`** připraví Node.js. Do `node-version` patří hlavní verze, kterou máš
u sebe: když `node --version` vypíše `v24.3.0`, je to `24`. Volba `cache: npm` si mezi běhy
pamatuje stažené balíčky. Instalace přesto proběhne vždy.

**`npm ci`** zmínila už [první lekce](#/lekce/m01-l01/package-lock-json-co-se-skutecne-nainstalovalo). Na rozdíl od `npm install`:

- vyžaduje `package-lock.json` a instaluje přesně verze z něj,
- nezapisuje do `package.json` ani do locku,
- případné `node_modules` nejdřív smaže,
- skončí chybou, když `package.json` a lock nejsou v souladu.

CI tak testuje stejné verze balíčků jako ty, ne to, co zrovna vyšlo. Proto lock patří do
Gitu.

**`npx playwright install --with-deps chromium`** stáhne Chromium ve verzi, která patří
k tvému Playwrightu. Přepínač `--with-deps` doinstaluje i systémové knihovny Linuxu, které
prohlížeč potřebuje. Instaluje se jen Chromium, protože workflow spouští jen projekt
`chromium` (přepínač `--project=chromium` níže).

### Testy: co má CI hlídat

CI má spouštět to, co má být zelené. Workflow, které je červené pořád, přestane kdokoli
sledovat, a pak v něm zapadne i skutečná chyba.

Proto v příkazu nestojí celé `cviceni`. Jsou tam i kostry, které záměrně padají, dokud je
nedoplníš, a soubory k pozdějším cvičením. Příkaz místo toho vyjmenovává složky modulů
s testy, které už mají být zelené. Seznam je tvůj: složku
s nedodělaným cvičením z něj odeber a další hotové přidávej, jak kurzem postupuješ:
třeba `cviceni/m13/` a v [M14](#/lekce/m14-l01/projekt-do-ci) testy závěrečného projektu
(`playwright/projekt/`).

Zbytek příkazu:

- `cviceni/m01/` a další jsou filtry cest; lomítko na konci drží filtr na té složce,
- `--project=chromium` spustí jen projekt s nainstalovaným prohlížečem,
- `--grep-invert "@vizualni"` vynechá vizuální testy (probrala je [M11](#/lekce/m11-l02/jiny-system-jine-pixely)): jejich
  referenční snímky vznikly na Windows a na Linuxu nemají protějšek,
- `--global-timeout=1200000` ukončí po 20 minutách samotný Playwright. Ten pak ještě stihne
  zapsat report. Kdyby běh zastavil až `timeout-minutes`, report by nevznikl.

Uvozovky kolem `@vizualni` runner nepotřebuje, ale díky nim stejný příkaz funguje i
v PowerShellu, kde má `@` vlastní význam (na to upozornila [M7](#/lekce/m07-l01/tagy-sady-testu)).

### Report: `upload-artifact` a `!cancelled()`

HTML report vznikne na runneru ve složce `playwright-report/`, stejně jako u tebe. Jenže
runner se po běhu zahodí. **`actions/upload-artifact`** složku uloží na GitHub jako
**artefakt** a `retention-days: 14` ji tam nechá dva týdny.

Rozhodující je řádek `if`. Krok má normálně podmínku `success()`: proběhne, jen když všechno
před ním uspělo. Report ale potřebuješ hlavně tehdy, když testy selhaly.
`!cancelled()` znamená „proběhni po úspěchu i po selhání, jen ne po zrušení běhu“. Zápis do
`${{ }}` je tu nutný, protože vykřičník má v YAML vlastní význam.

:::kapota Verze akcí za zavináčem
`actions/checkout@v7` znamená hlavní verzi 7 akce `checkout`. Opravy v rámci sedmičky se
projeví samy, změny, které by mohly workflow rozbít, přijdou pod novým číslem.

Ověřeno v Releases 27. 12. 2026: nejnovější jsou `checkout` v7.0.1, `setup-node` v7.2.0 a
`upload-artifact` v7.0.2. Ukázka v dokumentaci Playwrightu měla tentýž den starší čísla
(`checkout@v6`, `setup-node@v6`, `upload-artifact@v5`). Návody stárnou rychle, proto se
vyplatí otevřít stránku akce a podívat se.

Stejná ukázka nechává prohlížeče pokaždé stáhnout znovu. Dokumentace jejich ukládání do
cache nedoporučuje, protože obnovení trvá podobně dlouho jako stažení.
:::

## Co se na CI chová jinak

GitHub Actions nastavuje proměnnou prostředí `CI` na `true`. Config projektu se na ni ptá
přes `process.env.CI`. Celý config rozebírá [M11](#/lekce/m11-l01/soubeh-a-chovani-na-ci), tady jsou čtyři volby,
které na CI mění chování:

| Volba | U tebe | Na CI |
|---|---|---|
| `retries` | 0 | 2, selhaný test se opakuje |
| `workers` | polovina logických jader | 1, testy jedou po jednom |
| `forbidOnly` | vypnuté | zapnuté, `test.only` shodí běh |
| `reuseExistingServer` | použije běžící e-shop | vyžaduje volný port a spustí vlastní |

E-shop tedy na runneru nikdo nespouští ručně. Postará se o to `webServer` z configu:
spustí `npm run eshop`, počká na `http://localhost:3000` a po testech ho ukončí.

Na opakování se hodí podívat zblízka. Tady je konec výstupu dvou pokusných testů z místního
běhu na Windows s `CI=1`: jeden spadl vždy, druhý jen napoprvé.

```text
  1 failed
    [chromium] › …\pokus.spec.ts:9:1 › vždy červený
  1 flaky
    [chromium] › …\pokus.spec.ts:3:1 › nadpis domovské stránky
```

*Failed* běh shodí. *Flaky* test (popsala ho [M6](#/lekce/m06-l03/flaky-testy)) ho nechá zelený, takže zelená neznamená,
že je všechno v pořádku.

Další rozdíly nepocházejí z configu, ale ze stroje:

- **Linux rozlišuje velikost písmen.** Import `./Data` u souboru `data.ts` na Windows projde,
  na runneru ne (moduly a cesty popsala [M4](#/lekce/m04-l05/cesta-k-vlastnimu-souboru)).
- **Snímky obrazovky mají v názvu systém.** Test tam hledá `…-chromium-linux.png`.
- **Čistý stroj.** Co máš jen u sebe (necommitnutý soubor, proměnná prostředí), tam není.
- **Nová data.** E-shop startuje s výchozími daty, účty z dřívějších běhů neexistují.
- **Jiná rychlost.** Test závislý na časování se tu může projevit poprvé.

:::zkus Zapomenuté test.only
Do jednoho hotového testu připiš `.only` a spusť soubor s přepínačem, který dělá totéž co
`forbidOnly` na CI, například `npx playwright test cviceni/m06/01 --forbid-only`. Co se
stane? Potom `.only` smaž.

:::odpoved
Žádný test se nespustí a běh skončí chybou, která začíná
`Error: item focused with '.only' is not allowed due to the '--forbid-only' CLI flag` a
uvádí soubor a název testu. Na CI je ve hlášce místo přepínače volba `forbidOnly`
z configu.
:::
:::

:::tip Chování CI na vlastním počítači
`$env:CI="1"` před spuštěním testů zapne všechny čtyři volby; po zkoušce proměnnou smaž
(`Remove-Item Env:CI`). Když na portu 3000 už e-shop běží, třeba díky učebnici, skončí běh
chybou `http://localhost:3000 is already used, make sure that nothing is running on the
port/url or set reuseExistingServer:true in config.webServer.` Bez zastavování čehokoli jde
vyzkoušet zbytek: `--forbid-only --retries=2 --workers=1`.
:::

## Kde najdeš výsledek

1. Na GitHubu otevři v repozitáři záložku **Actions**. Uvidíš seznam běhů se stavem,
   commitem a větví.
2. Klikni na běh a potom na job `test`. **Log je rozdělený po krocích** se stejnými jmény,
   jaká mají ve workflow.
3. V kroku *Spuštění testů* je výstup, který znáš z terminálu: které testy spadly, co se
   očekávalo, co přišlo, a call log (výpis umíš číst z [M8](#/lekce/m08-l01/call-log-denik-toho-co-se-delo)).
4. Na stránce běhu je oddíl **Artifacts** s položkou `playwright-report`. Stáhne se jako ZIP.

Report otevřeš z kořene projektu. Příkazu stačí cesta ke staženému ZIPu, nebo ke složce, do
které ho rozbalíš:

```powershell
npx playwright show-report "$HOME\Downloads\playwright-report.zip"
```

Dvojklik na `index.html` nestačí, report potřebuje webový server a ten mu dá `show-report`.
U selhaných testů v reportu najdeš trace (jak ho číst, ukázala [M8](#/lekce/m08-l02/kde-trace-najit-a-jak-ho-otevrit)). Na runner se podívat
nemůžeš, takže trace je nejlepší svědek toho, co se tam dělo.

:::pozor Report může obsahovat citlivé údaje
Trace a report zachycují, co test dělal: vyplněná hesla, tokeny, obsah stránek. Artefakt si
stáhne každý přihlášený uživatel GitHubu, který má k repozitáři přístup pro čtení,
u veřejného repozitáře tedy prakticky kdokoli. Účty e-shopu jsou veřejné, ve firmě to tak
nebude. Tam hesla patří do **secrets** (*Settings → Secrets and variables → Actions*),
nikdy přímo do souboru, a s reporty se zachází stejně opatrně jako s nimi.
:::

## Větev a pull request

[M1](#/lekce/m01-l03/ctyri-prikazy-na-kazdy-den) nechala práci v `main` a větve odložila na teď. V týmu vzniká změna ve
vedlejší **větvi** (*branch*) a do `main` se dostane přes **pull request** (PR). Ten ukazuje
rozdíl proti `main`, dává místo k review a v záložce *Checks* výsledek workflow.

```mermaid
flowchart TB
  subgraph V["Ve větvi"]
    direction LR
    A["git switch -c test-ci"] --> B["commit a push"]
  end
  subgraph G["Na GitHubu"]
    direction LR
    C["pull request"] --> D["CI a review"] --> E["merge do main"]
  end
  V --> G
```

```powershell
git switch -c test-ci              # vytvoří větev a přepne na ni
git add <upravené soubory>
git commit -m "M12: zkouška pull requestu"
git push -u origin test-ci         # -u spojí větev s protějškem na GitHubu
```

Po pushi nabídne stránka repozitáře ve žlutém pruhu tlačítko **Compare & pull request**.
Zkontroluj, že cílem (*base*) je `main` a zdrojem (*compare*) tvoje větev, a potvrď
**Create pull request**. Tím se spustí workflow.

Když je běh červený, opravu commitni do stejné větve a pushni. PR se aktualizuje a testy
proběhnou znovu. Po zelené dej **Merge pull request**, potvrď a smaž větev na GitHubu. Sloučení
je push do `main`, takže workflow proběhne ještě jednou. Nakonec srovnej počítač:

```powershell
git switch main
git pull
git branch -d test-ci              # smaže lokální větev, která je už sloučená
```

Samotné CI červený pull request sloučit nezakáže. To dělá **ochrana větve** (*branch
protection*), která umí vyžadovat zelené kontroly a schválení. GitHub Free ji nabízí
u veřejných repozitářů, u privátních je potřeba placený plán. Pravidlo „červené neslučuji“
ale platí i bez vynucení.

## Cvičení: CI ve vlastním repozitáři

{{cviceni m12-c01}}

Cvičení je ruční. Pracuj ve svém repozitáři ze šablony, příkazy spouštěj v PowerShellu
v kořeni projektu a nakonec klikni na **Hotovo**.

**1. Ověř výběr na počítači.** Spusť totéž, co bude dělat CI:

```powershell
npx playwright test cviceni/m01/ cviceni/m03/ cviceni/m04/ cviceni/m05/ cviceni/m06/ cviceni/m07/ cviceni/m08/ cviceni/m09/ cviceni/m10/ cviceni/m11/ --project=chromium --grep-invert "@vizualni"
```

Složku, ve které něco padá kvůli nedodělanému cvičení, buď dodělej, nebo z příkazu vyřaď.
Pokračuj, až je výstup celý zelený.

**2. Zkopíruj workflow a uprav ho.**

```powershell
New-Item -ItemType Directory -Force .github\workflows
Copy-Item kurzy\playwright\cviceni\m12\01-playwright.yml .github\workflows\playwright.yml
node --version
git ls-files package-lock.json
```

V kopii uprav seznam složek podle kroku 1 a `node-version` podle své verze. Poslední příkaz
musí vypsat `package-lock.json`; když nevypíše nic, lock není v Gitu a `npm ci` selže.

**3. První běh.** Commitni `.github/workflows/playwright.yml`, pushni do `main` a sleduj běh
v záložce Actions.

**4. Report.** Po dokončení stáhni artefakt a otevři ho přes `npx playwright show-report`.

**5. Červený pull request.** Ve větvi `test-ci` záměrně pokaž v jednom hotovém testu
očekávaný text, commitni, pushni a otevři PR. Najdi v logu očekávanou a skutečnou hodnotu a
v reportu trace. Potom chybu oprav, pushni do stejné větve, počkej na zelenou, PR slouč a
ukliď větev.

**Kontrolní otázky do poznámek:** Který krok trval nejdéle? Proč report z červeného běhu
existuje, i když testy selhaly? Kolik pokusů měl tvůj pokažený test?

:::odpoved
Nejdelší krok se u každého liší, jeho čas je vidět v logu vedle názvu. Report existuje díky
`if: ${{ !cancelled() }}`. Pokažený test měl tři pokusy: první a dvě opakování, protože na
CI platí `retries: 2`.
:::

:::omyly
- **Workflow se vůbec nespustilo.** Soubor není v `.github/workflows/` (tečka na začátku,
  množné číslo), nemá příponu `.yml` nebo `.yaml`, nebo push šel do jiné větve a pull request
  zatím neexistuje.
- **Pull request nemá žádný běh.** Má konflikt s cílovou větví. Dokud ho nevyřešíš, workflow
  pro `pull_request` se nespustí.
- **``npm error `npm ci` can only install packages when your package.json and
  package-lock.json … are in sync``.** Spusť `npm install` a commitni `package.json` i lock.
- **`browserType.launch: Executable doesn't exist at …`** Prohlížeč na runneru chybí: config
  zapíná projekt, který workflow neinstaluje, nebo vypadl krok `playwright install`.
- **`A snapshot doesn't exist at …-chromium-linux.png`** Běží vizuální test. Chybí
  `--grep-invert "@vizualni"`, nebo test nemá tag.
- **`Error: No tests found`** Filtru neodpovídá žádný soubor. Zkontroluj cesty včetně
  velikosti písmen.
- **`Timed out waiting …s for the test suite to run`** Sada nestihla `--global-timeout`.
  Zjisti z reportu, kde se čas ztrácí, a teprve potom limit zvyšuj.
- **Na CI padá test, který u tebe prochází.** Než ho pustíš znovu, otevři trace. Obvyklé
  příčiny jsou časování, data a velikost písmen.
:::

:::shrnuti
- **CI** testuje každou změnu automaticky a výsledek ukáže všem u commitu a pull requestu.
- Workflow je YAML v `.github/workflows/`: `on` říká kdy, `runs-on` kde a `steps` co.
  `uses` použije hotovou akci, `run` spustí příkaz.
- Postup: `checkout`, `setup-node`, `npm ci`, `playwright install --with-deps chromium`,
  testy, upload reportu.
- CI spouští jen to, co má být zelené.
- Bez `if: ${{ !cancelled() }}` se report po selhání neuloží.
- Na CI platí `retries: 2`, jeden worker, `forbidOnly` a vlastní e-shop; stroj je čistý a
  s Linuxem.
- Změna jde přes větev a pull request; do `main` patří až po zelené.
:::

:::zdroje
- Playwright: [Setting up CI](https://playwright.dev/docs/ci-intro) a
  [Continuous Integration](https://playwright.dev/docs/ci) – ukázkové workflow, report a jeho
  otevření, citlivé údaje, workers, globální timeout, cache prohlížečů (stav k prosinci 2026).
- GitHub Actions:
  [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax),
  [Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows),
  [Expressions](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions),
  [Variables](https://docs.github.com/en/actions/reference/workflows-and-actions/variables),
  [Using secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) a
  [Continuous integration](https://docs.github.com/en/actions/get-started/continuous-integration)
  – smysl CI, klíče souboru, čistý runner, limit jobu, spouštěče, `success()` a `cancelled()`,
  proměnná `CI`, kam se ukládají hesla (stav k prosinci 2026).
- GitHub:
  [Creating a pull request](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request),
  [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
  a [Downloading workflow artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
  – otevření PR, ochrana větve, kdo smí stáhnout artefakt (stav k prosinci 2026).
- npm: [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci) – rozdíly proti
  `npm install` (stav k prosinci 2026).
- Akce: [checkout](https://github.com/actions/checkout/releases),
  [setup-node](https://github.com/actions/setup-node) a
  [upload-artifact](https://github.com/actions/upload-artifact) – aktuální hlavní verze,
  cache balíčků a `retention-days` (stav k 27. prosinci 2026).
:::
