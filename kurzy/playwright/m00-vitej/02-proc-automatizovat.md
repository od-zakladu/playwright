---
id: m00-l02
nazev: Proč automatizovat – a co raději ne
cas: 40
cil: |
  Po této lekci:
  - vysvětlíš, proč ruční regrese s rostoucí aplikací přestává stačit,
  - rozlišíš, co automatický test ověří a co musí dál hledat člověk,
  - odhadneš, jestli se automatizace konkrétního scénáře vyplatí i s údržbou,
  - zařadíš test do testovací pyramidy a řekneš, proč E2E testů nemá být nejvíc,
  - popíšeš, čím flaky testy poškozují celou sadu.
pojmy:
  - pojem: Regresní testování
    anglicky: regression testing
    vysvetleni: |
      Ověřování, že změna (nová funkce, oprava chyby, úprava prostředí) nepokazila to, co
      fungovalo.
      Regresní sada se spouští opakovaně a s aplikací obvykle roste.
  - pojem: ROI automatizace
    anglicky: return on investment
    vysvetleni: |
      Návratnost investice do automatizovaných testů: co ušetří opakované spouštění a rychlejší
      zpětná vazba proti tomu, co stojí napsání, **údržba** a prostředí.
  - pojem: Testovací pyramida
    anglicky: test pyramid
    vysvetleni: |
      Model rozložení automatických testů: nejvíc malých a rychlých unit testů dole, méně
      integračních a API testů uprostřed, nejméně E2E testů nahoře.
  - pojem: E2E test
    anglicky: end-to-end test
    vysvetleni: |
      Test, který prochází aplikaci jako uživatel, od rozhraní v prohlížeči po server a data.
  - pojem: Flaky test
    anglicky: flaky test
    vysvetleni: |
      Nestabilní test: nad stejným kódem jednou projde a jindy selže.
