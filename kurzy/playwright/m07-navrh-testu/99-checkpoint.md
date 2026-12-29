---
id: m07-cp
typ: checkpoint
nazev: "Checkpoint: Návrh testů"
cas: 50
cil: |
  Ověřit, že umíš převést test case na automatizovaný test a svá rozhodnutí zdůvodnit, že
  rozumíš izolaci testů a sdíleným datům na serveru, umíš navrhnout negativní a parametrizované
  testy a v cizím kódu poznáš anti-patterny.
otazky:
  - "Vezmi TC-REG-01 z lekce o převodu test casu a u tří očekávaných výsledků vysvětli, proč do testu patří, nebo nepatří. Co je silný důkaz, že registrace proběhla, a co by nechytil test, který skončí u hlášky? Jak test zařadíš do sady smoke, navážeš ho na ID test casu a spustíš jen tuhle sadu přes `--grep`?"
  - "„Jeden test = jedno chování“: jak poznáš, že test ověřuje víc chování, i když má jen pár asercí, a proč naopak pět asercí nemusí být problém?"
  - "Co má každý test jen pro sebe a co sdílí s ostatními? Proč dva souběžné testy s účtem `tester` nesdílejí košík, ale objednávky ano? Co by se v testech muselo změnit, kdyby byl košík uložený k účtu?"
  - "V souboru jsou dva testy a druhý se přihlašuje účtem, který zaregistroval první. „Mně to prochází.“ Za jakých okolností to projde, kdy to spadne a jak to opravit?"
  - "Proč se nedá jednou přihlásit v `beforeAll` pro všechny testy? A co by se stalo, kdyby se v `beforeAll` zakládal jeden společný účet a testy běžely ve dvou workerech?"
  - "Co se stane při načtení souboru se smyčkou `for (const p of PRIPADY) { test(...) }` a proč je `forEach(async …)` uvnitř jednoho testu úplně jiná věc?"
  - "U parametrizovaného vyhledávání ze cvičení `m07-c02`: proč zrovna tyhle dotazy? Proč je `bug` špatný zástupce a jak se to dá poznat i bez bug módu? Kam patří tabulka s daty a proč, a která data by musela být v každém běhu jiná?"
  - "Negativní test přihlášení začíná `await expect(page).toHaveURL(/login/)`. Proč projde i s bugem `login-libovolne-heslo`? Jak aserce přeuspořádat a proč to potom funguje?"
  - "Co UI test neověří? Vysvětli to na hranici dopravy přesně 1 000 Kč a na serverové kontrole emailu při registraci. Kde by se obojí ověřit dalo?"
  - "Vyber tři anti-patterny z katalogu a u každého vysvětli mechanismus: co přesně se stane, ne jen že je to špatně."
  - "Aserce na chybovou hlášku stojí uvnitř `if (await locator.isVisible())`. Kdy se provede, kdy ne a proč se na takový test nedá spolehnout?"
  - "Z manuální regresní sady se 200 test casy máš vybrat prvních 20 k automatizaci. Jak budeš postupovat, podle čeho a v jakém pořadí?"
