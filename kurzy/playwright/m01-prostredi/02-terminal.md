---
id: m01-l02
nazev: Terminál bez obav
cas: 60
cil: |
  Po této lekci:
  - víš, co je terminál a shell a k čemu je integrovaný terminál ve VS Code,
  - pohybuješ se po složkách a víš, proč na pracovním adresáři záleží,
  - rozložíš příkaz na program, podpříkaz, argumenty a přepínače,
  - přečteš výstup i chybovou hlášku a poznáš, že příkaz ještě běží,
  - nastavíš proměnnou prostředí a spustíš testy s bugem,
  - najdeš, co spouští `npm run`.
pojmy:
  - pojem: Terminál / shell
    anglicky: terminal / shell
    vysvetleni: |
      **Terminál** je okno pro textovou komunikaci s počítačem. **Shell** je program
      uvnitř, který text čte jako příkazy a spouští je. V kurzu je to **PowerShell**.
  - pojem: Pracovní adresář
    anglicky: working directory
    vysvetleni: |
      Složka, ve které terminál právě „stojí“. Od ní se počítají relativní cesty. Je vidět
      v promptu, vypíše ji `pwd` a změní `cd`.
  - pojem: Relativní cesta
    anglicky: relative path
    vysvetleni: |
      Cesta počítaná od pracovního adresáře, například `kurzy/playwright/ukazky`. `.` je
      aktuální složka, `..` nadřazená. Opakem je absolutní cesta od kořene disku.
  - pojem: Proměnná prostředí
    anglicky: environment variable
    vysvetleni: |
      Pojmenovaná textová hodnota, kterou proces dostane od toho, kdo ho spustil, a předá
      ji dál programům, které sám spustí. V PowerShellu `$env:NAZEV="hodnota"`.
  - pojem: npm skript
    anglicky: npm script
    vysvetleni: |
      Pojmenovaný příkaz v sekci `scripts` souboru `package.json`, spouštěný přes
      `npm run <název>`.
  - pojem: Exit code
    anglicky: exit code
    vysvetleni: |
      Číslo, kterým program po skončení hlásí výsledek: `0` je úspěch, jiné číslo selhání.
      V PowerShellu ho po příkazu vypíše `$LASTEXITCODE`.
