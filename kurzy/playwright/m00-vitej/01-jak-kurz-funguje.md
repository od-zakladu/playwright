---
id: m00-l01
nazev: Jak tento kurz funguje
cas: 20
cil: |
  Po této lekci:
  - víš, v jakém pořadí jdou moduly, jak je postavená lekce a jaké tempo čekat,
  - umíš spustit učebnici a víš, kde jsou cvičení, Bug mód, poznámky, kvízy a slovníček,
  - tušíš, proč zelený test sám o sobě nic nedokazuje,
  - víš, k čemu je checkpoint a co dělat, když uvízneš.
pojmy:
  - pojem: Aplikace pod testem
    anglicky: SUT, system under test
    vysvetleni: |
      Systém, který testuješ. V kurzu je to cvičný **QA E-Shop** na `http://localhost:3000`.
      Běží na tvém počítači a data drží jen v paměti, takže po restartu je zase ve výchozím
      stavu.
  - pojem: Bug mód
    vysvetleni: |
      Funkce cvičného e-shopu, která do něj na povel zanese konkrétní chybu nebo neškodnou
      změnu. Slouží k ověření, že test chybu chytí a kvůli neškodné změně nespadne.
  - pojem: Checkpoint
    vysvetleni: |
      Stránka na konci modulu s otázkami na souvislosti a se sebehodnocením. Kdo prochází
      kurz s lektorem, probere ji s ním podobně jako na review.