vzory:
  - |
    Hláška „Registrace úspěšná!“ do testu patří, je to hlavní viditelný výsledek; barva a toast ne. Vzhled patří člověku nebo vizuálnímu testu a toast po 3 sekundách zmizí a jen opakuje, co stránka ukazuje trvale. Silný důkaz je přihlášení novým účtem: domovská stránka, pozdrav se jménem a tlačítko „Odhlásit“. Test, který skončí u hlášky, by nechytil aplikaci, která úspěch ohlásí a účet neuloží. Do sady ho zařadí `{ tag: '@smoke' }` a na test case naváže anotace `{ type: 'TC', description: 'TC-REG-01' }`. Jen tuhle sadu spustí `npx playwright test --grep "@smoke"`.
  - |
    Po prvním selhání test skončí, další kroky se neověří a z reportu nepoznáš, co z toho je rozbité. Pět asercí nevadí, když všechny ověřují jedno chování. Pomůcka: vedlo by selhání různých asercí na bug reporty o nesouvisejících funkcích? Pak jde o víc testů.
  - |
    Každý test má vlastní browser context (cookies, `localStorage`), server a jeho data jsou společné. Košík patří v e-shopu k session a každé přihlášení zakládá novou, takže dva testy s `tester` se v něm nepotkají, objednávky se ale filtrují podle uživatelského jména, a ty sdílejí. Kdyby byl košík uložený k účtu, potřeboval by každý test vlastního uživatele.
  - |
    Projde to, když oba testy běží v jednom workeru v tomto pořadí, typicky s `--workers=1`. Spadne při spuštění jen druhého testu, při rozdělení do dvou workerů a po selhání prvního testu. Oprava: druhý test si účet připraví sám, nebo použije stálý účet `tester`.
  - |
    V `beforeAll` nejsou `page` ani `context`, ty vznikají pro každý test, a cookies by se do kontextů testů stejně nepřenesly. `beforeAll` navíc běží v každém workeru: dva workery by založily stejný účet dvakrát a podruhé by ho server odmítl. Sdílené přihlášení řeší `storageState`, které ukáže M10.
  - |
    Smyčka `for` kolem `test()` běží při načtení souboru a zaregistruje pro každý řádek samostatný test. `forEach(async …)` uvnitř testu na Promise nečeká, takže test může skončit zelený dřív, než se cokoli ověří, nebo spadnout s `Test ended.`. `for...of` s `await` by čekal, ale pořád jde o jeden test s jedním výsledkem.
  - |
    U dotazů se zaměř na třídy ekvivalence: které by dopadly jinak, kdyby se hledání v tom bodě chovalo špatně. Dotaz `bug` najde Bug Mug i s chybou, protože malými písmeny stojí v popisu produktu, a to poznáš už z textů produktů. Tabulka patří do samostatného modulu, aby se data měnila na jednom místě a test zůstal čitelný. V každém běhu jiné musí být to, co test na serveru zakládá, třeba jméno nového účtu; dotazy jen čtou. Volbu svých dotazů porovnej s komentáři ve vzorovém řešení `kurzy/playwright/reseni/m07/data/vyhledavani.ts`.
  - |
    Ve chvíli kliknutí je test na přihlašovací stránce, takže podmínka platí hned a aserce na nic nečeká. S bugem server přihlášení přijme, ale adresa se změní až asi o sekundu později, kdy už je test zelený. První proto patří aserce na hlášku „Neplatné přihlašovací údaje“: ta se bez odpovědi serveru objevit nemůže a s bugem se neobjeví vůbec, takže test spadne. Teprve po ní má smysl ověřit, že adresa zůstala stejná a že domovská stránka ukazuje odkaz „Přihlásit“ a ne tlačítko „Odhlásit“.
  - |
    Hranici přesně 1 000 Kč z ceníku nesložíš, takže záměnu `>` za `>=` UI test nezachytí; ověří ji unit test výpočtu nebo testovací data s jinou cenou. Neplatný e-mail stránka neodešle, takže serverová kontrola se vůbec nespustí; tu ověří test přes API (M10).
  - |
    Tři příklady z katalogu. Podmínka `if (await locator.isVisible())` nečeká: když hláška v tu chvíli na stránce není, aserce uvnitř se přeskočí a test projde. `try/catch` kolem aserce zachytí její chybu, takže se o ní test nedozví a skončí zeleně. `test.only` spustí jen označené testy a souhrn `1 passed` vypadá zdravě, i když zbytek sady neběžel. U jiných anti-patternů si zkontroluj, že umíš stejně říct, co Playwright udělá a jaký výsledek ohlásí.
  - |
    `isVisible()` nečeká a vrátí stav v okamžiku dotazu. Aserce uvnitř proběhne, jen když už hláška na stránce je, a to záleží na načasování. Když se hláška neukáže nikdy, test projde pokaždé, takže ze zeleného běhu o hlášce nevíš nic.
  - |
    Vybírej podle rizika, frekvence a stability: nejdřív smoke a kritické toky, regresní testy na nalezené chyby, zvaž levnější úroveň (API). Nestabilní rozhraní a věci, které chtějí lidský úsudek, nech ruční. Nezapomeň na domluvu s týmem a testovatelnost (`data-testid`, reset dat).