kviz:
  - otazka: |
      Vedoucí týmu navrhuje: „Až zautomatizujeme celou regresní sadu, ruční testování
      zrušíme.“ Která reakce sedí?
    moznosti:
      - text: Dává to smysl, pokud bude mít každý test case svůj automatický test a všechny budou po každé změně zelené.
        proc: |
          Ne. Zelená říká, že platí očekávání zapsaná v testech. Co v žádném test casu není,
          třeba nečekaná kombinace kroků v nové funkci, nikdo nezkontroluje.
      - text: Dává to smysl u E2E testů, protože procházejí aplikaci jako uživatel a všimnou si toho, čeho by si všiml on.
        proc: |
          Ne. E2E test projde stejnou cestu jako uživatel, ale porovnává jen to, co má
          zapsané. Rozsypané rozložení vedle zkontrolovaného tlačítka mu nevadí.
      - text: Nedává to smysl, automatizace se hodí na API a výkon, funkční regresi je potřeba vždy projít ručně.
        proc: |
          Ne. Opakovaná funkční regrese je naopak typický kandidát na automatizaci.
      - text: Automaty převezmou opakované ověřování. Hledat to, co sada nečeká, musí dál člověk.
        spravne: true
        proc: |
          Ano. Automatický test ověřuje známá očekávání. Exploraci nenahradí, ale uvolní na ni
          čas.
  - otazka: |
      Tým začíná automatizovat a vybírá první scénáře. Které mají nejlepší poměr přínosu a
      nákladů? (vyber všechny)
    vice: true
    moznosti:
      - text: Nová domovská stránka, jejíž podoba se do konce sprintu ještě několikrát změní.
        proc: |
          Ne. Test by se opravoval po každé úpravě a údržba by spotřebovala úsporu. Vrať se k
          ní, až se podoba ustálí.
      - text: Přihlášení a dokončení objednávky, které se projdou před každým releasem.
        spravne: true
        proc: |
          Ano. Časté spouštění a vysoké riziko: chyba v téhle cestě zastaví prodej.
      - text: Výpočet slevy pro dvanáct kombinací zákazníka a ceny, z nichž se ručně stíhají dvě.
        spravne: true
        proc: |
          Ano. Stroj projde všechny kombinace při každém běhu. Přínosem je nejen ušetřený čas,
          ale i pokrytí, které ručně nevzniká.
      - text: Posouzení, jestli nový formulář pochopí člověk, který nakupuje poprvé.
        proc: |
          Ne. Srozumitelnost vyžaduje lidský úsudek. Test ověří, že pole existuje, ne že mu
          zákazník porozumí.
  - otazka: |
      Registrace má pravidla pro heslo a email a tester k nim navrhl 30 kombinací vstupů.
      Server každou z nich kontroluje sám. Jak je rozložit?
    moznosti:
      - text: Kombinace ověřit přímo proti serveru a v prohlížeči nechat jeden až dva testy, že se chyba zobrazí.
        spravne: true
        proc: |
          Ano. Pravidla se zkoušejí tam, kde o nich padá rozhodnutí, rychle a přesně. E2E test
          hlídá propojení s uživatelem.
      - text: Všech 30 jako E2E testy, protože uživatel zadává údaje ve formuláři.
        proc: |
          Ne. Třicet průchodů prohlížečem je pomalých a všechny se rozbijí, když se změní
          formulář. Pravidlo přitom rozhoduje server.
      - text: Všech 30 jako API testy a formulář v prohlížeči netestovat, rozhoduje přece server.
        proc: |
          Ne. Nikdo by nezjistil, že formulář chybu ze serveru vůbec nezobrazí nebo že se
          neodešle.
      - text: Nechat je ruční, hraniční hodnoty a třídy ekvivalence patří k manuálnímu testování.
        proc: |
          Ne. Jsou to techniky návrhu testů a nezáleží na tom, kdo test provede. Desítky
          opakovaných vstupů jsou pro automatizaci jako dělané.
  - otazka: |
      V CI padá skoro každý třetí běh, pokaždé na jiném testu, a po novém spuštění projde.
      Kolega navrhne: „Nastavíme automatické opakování a budeme mít zelenou.“ Co na to?
    moznosti:
      - text: Dobré řešení, opakování odfiltruje plané poplachy a skutečná chyba zůstane červená, protože padá vždy.
        proc: |
          Ne vždy padá. Chyba, která se projeví jen občas, třeba souběhem dvou požadavků, může
          při opakování projít a schová se mezi plané poplachy.
      - text: Kolísající testy smazat, protože z jejich výsledku se nedá nic vyčíst.
        proc: |
          Ne. Se smazáním zmizí i to, co hlídaly. Nejdřív je potřeba najít příčinu, případně
          test dočasně oddělit od ostatních a opravit.
      - text: Není co řešit, dokud nakonec všechno projde. Občasné selhání k testům v prohlížeči patří.
        proc: |
          Ne. Tým si zvykne, že červená nic neznamená, a skutečnou regresi pak odklikne stejně
          jako ostatní.
      - text: Poplachy to ztiší, ale příčina zůstane a skutečná chyba se může schovat mezi nimi.
        spravne: true
        proc: |
          Ano. Opakování pomáhá přežít den, ne vyřešit problém. Selhání je potřeba
          prošetřovat, a ne jen přebít dalším pokusem.
  - otazka: |
      Test zvolí v nabídce produktů řazení „Cena: nejnižší“ a zkontroluje, že je vidět osm
      produktů. Prošel i s bugem „Řazení podle ceny je obráceně“ z
      [Bug módu](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci). Tým ho přitom vede jako automatizovaný a z ruční regrese
      scénář vyškrtl. Co z toho plyne?
    moznosti:
      - text: Bug v Bug módu je nastrčený schválně. Na skutečnou regresi z běžného vývoje bude test citlivější.
        proc: |
          Ne. Test se dívá jen na počet produktů a ten je při jakémkoli pořadí stejný. Jestli
          chyba vznikla schválně, nebo omylem, na tom nic nemění.
      - text: Řazení teď nehlídá nikdo. Test stojí údržbu a regresi, kvůli které vznikl, nechytí.
        spravne: true
        proc: |
          Ano. Náklady běží, přínos chybí, a navíc vznikl falešný pocit jistoty. Dokud test
          neporovnává pořadí cen, do úspory ho počítat nejde.
      - text: Ručně se testovat nemusí, test prochází celou cestu a na rozbitém řazení by některý krok spadl.
        proc: |
          Ne. Špatné pořadí žádný krok nezastaví: volba se vybere a produkty se zobrazí. Chybu
          odhalí jen porovnání pořadí.
      - text: Stačí ho přepsat na API test, ten chybu v řazení odhalí už tím, že zavolá server.
        proc: |
          Ne. Server odpoví i se špatně seřazeným seznamem. API test bez porovnání pořadí je
          stejně slepý jako E2E test bez ověření.