kviz:
  - otazka: |
      Test cvičení na zdravém e-shopu prošel, ale učebnice hlásí, že se zapnutým bugem
      „Košík špatně sčítá cenu“ **prošel také**. Co to nejspíš znamená?
    moznosti:
      - text: Test neporovnává to, co bug rozbíjí. Chybí mu ověření ceny.
        spravne: true
        proc: |
          Ano. Test provedl kroky, ale na místo, kde se chyba projeví, se nepodíval. Znáš to
          z manuálního testování: kroky bez porovnání s očekávaným výsledkem nic neodhalí.
      - text: Bug se nezapnul, protože na stránce Bug mód zůstal vypnutý. Nejdřív ho tam zapni ručně.
        proc: |
          Ne. Ověření si bug zapíná samo, jen pro svůj druhý běh. Přepínač na stránce Bug mód
          slouží k prohlížení chyby v prohlížeči a k testům spouštěným z terminálu.
      - text: Test je v pořádku, na zdravém e-shopu prošel. Chyba je vlastnost aplikace, ne testu.
        proc: |
          Ne. Test má regresi ohlásit. Když zůstane zelený i nad rozbitou aplikací, nehlídá to,
          kvůli čemu vznikl.
      - text: Test je nestabilní, jednou bug chytí a jindy ne. Stačí pustit ověření znovu.
        proc: |
          Nestabilní (*flaky*) test dává při stejném stavu různé výsledky. Tady nic takového
          vidět není: test se na cenu nedívá, takže opakování nepomůže.
  - otazka: |
      Kolega má kurz otevřený jen ve webové verzi a diví se, že u cvičení nenajde ověření testu
      ani stránku Bug mód. Jak mu to vysvětlíš?
    moznosti:
      - text: Je to chyba webové verze, ověřování má fungovat všude. Stačí stránku načíst znovu.
        proc: |
          Ne. Webová verze je statická stránka, testy v ní nemá co spustit a e-shop neběží.
      - text: Obojí se odemkne po prvním checkpointu, do té doby je kurz jen ke čtení.
        proc: |
          Ne. Po checkpointech se odemykají jen úrovně Honu na bugy, a ten navíc také patří do
          lokální verze.
      - text: K ověřování, Bug módu a e-shopu je potřeba lokální verze na vlastním počítači.
        spravne: true
        proc: |
          Ano. Testy a e-shop běží u tebe, web ukládá jen postup do prohlížeče.
      - text: Stačí na webu nainstalovat rozšíření do prohlížeče, které testy spustí místo učebnice.
        proc: |
          Ne. Žádné takové rozšíření kurz nemá, testy spouští Playwright v projektu na počítači.
  - otazka: |
      Na kurz máš asi čtyři hodiny týdně a chceš rovnou začít modulem o lokátorech, protože
      vypadá nejpraktičtěji. Co na to říká stavba kurzu?
    moznosti:
      - text: Moduly na sobě nezávisí, takže pořadí je čistě věc chuti a nic tím neztratíš.
        proc: |
          Ne. Lokátory staví na tom, jak funguje stránka (M2), na prvním testu (M3) a na
          TypeScriptu (M4).
      - text: Projdi moduly popořadě, každý staví na předchozích.
        spravne: true
        proc: |
          Ano. Kurz jde od souvislostí k řemeslu a se čtyřmi hodinami týdně vyjde na několik
          měsíců.
      - text: Lokátory zvládneš hned, stačí si u neznámých slov otevřít bubliny ve slovníčku.
        proc: |
          Ne. Bublina vysvětlí slovo, ale nenahradí výklad a cvičení, na kterých modul stojí.
      - text: Kurz jiné pořadí nedovolí, další modul se otevře až po checkpointu.
        proc: |
          Ne. Osnova je přístupná celá, pořadí je doporučení, které má důvod.
  - otazka: |
      Chceš pokračovat na jiném počítači a mít tam splněné lekce i poznámky z lokální
      učebnice. Co tam musíš přenést?
    moznosti:
      - text: Nic, stačí tam kurz znovu stáhnout, postup je přece součástí projektu.
        proc: |
          Ne. Čerstvě stažený kurz tvůj postup neobsahuje. Soubor s postupem vzniká až u tebe,
          Git ho nesleduje a na druhý počítač se dostane, jen když ho tam zkopíruješ.
      - text: Data prohlížeče, protože učebnice si postup pamatuje jen v něm.
        proc: |
          To platí pro webovou verzi. Lokální učebnice zapisuje do souboru, takže přežije i
          vymazání prohlížeče.
      - text: Složku `cviceni/`, splněné lekce si učebnice odvodí z hotových testů.
        proc: |
          Ne. Testy jsou tvoje práce a přenést je chceš také, ale lekce, kvízy a poznámky z
          nich učebnice neodvodí.
      - text: Soubor `kurzy/playwright/postup.json`, který tam zkopíruješ.
        spravne: true
        proc: |
          Ano. Jsou v něm splněné lekce, kvízy, poznámky i stav cvičení. Git ho nesleduje,
          protože obsahuje i osobní poznámky, takže se přenáší zkopírováním souboru.
  - otazka: |
      U cvičení stojíš už půl hodiny na téže chybě. Které kroky dávají smysl? (vyber všechny)
    vice: true
    moznosti:
      - text: Opsat vzorové řešení do souboru, nechat ho ověřit a pokračovat další lekcí.
        proc: |
          Otevřít řešení je v pořádku. Zelené ověření opsaného kódu ale neříká nic o tom, co
          umíš napsat. Přečti ho, zavři a napiš test znovu.
      - text: Přepsat v testu očekávanou hodnotu na tu, která přišla v Received.
        proc: |
          Ne naslepo. Nejdřív rozhodni, kdo má pravdu, jestli aplikace, nebo test. Jinak test
          začne chybu potvrzovat, místo aby ji hlásil.
      - text: V hlášce porovnat, co test čekal (Expected) a co dostal (Received).
        spravne: true
        proc: |
          Ano. Rozdíl mezi oběma hodnotami bývá nejkratší cesta k příčině.
      - text: Napsat si do poznámek přesný popis problému, stejně jako v bug reportu.
        spravne: true
        proc: |
          Ano. Popis nutí oddělit, co víš, od toho, co jen předpokládáš, a máš hotový podklad
          k dotazu.
cviceni:
  - id: m00-c01
    nazev: Prohlídka učebnice a bug módu
    overeni: rucni
---

{{grafika m00-l01-kresba | První klávesa zapadá na místo, čeká tě dalších čtrnáct. Každá je jeden modul kurzu.}}

Začíná kurz automatizace testů s Playwrightem a TypeScriptem. V téhle lekci se ještě nic
neprogramuje: zorientuješ se v kurzu a v učebnici, aby pak pozornost mohla patřit obsahu,
a ne ovládání.

:::proc
Automatizace testů stojí na dvou věcech: na testování, které znáš, a na programování a
nástrojích, které jsou nové. Když se začne rovnou kódem, dá se opsat test z návodu, ale po
první chybě není o co se opřít.