kviz:
  - otazka: |
      Terminál stojí ve složce `kurzy\playwright\cviceni`. `npm run eshop` skončí hláškou
      `Missing script: "eshop"`, přestože v kořeni projektu tentýž příkaz funguje. Proč?
    moznosti:
      - text: npm hledá `package.json` jen přímo v aktuální složce, a ve `cviceni` žádný není.
        proc: |
          Ne. npm hledá i ve složkách nad aktuální. Kdyby nenašel žádný `package.json`, hlásil
          by navíc chybějící soubor (`ENOENT`), ne chybějící skript.
      - text: Skript je nedostupný, protože e-shop už na portu 3000 spustila učebnice.
        proc: |
          Ne. Obsazený port se projeví jinak, až po spuštění serveru: `EADDRINUSE`. Tady npm
          server vůbec nespustil.
      - text: npm skripty jdou spouštět jen z terminálu, který se otevřel přímo v kořeni projektu.
        proc: |
          Ne. Nezáleží na tom, kde se terminál otevřel, ale kde právě stojí. Z některých
          podsložek projektu npm kořenový `package.json` najde.
      - text: npm vzal nejbližší `package.json`, ten v `kurzy/playwright`, a v něm skript není.
        spravne: true
        proc: |
          Ano. npm jde od aktuální složky nahoru a zastaví se u prvního nálezu. Řešení je
          vrátit se do kořene projektu: `cd ../../..`.
  - otazka: |
      Prompt ukazuje `...\playwright-kurz\kurzy\playwright\ukazky\basic>`. Který příkaz tě
      dostane do `kurzy\playwright\cviceni`?
    moznosti:
      - text: "`cd ../cviceni`"
        proc: |
          Ne. Jedno `..` vede z `basic` do `ukazky`, takže by to hledalo `ukazky\cviceni`,
          která neexistuje.
      - text: "`cd ../../cviceni`"
        spravne: true
        proc: |
          Ano. První `..` vede do `ukazky`, druhé do `kurzy\playwright` a odtud do `cviceni`.
      - text: "`cd /cviceni`"
        proc: |
          Ne. Lomítko na začátku znamená kořen disku, PowerShell by hledal `C:\cviceni`.
      - text: "`cd cviceni`"
        proc: |
          Ne. Bez `..` se cesta počítá dovnitř aktuální složky, tedy `ukazky\basic\cviceni`.
  - otazka: |
      Po `npx playwright show-report` se vypíše adresa reportu, ale prompt se neobjeví
      a další napsaný příkaz nic nedělá. Co se děje?
    moznosti:
      - text: Server reportu běží a drží terminál, dokud ho neukončíš Ctrl+C.
        spravne: true
        proc: |
          Ano. Prompt se vrátí, až příkaz skončí. Server sám neskončí, čeká na požadavky
          z prohlížeče. Na další práci si otevři druhý terminál.
      - text: Příkaz zamrzl při sestavování reportu a je potřeba restartovat celé VS Code.
        proc: |
          Ne. Vypsaná adresa znamená, že server už běží a report je k prohlédnutí.
      - text: PowerShell čeká na potvrzení, že se má report opravdu otevřít v prohlížeči.
        proc: |
          Ne. Když program čeká na odpověď, napíše otázku. Tady jen oznámil adresu a jak ho
          ukončit.
      - text: Testy ještě běží na pozadí a report se postupně doplňuje o jejich výsledky.
        proc: |
          Ne. `show-report` testy nespouští, jen ukazuje výsledek dřívějšího běhu.
  - otazka: |
      V terminálu nastavíš `$env:ESHOP_BUG="kosik-soucet"`. Stejné testy pak pustíš z panelu
      Testing ve VS Code. Poběží s bugem, pokud je globální přepínač v Bug módu vypnutý?
    moznosti:
      - text: Ano. Proměnná prostředí platí pro všechno, co běží v jednom okně VS Code.
        proc: |
          Ne. Proměnná patří procesu PowerShellu v jednom terminálu. Zbytek VS Code ji nedostane.
      - text: Ano, ale jen do chvíle, než terminál s proměnnou zavřeš nebo ji zrušíš.
        proc: |
          Ne. Zavřením proměnná zanikne, ale ani předtím ji panel Testing neviděl.
      - text: Ne. Panel Testing z tohoto terminálu testy nespouští a proměnnou nezdědí.
        spravne: true
        proc: |
          Ano. Proměnnou dědí jen programy spuštěné z procesu, ve kterém byla nastavena.
          Testy s bugem proto spouštěj ze stejného terminálu.
  - otazka: |
      Kolega nastaví `$env:ESHOP_BUG="nadpis-peklep"`, spustí testy domovské stránky, všechny
      projdou a on usoudí, že nadpis nehlídají. Co je dřív potřeba zkontrolovat?
    moznosti:
      - text: Jestli se bug vůbec zapnul, protože neznámý název e-shop mlčky ignoruje.
        spravne: true
        proc: |
          Ano. V názvu je překlep (`peklep`), takže testy běžely proti zdravému e-shopu.
          Zelená v takovém běhu o schopnostech testů nic neříká.
      - text: Jestli testy nemají příliš dlouhý timeout, který chybu schoval.
        proc: |
          Ne. Delší čekání nezmění text nadpisu. Aserce by na správný text čekala marně
          a selhala by.
      - text: Jestli je ten samý bug zapnutý i globálně v učebnici, jinak se neprojeví.
        proc: |
          Ne. Terminál umí bug zapnout sám pro svůj běh, jak ukazuje oddíl
          [Cesta bugu z terminálu do e-shopu](#/lekce/m01-l02/cesta-bugu-z-terminalu-do-e-shopu) v této lekci. Globální přepínač k tomu potřeba není.
      - text: Jestli se e-shop po nastavení proměnné restartoval.
        proc: |
          Ne. Restart potřeba není. Bug se předává hlavičkou u každého požadavku, e-shop ji
          čte za běhu.
  - otazka: |
      Které části příkazu `npx playwright test cviceni/m01 --headed --workers=1` jsou
      přepínače? (vyber všechny)
    vice: true
    moznosti:
      - text: "`--headed`"
        spravne: true
        proc: Ano, přepínač bez hodnoty. Zapíná běh s viditelným oknem prohlížeče.
      - text: "`test`"
        proc: Ne, to je podpříkaz. Říká, co má program `playwright` udělat.
      - text: "`--workers=1`"
        spravne: true
        proc: Ano, přepínač s hodnotou. Testy poběží v jednom procesu, jeden po druhém.
      - text: "`cviceni/m01`"
        proc: Ne, to je poziční argument, filtr na to, které testovací soubory spustit.
cviceni:
  - id: m01-c02
    nazev: Série úkolů v terminálu
    overeni: rucni
---

{{grafika m01-l02-kresba | Terminál čeká na tvůj příkaz. Místo zazvonění napiš `pwd`, stiskni Enter a vypíše se složka, ve které jsi.}}

V [M0](#/lekce/m00-l01/ucebnice-a-aplikace-pod-testem) stačil k učebnici jeden příkaz a
[minulá lekce](#/lekce/m01-l01) jich pár přidala, aniž by rozebírala, jak terminál funguje.
Teď to doženeme: kde v něm jsi, z čeho se skládá příkaz a jak číst odpověď. Na konci
spustíš testy proti rozbitému e-shopu přímo z terminálu.

:::proc
Testy mají běžet i tam, kde u obrazovky nikdo nesedí, například na CI serveru po každé
změně kódu (to nastavíš v [M12](#/lekce/m12-l01/co-je-ci-a-proc)). Tam se nekliká, spouští se příkazy. Příkaz je navíc
přesný zápis akce: dá se poslat kolegovi, uložit do dokumentace nebo do souboru projektu a
pokaždé znamená totéž.

Na této lekci stojí [Git](#/lekce/m01-l03), [první běh testů](#/lekce/m01-l04), Codegen
v M3 i nastavení přes proměnné prostředí v [M11](#/lekce/m11-l01/promenne-prostredi).
:::

:::tester Z manuálního testování znáš
**Kroky k reprodukci** v bug reportu. Dobré kroky jsou jednoznačné a kdokoli je zopakuje.
Příkaz v terminálu je krok, u kterého není co vykládat jinak.

A **testovací prostředí**: stejná aplikace se chová jinak na TEST a na STAGE podle svého
nastavení. Proměnná prostředí je jeden ze způsobů, jak programu takové nastavení předat.
:::

## Terminál a shell

Dva pojmy, které se často slévají:

- **Terminál** je okno: zobrazuje text a předává dál, co napíšeš.
- **Shell** je program uvnitř, který ten text čte jako příkazy a spouští je. Na Windows
  je to nejčastěji **PowerShell**, na Linuxu a macOS třeba `bash` nebo `zsh`.

Kurz používá **integrovaný terminál ve VS Code**. Otevřeš ho klávesami
<kbd>Ctrl</kbd>+<kbd>`</kbd>. Začíná v kořeni otevřené složky a na Windows v něm ve
výchozím nastavení běží PowerShell (stav k prosinci 2026).

Shell dává najevo, že čeká, **promptem**:

```text
PS C:\Users\tester\playwright-kurz>
```

`PS` znamená PowerShell, následuje pracovní adresář a `>`. Cesta u tebe bude jiná. Když
se prompt objeví znovu, předchozí příkaz skončil. Do bloků kódu v lekcích se prompt nepíše
a text za `#` je komentář, který PowerShell ignoruje.

## Pracovní adresář a cesty

**Pracovní adresář** (*working directory*) je složka, ve které terminál právě stojí.
Podobá se otevřené složce v Průzkumníku: „otevři `package.json`“ dává smysl jen tehdy,
když je jasné, *ve které* složce.

```powershell
pwd                    # kde jsem
ls                     # co tu je
cd kurzy/playwright    # o dvě úrovně dolů
cd ..                  # o úroveň výš
cd ..                  # a ještě jednou, zpátky v kořeni
mkdir pokus            # nová prázdná složka
Remove-Item pokus      # a zase ji smaž
cls                    # vyčistí obrazovku
```

`pwd`, `ls` a `cd` jsou v PowerShellu zkratky (*aliasy*) za `Get-Location`,
`Get-ChildItem` a `Set-Location`. V návodech uvidíš obojí.

V kořeni projektu ukáže `ls` zhruba tohle (zkráceno, bez data a velikosti). Řádek
začínající `d` je složka:

```text
Mode        Name
----        ----
d-----      engine
d-----      kurzy
d-----      node_modules
-a----      hub.yaml
-a----      package.json
-a----      playwright.config.ts
```

### Absolutní a relativní cesty

- **Absolutní cesta** začíná od kořene disku a platí odkudkoli:
  `C:\Users\tester\playwright-kurz\kurzy\playwright`.
- **Relativní cesta** se počítá od pracovního adresáře. Z kořene projektu vede na totéž
  místo `kurzy\playwright`.
- **`.`** je aktuální složka a **`..`** nadřazená. Z `kurzy\playwright\cviceni` tedy vede
  `..\ukazky` do `kurzy\playwright\ukazky`.

Windows oddělují složky zpětným lomítkem `\`, Linux a webové adresy běžným `/`. Příkazy
PowerShellu berou obojí. Jiné programy nemusí, a Playwright je jeden z nich. V kurzu se
proto píše `/`.

### Tab, šipky a Ctrl+C

- **<kbd>Tab</kbd>** doplní název. Napiš `cd ku`, stiskni Tab a na řádku bude `cd .\kurzy`.
  Další Tab projde další shody. Ubude psaní i překlepů.
- **Šipka nahoru a dolů** listuje historií. Stejný test spustíš znovu šipkou nahoru
  a Enterem.
- **<kbd>Ctrl</kbd>+<kbd>C</kbd>** pošle běžícímu programu signál k přerušení. Program,
  který ho sám neobslouží, se tím ukončí. Pokud je v terminálu označený text, tatáž
  zkratka ho jen zkopíruje.

### Proč na pracovním adresáři záleží

Programy podle pracovního adresáře hledají svoje soubory. Dva příklady z tohoto projektu.

**npm** hledá `package.json` od aktuální složky nahoru a vezme první, který najde. Ve
složce `kurzy/playwright/` jeden takový leží, ale žádné skripty v něm nejsou. Kdekoli
v této větvi proto `npm run eshop` skončí takto:

```text
npm error Missing script: "eshop"
```

**Playwright** hledá `playwright.config.ts` jen v pracovním adresáři. Ve složce
`kurzy/playwright` spusť `npx playwright test ukazky/examples/priklad-prihlaseni.spec.ts`
a všech šest testů spadne:

```text
✘  1 ukazky\examples\priklad-prihlaseni.spec.ts:23:1 › úspěšné přihlášení (87ms)
    Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
```

Test otevírá adresu `/login.html`. Začátek `http://localhost:3000` doplňuje konfigurace,
a ta se nenačetla. Stopa ve výstupu: v řádku chybí `[chromium]`. Z kořene projektu projde
všech šest.

**Pravidlo pro celý kurz: příkazy spouštěj z kořene projektu**, tedy ze složky
s `playwright.config.ts`.

:::zkus Tam a zpátky
Z kořene projektu se pomocí `cd` a Tab dostaň do `kurzy\playwright\ukazky\basic`, vypiš
obsah a vrať se jediným příkazem. Kolik `..` potřebuješ?

:::odpoved
Čtyři: `cd ../../../..` (z `basic` přes `ukazky`, `playwright` a `kurzy`). Funguje také
absolutní cesta ke kořeni.
:::
:::

## Anatomie příkazu

```powershell
npx playwright test ukazky/basic/01-prvni-test.spec.ts --headed --workers=1
```

| Část | Druh | Význam |
|---|---|---|
| `npx` | **program** | co shell spustí |
| `playwright` | argument pro `npx` | který program z balíčků projektu to má být ([M1](#/lekce/m01-l01/npx-spusteni-programu-z-balicku)) |
| `test` | **podpříkaz** | co má Playwright dělat (jiné jsou třeba `show-report` nebo `codegen`) |
| `ukazky/basic/01-prvni-test.spec.ts` | **poziční argument** | které testy, nemá jméno, poznává se podle místa |
| `--headed` | **přepínač** | zapne viditelné okno prohlížeče |
| `--workers=1` | **přepínač s hodnotou** | kolik testovacích procesů poběží najednou |

Přepínače začínají `--`, krátké tvary jednou pomlčkou (`-g` je totéž co `--grep`). Co
program ve tvé verzi umí, vypíše `--help`:

```powershell
npx playwright test --help
```

:::kapota Poziční argument je filtr, ne cesta
Cesta `ukazky/basic/...` z kořene projektu ve skutečnosti neexistuje, soubor leží pod
`kurzy/playwright/`. Přesto to funguje: Playwright bere argument jako **regulární výraz**
(vzor textu) a porovná ho s celou cestou každého testovacího souboru. Proto
`npx playwright test cviceni/m01` spustí celou složku a `npx playwright test prvni-test`
každý soubor, který má v cestě `prvni-test`. Zpětné lomítko má v regulárním výrazu
zvláštní význam, takže s ním filtr nic nenajde.
:::

## Čtení výstupu a chyb

Program, který skončí, vrátí **exit code**: `0` znamená úspěch, jiné číslo selhání.
PowerShell si ho pamatuje v proměnné `$LASTEXITCODE`:

```powershell
npx playwright test ukazky/basic/01-prvni-test.spec.ts
$LASTEXITCODE     # 0 = všechny testy prošly, 1 = některý selhal
```

Výpis čte člověk, exit code čtou hlavně nástroje, které spouštějí testy bez člověka.

Chybová hláška vypadá hrozivě, ale má strukturu:

1. Najdi první řádek s `error` nebo `Error`. Říká, *co* se stalo.
2. Hledej konkrétní jméno: soubor, cestu, příkaz, skript. Tam bývá *kde*.
3. Cesty k logům a dlouhý výpis volání (*stack*) napoprvé přeskoč.

```text
npm error Missing script: "kurs"
npm error
npm error Did you mean this?
npm error   npm run kurz # run the "kurz" package script
```

Překlep, a npm rovnou napoví.

```text
cd : Cannot find path 'C:\Users\tester\playwright-kurz\kurzy\playwrigh' because it does
not exist.
```

Složka neexistuje. Tab by překlep nepustil.

```text
npxx : The term 'npxx' is not recognized as the name of a cmdlet, function, script file,
or operable program.
```

PowerShell takový program nezná: buď překlep, nebo program není nainstalovaný.

### Když „to nic nedělá“

Některé příkazy po spuštění neskončí. Nejsou zaseknuté, **běží jako server**:
`npm run kurz` (učebnice a e-shop), `npm run eshop` (jen e-shop) a
`npx playwright show-report` (HTML report).

```text
  Serving HTML report at http://localhost:9323. Press Ctrl+C to quit.
```

Dokud server nezastavíš, prompt se nevrátí. Na další práci otevři **druhý terminál**:
tlačítkem **+** v panelu terminálu, nebo <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>`</kbd>.

Dva servery nemohou poslouchat na stejném **portu** (čísle, které je odlišuje). Když
učebnice běží, e-shop na portu 3000 už někdo obsluhuje a `npm run eshop` skončí:

```text
Error: listen EADDRINUSE: address already in use :::3000
```

Nic se nerozbilo. Běžící e-shop funguje dál, jen druhý se nemá kam připojit.

## Proměnné prostředí

Každý spuštěný program (*proces*) dostane od toho, kdo ho spustil, sadu pojmenovaných
textových hodnot: **proměnné prostředí** (*environment variables*). Programům, které sám
spustí, je předá dál. Nastavení se tak do programu dostane bez úpravy kódu. Proto také
dřív otevřený terminál nevidí změny, které udělala pozdější instalace: svoji sadu dostal
při spuštění.

```powershell
$env:ESHOP_BUG="nadpis-preklep"   # nastavit
$env:ESHOP_BUG                    # vypsat
Remove-Item Env:ESHOP_BUG         # zrušit
```

### Cesta bugu z terminálu do e-shopu

Bug mód a jeho globální přepínač představila [M0](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci). Z terminálu
jde bug zapnout i jen pro jeden běh, proměnnou `ESHOP_BUG`. Tady je ta druhá cesta zblízka. Středník odděluje dva příkazy na
jednom řádku:

```powershell
$env:ESHOP_BUG="nadpis-preklep"; npx playwright test ukazky/basic/01-prvni-test.spec.ts
```

```mermaid
flowchart TB
  subgraph T["V terminálu"]
    direction LR
    PS["PowerShell<br/>nastaví ESHOP_BUG"] -->|"dědí"| NPX["npx"]
    NPX -->|"dědí"| PW["Playwright Test"]
  end
  subgraph W["Cesta k e-shopu"]
    direction LR
    CFG["playwright.config.ts"] -->|"hlavička x-eshop-bug"| BR["Prohlížeč"]
    BR -->|"požadavek"| ES["E-shop<br/>předvede bug"]
  end
  T -->|"config čte proměnnou"| W
```

Prostřední krok najdeš v `playwright.config.ts`:

```ts
const bug = process.env.ESHOP_BUG; // tak čte proměnné program v Node.js
// ...
extraHTTPHeaders: bug ? { 'x-eshop-bug': bug } : undefined,
```

Ze zapnuté proměnné se stane HTTP hlavička u každého požadavku testu
(hlavičky vysvětlí [M2](#/lekce/m02-l03/hlavicky)). Bug proto vidí jen tento běh, ne tvoje ruční
klikání v prohlížeči. Hlavička má přednost před globálním přepínačem.

Výsledek je vidět hned: ze stejných osmi testů dva spadnou, protože nenajdou nadpis
`Vítejte v QA E-Shopu`, a `$LASTEXITCODE` je `1`.

**Proměnná platí v tomto terminálu, dokud ji nezrušíš nebo terminál nezavřeš.** Jiný
terminál ani panel Testing ji nevidí. Stejně config pozná, že běží na CI: čte
`process.env.CI`.

:::kapota Co dělá ověření cvičení
Učebnice při ověření spustí Playwright jako podproces a `ESHOP_BUG` mu nastaví sama: pro
kontrolní běh název bugu, pro běh na zdravém e-shopu hodnotu `zadny`. Takový bug e-shop
nezná, takže zůstane zdravý i při zapnutém globálním přepínači.
:::

## npm skripty

V `package.json` z [minulé lekce](#/lekce/m01-l01/package-json-co-projekt-chce) je sekce `scripts`. Každý řádek dává
delšímu příkazu jméno:

```json
"scripts": {
  "kurz": "node engine/server.mjs",
  "eshop": "node kurzy/playwright/eshop/server.js",
  "test:ukazky": "playwright test kurzy/playwright/ukazky",
  "test:cviceni": "playwright test kurzy/playwright/cviceni",
  "report": "playwright show-report"
}
```

*(Výběr. Celý seznam vypíše `npm run` bez dalšího slova.)*

`npm run eshop` tedy spustí `node kurzy/playwright/eshop/server.js`, a zkratka přitom
přináší tři věci:

- **Dokumentaci.** Kdo otevře `package.json`, vidí, jak se projekt spouští.
- **Stejný výchozí adresář.** Skript se spustí ve složce, kde leží nalezený
  `package.json`, ať stojíš kdekoli pod ní. Proto záleží na tom, který soubor npm najde.
- **Programy z `node_modules`.** Ve skriptu stačí `playwright` bez `npx`: npm přidá
  `node_modules\.bin` do `PATH`, seznamu složek, kde se hledají programy.

Vlastní přepínače pro skript odděl `--`, aby je npm nevzal za své:

```powershell
npm run test:ukazky -- --headed
```

## Cvičení: série úkolů v terminálu

Cvičení je ruční. Učebnici nech běžet a otevři si **nový terminál**. Výsledky
a odpovědi si zapiš do poznámek, pak klikni na **Hotovo**.

{{cviceni m01-c02}}

1. **Kde jsem.** Spusť `pwd` a `ls`. Podle čeho poznáš kořen projektu?
2. **Pohyb.** Přes `cd` a Tab dojdi do `kurzy\playwright\cviceni` a zpět.
3. **Skripty.** Spusť `npm run` a najdi skript pro samotný e-shop.
4. **Obsazený port.** Spusť `npm run eshop` a přečti první řádek s `Error`.
5. **Vlastní server a Ctrl+C.** Spusť `$env:PORT="3100"; npm run eshop`. Otevři
   `http://localhost:3100`, v terminálu stiskni Ctrl+C a stránku obnov. Nakonec
   `Remove-Item Env:PORT`.
6. **Testy zdravě.** Spusť `npx playwright test ukazky/basic/01-prvni-test.spec.ts`, pak
   `$LASTEXITCODE`.
7. **Testy s bugem.** Nastav `$env:ESHOP_BUG="nadpis-preklep"`, spusť totéž a porovnej.
8. **Úklid.** `Remove-Item Env:ESHOP_BUG`, ověř, že `$env:ESHOP_BUG` nic nevypíše,
   a spusť testy znovu.
9. **Report.** Spusť `npx playwright show-report`, prohlédni si report a ukonči ho.

**Kontrolní otázky:** Proč v kroku 7 spadly jen některé testy? Co by se stalo, kdyby po
kroku 5 zůstala proměnná `PORT` nastavená a spustil se e-shop znovu?

:::odpoved
V kroku 7 spadnou dva testy z osmi: jen ty, které hledají nadpis domovské stránky. Bug
`nadpis-preklep` nic jiného nemění. Po kroku 8 zase projde všech osm.

Se zapomenutou `PORT` by e-shop z tohoto terminálu naběhl na portu 3100, zatímco testy
a učebnice ho čekají na 3000.
:::

:::omyly
- **`Error: No tests found.`** u souboru, který existuje. Nejčastěji zpětná lomítka: Tab
  doplní `.\kurzy\playwright\...` a výstup testů je ukazuje také. Ve filtru pro Playwright
  je přepiš na `/` a úvodní `.\` smaž.
- **`$env:ESHOP_BUG=nadpis-preklep` bez uvozovek** skončí hláškou
  `The term 'nadpis-preklep' is not recognized...`. PowerShell bere holé slovo jako příkaz.
- **Zápis z návodu pro Linux** (`ESHOP_BUG=x npx ...`) PowerShell nezná a skončí stejnou
  hláškou. Použij `$env:`.
- **Zapomenutý bug.** Testy, které mají projít, padají: vypiš `$env:ESHOP_BUG`
  a zkontroluj i globální přepínač na stránce [Bug mód](#/bugy).
- **Překlep v názvu bugu.** Nic ho neohlásí a testy běží proti zdravé aplikaci. Názvy
  kopíruj ze stránky Bug mód.
- **Ctrl+C v terminálu s učebnicí** ji ukončí a stránka přestane odpovídat. Nic se
  neztratí, spusť znovu `npm run kurz`.
:::

:::shrnuti
- Terminál je okno, shell (PowerShell) spouští příkazy. Prompt zpátky znamená, že příkaz
  skončil.
- `pwd`, `ls`, `cd`, `cd ..`, `mkdir`, `cls`; Tab doplní, šipka nahoru opakuje, Ctrl+C
  přeruší běžící program.
- Příkazy spouštěj z kořene projektu. Cesty pro Playwright piš s `/`.
- Příkaz = program + podpříkaz + poziční argumenty + přepínače. Nápověda: `--help`.
- Exit code `0` je úspěch, najdeš ho v `$LASTEXITCODE`.
- Bug pro jeden běh: `$env:ESHOP_BUG="..."`, po použití `Remove-Item Env:ESHOP_BUG`.
- `npm run` bez dalšího slova vypíše skripty projektu.
:::

:::zdroje
- Microsoft Learn:
  [Path syntax](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_path_syntax?view=powershell-5.1),
  [Using aliases](https://learn.microsoft.com/en-us/powershell/scripting/learn/shell/using-aliases?view=powershell-5.1),
  [PSReadLine functions](https://learn.microsoft.com/en-us/powershell/module/psreadline/about/about_psreadline_functions?view=powershell-5.1)
  a [HandlerRoutine](https://learn.microsoft.com/en-us/windows/console/handlerroutine)
  – pracovní umístění a relativní cesty, aliasy `cd`, `ls`, `pwd`, klávesy Tab a šipky,
  signál po Ctrl+C a jeho výchozí obsluha (stav k prosinci 2026).
- Microsoft Learn:
  [Environment variables](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_environment_variables?view=powershell-5.1)
  a [Automatic variables](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables?view=powershell-5.1)
  – dědění a platnost proměnných prostředí, `$LASTEXITCODE` (stav k prosinci 2026).
- npm Docs: [npm run](https://docs.npmjs.com/cli/v11/commands/npm-run/) a
  [Folders](https://docs.npmjs.com/cli/v11/configuring-npm/folders) – skripty, `PATH`, `--`
  a hledání `package.json` (stav k prosinci 2026).
- Visual Studio Code: [Terminal basics](https://code.visualstudio.com/docs/terminal/basics)
  a [Terminal profiles](https://code.visualstudio.com/docs/terminal/profiles) – integrovaný
  terminál, klávesové zkratky a výchozí PowerShell na Windows (stav k prosinci 2026).
- [Playwright: Command line](https://playwright.dev/docs/test-cli) – přepínače, poziční
  argument jako regulární výraz a umístění konfigurace (stav k prosinci 2026).
:::
