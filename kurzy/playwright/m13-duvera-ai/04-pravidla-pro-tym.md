---
id: m13-l04
nazev: Pravidla pro tým
cas: 60
cil: |
  Po této lekci:
  - při review testu hledáš místa, kde se zelená dá získat bez ochrany (oslabená aserce, vyřazený test, upravená očekávaná hodnota),
  - sleduješ stabilitu sady jako samostatnou metriku vedle úspěšnosti a víš, co v ní počítat,
  - umíš popsat, jak tým flaky test vyřadí z blokujícího běhu (anotace, tag, `--grep-invert`), aby ochrana nezmizela potichu,
  - u červeného testu přikládáš trace jako důkaz, ne jen větu „nefunguje to“,
  - znáš čtyři pravidla pro AI v repu a dokážeš je zdůvodnit.
pojmy:
  - pojem: Stabilita testů (metrika)
    anglicky: test stability
    vysvetleni: |
      Číslo, které říká, jak moc se na sadu dá spolehnout, že je červená jen kvůli chybě.
      Sleduje se vedle úspěšnosti: kolik testů za běh skončilo jako flaky, kolik jich
      je v karanténě a jak dlouho. Zelených 100 % s retry a karanténou může být horší stav než 97 % bez nich.
  - pojem: Instrukce pro AI v repu
    anglicky: repository instructions for AI
    vysvetleni: |
      Textový soubor v repozitáři, který říká AI asistentovi, jak má s kódem
      zacházet: co dělat, co nikdy nedělat a podle čeho psát testy. Je to
      domluva týmu zapsaná na místě, kde ji asistent i lidé najdou.