Kurz proto jde v pořadí **souvislosti, pak řemeslo**. U každé věci se nejdřív dozvíš, jaký
problém řeší a jak funguje. Celým kurzem se přitom bude vracet jedna otázka: **jak poznáš,
že test opravdu něco hlídá?**
:::

:::tester
Lekci můžeš číst jako test case, který platí pro tebe:

- **Cíl lekce** je očekávaný výsledek.
- **Výklad a cvičení** jsou kroky.
- **Kvíz a ověření cvičení** jsou porovnání skutečnosti s očekáváním.

A platí totéž co u test casu: projít kroky a nic neporovnat nestačí.
:::

## Kurz po částech

Kurz má 15 modulů, M0 až M14. Každý staví na předchozích, proto je projdi popořadě.

- **M0 až M2: kontext a nástroje.** Proč automatizovat, pracovní prostředí a jak funguje
  web pod povrchem, tedy to, s čím Playwright pracuje.
- **M3: první výhra.** Nahraješ první test a rozebereš ho.
- **M4: TypeScript.** Tolik programování, kolik testy potřebují.
- **M5 až M8: řemeslo.** Hledání prvků na stránce, ověřování a čekání, návrh testů a
  hledání příčiny, když test spadne.
- **M9 až M12: větší sada v týmu.** Architektura testů, API, konfigurace a automatické
  spouštění na serveru.
- **M13: důvěra v testy a AI.** Kdy test lže a jak zkontrolovat test od AI.
- **M14: závěrečný projekt.** Vlastní sada testů podle zadání.

