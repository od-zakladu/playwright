---
id: m12-cp
typ: checkpoint
nazev: "Checkpoint: CI a týmová praxe"
cas: 50
cil: |
  Ověřit, že rozumíš tomu, co CI s testy dělá a proč se tam chovají jinak, jak se k nim dostane
  změna přes větev a pull request, podle čeho se reviewuje test a jak tým zachází s reporty,
  flaky testy a testovatelností.
otazky:
  - "Projdi svůj workflow krok po kroku. Co přestane fungovat bez každého z kroků? Který by šlo vypustit, aniž by běh zčervenal, a o co by se tím přišlo?"
  - "Od `git switch -c` až po sloučený pull request: které akce spustí běh workflow, které ne a co o tom rozhoduje? Co se stane, když oprava po červeném běhu zůstane jen necommitnutá u tebe?"
  - "Běh je červený. Jak se ze záložky Actions dostaneš až k tomu, co dělala stránka v okamžiku selhání? Proč na to samotný log nestačí a co se stane s reportem, kdyby krok s uploadem neměl `if`?"
  - "Test u tebe týdny prochází a na CI spadne hned napoprvé. Které rozdíly mezi oběma prostředími prověříš a podle čeho poznáš, že jde právě o ten který?"
  - "Proč workflow vyjmenovává složky a nespouští celé `cviceni`? Kde vede hranice mezi rozumným výběrem a schováváním červeného testu?"
  - "Z jednoho běhu (3 selhání, z toho jedno v objednávce, a 2 flaky testy) máš informovat vývojáře, product ownera a management. Co dostane každý z nich a proč ne totéž?"
  - "Ukaž své review souboru `02-review.spec.ts`. Které tři nálezy jsou nejzávažnější, podle jakého rizika je řadíš a které z nich by bez bug módu nejspíš zůstaly bez povšimnutí?"
  - "Proč je zelený test, který nic neověřuje, horší než chybějící test? Jak u konkrétního testu doložíš, že umí zčervenat?"
  - "Co z tvého review by dokázal najít lintr a co ne? Proč `no-floating-promises` potřebuje typy a co by se stalo, kdyby chybějící `await` nikdo nehlídal?"
  - "Kolega chce nestabilní test vyřešit zápisem `test.skip` a zprávou v chatu. Co tomu chybí? Kdy zvolíš `test.fixme` a kdy tag `@karantena` s neblokujícím krokem?"
  - "Co znamená, že `data-testid` je smlouva? Co se stane v týmu, kde o ní vývojáři nevědí, a jak to změníš?"
  - "Které body o automatizaci navrhneš do Definition of Done a co se stane, když tam nebudou? Co k nim potřebuješ od vývojářů a kdy se o tom mluví?"