kviz:
  - otazka: |
      V pull requestu kolegy zčervenal test ceny v košíku. Commit „opraven test“ mění v testu
      očekávanou částku z `996 Kč` na `897 Kč` a nic jiného. Co uděláš při review?
    moznosti:
      - text: Schválím, test je teď zelený a CI projde.
        proc: |
          Zelená vznikla úpravou očekávané hodnoty. Podle specifikace s dopravou je správně
          `996 Kč`, takže nová hodnota může potvrzovat chybu aplikace.
      - text: Zeptám se, podle čeho je nová hodnota správná. Spočítám ji ze specifikace a ověřím, jestli selhání nebylo chybou aplikace, třeba přes trace.
        spravne: true
        proc: |
          Ano. Změna očekávané hodnoty musí mít zdůvodnění ve specifikaci, ne v tom, co aplikace
          zrovna vrací. Trace ukáže, co se opravdu stalo.
      - text: Požádám o přidání `test.skip`, ať test nebrzdí release.
        proc: |
          Přeskočený test nechrání nic. Navíc by to zakrylo možný bug v aplikaci.
  - otazka: |
      Sada má 400 testů a 98 % úspěšnost. Za týden přibylo 30 testů v karanténě, protože
      „dělaly zbytečně červenou“. Co z čísel plyne?
    moznosti:
      - text: Sada se zlepšila, červených testů je méně.
        proc: |
          Červených je méně, protože část testů přestala běžet. Ochrana se snížila, ne zlepšila.
      - text: Úspěšnost sama nestačí. Potřebuješ vidět i počet a stáří testů v karanténě a počet flaky testů za běh.
        spravne: true
        proc: |
          Ano. Karanténa bez sledování zvedá úspěšnost tím, že ubírá ochranu. Stabilita se čte
          z víc čísel najednou.
      - text: Karanténa je chyba a nikdy se nemá používat.
        proc: |
          Karanténa je legitimní nástroj, když je viditelná, s vlastníkem a s termínem.
          Problém je karanténa bez dohledu.
  - otazka: |
      Tým chce, aby testy označené `@karantena` neblokovaly merge, ale aby se dál spouštěly
      a bylo vidět, jestli už prochází. Co sedí?
    moznosti:
      - text: Smazat je a vrátit, až se opraví.
        proc: |
          Po smazání se ztratí test i znalost, co hlídal. Karanténa má být vratná a viditelná.
      - text: Hlavní běh s `--grep-invert @karantena` blokuje merge, vedlejší běh s `--grep @karantena` jen informuje.
        spravne: true
        proc: |
          Ano. `--grep-invert` vynechá testy se shodným výrazem a `--grep` spustí jen je.
          Karanténa tak nezmizí z dohledu.
      - text: "Přidat `retries: 5`, aby nakonec prošly."
        proc: |
          Retry skryje nestabilitu za zelenou. Test dál selhává, jen se to nepozná.
  - otazka: |
      Kolega napíše do ticketu „test objednávky padá, nefunguje to“. Co mu v ticketu
      nejvíc chybí, aby šlo rozhodnout, jestli je chyba v testu, nebo v aplikaci?
    moznosti:
      - text: Delší popis, jak se cítí.
        proc: |
          Popis nálady chybu nevysvětlí. Chybí důkaz, ne slova.
      - text: Trace selhaného běhu, na kterém jsou vidět akce, snímky stránky a síťová volání.
        spravne: true
        proc: |
          Ano. Trace ukazuje, co test dělal a co aplikace odpověděla, takže se dá posoudit,
          kde je chyba (jak trace číst, ukázala [M8](#/lekce/m08-l02/prohlidka-padleho-testu)).
      - text: Číslo verze Playwrightu.
        proc: |
          Verze může pomoct u chyby nástroje. Pro rozhodnutí „test, nebo aplikace“ je potřeba vidět
          průběh.
  - otazka: |
      AI asistent opraví padající test tak, že smaže poslední aserci o seznamu objednávek,
      protože „test se tím stabilizuje“. Které pravidlo z instrukcí pro AI to porušuje?
    moznosti:
      - text: Žádné, smazání aserce je legitimní způsob opravy.
        proc: |
          Smazáním aserce test nic nehlídá. Pravidlo výslovně říká, že aserce se neoslabují
          ani nemažou, aby test prošel.
      - text: „Neoslabuj a nemaž aserce, aby test prošel.“
        spravne: true
        proc: |
          Přesně. Správný postup je zjistit, jestli selhává aserce, nebo aplikace, a pokud
          aplikace, popsat podezření na bug.
      - text: „Lokátory ber z aktuální stránky.“
        proc: |
          Pravidlo o lokátorech se týká toho, odkud se berou selektory. Tady jde o aserci.
  - otazka: |
      V [lekci o ověření testu](#/lekce/m13-l02/bug-mod-jako-rucni-mutacni-testovani) jsi zapnul bug a sledoval, jestli test zčervená.
      Jak tuhle zkušenost využiješ jako review pravidlo týmu?
    moznosti:
      - text: U každého nového testu si v review vyžádáš odpověď na otázku, který bug by ho shodil, a u kritických testů to ověříš bug módem.
        spravne: true
        proc: |
          Ano. Je to ta samá otázka jako u mutačního testování, jen z pohledu reviewera.
      - text: Bug mód se v týmu nepoužívá, protože je jen v kurzu.
        proc: |
          Princip platí všude: do aplikace vneseš chybu a test ji musí chytit. V kurzu je
          k tomu hotový nástroj, v práci to bývá jiný způsob.
      - text: Review se zaměří jen na styl pojmenování.
        proc: |
          Styl je vedlejší. Klíčové je, jestli test hlídá, co má.
cviceni:
  - id: m13-c05
    nazev: Review testu kolegy
    soubor: cviceni/m13/05-review-objednavek.spec.ts
    reseni: reseni/m13/05-review-objednavek.spec.ts
    bug: skryta-m13-2
---

{{grafika m13-l04-kresba | Když si s týmem sepíšeš pravidla pro AI, můžeš se na ně při review testu odvolat.}}

Předchozí lekce učily, jak se test dá oklamat a jak to poznat. Tahle lekce z toho dělá
dohodu týmu: co se kontroluje při review, jak se měří spolehlivost sady, co se smí vyřadit
a jak se k tomu staví AI.

:::proc
Pravidla týmu jsou způsob, jak se zbavit spoléhání na to, že každý vždycky všechno
zkontroluje sám. Mechaniku [review](#/lekce/m12-l02/code-review-testu) a karantény popsala [M12](#/lekce/m12-l02/flaky-testy-v-tymu).
Tady k nim přidáš otázky z [Kdy test lže](#/lekce/m13-l01), z [Ověř, že test hlídá](#/lekce/m13-l02)
a z [AI jako pomocník](#/lekce/m13-l03) a uvidíš, jak vypadají jako pravidla, která se dají
zapsat a vyžadovat.
:::

:::tester Z manuálního testování už znáš
Peer review test casů: druhý tester se podívá, jestli je krok jednoznačný a jestli je očekávaný
výsledek ověřitelný. Tady stejné otázky klade někdo druhý na kód testu a navíc se ptá,
jestli by test chybu skutečně chytil.
:::

## Review testu: kde hledat falešnou zelenou

Review testu odpovídá na jinou otázku než review aplikačního kódu. Nestačí vědět, jestli kód
běží. Potřebuješ vědět, **jestli test hlídá**. Opřeš se o otázku z předchozích lekcí:

> Co by se muselo v aplikaci rozbít, aby tahle aserce zčervenala?

K ní patří několik signálů, které stojí za pozornost v diffu (rozdílu mezi starou a novou verzí):

- **Smazaná nebo zjemněná aserce.** Z `toHaveText('996 Kč')` se stalo `toBeVisible()`.
- **Změněná očekávaná hodnota.** Číslo se přepsalo na to, co aplikace právě ukazuje. Hodnota
  má vycházet ze specifikace, ne z výstupu.
- **Nový `test.skip` nebo `test.fixme`.** Test se nespustí, takže nechrání nic
  (to ukázala lekce [Kdy test lže](#/lekce/m13-l01/test-ktery-se-nespusti)).
- **Aserce bez zadání výsledku.** Test ověřuje jen status 200 nebo jen existenci prvku.
  Takové ověření platí i pro špatný výsledek.
- **Navýšený timeout nebo počet retry bez příčiny.** Příznak, že se léčí důsledek.

Seznam je pomůcka, ne úplný výčet. Kritické testy dál ověřuj tím, co jsi dělal v
[Ověř, že test hlídá](#/lekce/m13-l02/bug-mod-jako-rucni-mutacni-testovani): zapni bug, který má test chytit, a podívej se, jestli zčervená.

Komentář k takovému nálezu ať vede ke změně. Napiš, co jsi našel, čím to ohrožuje ochranu
a co navrhuješ: „Test ověřuje jen stav 200, takže neříká nic o obsahu odpovědi. Navrhuju
ověřit obsah podle požadavku.“

## Stabilita jako metrika

Úspěšnost běhu (kolik testů prošlo) je užitečné číslo, ale nepoví všechno. Sada, která je
zelená díky opakování a karanténě, vypadá stejně jako sada, která je zelená bez nich. Proto si
tým může zavést druhé číslo: **stabilitu testů**. Co do ní počítat, je rozhodnutí týmu.
Dobrý začátek jsou tři čísla:

- **Kolik testů v běhu skončilo jako flaky**, tedy selhaly napoprvé a při opakování prošly
  (kategorie z [Kdy test lže](#/lekce/m13-l01/retry-a-stitek-flaky)).
- **Kolik testů je v karanténě a jak dlouho.** Stáří je důležitější než počet: test, který je
  v karanténě půl roku, je ve skutečnosti smazaný, jen se tak nejmenuje.
- **Kolikrát se test v poslední době opakoval,** tedy jak často se zelená získala až druhým pokusem.

K tomu Playwright nabízí volbu příkazové řádky `--fail-on-flaky-tests`, která shodí celý běh,
jakmile je některý test označen jako flaky, a v konfiguraci stejnou věc dělá `failOnFlakyTests`.
Tým tak může rozhodnout, že flaky test nesmí potichu projít a jeho příčina se řeší hned.
Retry se zapínají zvlášť; v našem `playwright.config.ts` jsou na CI dva, lokálně žádné.

:::pozor Číslo, které se dá zlepšit špatným způsobem
Úspěšnost se zvedne i tím, že testy vyřadíš. Stabilita se zvedne i tím, že přestaneš
retry zobrazovat. Metrika má pomáhat rozhodovat, ne vypadat dobře: vedle ní vždy
sleduj, kolik ochrany v sadě zbylo.
:::

## Karanténa flaky testů: aby ochrana nezmizela potichu

Mechaniku karantény popsala lekce [Testy v týmu](#/lekce/m12-l02/flaky-testy-v-tymu): anotace `test.fixme`, tag
`{ tag: '@karantena' }`, blokující běh s `--grep-invert` a vedlejší s `--grep`, ticket, vlastník a termín.
Tady jde o to, jak ji držet pod kontrolou, aby nešla tajně zneužít.

**Anotace, nebo tag.** `test.fixme` označí test jako selhávající a Playwright ho nespustí.
Test s tagem (dokumentace: tag se zadá objektem s podrobnostmi při deklaraci, nebo tokenem `@`
v názvu) se naopak dál spouští volbou `--grep`, zatímco `--grep-invert` ho z blokujícího běhu
vynechá. Chceš-li vidět, jestli se test uzdravil, hodí se tag. Test, který nedává smysl spouštět,
patří pod anotaci.

Pravidla, která se dají zapsat do týmové dohody a která z karantény dělají nástroj, ne skrýš:

1. Do karantény jen s ticketem, vlastníkem a termínem, a **s trace** prvního selhání. Při
   návratu pak vidíš, co se změnilo.
2. Test se z karantény nevrací potichu: návrat do blokující sady projde review.
3. Počet a stáří testů v karanténě patří do stability (viz výše) a je téma pravidelného setkání.
4. Test, který v karanténě přesáhl dohodnutou dobu, se opraví, nebo se vědomě odstraní s
   odůvodněním. Mazání jen proto, aby nepřekáželo, ne.

## Trace jako důkaz

Slovo „nefunguje“ v ticketu nestačí. Playwright umí zaznamenat **trace** a otevřít ho v nástroji
Trace Viewer, což je grafický nástroj pro procházení zaznamenaných trace testů. Podle dokumentace
v něm na záložce Actions vidíš, jaký lokátor se použil pro každou akci a jak dlouho trvala, a k akcím jsou uložené kompletní
snímky DOM. Na záložce Network jsou všechny síťové požadavky z testu, ve Console výpisy z prohlížeče i z testu.

Pro tým z toho plynou dvě pravidla:

- **Červený test v ticketu nebo v review nese trace.** Kdo chybu čte, nemusí test pouštět znovu.
  Z trace pozná, jestli aplikace odpověděla špatně (chyba aplikace), nebo test čekal na něco jiného (chyba testu).
- **Trace se ukládá při selhání.** Náš `playwright.config.ts` má `trace: 'retain-on-failure'`.
  Dokumentace pro CI doporučuje `on-first-retry`: trace se zaznamená při prvním opakování
  neúspěšného testu. Co si tým vybere, záleží na tom, jestli se retry používají.


## Instrukce pro AI v repu

AI asistent pracuje s repozitářem, ve kterém pracuje celý tým. Pravidla, která mají platit pro
každého a pro každé spuštění, patří přímo do repozitáře jako **instrukce pro AI**. Tak
na ně nezapomene nikdo, kdo asistenta používá. Instrukce nic nevynucují: asistent je může
porušit, a proto zůstávají review, bug mód a trace i potom, co je napíšeš. Jestli a jak
konkrétní nástroj soubor s instrukcemi načítá, určuje dokumentace toho nástroje.

Projekt kurzu má takový soubor v kořeni: `AGENTS.md`, se stejným obsahem i jako
`.github/copilot-instructions.md`. Čtyři pravidla pro testy napsané s AI:

1. **Neoslabuj a nemaž aserce, aby test prošel.** Test, který projde po vyhození ověření,
   nic nehlídá. Selhávající aserci oprav jen tehdy, když je chybně napsaná, a řekni proč.
2. **Když test selže na chování aplikace, neupravuj test.** Popiš podezření na bug: co aplikace
   udělala, co měla udělat a podle čeho to poznáš (trace, screenshot, odpověď API).
3. **Nepřidávej `test.skip` ani `test.fixme` bez vysvětlení.** Přeskočený test je ztracená
   ochrana. Když ho přeskočit musíš, napiš důvod a navrhni, jak ho vrátit.
4. **Lokátory ber z aktuální stránky, ne si je vymýšlej.** Než napíšeš lokátor, podívej se
   na skutečnou stránku nebo její accessibility snapshot a použij role a názvy, které tam jsou.

Každé z nich odpovídá jedné lekci tohoto modulu: první a druhé lekcím
[Kdy test lže](#/lekce/m13-l01) a [Ověř, že test hlídá](#/lekce/m13-l02), třetí přeskočenému testu od
healeru v [AI jako pomocník](#/lekce/m13-l03/preskoceny-test-od-healeru), čtvrté vymyšleným lokátorům
z téže lekce. Do vlastního projektu si `AGENTS.md` zkopíruj a části o kurzu nahraď pravidly svého týmu.

:::kapota Proč pravidla zapisovat, když mají být samozřejmá
Pravidlo, které existuje jen v hlavách, se při tlaku termínu obchází a nový člen týmu ho nezná.
Zapsané pravidlo se dá v review odkázat („porušuje pravidlo 3“), takže se z diskuse o
vkusu stane kontrola proti dohodě.
:::

## Cvičení: review testu kolegy

Kolega poslal k review API test seznamu objednávek. Je zelený, ověřuje stav odpovědi a vypadá hotově.
V souboru `cviceni/m13/05-review-objednavek.spec.ts` najdeš jeho test a TODO s poznámkami k review.
Požadavek zní: přihlášený uživatel, který právě vytvořil novou objednávku, ji v seznamu
objednávek najde a obsah odpovídá tomu, co při vytvoření zadal.

{{cviceni m13-c05}}

Postup:

1. Přečti test kolegy a odpověz na otázku z lekce: co by se muselo rozbít, aby zčervenal?
   Odpověď napiš do komentáře `RE:`.
2. Doplň test podle požadavku: vytvoř objednávku přes API (po přihlášení a přidání zboží
   do košíku), načti seznam a ověř, co požadavek slibuje. Očekávané hodnoty vezmi ze specifikace
   a z odpovědi na vytvoření, ne ze seznamu, který testuješ.
3. Spusť soubor na zdravém e-shopu: musí být zelený.
4. Klikni na „Ověřit cvičení“. Ověření pustí test i na dalších verzích e-shopu. Které to
   jsou, ti neřekne. Hlídej požadavek.

:::omyly
- **Aserce jen na stav odpovědi**: `200` vrátí i odpověď se špatným obsahem.
- **Kontrola počtu položek**: server drží objednávky všech testů a počet se mění. Hledej
  podle čísla vytvořené objednávky.
- **Očekávané hodnoty opsané ze seznamu**: test pak potvrdí i chybu. Vezmi je z odpovědi na vytvoření
  a ze specifikace.
- **Karanténa bez ticketu a vlastníka**: za půl roku se nikdo neodváží test smazat ani opravit.
- **Pravidla pro AI jako záruka**: jsou to instrukce, ne technické omezení. Review zůstává.
:::

:::shrnuti
- Review testu se ptá, co test hlídá. Signály: smazané nebo zjemněné aserce, přepsaná očekávaná hodnota, nový `test.skip`/`test.fixme`.
- Stabilita je metrika vedle úspěšnosti: flaky testy za běh, počet a stáří testů v karanténě.
- `--fail-on-flaky-tests` a `failOnFlakyTests` shodí běh, když je některý test flaky.
- Karanténa: `test.fixme` nebo tag (`{ tag: '@karantena' }`), blokující běh s `--grep-invert`, vedlejší s `--grep`; ticket, vlastník, termín.
- Červený test v ticketu nese trace: z něj se pozná, jestli je chyba v testu, nebo v aplikaci.
- Instrukce pro AI v repu mají čtyři pravidla; nic nevynucují, review zůstává.
:::

:::zdroje
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations) – `test.skip`, `test.fixme`, tagy testů a spuštění podle tagu (stav k prosinci 2026)
- [Playwright: Command line](https://playwright.dev/docs/test-cli) – volby `--grep-invert` a `--fail-on-flaky-tests` (stav k prosinci 2026)
- [Playwright: Release notes](https://playwright.dev/docs/release-notes) – volba `testConfig.failOnFlakyTests` (stav k prosinci 2026)
- [Playwright: Trace Viewer](https://playwright.dev/docs/trace-viewer) – obsah trace a doporučení `on-first-retry` pro CI (stav k prosinci 2026)
:::