Mapu modulů jako cestu dovedností ukazuje ještě
[M0 · Jak se mění role testera](#/lekce/m00-l03/cesta-kurzem-jako-pipeline-dovednosti).

**Tempo.** Kurz je psaný pro samostatné studium 3 až 5 hodin týdně. Odhady času u lekcí
dávají dohromady asi 60 hodin, takže počítej zhruba s 12 až 20 týdny (stav k prosinci 2026).

## Učebnice a aplikace pod testem

Učebnici spouští jeden příkaz v terminálu ve složce projektu. Co se při tom děje a co jsou
`npm` a Node.js, vysvětlí [M1](#/lekce/m01-l01/node-js-javascript-mimo-prohlizec).

```powershell
npm run kurz
```

Otevře se rozcestník kurzů na `http://localhost:4000`, tam vyber Playwright. Stejný příkaz
spustí i cvičný e-shop na `http://localhost:3000`, pokud už na tom portu něco neběží.

E-shop je tvoje **aplikace pod testem** (*SUT*). Má přihlášení, produkty, košík, objednávku a
kontaktní formulář. Data si drží jen v paměti: po restartu zmizí košíky, objednávky i nové
registrace.

V osnově vedle úzké lišty jsou moduly a lekce, hledat v ní můžeš i zkratkou
<kbd>Ctrl</kbd>+<kbd>K</kbd>. V liště najdeš ikony pro
<svg class="i" aria-hidden="true"><use href="/ikony.svg#book-open"/></svg> [slovníček](#/slovnicek),
<svg class="i" aria-hidden="true"><use href="/ikony.svg#keyboard"/></svg> [tahák příkazů](#/tahak),
<svg class="i" aria-hidden="true"><use href="/ikony.svg#bug"/></svg> [Bug mód](#/bugy) a
<svg class="i" aria-hidden="true"><use href="/ikony.svg#crosshair"/></svg> [Hon na bugy](#/hon).
Podtržený termín v textu po najetí myší nebo kliknutí ukáže vysvětlení.

## Jak vypadá lekce

Lekce mají společnou kostru. Ne každá má všechny části.

| Část | K čemu je |
|---|---|
| **Cíl lekce** | Co budeš po lekci umět. Na konci si to zkontroluj. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#compass"/></svg> **Proč a jak to souvisí** | Jaký problém téma řeší a kam zapadá. Nepřeskakuj ji. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#link"/></svg> **Z manuálního testování už znáš** | Most od známého k novému. |
| **Výklad** | Jak věc funguje, se schématy a ukázkami. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#mouse-pointer-click"/></svg> **Vyzkoušej si** | Malá úloha během čtení, nic ji neověřuje. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#microscope"/></svg> **Pod kapotou** | Sbalené podrobnosti, které k dalšímu postupu nutně nepotřebuješ. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#target"/></svg> **Cvičení** | Praktický úkol. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#bug"/></svg> **Časté omyly** | Co se typicky pokazí a jak to poznáš. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#list-checks"/></svg> **Shrnutí** | To hlavní na jednom místě. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#library"/></svg> **Zdroje a kam dál** | Odkud jsou fakta a kde číst dál. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#circle-help"/></svg> **Kvíz** | Situace k rozhodnutí, u každé možnosti je vysvětlení. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#book-open"/></svg> **Nové pojmy** | Pojmy zavedené v lekci, najdeš je i ve slovníčku. |
| <svg class="i" aria-hidden="true"><use href="/ikony.svg#notebook-pen"/></svg> **Moje poznámky** | Tvůj prostor, ukládá se sám. |

## Cvičení a jejich ověření

Část cvičení je ruční: projdeš kroky a na kartě klikneš na **Hotovo**. Od modulu M1 přibývají
cvičení se souborem, do kterého píšeš test. Na jejich kartě je tlačítko **Ověřit**, které test
spustí Playwrightem bez viditelného okna prohlížeče. Tlačítka karty, průběh ověření a čtení
výsledku si projdeš v [M1 u prvního cvičení se souborem](#/lekce/m01-l04/co-dela-tlacitko-overit).

## Bug mód: proč zelená nestačí

Test dělá dvě věci: **provádí akce** a **ověřuje stav proti očekávání**. Když ověření chybí
nebo se dívá jinam, test zůstane zelený i nad rozbitou aplikací. Proto má cvičný e-shop **Bug
mód**, který do něj na povel zanese chybu, a test ji musí poznat:

- u bugu typu **chyba** (skutečná regrese) má test zčervenat,
- u bugu typu **stabilita** (změna, která uživateli nic nerozbije) má zůstat zelený.

Na stránce [Bug mód](#/bugy) si chybu můžeš zapnout, prohlédnout v prohlížeči a tlačítkem
**Vypnout** zase zrušit. Po přepnutí obnov stránku e-shopu (<kbd>F5</kbd>). Jak s bugy pracuje
ověření cvičení, včetně obou typů, rozebere
[M1 u prvního cvičení](#/lekce/m01-l04/bug-mod-v-overeni), až budeš mít vlastní test.

## Hon na bugy

Bug mód ti chybu pojmenuje. [Hon na bugy](#/hon) ne: učebnice tajně vybere jednu regresi a
ty ji tlačítkem **Zapnout tajnou chybu v e-shopu** zapneš. Pak ji hledáš ručně, sepíšeš bug
report a do `kurzy/playwright/cviceni/hon/` napíšeš test, který ji chytí. Test musí na zdravém e-shopu projít a
s tajnou chybou zčervenat. Úrovně se odemykají po checkpointech modulů M6, M7 a M10, do té
doby se jím zabývat nemusíš.

## Poznámky a postup

Pod lekcí je pole **Moje poznámky**, ukládá se samo. Lekci označíš za hotovou tlačítkem
**Hotovo** v dolní liště, kvíz se zapíše po zodpovězení všech otázek. V lokální učebnici jde
vše spolu se stavem cvičení do souboru `kurzy/playwright/postup.json`. Ten zůstává jen
na tvém počítači: Git ho nesleduje, protože obsahuje i osobní poznámky. Na jiný počítač nebo
do zálohy ho dostaneš zkopírováním souboru.

Do poznámek piš hlavně **otázky** a místa, která ti nejsou jasná. Po lekci zkus shrnout hlavní
myšlenku třemi větami bez dívání do textu. Když to nejde, víš, k čemu se vrátit.

Ve **webové verzi** kurzu nefunguje ověřování cvičení, Bug mód, Hon na bugy ani e-shop,
k tomu potřebuješ lokální verzi na svém počítači. Postup se na webu ukládá do prohlížeče.

## Checkpoint na konci modulu

Každý modul uzavírá **checkpoint**. Nemá kvíz. Má otázky typu „vysvětli, proč“ a „co by se
stalo, kdyby“ a seznam k sebehodnocení. Nejde o definice, ale o souvislosti.

Odpověz si písemně do poznámek. Pokud kurz procházíš s lektorem, proberte odpovědi a tvoje
cvičení spolu, stejně jako na code review.

## Když uvízneš

Uvíznout je běžná součást práce s testy. Postup:

1. **Přečti celou hlášku.** U ověření hodnoty hledej `Expected` a `Received`. Takhle hlásí
   chybu test košíku se třemi kusy Bug Mug a zapnutým bugem:

   ```text
   Error: expect(locator).toHaveText(expected) failed
   Locator:  getByTestId('cart-total')
   Expected: "996 Kč"
   Received: "398 Kč"
   ```

   Test čekal tři kusy po 299 Kč plus dopravu 99 Kč, dostal cenu jednoho kusu s dopravou.
   Zápisu `getByTestId` zatím rozumět nemusíš.
2. **Popiš problém vlastními slovy**, ideálně do poznámek. Řešení často napadne už při psaní.
3. **Vrať se k části lekce**, které se problém týká.
4. **Otevři Řešení**, přečti ho, zavři a napiš test znovu.
5. **Polož otázku** lektorovi nebo kolegovi a přilož popis z bodu 2.

## Vyzkoušej si učebnici

{{cviceni m00-c01}}

Cvičení je ruční. Projdi kroky a na kartě klikni na **Hotovo**.

1. Otevři [cvičný e-shop](http://localhost:3000) v nové záložce a chvíli ho zkoumej
   explorativně. Přihlas se jménem `tester` a heslem `test123`.
2. Na stránce [Bug mód](#/bugy) zapni „Košík špatně sčítá cenu“.
3. V e-shopu si přidej do košíku tři kusy stejného zboží a najdi v košíku čísla, která spolu
   nesedí.
4. Bug zase **vypni**, obnov košík a porovnej ceny.
5. Otevři slovníček, najdi pojem „Bug mód“ a pod tuhle lekci napiš první poznámku: co od
   kurzu čekáš nebo čeho se obáváš.

:::odpoved
Pro tři kusy Bug Mug po 299 Kč: řádek zboží ukazuje správných 897 Kč, ale v souhrnu je u
položek jen 299 Kč a celkem 398 Kč včetně dopravy. Po vypnutí bugu je celkem 996 Kč. Pokud už
v košíku něco bylo, čísla budou jiná, rozpor mezi řádky a souhrnem ale zůstane.
:::

:::omyly
- **Učebnice nebo e-shop přestaly odpovídat.** Nejspíš skončil příkaz `npm run kurz`: zavřel
  se terminál nebo přišlo <kbd>Ctrl</kbd>+<kbd>C</kbd>. Spusť ho znovu a na další příkazy
  používej druhý terminál.
- **`Port 4000 je obsazený, hub už nejspíš běží.`** Učebnice už běží v jiném okně. Otevři
  `http://localhost:4000` v prohlížeči, podruhé ji nespouštěj.
- **E-shop se chová divně.** Zkontroluj, jestli nezůstal zapnutý Bug mód.
:::

:::shrnuti
- Moduly M0 až M14 jdou popořadě: kontext, první test, TypeScript, řemeslo, větší sada,
  důvěra a AI, vlastní projekt.
- `npm run kurz` spustí učebnici na `localhost:4000` a e-shop, aplikaci pod testem, na
  `localhost:3000`.
- Cvičení jsou ruční, nebo se souborem. Test ze souboru zkontroluje tlačítko **Ověřit**,
  podrobně až v M1.
- U bugu typu *chyba* má test zčervenat, u typu *stabilita* zůstat zelený.
- **Zelený test bez ověření nic nedokazuje.**
- Postup a poznámky jsou v `kurzy/playwright/postup.json`. Git ho nesleduje, na jiný počítač
  ho zkopíruj.
- Když uvízneš: hláška, popis problému, lekce, řešení, otázka.
:::

:::zdroje
- [Playwright: Writing tests](https://playwright.dev/docs/writing-tests) – test provádí akce a
  ověřuje stav proti očekávání (stav k prosinci 2026).
- [Playwright: Running and debugging tests](https://playwright.dev/docs/running-tests) –
  spouštění příkazem `npx playwright test` a běh bez okna prohlížeče (stav k prosinci 2026).
:::