vzory:
  - |
    Runner je čistý stroj: bez `checkout` není co testovat, bez `setup-node` není zaručená verze Node, bez `npm ci` balíčky a bez `playwright install` prohlížeč. Upload reportu jde vypustit, aniž by běh zčervenal, jen po něm nezůstane report ani trace. `cache: npm` jen šetří stahování.
  - |
    Push do vedlejší větve nic nespustí, otevření pull requestu do `main` ano, stejně jako každý další push do jeho větve; sloučení je push do `main`, takže se běží ještě jednou. Rozhodují spouštěče `on` ve workflow. Necommitnutá oprava na runner vůbec nedorazí.
  - |
    V záložce Actions otevři běh, job a krok s testy, kde je hláška a call log. Potom ze stránky běhu stáhni artefakt s reportem, otevři ho přes `npx playwright show-report` a u selhaného testu trace. Log sám neukáže obsah stránky. Bez podmínky `if: ${{ !cancelled() }}` se upload po selhání přeskočí.
  - |
    Prověř hlavně `CI=true` (retries, jeden worker, `forbidOnly`, vlastní e-shop), Linux (velikost písmen v cestách, jiné snímky), čistý stroj (necommitnutý soubor, chybějící proměnná), nová data a jinou rychlost. Ke každé příčině hledej stopu: hlášku, název snímku s `linux`, štítek flaky v logu.
  - |
    CI spouští to, co má být zelené, protože trvale červený běh nikdo nesleduje; nehotová kostra cvičení do výběru nepatří. Hotový test, který začal padat, se ze seznamu neodstraňuje: vyšetří se a případně jde do karantény, která je vidět.
  - |
    Vývojář dostane selhání s očekávanou a skutečnou hodnotou, trace a commit. Product owner stav klíčových toků, hlavně objednávky. Management odpověď, jestli se dá vydat, jaká jsou rizika a trend. Každý se rozhoduje o něčem jiném, proto nestačí všem poslat odkaz na report.
  - |
    U každého ze tří nálezů ukaž, jaká chyba v aplikaci by kvůli němu prošla bez povšimnutí, a podle toho je seřaď. Dobré review uvádí důvod a návrh opravy a kosmetiku nechává na konec. Které nálezy se bez bug módu neukážou, ověř spuštěním souboru se zapnutými chybami. Hotové review porovnej se vzorovým v `kurzy/playwright/reseni/m12/02-review.md`.
  - |
    Chybějící test je viditelná mezera, zelený test bez ověření dává falešnou jistotu: oblast se považuje za pokrytou a ručně se nekontroluje. Že umí zčervenat, doložíš dočasnou změnou očekávané hodnoty nebo zapnutým bugem.
  - |
    Lintr najde chyby poznatelné z kódu: chybějící `await` a s pluginem pro Playwright i `waitForTimeout`, podmínky v testu, test bez aserce nebo `.skip`. Nepozná, jestli test ověřuje správnou věc a dost přesně, to zůstává na review; své nálezy rozděl podle téhle hranice. Z textu `page.goto('/x')` není vidět, že volání vrací Promise, proto se pravidlo ptá TypeScriptu na typy. Bez `await` test pokračuje dřív, než operace doběhne: může spadnout na matoucí hlášce, padat jen občas, nebo projít, aniž by něco ověřil. Co který nástroj hlásí, si ověř v oddílu [Lint: chybějící await](#/lekce/m12-l02/lint-chybejici-await).
  - |
    Chybí viditelnost, ticket, vlastník, termín a náhradní ověření. `test.fixme` s anotací odkazující na ticket test vůbec nespustí. Tag `@karantena` s `--grep-invert` v hlavním běhu a neblokujícím krokem ho nechá běžet stranou, takže je vidět, jestli padá dál. Když trace ukáže chybu aplikace, patří z toho bug report, ne karanténa.
  - |
    `data-testid` uživatel nevidí a vývojář bez dohody netuší, že na něm něco stojí. Smlouva znamená, že je dohoda zapsaná a změna se buď ohlásí, nebo se test upraví ve stejném pull requestu. Zavedeš ji domluvou s vývojáři, ideálně už při plánování a v review.
  - |
    Například: akceptační kritéria pokrytá tam, kde se to podle rizika vyplatí, review testů, zelené CI, žádný test v karanténě bez ticketu a přístupná jména nebo dohodnuté testid. Od vývojářů potřebuješ testovatelnost, API pro přípravu dat a test ve stejném pull requestu; mluví se o tom už při refinementu. Bez toho se testy odkládají „po releasu“.
---

Modul 12 přesunul testy z jednoho počítače do týmu. **CI** je spouští po změně a výsledek
ukazuje všem. **Review**, srozumitelný **report** a dohoda o **flaky testech** rozhodují, jestli
tým testům rozumí a věří.

## Jak do sebe lekce zapadají

```mermaid
flowchart TB
  A["Změna<br/>ve větvi"] --> B["Pull request"]
  B --> C["CI: workflow<br/>(L1)"]
  B --> D["Code review<br/>(L2)"]
  C --> E{"Zelená?"}
  E -- ne --> F["Report a trace:<br/>test, nebo aplikace?"]
  E -- ano --> G["Merge"]
  D --> G
  F -- "flaky test" --> H["Karanténa<br/>s ticketem (L2)"]
  G -. "1 flaky v logu" .-> H
```

- **[GitHub Actions](#/lekce/m12-l01):** workflow říká, kdy se testy spustí, na jakém stroji a
  v jakých krocích. Runner je čistý, proto se vše instaluje znovu. Report se ukládá jako
  artefakt i po selhání.
- **[Testy v týmu](#/lekce/m12-l02):** review se ptá, jaký bug by test chytil, lint hlídá
  chybějící `await`, flaky test má ticket, vlastníka a termín a automatizace patří do
  Definition of Done.

Na karanténu a review naváže modul o důvěře v testy a závěrečný projekt se přidá do
stejného workflow ([M14](#/lekce/m14-l01/projekt-do-ci)).

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit, co je CI, runner, job a krok a čím se liší `uses` od `run`.
- [ ] Ve workflow projektu poznám, kdy se spustí, které testy spouští a proč právě ty.
- [ ] Umím najít běh na GitHubu, přečíst log, stáhnout report a otevřít z něj trace.
- [ ] Vím, čím se běh na CI liší od běhu na počítači a jaké chyby to může odhalit.
- [ ] Provedu změnu přes větev a pull request a červený běh vyšetřím, nepřeskakuju ho.
- [ ] Umím výsledky testů podat vývojáři, product ownerovi i managementu.
- [ ] Projdu cizí test podle kontrolního seznamu a napíšu komentář se závažností, důvodem a
  návrhem.
- [ ] Vím, co najde `no-floating-promises` a jaké konvence patří do `README.md` sady.
- [ ] Umím flaky test roztřídit, dát do karantény a zase ho z ní vrátit.
- [ ] Vím, co si domluvit s vývojáři a co o automatizaci patří do Definition of Done.
