---
id: m00-cp
typ: checkpoint
nazev: "Checkpoint: Vítej v kurzu"
cas: 45
cil: |
  Ověřit, že rozumíš tomu, proč a kdy má automatizace smysl, co automatický test ověří a co
  ne, jak se mění role testera, co v testu dělá Playwright a jak se pracuje s učebnicí.
otazky:
  - Vysvětli vlastními slovy, proč ruční regrese s rostoucí aplikací přestává stačit. Co přesně automatizace zlevňuje a co stojí práci navíc?
  - Co by se stalo, kdyby tým po zautomatizování regrese přestal zkoumat aplikaci ručně? Uveď příklad chyby v cvičném e-shopu, kterou by test košíku neviděl.
  - Test cvičení na zdravém e-shopu prošel. Proč to nestačí, co k tomu přidá druhý běh s bugem a co se od testu čeká u bugu typu *chyba* a co u typu *stabilita*?
  - Vyber jeden test case z praxe nebo z lekce Proč automatizovat, který dává smysl automatizovat, a jeden, který ne. Zdůvodni obojí přes riziko, frekvenci, stabilitu a ROI. Co by se změnilo, kdyby se hlídaná stránka předělávala každý sprint?
  - V cvičném e-shopu počítá součet košíku server, dopravu dopočítává až stránka. Na které úrovni dává smysl ověřit násobení množstvím, kde hranici dopravy zdarma (999, 1 000 a 1 001 Kč) a co zůstane na E2E test?
  - Co by se v každodenní práci dělo v týmu, jehož sada má 500 E2E testů a žádné unit ani API testy?
  - Proč může být sada, ve které každý test selže bez důvodu jen výjimečně, červená skoro pořád? Co vyřeší automatické opakování neúspěšných testů a co ne?
  - V nočním běhu jsou tři testy červené. Jaké druhy příčin přicházejí v úvahu a co se u každé udělá? Které z toho je práce navíc oproti ručnímu testování?
  - Které tři dovednosti z manuálního testování považuješ v automatizaci za nejcennější a proč? Co je naopak potřeba se doučit?
  - Jaký je rozdíl mezi knihovnou a frameworkem? Co by se stalo, kdyby někdo spustil soubor s testem příkazem `node`, a proč?
  - Popiš zjednodušeně, co se děje mezi testem a prohlížečem, když test klikne na tlačítko. Proč před krokem stojí `await` a co Playwright udělá, když je tlačítko ještě zakázané?
  - Dva testy mají každý vlastní browser context a oba prošly v projektu s enginem WebKit. Co z toho neplyne o nezávislosti testů a o Safari?
vzory:
  - |
    Sada ruční regrese roste s každou novou funkcí, čas testerů ne, a častější releasy ji chtějí spouštět častěji. Automatizace zlevňuje opakované spuštění, ne vymyšlení a napsání testu. Navíc stojí napsání, údržba po změnách aplikace, prostředí, data a prošetřování červených výsledků.
  - |
    Automatický test ověřuje jen známé očekávání, které má zapsané; nové a nečekané chyby hledá explorace. Test, který porovnává cenu v košíku, například nepozná překlep v nadpisu domovské stránky (bug `nadpis-preklep`). Čas uvolněný z regrese proto má jít do zkoumání aplikace a do návrhu lepších testů, jinak zelená sada dává falešný klid.
  - |
    Zelený test může jen proklikat stránku a nic neporovnat. Druhý běh nad rozbitou aplikací ukáže, jestli se dívá na místo, kde se chyba projeví. U bugu typu *chyba* musí aspoň jeden test zčervenat. U typu *stabilita* se uživateli nic nerozbilo, takže musí projít všechny testy.
  - |
    Vhodný kandidát má vysoké riziko, spouští se často, má stabilní chování a data, která jdou připravit, a výsledek jde ověřit bez lidského úsudku. Nevhodný je například jednorázové ověření, posouzení vzhledu nebo rychle se měnící rozhraní. Přínos (ušetřené opakování) musí převýšit napsání i údržbu. Když se stránka předělává každý sprint, údržba přínos spolkne a rozumné je počkat, až se ustálí, případně ověřovat na nižší vrstvě.
  - |
    Násobení množstvím počítá server, takže ho jde ověřit přes API bez prohlížeče. Dopravu dopočítává stránka, proto ji API test neuvidí; hranice 999, 1 000 a 1 001 Kč by šly levně ověřit unit testem, kdyby byl výpočet samostatná funkce, a z cen produktů je v košíku složit nejde. Na E2E test zůstane, že se součet a doprava uživateli v košíku a pokladně správně zobrazí.
  - |
    Výsledek by přicházel pozdě, protože každá kontrola jde přes prohlížeč. Testy by byly častěji nestabilní, z červené by nebylo poznat, která část je rozbitá, a jedna změna rozhraní by znamenala mnoho oprav. Tým by sadu začal obcházet. Této podobě se říká zmrzlinový kornout; náprava je přesouvat ověřování logiky níž.
  - |
    Pravděpodobnosti se násobí: u 200 testů, z nichž každý selže bez důvodu v 0,5 % běhů, projde celá sada jen asi ve 37 % běhů. Automatické opakování planý poplach ztiší, ale příčinu neodstraní. Občasná skutečná chyba, třeba souběh, se tím navíc schová mezi falešné a červená přestane něco znamenat.
  - |
    Může jít o chybu v aplikaci (bug report), chybu v testu nebo zastaralé očekávání (oprava testu), problém prostředí (domluva se správcem) nebo nestabilitu (hledání příčiny). Než se cokoli přepíše, je potřeba rozhodnout, kdo má pravdu. Toto prošetřování a údržba testů jsou práce, kterou ruční testování v této podobě nemá.
  - |
    Hodnotí se zdůvodnění, ne konkrétní trojice. Silní kandidáti jsou volba toho, co ověřit, výběr dat testovacími technikami, analýza rizik, znalost domény, bug report a kritické myšlení: rozhodují, co má test hlídat. Doučit je potřeba programování a údržbu kódu, nástroje, Git, CI a domluvu s vývojáři o testovatelnosti.
  - |
    Knihovnu volá tvůj kód, framework volá tvůj kód sám. `test()` funkci jen zaregistruje a test runner ji později zavolá a dodá jí `page`, proto se spouští `npx playwright test`. Příkaz `node` nad souborem cvičení skončí hláškou `SyntaxError: Cannot use import statement outside a module`; a i kdyby se soubor načetl, testy by neměl kdo spustit.
  - |
    Test běží v Node.js mimo prohlížeč. Playwright posílá příkazy samostatnému procesu prohlížeče a čeká na odpověď, proto před krokem stojí `await`. Před kliknutím ověří, že lokátoru odpovídá jediný prvek a že je viditelný, nehýbe se, nic ho nezakrývá a je povolený. U zakázaného tlačítka čeká, a když se do limitu nepovolí, akce selže.
  - |
    Browser context odděluje cookies a úložiště prohlížeče, ne data na serveru: účty, objednávky a produkty e-shopu jsou pro testy společné, takže se testy přes ně pořád mohou ovlivnit. WebKit od Playwrightu je jádro příbuzné se Safari, ne Safari samotné. Průchod v projektu WebKit proto nedokazuje, že aplikace funguje v Safari na skutečném zařízení.