---

{{grafika m00-l02-kresba | Kurzor kliká na jedno tlačítko za druhým. Automatický test tuhle práci opakuje za tebe, ty se staráš o jeho údržbu.}}

V minulé lekci šlo o to, jak poznat, že test něco hlídá. Teď o krok zpátky: proč testy
automatizovat a kdy to raději nedělat. Tuhle otázku v týmu dřív nebo později někdo položí a
odpověď „protože je to moderní“ neobstojí.

:::proc
Automatizovaný test stojí práci na začátku i potom, takže je potřeba rozhodnout, kde se ta
práce vrátí. Bez téhle úvahy vzniká buď sada, která hlídá nepodstatné věci, nebo sada, kterou
nikdo nestíhá opravovat.

Lekce navazuje na [M0 · Jak tento kurz funguje](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci): tam bylo vidět, že zelený
test sám nic nedokazuje, tady se ptáme, které testy vůbec stojí za napsání. K rozhodování se
kurz vrátí u výběru test casů ([M7](#/lekce/m07-l01/co-automatizovat-jako-prvni)), u testování bez prohlížeče
([M10](#/lekce/m10-l01)) a u nestabilních testů ([M6](#/lekce/m06-l03/flaky-testy),
[M13](#/lekce/m13-l01/flaky-test)).
:::

:::tester
Znáš, co se děje, když na plnou regresi před releasem není čas: vybírá se podle rizika, ze
sady zbude smoke test (rychlé ověření, že to hlavní vůbec funguje), padne věta „tady se
tentokrát nic neměnilo“. Automatizace tohle rozhodování neruší. Posouvá ale hranici toho, co se stihne ověřit pokaždé, takže vybírat je
potřeba z menšího zbytku.
:::

## Proč ruční regrese přestává stačit

**Regresní testování** (*regression testing*) ověřuje, že změna, ať nová funkce, oprava chyby,
nebo úprava prostředí, neměla žádné nepříznivé důsledky. Sylabus ISTQB k tomu dodává to
podstatné: regresní sada se spouští mnohokrát a s každou iterací nebo releasem v ní test casů
obvykle přibývá, proto je silným kandidátem na automatizaci.

Jak rychle to naroste, ukáže příklad s vymyšlenými čísly. Představ si cvičný e-shop jako
skutečný produkt s dvoutýdenními sprinty, kde jeden test case trvá ručně 5 minut:

| Sprint | Test casů v regresi | Celá regrese ručně |
|---|---|---|
| 1 | 40 | 3,3 h |
| 5 | 160 | 13,3 h |
| 10 | 300 | 25 h |
| 20 | 550 | 46 h |

Sada roste, kapacita testerů ne. V určité chvíli se plná regrese do sprintu nevejde, a každý
vynechaný test case je místo, kudy může chyba proklouznout.

Situaci zhoršuje častější vydávání. Tým, který přejde z měsíčních releasů na týdenní, má
stejnou regresi opakovat zhruba čtyřikrát častěji. Záleží i na tom, kdy se o chybě někdo
dozví. V den, kdy vznikla, ji autor opraví s kódem ještě v hlavě. O dva týdny později se k
němu musí vracet, a mezitím na chybné chování mohlo navázat další.

Automatické testy můžou proběhnout po každé změně kódu, aniž by je někdo ručně spouštěl.
Bývá to součást *continuous integration* (CI), tedy průběžného slučování a ověřování změn.
Takové spouštění si nastavíš v [M12](#/lekce/m12-l01/co-je-ci-a-proc).

```mermaid
flowchart TD
  A["Vývojář pošle změnu"] --> B["CI spustí testy"]
  B --> C{"Zelená?"}
  C -- "ano" --> D["Změna pokračuje dál"]
  C -- "ne" --> E["Autor ji hned opraví"]
```

Automatizace tedy nezlevňuje napsání testu, ale jeho **opakování**.

## Co automatický test umí a co ne

Automatický test **ověřuje to, co mu řekneš**. Vezmi test košíku: přihlásit se, přidat tři
hrnky Bug Mug, otevřít košík a porovnat celkovou cenu s 996 Kč (3 × 299 Kč a doprava 99 Kč).
Test při každém běhu projde přesně tyhle kroky a porovná přesně tuhle částku. Když se mezitím
objeví překlep v nadpisu domovské stránky, zůstane zelený. Tam se nedíval.

Taková kontrola proti předem danému očekávání je **verifikace**: zjišťuje se, jestli systém
splňuje stanovené požadavky. Hledání toho, na co žádný požadavek ani test case nepamatuje,
patří k **explorativnímu testování** (*exploratory testing*). Při něm se testy navrhují,
provádějí a vyhodnocují zároveň, zatímco se o aplikaci učíš.

- **Tester při zkoumání je vyšetřovatel.** Všímá si nesrovnalostí, ptá se „co když zadám
  záporné množství?“ a podle odpovědi mění plán.
- **Automatický test je kamera, která hlídá jedny konkrétní dveře.** Po sto padesáté je
  zkontroluje stejně pečlivě jako poprvé. O tom, co se děje ve vedlejší chodbě, neví.

Testování navíc umí ukázat, že chyby v aplikaci jsou, ale ne že žádné nejsou. A stejné testy
opakované pořád dokola nacházejí nových chyb čím dál méně. Jako hlídači regrese přesto slouží
dobře, protože od nich nic nového nechceš: mají se ozvat, když přestane fungovat něco, co
fungovalo.

Hodiny ušetřené na regresi mají kam jít: ISTQB mezi přínosy automatizace uvádí víc času na
návrh nových a důkladnějších testů.

## Kolik to stojí: ROI automatizace

**ROI automatizace** (*return on investment*, návratnost investice) porovnává, co testy
ušetří, s tím, co stojí. Snadné je započítat jen napsání a zapomenout na zbytek.

**Náklady**
- **Napsání:** rozmyslet, co ověřit, napsat kód, odladit ho.
- **Údržba:** aplikace se mění, přibude krok v objednávce, přejmenuje se tlačítko, změní se
  testovací data, a testy se musí upravit. Patří sem i čas nad červeným během, než zjistíš,
  jestli je chyba v aplikaci, nebo v testu.
- **Prostředí:** místo, kde testy běží, testovací data a aktualizace nástrojů.

**Přínosy**
- ušetřené ruční provádění krát počet spuštění,
- dřívější nalezení chyby,
- méně lidských chyb při opakování, protože kroky i porovnání jsou pokaždé stejné,
- pokrytí, na které ručně nezbývá čas, třeba mnoho kombinací dat.

ISTQB mezi riziky automatizace uvádí nepřesný odhad času, nákladů a práce na zavedení i na
údržbu testovacích skriptů.

### Dva výpočty vedle sebe

Čísla jsou opět vymyšlená, jde o postup. Přihlášení s objednávkou trvá ručně 15 minut a
prochází se dvakrát týdně, to je 26 hodin za rok. Automatický test zabere 3 hodiny napsat a
čtvrt hodiny měsíčně udržovat, dohromady 6 hodin za první rok. Rozdíl je 20 hodin ve
prospěch automatizace.

Stránka s akčními nabídkami se ručně kontroluje jednou za čtvrtletí, taky 15 minut, to je
hodina za rok. Test se píše 2 hodiny a stránka se během roku dvakrát předělá, pokaždé za
hodinu oprav. Čtyři hodiny práce kvůli jedné ušetřené.

:::pozor Frekvence a údržba rozhodují
Oba testy mohou být stejně těžké na napsání. Liší se tím, jak často běží a jak často se mění
to, co hlídají. Velká část kurzu proto řeší levnou údržbu: jak test hledá prvky stránky, aby
ho nerozbila kosmetická úprava (to učí [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy)), a jak testy uspořádat, aby se změna opravovala na jednom místě (to probírá [M9](#/lekce/m09-l01/problem-stejna-znalost-na-mnoha-mistech)).
:::

### Kdy se to vyplatí

| Spíš automatizovat | Spíš nechat člověku |
|---|---|
| **Stabilní** funkce, testy se nemusí pořád přepisovat | **Rychle se měnící** rozhraní, například rozpracovaný nový design |
| **Opakované** scénáře: regrese, smoke testy | **Jednorázové** ověření, které se nebude opakovat |
| **Kritické** cesty: přihlášení, objednávka, platba | **Explorace**, kde předem nevíš, co hledáš |
| **Datově náročné**: desítky kombinací vstupů | **Použitelnost a vzhled**, kde rozhoduje lidský úsudek |
| **Nudná** opakovaná práce, při které člověk přestává vnímat | **Těžko ověřitelné** výstupy, třeba fyzický výtisk nebo zařízení |

Pořadí pomůže určit hrubý filtr **riziko, frekvence, stabilita**: co se stane, když se funkce
rozbije, jak často ji ověřuješ a jak často se mění. Jako první patří na řadu to, co má vysoké
riziko i frekvenci a mění se málo.

## Testovací pyramida

Automatické testy se liší tím, jak velký kus systému najednou zkoušejí. **Testovací
pyramida** (*test pyramid*) je model, který jim dává vrstvy. Čím výš, tím větší kus test
zabírá, tím víc závisí na okolí a tím déle běží.

```mermaid
flowchart TB
  E2E["E2E testy<br/>celá aplikace přes prohlížeč<br/>nejméně"]
  INT["Integrační a API testy<br/>spolupráce částí, bez prohlížeče<br/>méně"]
  UNIT["Unit testy<br/>jedna funkce v izolaci<br/>nejvíc"]
  E2E --- INT --- UNIT
```

- **Unit testy** zkoušejí jednu malou část kódu, třeba funkci na výpočet ceny. Obvykle je píšou
  vývojáři.
- **Integrační testy** ověřují, že části spolu fungují. Patří k nim i testy přes API: pošlou
  požadavek rovnou na server a zkontrolují odpověď, bez prohlížeče.
- **E2E testy** (*end-to-end*, od začátku do konce) procházejí aplikaci jako uživatel:
  prohlížeč, rozhraní, server i data. Jsou nejblíž tomu, co děláš ručně.

Počet a názvy vrstev se mezi zdroji liší, myšlenka zůstává. Playwright Test se v dokumentaci
představuje jako *end-to-end* framework pro webové aplikace a většinu kurzu budeš psát právě
E2E testy. Umí ale posílat požadavky na server i bez otevřené stránky, takže poslouží i o
patro níž (takové testy ukáže [M10](#/lekce/m10-l01/fixture-request)).

### Proč E2E testů nemá být nejvíc

Testovací blog Googlu shrnuje, jaká má být dobrá zpětná vazba z testů: rychlá, spolehlivá a
taková, ze které je poznat, kde chyba je. E2E testy ve všech třech bodech ztrácejí.

- **Rychlost:** celá aplikace musí běžet a test prochází stránku za stránkou.
- **Spolehlivost:** prohlížeč, síť, server a data jsou místa, kde se něco může zpozdit nebo
  selhat.
- **Místo chyby:** červený E2E test řekne „objednávka nejde“, ne ve které části.

Údržba do té trojice nepatří, ale do ROI ano: čím víc částí test cestou použije, tím víc změn
ho může rozbít, i takových, které s ověřovanou logikou nesouvisí.

Z toho plyne pravidlo: **logiku ověřuj co nejníž, cestu uživatele nahoře.** V našem e-shopu
počítá součet cen v košíku server a vrací ho na adrese `/api/cart`, takže násobení množstvím
jde zkontrolovat bez prohlížeče. Dopravu dopočítává až stránka košíku a z našich cen se přesně
1 000 Kč, hranice dopravy zdarma, ani nedá poskládat. Kdyby ten výpočet byl samostatná funkce,
patřily by hodnoty 999, 1 000 a 1 001 Kč do unit testu a v prohlížeči by stačilo ověřit, že se
doprava správně zobrazí.

Sada s obráceným tvarem, hodně E2E testů a skoro žádné nižší, má v angličtině přezdívku *ice
cream cone*, zmrzlinový kornout. Je pomalá a její selhání se těžko dohledávají.

:::zkus Rozděl svou regresní sadu
Vezmi 8 test casů, které znáš z praxe, a ke každému napiš: automatizovat v prohlížeči,
ověřit o vrstvu níž, nebo nechat ručně. Připiš důvod (riziko, frekvence, stabilita, data,
lidský úsudek) a u automatizovaných i to, co by se udržovalo nejdráž. Poznámky se hodí na
checkpoint a k výběru test casů, kterému se věnuje [M7](#/lekce/m07-l01/co-automatizovat-jako-prvni).

:::odpoved
Příklad pro cvičný e-shop, jiné zdůvodnění může být stejně dobré:

| Test case | Rozhodnutí | Důvod |
|---|---|---|
| Přihlášený zákazník dokončí objednávku | E2E test | kritická cesta, běží při každé regresi |
| Kontaktní formulář odmítne krátkou zprávu | pravidlo přes API, v prohlížeči jeden test | logika na serveru, levné ověření |
| Nový vzhled stránky produktu působí přehledně | ručně | lidský úsudek |
:::
:::

## Flaky testy: cena planých poplachů

**Flaky test** je test, který nad stejným kódem jednou projde a jindy selže. Google mezi
příčinami uvádí souběh, spoléhání na nedeterministické chování, nestabilní kód třetích stran
a potíže infrastruktury. V roce 2016 popsal i svá čísla: zhruba 1,5 % všech běhů testů
skončilo nestabilním výsledkem a nějakou míru nestability mělo téměř 16 % testů.

Proč i malé procento vadí, ukáže výpočet. Je to příklad, ne změřená data: sada má 200 testů a
každý z nich nezávisle na ostatních selže bez důvodu v 0,5 % běhů. Pravděpodobnost, že projde
celá sada, je

```text
0,995 ^ 200 ≈ 0,37
```

Skoro dva běhy ze tří budou červené, i když je aplikace v pořádku. Někdo je pokaždé musí
prošetřit. Když to dělat přestane, je to ještě horší: Google ze své praxe popisuje, že
vývojáři občas odbyli selhání jako nestabilitu a teprve později zjistili, že šlo o skutečnou
chybu v kódu. Poplach, který bývá planý, se přestane brát vážně, a s ním všechny ostatní.

Nabízí se selhaný test prostě pustit znovu. Podle zkušenosti Googlu to plané poplachy omezí,
ale zároveň vede k tomu, že se nestabilita přehlíží. Jak se s ní doopravdy zachází, ukáže
[M6 · Čekání, timeouty a flaky testy](#/lekce/m06-l03/flaky-testy) a modul o důvěře v testy
([M13](#/lekce/m13-l01/flaky-test)).

:::omyly Časté omyly při zavádění automatizace
- **„Cíl je automatizovat 100 % test casů.“** Procento neříká, jestli sada hlídá to důležité.
  Užitečnější otázka je, které riziko zůstává bez dozoru.
- **„Ruční test casy převedeme jeden k jednomu.“** Ruční postup spoléhá na to, že si tester
  všimne i věcí, které v něm nestojí. Automatický test je potřebuje vyjmenované a část z nich
  patří o vrstvu níž.
- **„Začneme nejsložitějším scénářem, tam se ušetří nejvíc.“** Složitý scénář bývá nejdražší
  na napsání i údržbu. Rozumný začátek je smoke test kritických cest.
- **„Koupíme nebo nainstalujeme nástroj a přínos se dostaví.“** Nástroj sám úspěch nezaručí,
  stojí další práci: zavedení, údržbu a zaučení lidí.
:::

:::shrnuti
- Regresní sada s aplikací roste. Automatizace zlevňuje její **opakování**, ne napsání.
- Automat ověřuje známá očekávání, explorace a lidský úsudek zůstávají na člověku.
- **ROI**: úspora z opakování a včasných nálezů proti napsání, údržbě a prostředí.
- Začni tím, co je rizikové, časté a stabilní.
- **Pyramida**: logiku ověřuj co nejníž, E2E testy nech na cesty uživatele. Playwright umí
  obojí, E2E i API.
- **Flaky test** kazí důvěru v celou sadu, příčinu je potřeba hledat.
:::

:::zdroje
- [ISTQB: Certified Tester Foundation Level Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
  – regresní a explorativní testování, testovací pyramida, přínosy a rizika automatizace.
- [Playwright: Installation](https://playwright.dev/docs/intro) – Playwright Test jako
  end-to-end framework (stav k prosinci 2026).
- [Playwright: API testing](https://playwright.dev/docs/api-testing) – požadavky na server bez
  otevřené stránky (stav k prosinci 2026).
- [Google Testing Blog: Flaky Tests at Google and How We Mitigate Them](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html)
  – co je flaky test, čísla z Googlu a jejich dopad (2016).
- [Google Testing Blog: Just Say No to More End-to-End Tests](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html)
  – proč stavět hlavně na nižších vrstvách a co je zmrzlinový kornout (2015).
:::