---

V modulu 6 šlo o to, jak napsat test, který spolehlivě projde. V modulu 7 se otázka posunula:
**jaký test napsat**, aby hlídal chování, na kterém záleží, dal se spustit kdykoli znovu a při
chybě v aplikaci opravdu spadl.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  M6["M6 · Akce, aserce a čekání"]
  L1["Od test casu k testu<br/>co převést a jak to pojmenovat"]
  L2["Izolace, hooky a data<br/>nezávislé a opakovatelné testy"]
  L3["Negativní scénáře<br/>a anti-patterny"]
  M8["M8 · Debugging<br/>co s testem, který spadl"]
  M6 -->|"funkční test"| L1
  L1 -->|"co test hlídá"| L2
  L2 -->|"kdy test selže"| L3
  L3 --> M8
```

- **[Od test casu k testu](#/lekce/m07-l01):** předpoklady se stávají přípravou, kroky akcemi a
  očekávané výsledky asercemi, ale ne jedna k jedné. Sady se tvoří tagy a anotace váže test na
  ID test casu.
- **[Izolace, hooky a testovací data](#/lekce/m07-l02):** browser context má každý test vlastní,
  server a jeho data jsou společné. Co test zakládá, dostane jedinečné jméno. Jeden řádek dat je
  jeden test.
- **[Negativní scénáře a anti-patterny](#/lekce/m07-l03):** nejdřív důkaz odmítnutí, potom
  nezměněný stav. U každého testu se ptej, co by se muselo pokazit, aby spadl.

Na rozhodnutí z tohohle modulu navážou pozdější: sdílenou přípravu převezmou
[fixtures](#/lekce/m09-l03/co-fixture-dela), sdílené přihlášení [`storageState`](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou), review testů
[týmová praxe](#/lekce/m12-l02/code-review-testu) a výběr podle rizika [závěrečný projekt](#/lekce/m14-l01/testovaci-plan).

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím převést manuální test case na test a zdůvodnit, co přebírám beze změny, co jinak a co
  vůbec.
- [ ] Rozlišuji silný a slabý důkaz výsledku a hledám ten silný.
- [ ] Pojmenuji test jako specifikaci chování a rozdělím ho na Arrange, Act a Assert.
- [ ] Umím rozhodnout, co automatizovat jako první, podle rizika, frekvence a stability.
- [ ] Používám tagy (`{ tag: '@smoke' }`, `--grep "@smoke"`) a anotace pro vazbu na test case.
- [ ] Vím, co je browser context a worker, a umím vysvětlit, proč závislé testy jednou projdou a
  jindy spadnou.
- [ ] Vím, kdy použít `beforeEach` a jaká rizika má `beforeAll`.
- [ ] Připravím jedinečná data pro všechno, co test na serveru vytváří.
- [ ] Napíšu parametrizovaný test s jedinečnými názvy a vím, proč nestačí smyčka uvnitř testu.
- [ ] Navrhnu negativní test se správným pořadím asercí a řeknu, co neověřuje.
- [ ] Poznám a opravím anti-patterny z katalogu a umím vysvětlit, proč škodí.

:::tip Odemkne se další úroveň Honu na bugy
Až checkpoint označíš jako hotový, odemkne se druhá úroveň [Honu na bugy](#/hon). Tajné chyby
v ní jsou ve formulářích a na hranicích povolených hodnot, takže se hodí negativní testy
a hraniční hodnoty z tohohle modulu.
:::