---

V modulu 0 se ještě nepsaly testy. Vznikl v něm rámec, do kterého zapadne všechno další:
**proč** se v automatizaci něco dělá, **kdy** to dává smysl a čím se to dělá.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  L1["Jak kurz funguje<br/>učebnice, cvičení, Bug mód"]
  L2["Proč automatizovat<br/>regrese, ROI, pyramida, flaky"]
  L3["Role testera<br/>dovednosti, Playwright"]
  M1["M1 · Pracovní prostředí"]
  L1 -->|"zelený test sám nic nedokazuje"| L2
  L2 -->|"které testy stojí za napsání"| L3
  L3 -->|"čím a v čem se budou psát"| M1
```

- **[Jak tento kurz funguje](#/lekce/m00-l01):** učebnice, ověřování cvičení a jedna
  myšlenka, která se bude vracet. **Zelený test není automaticky dobrý test**, proto ho kurz
  zkouší nad schválně rozbitou aplikací.
- **[Proč automatizovat](#/lekce/m00-l02):** automatický test ověřuje jen to, co má zapsané.
  Vyplatí se tam, kde je vysoké riziko i frekvence a málo změn. Logika se ověřuje co nejníž,
  cesta uživatele nahoře a nestabilní testy berou důvěru celé sadě.
- **[Jak se mění role testera](#/lekce/m00-l03):** o tom, co test hlídá, rozhodují testerské
  dovednosti. Playwright Test je framework s test runnerem, který ovládá prohlížeč zvenku.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit, proč ruční regrese přestává stačit a co automatizace zlevňuje.
- [ ] Umím na příkladu ukázat, že automatický test ověřuje jen to, co porovnává.
- [ ] Umím vysvětlit, k čemu je Bug mód a jak se liší bugy typu *chyba* a *stabilita*.
- [ ] Umím vyjmenovat náklady automatizace včetně údržby a odhadnout ROI konkrétního scénáře.
- [ ] Umím popsat testovací pyramidu a říct, proč E2E testů nemá být nejvíc.
- [ ] Umím vysvětlit, čím flaky testy poškozují celou sadu.
- [ ] Vím, které dovednosti si nesu z manuálního testování a které je potřeba se doučit.
- [ ] Umím popsat, čím se zabývá QA automation engineer a čím SDET.
- [ ] Umím popsat rozdíl mezi knihovnou a frameworkem a co dělá test runner.
- [ ] Umím zjednodušeně nakreslit cestu od testu přes Playwright a prohlížeč k e-shopu.
- [ ] Vím, kde v učebnici najdu cvičení, Bug mód, poznámky a slovníček a co dělat, když uvíznu.
