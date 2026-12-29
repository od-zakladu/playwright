---
id: m14-l02
nazev: Odevzdání a co dál
cas: 60
cil: |
  Po této lekci:
  - ohodnotíš projekt po jednotlivých akceptačních kritériích a ke každému máš důkaz,
  - máš připravenou obhajobu projektu před team leadem,
  - víš, co zkontrolovat před zveřejněním repozitáře a co napsat do README,
  - odpovíš na časté otázky o automatizaci a víš, ke které lekci se vrátit,
  - navrhneš malý pilot automatizace v práci a vybereš si, kam pokračovat.
pojmy:
  - pojem: Portfolio projekt
    anglicky: portfolio project
    vysvetleni: |
      Projekt, na kterém ukazuješ, co umíš: repozitář s README, ze kterého je poznat, co je
      tvoje práce, jak se projekt spouští a co testy pokrývají. Může být veřejný, nebo ho
      ukážeš na sdílené obrazovce.
kviz:
  - otazka: |
      Všechny karty m14-c01 až c15 jsou zelené, ale `npx playwright test projekt --repeat-each=3`
      občas shodí test košíku. Jak to zapíšeš do sebehodnocení před obhajobou?
    moznosti:
      - text: AC6 je splněné. Karty jsou zelené a opakovaný běh je jen přísnější kontrola nad rámec učebnice.
        proc: |
          Opakovaný běh je přímo ve znění AC6. Karty učebnice ho nedělají, takže o něm nic
          neříkají.
      - text: AC6 zatím splněné není. Uvedu test, co ukazuje trace, pravděpodobnou příčinu a další krok.
        spravne: true
        proc: |
          Ano. Kritérium má odpověď ano, nebo ne. Nález s diagnózou a plánem je pro toho, kdo
          rozhoduje o nasazení sady, použitelná informace
          (týmovou praxi popsala [M12](#/lekce/m12-l02)).
      - text: AC6 bude splněné, když do configu přidám `retries` s hodnotou 3, protože pak běh projde.
        proc: |
          Opakování po selhání nestabilitu jen schová do štítku flaky. Příčina zůstane
          (to vysvětlila [M6](#/lekce/m06-l03/proc-retries-nejsou-reseni)).
      - text: AC6 nechám bez hodnocení. Občasné selhání jednoho testu nejde doložit ani vyvrátit.
        proc: |
          Doložit jde: příkaz, výstup a trace selhání. Prázdný řádek v sebehodnocení vypadá
          jako zamlčený problém.
  - otazka: |
      V práci dostaneš šest týdnů na pilot automatizace. Které testy zařadíš jako první?
    moznosti:
      - text: Konfigurátor s dvěma sty kombinacemi, protože ručně bolí nejvíc a přínos by byl největší.
        proc: |
          Složitý scénář pilot zdrží a dlouho není co ukázat. Na data-driven řadu dojde, až
          poběží základ.
      - text: Novou funkci, kterou tým právě dokončuje, aby testy od začátku odpovídaly aktuálnímu stavu.
        proc: |
          Rozhraní se ještě mění, takže údržba sní přínos
          (to popsala [M0](#/lekce/m00-l02/kdy-se-to-vyplati)).
      - text: Pár kritických, stabilních a často opakovaných cest, které poběží v CI už během pilotu.
        spravne: true
        proc: |
          Ano. Malý rozsah se dá za pilot dotáhnout, ověří prostředí, data i CI a je na čem
          změřit přínos.
      - text: Všechny manuální test casy z nástroje, převedené jeden po druhém ve stejném pořadí.
        proc: |
          Ne každý test case se vyplatí automatizovat a doslovný převod přenese i zbytečné
          kroky (to učila [M7](#/lekce/m07-l01/co-automatizovat-jako-prvni)).
  - otazka: |
      Repozitář s projektem chceš přepnout z privátního na veřejný. Jsou v něm i učebnice
      a e-shop ze šablony. Co uděláš před přepnutím?
    moznosti:
      - text: Ověřím, co smím zveřejnit, a projdu historii commitů i záznamy běhů v Actions.
        spravne: true
        proc: |
          Ano. Učebnice a e-shop nejsou tvoje práce a po přepnutí je vidět celý kód včetně
          historie a záznamů z Actions.
      - text: Smažu složku s e-shopem novým commitem, takže se ke zveřejněnému repozitáři nedostane.
        proc: |
          Smazání v novém commitu starší verze neodstraní, zůstávají v historii
          (vysvětlila to [M1](#/lekce/m01-l03/commit-a-commit-zprava)). Sada by navíc přestala jít spustit.
      - text: Nic dalšího. Osobní soubor `postup.json` je v `.gitignore`, takže citlivé nic neodejde.
        proc: |
          `.gitignore` neřeší, komu patří obsah, a neplatí zpětně na soubory, které už někdy
          byly commitnuté.
      - text: Vypnu GitHub Actions, protože tím se starší záznamy běhů pro návštěvníky skryjí.
        proc: |
          Dokumentace u vypnutí popisuje, že se workflow přestanou spouštět. Smazání záznamů je
          samostatný krok u každého běhu, takže na vypnutí se jako na skrytí spoléhat nedá. Navíc
          by přestaly vznikat běhy, kterými sadu v portfoliu dokládáš.
  - otazka: Která formulace o projektu do životopisu dá tazateli nejvíc, o co se opřít?
    moznosti:
      - text: "„Pokročilá znalost Playwrightu, TypeScriptu, POM, fixtures, API testování, CI/CD a dalších moderních nástrojů.“"
        proc: |
          Výčet slov bez rozsahu a výsledku. Nejde z něj poznat, co z toho někde běží.
      - text: "„Stoprocentní pokrytí e-shopu automatickými testy, které zaručí každý release bez chyb.“"
        proc: |
          Takové tvrzení nejde doložit a zkušený tazatel se hned zeptá, sto procent čeho.
      - text: "„Absolvovaný kurz automatizace testování v Playwrightu o patnácti modulech včetně závěrečného projektu.“"
        proc: |
          Patří do vzdělání. O tom, co sada dělá a kde se na ni podívat, neříká nic.
      - text: "„Regresní sada pro cvičný e-shop (Playwright, TypeScript): UI a API testy, běh v CI, odkaz.“"
        spravne: true
        proc: |
          Ano. Říká, co vzniklo, proti čemu, čím a kde se to dá zkontrolovat. Slovo „cvičný“
          drží popis u pravdy.
  - otazka: |
      Na pohovoru zazní: „Sada je zelená. Jak víte, že vůbec něco hlídá?“ Která odpověď to
      doloží?
    moznosti:
      - text: Běží v CI při každém pull requestu a za poslední týdny neměla jediné selhání.
        proc: |
          Stejně by vypadala sada bez asercí. Dlouhá řada zelených běhů schopnost najít chybu
          nedokazuje.
      - text: Zapnu v aplikaci konkrétní chybu a ukážu test, který zčervená, i co přitom hlásí.
        spravne: true
        proc: |
          Ano. Test, který na rozbité aplikaci zčervená, prokazatelně něco hlídá
          (to ukázala [M13](#/lekce/m13-l02/bug-mod-jako-rucni-mutacni-testovani)).
      - text: Prošla code review a kontrolní seznam, takže v ní nejsou žádné známé anti-patterny.
        proc: |
          Review hledá slabá místa, ale samo žádnou chybu nevyrobí. Bez pokusu nevíš, jestli
          aserce něco zachytí.
      - text: Má desítky testů a každá stránka e-shopu se v nich aspoň jednou otevře.
        proc: |
          Otevření stránky není ověření. Test může projít všude a neporovnat jedinou hodnotu
          (jak ukázala [M0](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci)).
cviceni:
  - id: m14-c16
    nazev: Sebehodnocení, README a příprava obhajoby
    overeni: rucni
---

{{grafika m14-l02-kresba | Za cílovou páskou cesta pokračuje. Po obhajobě projektu si podle potřeb své aplikace vyber, co se chceš naučit dál.}}

Sada z QA-142 stojí, nebo k tomu chybí málo. Poslední lekce se věnuje tomu, co přijde po
posledním testu: sadu zhodnotit, obhájit, ukázat cizímu člověku a přenést zkušenost do práce.

:::proc
Napsat sadu a **doložit**, co umí, jsou dvě různé práce. Kdo rozhoduje, jestli sadě bude
věřit, potřebuje vidět důkazy a znát její slabá místa. Na to míří sebehodnocení a obhajoba.
Portfolio a otázky k pohovoru dávají stejné důkazy do podoby pro někoho, kdo kurz neviděl,
a pilot je dostává do tvé práce.

Lekce stojí na [zadání projektu](#/lekce/m14-l01) a na celém kurzu. Tabulka otázek níže
slouží i jako rejstřík k opakování.
:::

:::tester
Sebehodnocení je **retrospektiva** a **test summary report** v jednom: co prošlo, co ne,
jaká rizika zůstávají a co příště jinak. Obhajoba je **demo na sprint review** před team
leadem a PO. Otázky „proč takhle“ a „co když“ znáš z oponentury testovacího plánu.
:::

## Sebehodnocení podle akceptačních kritérií

Rubrika je postavená na kritériích z QA-142, se stejnými čísly jako v
[zadání](#/lekce/m14-l01). U každého řádku rozhodni **splněno**, nebo **nesplněno**, a připiš
důkaz: příkaz, soubor nebo odkaz na běh. „Skoro splněno“ je nesplněno s poznámkou, co chybí.

| AC | Kritérium | Čím to doložíš | Silnější řešení navíc |
|---|---|---|---|
| AC1 | na zdravém e-shopu projdou všechny testy v `projekt/` | výstup `npx playwright test projekt`; každý přeskočený test má důvod a ticket | totéž v čerstvém klonu |
| AC2 | sada chytí 10 známých a 3 skryté chyby | karty m14-c01 až c10 a c13 až c15 | u každé chyby víš, který test ji chytá záměrně a co hlásí |
| AC3 | sada přežije obě změny typu *stabilita* | karty m14-c11 a c12 | umíš ukázat, čím to je: čekání v asercích, lokátory bez tříd |
| AC4 | Page Object Model a fixtures | `pages/`, `fixtures.ts`, fixture pro přihlášeného uživatele | test se čte jako test case a Page Object nenese logiku testu |
| AC5 | žádný `waitForTimeout`, `page.$`, CSS třída v lokátoru, `if` ani `try` kolem asercí | hledání ve složce a projití nálezů | část z toho hlídá i lintr (popsala ho [M12](#/lekce/m12-l02/lint-chybejici-await)) |
| AC6 | testy projdou v libovolném pořadí, paralelně a opakovaně | `npx playwright test projekt --repeat-each=3` a review závislostí | čisté i `--repeat-each=10` |
| AC7 | data-driven testy pro varianty téhož chování | tabulky vstupů u vyhledávání, validací a negativního přihlášení | hodnoty vybrané podle hranic a tříd ekvivalence (vysvětlila je [M7](#/lekce/m07-l03/hodnoty-z-tabulky-do-kodu)) |
| AC8 | API testy produktů a aspoň jeden hybridní test | soubory s testy a jedna věta, proč tady API | stav přes API všude, kde UI není předmětem testu |
| AC9 | názvy popisují chování, tagy `@smoke` a `@regrese` | `--grep "@smoke"` vybere 5 až 10 testů | výpis z `--list` dává smysl i bez kódu |
| AC10 | CI spouští projekt a je zelené | běh v Actions se složkou `playwright/projekt/` ve workflow | z artefaktu s reportem umíš vyšetřit selhání |
| AC11 | README má sekci *Řešení* | plán, struktura, spuštění, pokrytí bugů, omezení | někdo cizí podle ní sadu spustí |

Splněná tabulka ještě neznamená dobré testy. Projdi proto tři věci, které kritéria hlídají jen
zčásti:

- **Aserce:** porovnávají přesné hodnoty tam, kde na nich záleží (částka, počet, hláška,
  stav přihlášení)?
- **Priority:** odpovídá pořadí v plánu riziku, nebo tomu, co šlo napsat nejsnáz?
- **Historie:** dá se z commitů vyčíst, jak sada po iteracích vznikala?

:::tip Self-review před obhajobou
Než projekt odevzdáš, projdi ho kontrolním seznamem z [M12](#/lekce/m12-l02/kontrolni-seznam), jako by to byl
cizí pull request. Ve VS Code (`Ctrl+Shift+F`) hledej ve složce `projekt/` výrazy
`waitForTimeout`, `page.$`, `if (`, `try {`, `test.only` a `console.log`. Potom projdi
všechny výskyty `locator(` a u každého zkontroluj, že se neopírá o CSS třídu. Co najdeš teď,
nebude otázka na obhajobě.
:::

## Obhajoba před team leadem

[Checkpoint M14](#/lekce/m14-cp) je obhajoba. Ten, kdo tě kurzem provází, v ní rozhoduje jako
team lead, jestli sada půjde do CI celého týmu. Bez lektora si ji projdi podle stejné osnovy
nahlas. Časy jsou doporučení kurzu pro 15 až 20 minut:

1. **Problém a cíl** (1 min): co QA-142 řeší.
2. **Plán** (3 min): co sada pokrývá, v jakém pořadí a proč, co vědomě ne.
3. **Architektura** (4 min): složky, jeden Page Object, fixtures, jeden typický test.
4. **Demo** (4 min): smoke běh, běh s jedním bugem, report selhání a zelené CI.
5. **Rizika a omezení** (3 min): nesplněná kritéria, karanténa, co se rozbije jako první.
6. **Další kroky** (2 min): co by přineslo další týden práce a proč právě to.

Příkazy na demo si den předem vyzkoušej:

```powershell
npx playwright test playwright/projekt/ --grep "@smoke"
$env:ESHOP_BUG="kosik-soucet"; npx playwright test playwright/projekt/
npx playwright show-report                                   # ukončíš Ctrl+C
Remove-Item Env:ESHOP_BUG                                    # jinak bude červený i další běh
```

Mluv o rozhodnutích, kód ukazuj jako jejich doklad. Počítej s otázkami „co by se stalo,
kdyby“: vývojáři přejmenují tlačítko, API zpomalí na deset sekund, sada se pustí proti jinému
prostředí. Ke každému většímu rozhodnutí si připrav jednu možnost, která šla stranou, a důvod.

## Portfolio na GitHubu

Tvůj repozitář vznikl ze šablony a kromě projektu obsahuje učebnici a e-shop. Ty tvoje práce
nejsou. To určuje, co můžeš ukázat a jak to popsat.

### Ukázat, nebo zveřejnit

- **Na požádání:** repozitář zůstane privátní a při pohovoru ho projdeš na sdílené obrazovce.
  Pozvat tazatele jako spolupracovníka (*collaborator*) není dobrý nápad: v privátním
  repozitáři osobního účtu dostane i právo zápisu.
- **Veřejně:** nejdřív se domluv s autorem kurzu nebo lektorem, jestli smí být učebnice
  a e-shop vidět.

Před přepnutím na veřejný projdi, co se tím odkryje:

- Kód uvidí každý a kdokoli si může udělat fork.
- Vidět budou i historie a záznamy běhů v Actions.
- Smazaný soubor zůstává v dřívějších commitech a e-mail v commitech jde přečíst
  (Git ukázala [M1](#/lekce/m01-l03/commit-a-commit-zprava)).
- Osobní poznámky jsou v `postup.json`, hesla a uložená přihlášení bývají v `.env` a
  `.auth/`. Ověř, že se nikdy necommitly. Prázdný výstup je správně:

```powershell
git log --all --oneline -- "*postup.json" "*.env*" "*.auth/*"
```

Vzor `*.env*` chytí i soubor `.env.example`, pokud ho v repozitáři máš. Ten tajemství obsahovat
nemá, takže commit nalezený jen kvůli němu je falešný poplach.

Když příkaz něco vypíše:

- repozitář nezveřejňuj, nový commit soubor z historie neodstraní;
- domluv se s lektorem;
- hesla a tokeny, které v souboru byly, zneplatni.

Viditelnost se mění v **Settings**, v části **Danger Zone**, volbou **Change visibility**.

### README, které obstojí za dvě minuty

GitHub v návodu k životopisu radí počítat s tím, že si tazatel projekt prohlíží jen pár minut,
a doporučuje připnout na profil tři až pět repozitářů. README v kořeni repozitáře se ukáže
hned na jeho hlavní stránce. Text pro portfolio proto přidej na jeho začátek a zbytek nech,
jsou v něm i pokyny k instalaci (spuštění popsala [M1](#/lekce/m01-l04/prvni-spusteni)). Na začátku má stát tohle:

```markdown
# Regresní sada pro cvičný QA E-Shop (Playwright, TypeScript)

## Co je moje práce
- testy, Page Objecty a fixtures v `kurzy/playwright/projekt/`
- testovací plán a tabulka bugů a testů
- úprava workflow pro GitHub Actions

E-shop, učebnice a zadání jsou součást kurzu Playwright od základů.

## Jak spustit
npm ci
npx playwright install chromium
npx playwright test playwright/projekt/
```

K tomu patří odkaz na plán a známá omezení v `projekt/README.md`, snímek HTML reportu a
odznak stavu testů (doplň své jméno a repozitář):

```markdown
![Playwright testy](https://github.com/<uzivatel>/<repozitar>/actions/workflows/playwright.yml/badge.svg)
```

Odznak ukazuje stav na výchozí větvi. Z privátního repozitáře ho mimo GitHub vložit nejde.

:::zkus Dvě minuty cizího čtenáře
Otevři hlavní stránku svého repozitáře na GitHubu, dej si dvě minuty a odpověz jen z toho, co
vidíš: Co to je? Co z toho vzniklo tvojí prací? Jak se to spouští?

:::odpoved
Na všechny tři otázky má odpovědět první obrazovka README. Když pro odpověď musíš otevírat
složky, patří chybějící věta nahoru. Návod ke spuštění nakonec ověř v čerstvém klonu: tam
chybí všechno, co máš jen u sebe.
:::
:::

## Životopis a pohovor

Tenhle oddíl je doporučení kurzu, ne popis toho, jak pohovory probíhají všude.

- **Do životopisu** piš jen to, co platí a jde ukázat: co vzniklo, proti čemu, čím a kde to
  je. Kurz patří do vzdělání, projekt do vlastní položky s odkazem.
- **Na pohovoru** vyprávěj v pořadí situace, úkol, postup, výsledek. Například: „Regrese se
  dělala ručně. Cílem byla sada, která přežije úpravy vzhledu. Proto lokátory podle rolí.
  Po přejmenování CSS tříd testy dál procházejí.“
- **O úrovni** mluv přesně. Projekt z kurzu je projekt z kurzu, ne provoz sady v týmu.
  Testerskou praxi uveď zvlášť: rozhoduje o tom, co test ověří
  (jak ukázala [M0](#/lekce/m00-l03/co-je-noveho)).

### Typické otázky a kde v kurzu najdeš odpověď

Otázky sestavil kurz podle svého obsahu. Zkus na každou odpovědět nahlas a bez koukání.

| Otázka | Klíčové body odpovědi | Kde |
|---|---|---|
| Proč Playwright, a ne Selenium nebo Cypress? | čekání, tři enginy, izolace, Codegen, UI Mode, Trace Viewer; rozhodují potřeby týmu | [M0 · L3](#/lekce/m00-l03/playwright-selenium-a-cypress) |
| Co a proč neautomatizovat? | ROI včetně údržby, explorace, vzhled a použitelnost, rychlé změny | [M0 · L2](#/lekce/m00-l02/kolik-to-stoji-roi-automatizace) |
| Jak vybíráš lokátor? | hierarchie, to, co vnímá uživatel, `data-testid` jako dohoda | [M5 · L1](#/lekce/m05-l01/hierarchie-lokatoru) |
| Proč ne `waitForTimeout`? | čekání na stav, ne na čas | [M6 · L3](#/lekce/m06-l03/waitfortimeout-hard-wait) |
| Čím se liší `toHaveText` od porovnání `textContent()`? | opakování do timeoutu proti jednomu čtení | [M6 · L2](#/lekce/m06-l02/anti-pattern-precist-a-porovnat) |
| Jak řešíš flaky test? | vyvolat, najít příčinu v trace, karanténa s ticketem | [M6 · L3](#/lekce/m06-l03/flaky-testy), [M12 · L2](#/lekce/m12-l02/flaky-testy-v-tymu) |
| Jak víš, že test něco hlídá? | zčervená, když se aplikace rozbije | [M13 · L2](#/lekce/m13-l02/bug-mod-jako-rucni-mutacni-testovani) |
| Jak zajistíš, že se testy neovlivňují? | nový context pro test, vlastní data, sdílený stav serveru | [M7 · L2](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili) |
| K čemu je Page Object a co do něj nepatří? | CO a JAK, změna na jednom místě; ne větvení scénářů, data natvrdo ani obří metody | [M9 · L1](#/lekce/m09-l01/co-a-jak-dve-vrstvy-testu), [M9 · L2](#/lekce/m09-l02/zadna-logika-testu) |
| Fixture, nebo `beforeEach`? | příprava na vyžádání, úklid po `use()` | [M9 · L3](#/lekce/m09-l03/beforeeach-nebo-fixture) |
| Jak zrychlíš pomalou sadu? | stav přes API, `storageState`, workery, méně E2E | [M10 · L2](#/lekce/m10-l02/hybridni-test), [M10 · L4](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou), [M11 · L1](#/lekce/m11-l01/soubeh-a-chovani-na-ci) |
| Kdy mockovat? | chybové a okrajové stavy; riziko, že testuješ mock | [M10 · L3](#/lekce/m10-l03/kdy-mockovat) |
| Test padá jen v CI. Co teď? | report a trace z artefaktu, rozdíly prostředí | [M12 · L1](#/lekce/m12-l01/co-se-na-ci-chova-jinak) |
| Jak při psaní testů používáš AI? | rutina ano, kontrola a ověření bugem, necommitovat nepochopený kód | [M13 · L3](#/lekce/m13-l03/jak-zkontrolovat-test-od-ai) |
| Jak začít s automatizací u nás? | domluva, malý pilot, CI, vyhodnocení | oddíl Přenos do práce níže |

## Přenos do práce

Automatizovat v práci začni **jen s vědomím a souhlasem firmy**. Testy sahají na prostředí,
data a CI a firemní kód ani data nepatří do nástrojů, které firma neschválila, včetně AI.

Obvyklý první krok je **[[pilot|Pilotní projekt automatizace]]**: malé a časově omezené
nasazení. Sylabus ISTQB pro inženýry automatizace u něj radí předem vymezit, co se bude
ověřovat, už během pilotu zapojit testy do CI a po skončení úspěch vyhodnotit a teprve pak
rozhodnout. Konkrétní čísla níže jsou doporučení kurzu:

1. **Domluva** s vedoucím a vývojáři: cíl, prostředí, data a jak se pozná úspěch.
2. **Rozsah:** 4 až 6 týdnů a 5 až 10 smoke scénářů, kritických, stabilních a často
   opakovaných.
3. **Testovatelnost:** `data-testid` tam, kde role a text nestačí, a cesta k přípravě dat
   (testovatelnost probírala [M12](#/lekce/m12-l02/spoluprace-s-vyvojari)).
4. **CI od začátku:** sada, která běží jen na tvém počítači, týmu nic neříká.
5. **Vyhodnocení:** ušetřený čas, nalezené chyby, plané poplachy a čas na údržbu. Poctivý
   závěr může být i „takhle ne“.

Exploraci a analýzu rizik pilot nenahrazuje. Sada hlídá známé a tobě zůstává čas hledat
neznámé.

## Kam dál

Tahle témata kurz neprobral nebo jen zmínil. Vyber si podle toho, co potřebuje tvoje
aplikace.

**Playwright v reálných aplikacích:**

- **Soubory:** nahrání přes `setInputFiles()`
  ([Upload files](https://playwright.dev/docs/input#upload-files)) a stažení přes událost
  `download` ([Downloads](https://playwright.dev/docs/downloads)). E-shop kurzu ani jedno nemá.
- **Nečekaná překryvná okna** (cookie lišta, nabídka newsletteru):
  [`page.addLocatorHandler()`](https://playwright.dev/docs/api/class-page#page-add-locator-handler).
  Okno, které se objevuje předvídatelně, obsluž běžným krokem testu.
- **Čas:** [`page.clock`](https://playwright.dev/docs/clock) nastaví datum nebo posune hodiny,
  třeba u konce platnosti slevy.
- **Nahraný provoz:**
  [HAR soubory](https://playwright.dev/docs/mock#mocking-with-har-files) přehrají odpovědi ze
  záznamu. Platí stejné riziko jako u mocku z [M10](#/lekce/m10-l03/testujes-svuj-mock-ne-system).
- **Rychlost v CI:** [sharding](https://playwright.dev/docs/test-sharding) rozdělí sadu mezi
  víc strojů volbou `--shard`.

**Širší směry:**

- **Přístupnost:** balíček `@axe-core/playwright` přidá do testů automatickou kontrolu
  ([Accessibility testing](https://playwright.dev/docs/accessibility-testing)). Najde jen část
  problémů, zbytek chce ruční posouzení. Navazuje na [M2](#/lekce/m02-l02).
- **Komponentové testy:** část rozhraní se otestuje bez celé aplikace přes fixture `mount`
  ([Component testing](https://playwright.dev/docs/test-components)). Potřebuješ kód aplikace
  a domluvu s vývojáři.
- **TypeScript a API:** [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
  pro typy a generiky; u API validace schémat odpovědí a kontraktní testy, navazující na
  [M10](#/lekce/m10-l01).
- **Výkon a mobil:** zátěžové testy a nativní mobilní aplikace chtějí jiné nástroje. Web na
  mobilu pokryje emulace z [M11](#/lekce/m11-l01/emulace-zarizeni).

Ke každé nové verzi Playwrightu projdi
[release notes](https://playwright.dev/docs/release-notes). Projekt kurzu používá řadu 1.65,
v prosinci 2026 už dokumentace popisuje 1.66. Aktualizuj v samostatné větvi a po ní pusť celou
sadu:

```powershell
npm install -D @playwright/test@latest
npx playwright install chromium
npx playwright test projekt
```

## Cvičení

Ruční cvičení, které učebnice neověřuje:

1. Do poznámek pod lekcí projdi rubriku: u AC1 až AC11 splněno, nebo nesplněno, a důkaz.
2. Doplň v `projekt/README.md` sekci *Řešení* se všemi pěti podnadpisy.
3. Na začátek README v kořeni repozitáře přidej text, ze kterého je poznat, co je tvoje práce.
   Zbytek README nech.
4. Připrav osnovu obhajoby a jednou ji řekni nahlas s časomírou.
5. Vyber z tabulky tři otázky, které ti jdou nejhůř, a odpovědi si napiš.

Potom cvičení označ tlačítkem „Hotovo“.

{{cviceni m14-c16}}

:::omyly
- **Sebehodnocení bez důkazů.** Samé „splněno“ bez příkazu nebo odkazu nikomu nic neříká.
- **Demo se zapomenutým bugem.** Další běh je červený, protože `$env:ESHOP_BUG` platí v
  terminálu dál. Zruš ho přes `Remove-Item Env:ESHOP_BUG`.
- **README, které funguje jen u tebe.** Soubor, který není v commitu, čerstvý klon nemá.
- **Zveřejnění bez domluvy a bez kontroly historie.** Smazání souboru dnes z historie nic
  neodstraní.
- **Pilot „zautomatizujeme všechno“.** Po šesti týdnech není co ukázat ani změřit.
:::

:::shrnuti
- Sebehodnocení jde po AC1 až AC11: splněno, nebo nesplněno, a ke každému důkaz.
- Obhajoba má pořadí problém, plán, architektura, demo, rizika a další kroky.
- Do portfolia patří README, ze kterého je hned poznat, co je tvoje práce. E-shop a učebnice
  tvoje nejsou.
- Před zveřejněním se domluv a projdi historii i záznamy v Actions.
- V práci začni se souhlasem firmy malým pilotem v CI a vyhodnoť ho.
:::

:::zdroje
- [ISTQB: Certified Tester Test Automation Engineering Syllabus v2.0](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTAL-TAE_Syllabus_v2.0.pdf) – rozsah, CI a vyhodnocení pilotu automatizace, oddíl 4.1.1 (stav k prosinci 2026)
- GitHub Docs: [viditelnost repozitáře](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) a [práva v repozitáři osobního účtu](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository) – co se zveřejněním odkryje a co smí spolupracovník (stav k prosinci 2026)
- GitHub Docs: [profil jako doplněk životopisu](https://docs.github.com/en/account-and-profile/tutorials/using-your-github-profile-to-enhance-your-resume) a [odznak stavu workflow](https://docs.github.com/en/actions/how-tos/monitor-workflows/add-a-status-badge), [About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes) – README projektu a kde se zobrazí, připnuté repozitáře, adresa odznaku (stav k prosinci 2026)
- GitHub Docs: [nastavení Actions v repozitáři](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository) a [smazání běhu workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/delete-a-workflow-run) – co dělá vypnutí Actions a jak se mažou záznamy (stav k prosinci 2026)
- Playwright: [Accessibility testing](https://playwright.dev/docs/accessibility-testing), [Component testing](https://playwright.dev/docs/test-components) a [Release notes](https://playwright.dev/docs/release-notes) – meze automatické kontroly přístupnosti, fixture `mount`, verze (stav k prosinci 2026)
:::
