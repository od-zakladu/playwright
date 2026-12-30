---
id: m14-l01
nazev: "Zadání: regresní sada pro QA E-Shop"
cas: 60
cil: |
  Po této lekci:
  - rozumíš zadání QA-142 jako ticketu: co je ve scope, co mimo a kdy je hotovo,
  - umíš ke každému akceptačnímu kritériu říct, jak a kdo ho ověří,
  - sestavíš jednostránkový testovací plán s prioritami podle rizika,
  - víš, co patří do smoke sady a proč,
  - máš postup po iteracích, ve kterém je sada po každém kroku zelená,
  - víš, jak učebnice ověřuje pokrytí chyb a co ověření shodí.

  Čas lekce je jen na zadání a plán. Samotný projekt zabere několik týdnů.
pojmy:
  - pojem: Testovací plán
    anglicky: test plan
    vysvetleni: |
      Popis toho, co a proč se bude testovat, čím, za jakých podmínek a kdy je hotovo.
      U automatizační sady jednoho týmu stačí jedna stránka v README: rozsah, rizika
      a priority, úroveň testu (API, UI, hybrid), data a známá omezení.
  - pojem: Akceptační kritéria
    anglicky: acceptance criteria (AC)
    vysvetleni: |
      Podmínky, které musí výsledek splnit, aby ho zadavatel přijal. Dobré kritérium je
      jednoznačné a jde u něj rozhodnout ano, nebo ne.
  - pojem: Smoke test
    anglicky: smoke test
    vysvetleni: |
      Malá a rychlá sada kontrol nejkritičtější cesty aplikací. Když selže, nemá smysl
      pouštět zbytek. V Playwrightu se obvykle značí tagem `@smoke`.
kviz:
  - otazka: |
      Jediný negativní test přihlášení zadá špatné heslo a čeká chybovou hlášku. Ukázalo se,
      že zčervená s bugem `login-bez-hlasky` i `login-libovolne-heslo`. Má smysl přidat
      ověření, že uživatel zůstal nepřihlášený?
    moznosti:
      - text: Ne. Oba bugy jsou chycené, obě karty svítí zeleně a další aserce sadu jen prodlouží o jeden požadavek.
        proc: |
          Karty zelené budou, ale hláška je náhradní signál. Kdyby někdo změnil její text
          a zároveň povolil libovolné heslo, oprava textu v testu díru zakryje.
      - text: Ne. Zabezpečení je v zadání mimo scope, a kontrola session na serveru je bezpečnostní test.
        proc: |
          Mimo scope jsou bezpečnostní testy nad rámec negativních scénářů přihlášení. To, že
          uživatel zůstane nepřihlášený, je v řádku o přihlášení výslovně.
      - text: Ano. Test hlídá přímo to riziko a po selhání je vidět, jestli uživatel prošel dovnitř.
        spravne: true
        proc: |
          Chybějící hláška a vpuštění cizího člověka mají úplně jinou závažnost. Aserce na
          stav (`/api/me` vrací 401) je od sebe odliší už v reportu.
      - text: Ano, ale v jiném souboru, jinak se v učebnici smíchají výsledky obou karet.
        proc: |
          Ověření spouští celou složku `projekt/` a karta se dívá, jestli aspoň jeden test
          zčervenal. Rozdělení do souborů na tom nic nemění.
  - otazka: |
      V projektu je 40 testů. Jeden z nich na pokladně klikne na
      `page.locator('.btn-primary')`, kde je takové tlačítko jediné. Které karty
      m14-c01 až m14-c15 kvůli němu zčervenají?
    moznosti:
      - text: Všech patnáct, protože ověření vyžaduje, aby na zdravém e-shopu prošly úplně všechny testy.
        proc: |
          Ta podmínka platí, jenže na zdravém e-shopu třída `btn-primary` existuje a tlačítko
          je na pokladně jedno, takže test projde.
      - text: Karty s chybou v pokladně, protože jen ty mění stránku, na které ten test běží.
        proc: |
          U bugu typu chyba stačí, aby zčervenal aspoň jeden test, takže test navíc kartě
          neuškodí. Tenhle lokátor navíc žádná z chyb neovlivní.
      - text: Jen m14-c12, protože po přejmenování tříd test tlačítko nenajde.
        spravne: true
        proc: |
          Bug `refaktor-css` je typu stabilita, takže musí projít všechny testy. Lokátor
          `.btn-primary` po přejmenování nic nenajde a klik skončí na timeoutu testu
          (proč, vysvětlila [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy)). Role a jméno tlačítka se nezměnily.
      - text: Žádná. Jeden křehký lokátor ze čtyřiceti testů ověření stability toleruje.
        proc: Tolerance tu není. U bugu typu stabilita musí zůstat zelené všechny testy.
  - otazka: Které z těchto testů patří do smoke sady e-shopu? (vyber všechny)
    vice: true
    moznosti:
      - text: Domovská stránka se načte a vede z ní cesta na produkty.
        spravne: true
        proc: Nejzákladnější kontrola, že aplikace žije. Když selže, nemá smysl pokračovat.
      - text: Zboží v košíku a správná celková cena.
        spravne: true
        proc: Jádro obchodu. Chyba tady stojí peníze každého zákazníka.
      - text: Všechny hraniční hodnoty všech polí registrace.
        proc: |
          Patří do regrese. Smoke má být úzký a rychlý, hloubku dodají testy, které běží po
          něm.
      - text: Řazení produktů podle názvu.
        proc: Když nefunguje, zákazník dál nakoupí. Regrese, ne smoke.
      - text: Přihlášení platným účtem.
        spravne: true
        proc: Bez přihlášení nejde košík ani objednávka, je to kritická cesta.
  - otazka: |
      Test dokončí objednávku a pak přes `GET /api/orders` ověří, že účet `tester` má přesně
      jednu objednávku. Na čerstvě spuštěném e-shopu projde, s `--repeat-each=3` padá.
      Proč?
    moznosti:
      - text: Opakované běhy sdílejí cookie `sessionId`, takže se do jedné session ukládá víc objednávek.
        proc: |
          Každý test má vlastní browser context a přihlášením vzniká nová session. Objednávky
          ale na session navázané nejsou.
      - text: Chybí `retries`, takže první neúspěšný pokus Playwright už nezopakuje.
        proc: |
          Objednávek přibývá s každým během, takže další pokus jich najde ještě víc. Opakování
          příčinu neodstraní.
      - text: Objednávky patří účtu, ne session, takže v seznamu jsou i ty z dřívějších běhů.
        spravne: true
        proc: |
          Košík patří session, seznam objednávek účtu. Test má hledat právě svou objednávku
          podle čísla, ne počítat všechny (izolaci naučila [M7](#/lekce/m07-l02/pevna-a-jedinecna)).
      - text: Košík je sdílený mezi workery, takže se do objednávky dostane i zboží ostatních testů.
        proc: |
          Košík se ukládá podle `sessionId`, každé přihlášení ho má vlastní. Sdílený je
          seznam objednávek účtu.
  - otazka: |
      Zbývá čas na jednu z oblastí: (A) košík a cena s dopravou, nebo (B) chybové hlášky
      registrace u neplatného e-mailu. Podle čeho rozhodnout?
    moznosti:
      - text: Podle toho, která oblast má kratší test, aby byla hotová aspoň jedna.
        proc: Pracnost se zvažuje až po riziku. Hotový test nedůležité věci riziko nesníží.
      - text: Podle dopadu a pravděpodobnosti chyby. Košík a cenu potká každý nákup, takže A.
        spravne: true
        proc: |
          Stejná úvaha jako při výběru, co automatizovat (tu učila [M7](#/lekce/m07-l01/co-automatizovat-jako-prvni)), a jako při
          prioritizaci ruční regrese.
      - text: Podle známých bugů v bug módu, protože ty sada musí chytit všechny.
        proc: |
          Bugy jsou kontrolní body. Plán vychází z rizika ve scope, a tři skryté chyby
          takovým zkratkám neodpovídají.
      - text: Podle pořadí řádků v tabulce scope, protože tak je zadavatel seřadil podle důležitosti.
        proc: Zadání pořadí řádků jako priority neuvádí. Priority navrhuje ten, kdo píše plán.
cviceni:
  - id: m14-c01
    nazev: "Projekt chytí: překlep v hlavním nadpisu"
    soubor: projekt
    bug: nadpis-preklep
    reseni: false
  - id: m14-c02
    nazev: "Projekt chytí: přihlášení s libovolným heslem"
    soubor: projekt
    bug: login-libovolne-heslo
    reseni: false
  - id: m14-c03
    nazev: "Projekt chytí: chybějící hlášku při špatném přihlášení"
    soubor: projekt
    bug: login-bez-hlasky
    reseni: false
  - id: m14-c04
    nazev: "Projekt chytí: košík špatně sčítá cenu"
    soubor: projekt
    bug: kosik-soucet
    reseni: false
  - id: m14-c05
    nazev: "Projekt chytí: počítadlo košíku počítá druhy"
    soubor: projekt
    bug: kosik-pocitadlo
    reseni: false
  - id: m14-c06
    nazev: "Projekt chytí: vyhledávání rozlišuje velikost písmen"
    soubor: projekt
    bug: vyhledavani-velikost-pismen
    reseni: false
  - id: m14-c07
    nazev: "Projekt chytí: obrácené řazení podle ceny"
    soubor: projekt
    bug: razeni-ceny
    reseni: false
  - id: m14-c08
    nazev: "Projekt chytí: kontakt přijme krátkou zprávu"
    soubor: projekt
    bug: kontakt-kratka-zprava
    reseni: false
  - id: m14-c09
    nazev: "Projekt chytí: API vrací 200 pro neexistující produkt"
    soubor: projekt
    bug: produkt-404
    reseni: false
  - id: m14-c10
    nazev: "Projekt chytí: doprava zdarma pod hranicí"
    soubor: projekt
    bug: doprava-hranice
    reseni: false
  - id: m14-c11
    nazev: "Projekt přežije: pomalé načítání produktů"
    soubor: projekt
    bug: pomale-produkty
    reseni: false
  - id: m14-c12
    nazev: "Projekt přežije: refaktoring CSS tříd"
    soubor: projekt
    bug: refaktor-css
    reseni: false
  - id: m14-c13
    nazev: "Projekt chytí: skrytá chyba 1"
    soubor: projekt
    bug: skryta-1
    reseni: false
  - id: m14-c14
    nazev: "Projekt chytí: skrytá chyba 2"
    soubor: projekt
    bug: skryta-2
    reseni: false
  - id: m14-c15
    nazev: "Projekt chytí: skrytá chyba 3"
    soubor: projekt
    bug: skryta-3
    reseni: false
---

{{grafika m14-l01-kresba | Než napíšeš první test, načrtni si plán. U košíku třeba vyznač, jak ověříš celkovou cenu s dopravou.}}

Tohle je poslední modul. Žádné nové API v něm není: dostaneš zadání v podobě ticketu
a postavíš regresní sadu od plánu po CI. Nová je jen míra samostatnosti, protože co ověřit,
v jakém pořadí a jak, rozhoduješ ty.

:::proc
Většina cvičení byla jeden soubor s přesným zadáním. Práce vypadá jinak: přijde ticket,
z něj vznikne plán, z plánu struktura, a sada se pak roky udržuje. Projekt tenhle průběh
zkouší na e-shopu, který už znáš.

Stojí na celém kurzu. Kde budeš tápat, vrať se k lekci, na kterou odkazuje postup níže.
Výsledek je zároveň ukázka tvé práce do portfolia; jak ji odevzdat a ukázat, řeší
[Odevzdání a co dál](#/lekce/m14-l02).
:::

:::tester
**Ticket s akceptačními kritérii**, **testovací plán**, **analýza rizik**, rozdíl mezi smoke
a regresí i seznam známých problémů jsou tvoje běžné nástroje. Plán vzniká stejně jako pro
ruční regresi. Liší se výstup: místo test casů v nástroji píšeš testy v kódu, které se pak
spouštějí samy při každé změně.
:::

## Zadání QA-142

Celé zadání je v `kurzy/playwright/projekt/README.md`. Přečti ho dřív, než budeš pokračovat,
tak jako story před sprintem. Tady je to podstatné a jak to číst.

**Kontext a cíl:** ruční regrese trvá dva dny a chyby v košíku, přihlášení a vyhledávání se
přesto dostaly k zákazníkům. Tým chce sadu, která poběží v CI při každém pull requestu,
zachytí regrese a nebude padat kvůli změnám, které uživatel nevidí.

**Scope:** domovská stránka, přihlášení a odhlášení včetně negativních scénářů, produkty
(vyhledávání, filtry, řazení), detail produktu, košík (počítadlo, cena s dopravou, změna
množství, odebrání), pokladna až po potvrzení objednávky, kontakt, registrace a API
(produkty, přihlášení, košík). **Mimo scope:** vizuální a mobilní testy, admin, stránky
Moje objednávky a Obchodní podmínky, výkon a bezpečnostní testy nad rámec negativních
scénářů přihlášení. Jiné prohlížeče než Chromium jsou dobrovolný bonus.

| AC | Kritérium | Čím se ověří |
|---|---|---|
| AC1 | na zdravém e-shopu projdou všechny testy v `projekt/` | učebnice, první krok každé karty |
| AC2 | sada chytí 10 známých a 3 skryté chyby | učebnice, m14-c01 až c10 a c13 až c15 |
| AC3 | sada přežije obě změny typu *stabilita* | učebnice, m14-c11 a c12 |
| AC4 | Page Object Model a fixtures | review |
| AC5 | žádný `waitForTimeout`, `page.$`, CSS třída v lokátoru, `if` ani `try` kolem asercí | hledání v kódu a review |
| AC6 | testy projdou v libovolném pořadí, paralelně a opakovaně | `--repeat-each=3` a review |
| AC7 | data-driven testy pro varianty téhož chování | review |
| AC8 | API testy produktů a aspoň jeden hybridní test | review |
| AC9 | názvy popisují chování, tagy `@smoke` a `@regrese` | `--grep` a review |
| AC10 | CI spouští projekt a je zelené | GitHub Actions |
| AC11 | README má sekci *Řešení* | review |

Review dělá ten, kdo tě kurzem provází, v roli team leada. Když kurz procházíš bez lektora,
udělej ho s odstupem, třeba druhý den.

U každého kritéria jde rozhodnout ano, nebo ne, a je jasné čím. „Testy jsou kvalitní“ by
takové nebylo. Sylabus ISTQB popisuje akceptační kritéria jako podmínky, které musí
implementace splnit, aby ji zadavatel přijal, a chce je jasně a jednoznačně formulovaná.
Definition of Done na konci zadání odpovídá tomu, čemu sylabus říká výstupní kritéria: kdy
je práce hotová. Stejné nároky můžeš mít na kritéria v práci při refinementu.

:::pozor AC2 a AC3 jsou kontrolní body, ne cíl
Deset testů, každý na jeden známý bug, splní kus AC2 a vyrobí špatnou sadu. Bug mód
zastupuje typy regresí, které v takové aplikaci vznikají. Sada má pokrývat **chování** ze
scope podle plánu; chycené bugy jsou důsledek.

Proto jsou součástí AC2 i tři skryté chyby. Nevíš, co rozbíjejí, takže se na ně nedá
psát. Chytí je jen pokrytí scope, jako v práci, kde nikdo předem neřekne, co rozbije
příští release.
:::

### Nákupní tok

Objednávka je pro obchod nejdůležitější cesta, proto je ve scope celá: košík, pokladna
(souhrn, částka s dopravou a dobírkou, validace formuláře), odeslání a stránka potvrzení
s číslem objednávky. Stejný tok procvičila [M13](#/lekce/m13-l03/cviceni). Dvě praktické věci:

- Číslo objednávky (`data-testid="order-id"`, tvar `ORD-` a číslice) vzniká z času, takže ho
  ověřuj vzorem (regex), ne přesnou hodnotou.
- V popisku souhlasu s podmínkami je odkaz. Zaškrtávej podle role:
  `getByRole('checkbox', { name: /Souhlasím/ }).check()`.

Když narazíš na chybu aplikace, která není v bug módu, postupuj jako v týmu,
jak popsala [M12](#/lekce/m12-l02/flaky-testy-v-tymu): bug report a test, který na chybě stojí, do karantény
(`test.fixme` s číslem ticketu). Test nemaž a aserci nezměkčuj. Několik takových vad je
zapsaných v zadání mezi známými problémy.

## Testovací plán

Než vznikne první test, napiš plán do sekce *Řešení* v README. Podle sylabu ISTQB popisuje
testovací plán cíle, zdroje a postupy testování; pro tuhle sadu stačí jedna stránka. Není to
formalita: rozhodnutí, která uděláš v plánu, v kódu už jen provedeš.

1. **Co ano a co ne.** Scope z ticketu rozepiš na chování, která jde ověřit, například
   „košík účtuje dopravu 99 Kč, dokud hodnota zboží nedosáhne 1 000 Kč“.
2. **Priority podle rizika.** Riziko má podle ISTQB dvě složky, pravděpodobnost a dopad.
   Kurz k nim přidává četnost: jak často zákazník tu cestu projde.
3. **Úroveň testu.** API, UI, nebo hybrid. Co jde ověřit přes API, ověř přes API
   (jak na to, ukázala [M10](#/lekce/m10-l01/co-v-api-testu-overovat)); UI testuj tam, kde je podstatou to, co uživatel vidí.
   Mock (popsala ho [M10](#/lekce/m10-l03/testujes-svuj-mock-ne-system)) nech na stavy, které jinak nevyrobíš, protože podvržená
   odpověď chybu na serveru neukáže.
4. **Data.** Pevné účty (`tester`, `student`), unikátní jméno pro registraci, košík
   připravený přes API.
5. **Co je sdílené.** Košík patří session, takže každé přihlášení má vlastní. Registrovaní
   uživatelé a objednávky účtu zůstávají na serveru až do jeho restartu.
6. **Známá omezení.** Co vědomě nepokrýváš a proč.

Začátek tabulky rizik může vypadat takhle. Hodnoty jsou návrh, obhajuj vlastní:

| Oblast a chování | Dopad | Pravděpodobnost | Priorita | Úroveň |
|---|---|---|---|---|
| Celková cena košíku s dopravou | vysoký (peníze) | střední (výpočty se mění) | P1 | hybrid: košík přes API, cena v UI |
| Přihlášení, negativní scénáře | vysoký (zabezpečení) | střední | P1 | UI a API |
| Vyhledávání | střední | střední | P2 | UI, data-driven |

Máš-li lektora, pošli mu plán dřív, než začneš psát kód. Opravit řádek v plánu je levnější
než přepsat deset testů.

## Smoke a regrese

**Smoke test** prochází jen nejkritičtější cestu aplikací, co nejrychleji a bez hloubky.
Když neprojde, zbytek sady nemá smysl pouštět. Pro tenhle projekt kurz doporučuje 5 až 10
testů: úvodní stránka, přihlášení, zboží v košíku a jeho cena, objednávka. Regrese je celá
sada.

V kódu jde o tagy (zavedla je [M7](#/lekce/m07-l01/tagy-sady-testu)). Tenhle test projde na zdravém e-shopu a může být
tvým prvním:

```ts
import { test, expect } from '@playwright/test';

test('z domovské stránky se dá přejít na produkty', { tag: ['@smoke', '@regrese'] }, async ({ page }) => {
  await page.goto('/');
  // jen odkaz v hlavní navigaci, ne kterýkoli odkaz „Produkty“ na stránce
  await page.getByRole('navigation').getByRole('link', { name: 'Produkty' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produkty');
});
```

```powershell
npx playwright test projekt --grep "@smoke"
```

## Postup po iteracích

Největší riziko projektu je velký třesk: týden psát, pak všechno spustit a utopit se
v červených testech. Každá iterace proto končí zelenou sadou a commitem, ideálně větví
a pull requestem, který si projdeš podle kontrolního seznamu z
[M12](#/lekce/m12-l02/kontrolni-seznam).

```mermaid
flowchart TB
  subgraph R1["Testy přes UI"]
    direction LR
    I0["0 Plán<br/>a kostra"] --> I1["1 Smoke"]
    I1 --> I2["2 Kritické toky"]
    I2 --> I3["3 Negativní<br/>a data-driven"]
  end
  subgraph R2["Od API po odevzdání"]
    direction LR
    I4["4 API<br/>a hybridní"] --> I5["5 CI"]
    I5 --> I6["6 Stabilita"]
    I6 --> I7["7 README<br/>a review"]
  end
  R1 --> R2
```

| Iterace | Co vznikne | Kde si to připomenout |
|---|---|---|
| 0 | plán, složky, jeden triviální test | [M11](#/lekce/m11-l01/nas-config-volba-po-volbe) (config, `baseURL`) |
| 1 | smoke sada, první ověření v učebnici | [M7](#/lekce/m07-l01/tagy-sady-testu) |
| 2 | košík, pokladna, přihlášení; Page Objecty rostou s testy | [M9 Page Object](#/lekce/m09-l02), [M9 fixtures](#/lekce/m09-l03) |
| 3 | tabulky vstupů, hraniční hodnoty, třídy ekvivalence | [M7 data](#/lekce/m07-l02/parametrizovane-testy), [M7 hranice](#/lekce/m07-l03/hranice-na-kterou-se-daty-nedostanes) |
| 4 | API testy a příprava stavu přes API | [M10 API](#/lekce/m10-l01), [M10 hybrid](#/lekce/m10-l02) |
| 5 | workflow spouští projekt | [M12](#/lekce/m12-l01/workflow-projektu-krok-za-krokem) |
| 6 | opakované běhy, obě změny stability, zakázané vzory, lintr | [M6](#/lekce/m06-l03/jak-je-rozpoznat-repeat-each), [M12](#/lekce/m12-l02/flaky-testy-v-tymu) |
| 7 | sekce *Řešení*, tabulka „bug a test“, sebehodnocení | [M14](#/lekce/m14-l02/sebehodnoceni-podle-akceptacnich-kriterii) |

V iteraci 2 kvůli AC5 nevybírej řádek košíku třídou jako v M9, ale mezi přímými potomky seznamu
ho najdi podle jména tlačítka, postupem z [M5](#/lekce/m05-l03/filtry-karta-ve-ktere-je):
`page.locator('#cart-items > div').filter({ has: page.getByRole('button', { name: 'Odebrat Bug Mug' }) })`.
CSS selektor je tu výjimečně v pořádku: řádek nemá roli, o kterou by se šlo opřít, v selektoru není
třída (AC5 tak platí) a konkrétní řádek určuje tlačítko se svým `aria-label`.

Doporučená struktura, ne povinnost:

```text
kurzy/playwright/projekt/
  README.md       zadání a tvoje sekce Řešení
  fixtures.ts     export const test = base.extend(…); export { expect }
  data/           testovací data
  pages/          LoginPage.ts, ProductsPage.ts, CartPage.ts, …
  tests/          prihlaseni.spec.ts, produkty.spec.ts, kosik.spec.ts, …
```

Testy pak berou `test` a `expect` z `../fixtures` (fixtures probrala [M9](#/lekce/m09-l03/export-vlastniho-test-z-modulu)) a přihlášení, které
není předmětem testu, obstará fixture přes API.

### Projekt do CI

Workflow z M12 (vzor `kurzy/playwright/cviceni/m12/01-playwright.yml`) spouští jen složky,
které v něm vyjmenuješ, a projekt mezi nimi zatím není. Ve své kopii
`.github/workflows/playwright.yml` přidej do seznamu `playwright/projekt/`:

```yaml
      - name: Spuštění testů
        run: >-
          npx playwright test
          cviceni/m01/ cviceni/m03/ cviceni/m04/ cviceni/m05/ cviceni/m06/
          cviceni/m07/ cviceni/m08/ cviceni/m09/ cviceni/m10/ cviceni/m11/
          playwright/projekt/
          --project=chromium --grep-invert "@vizualni" --global-timeout=1200000
```

Seznam složek cvičení si nech podle sebe: složka s nedodělaným cvičením do něj nepatří,
jinak bude CI trvale červené.

## Jak učebnice ověřuje pokrytí chyb

Každá z 15 karet níže spustí po kliknutí na „Ověřit“ všechny testy ze složky
`kurzy/playwright/projekt/` v Chromiu, a to dvakrát:

1. na zdravém e-shopu, kde musí projít všechno,
2. s jedním bugem. U deseti známých a tří skrytých chyb musí aspoň jeden test zčervenat,
   u dvou změn stability musí všechny zůstat zelené.

Je to otázka z [M13](#/lekce/m13-l02/otazka-kterou-si-klast-u-kazde-aserce): zčervená test, když se aplikace rozbije? Z toho plyne:

- **Jeden test červený na zdravém e-shopu shodí všech 15 karet.** Než klikneš, spusť
  `npx playwright test projekt`.
- Přeskočený test (`test.fixme`) se za selhání nepočítá, ale aspoň jeden test musí běžet.
- Ověření pouští celou sadu dvakrát, takže trvá déle než u běžného cvičení.
- Bug si můžeš pustit i v terminálu a přečíst, co který test hlásí
  (jak na to, ukázala [M11](#/lekce/m11-l01/bug-mod-pod-kapotou)):

```powershell
$env:ESHOP_BUG="kosik-soucet"; npx playwright test projekt
Remove-Item Env:ESHOP_BUG
```

V terminálu a v CI je filtr `projekt` regulární výraz porovnávaný s celou cestou souboru, bez
ohledu na velikost písmen. Když slovo „projekt“ stojí i v názvu nadřazené složky nebo
repozitáře, spustí se všechny testy; pak piš přesnější `playwright/projekt/`, stejně jako
ve workflow. Ověření v učebnici tím netrpí, má cestu ukotvenou na složku.

:::zkus
Dokud je ve složce `projekt/` prázdno, klikni na „Ověřit“ u první karty a přečti si hlášku.
Takhle učebnice vypadá, když nemá co spustit, a není to chyba instalace.

:::odpoved
Karta hlásí: „V projekt zatím není žádný test (soubor končící .spec.ts s alespoň jedním
test(...)).“ Druhý krok s bugem se v tom případě vůbec nespustí.
:::
:::

### Známé chyby, které má sada chytit

Popis každé najdeš i na stránce Bug mód. Jak test napsat, je na tobě.

Domovská stránka, hlavní nadpis.

{{cviceni m14-c01}}

Přihlášení na straně serveru. Z hlediska zabezpečení nejzávažnější chyba seznamu.

{{cviceni m14-c02}}

Přihlášení, co uživatel vidí po neúspěchu.

{{cviceni m14-c03}}

Košík, celková cena.

{{cviceni m14-c04}}

Košík, počítadlo v hlavičce.

{{cviceni m14-c05}}

Produkty, vyhledávání.

{{cviceni m14-c06}}

Produkty, řazení.

{{cviceni m14-c07}}

Kontaktní formulář, validace v UI i na serveru.

{{cviceni m14-c08}}

API produktů.

{{cviceni m14-c09}}

Košík a pokladna, hranice dopravy zdarma.

{{cviceni m14-c10}}

### Změny, které má sada přežít

Seznam produktů se načítá 2,5 s. Projde sada s web-first asercemi a bez pevného čekání.

{{cviceni m14-c11}}

Přejmenované CSS třídy. Projde sada, která na třídách nikde nestojí.

{{cviceni m14-c12}}

### Skryté chyby

Tyhle tři na stránce Bug mód nejsou a učebnice předem neřekne, co rozbíjejí. Všechny leží
uvnitř scope QA-142. Chytí je sada, která pokrývá chování ze zadání a ověřuje výsledek tak,
jak ho vidí zákazník; znalost kódu e-shopu k tomu potřeba není.

Když sada skrytou chybu nechytí, karta prozradí **oblast**, podobně jako hlášení z produkce
„něco je špatně s…“. Projdi scope té oblasti a ptej se jako při exploraci: co zákazník
udělá, co potom čeká a který test to ověřuje? Po chycení karta ukáže, co to bylo.

:::pozor Do kódu chyb se nedívej
Implementace je v `kurzy/playwright/eshop/bugs-skryte.js`. Kdo ji přečte, přijde o jediné
místo v projektu, kde se dá změřit, jak sada chytá neznámé chyby.
:::

{{cviceni m14-c13}}

{{cviceni m14-c14}}

{{cviceni m14-c15}}

:::omyly
- **Všech 15 karet selhalo v prvním kroku.** Nějaký test padá už na zdravém e-shopu.
  Oprav ten, bug s tím nesouvisí.
- **Test vyhledávání s bugem prošel.** `toBeVisible()` na hledaný produkt platí ještě nad
  nefiltrovaným seznamem. Ověř celý výsledek: `toHaveText([...])` s názvy nebo
  `toHaveCount()`.
- **Aserce na chybovou hlášku prochází, i když ji nikdo nevidí.** `toHaveText` na skrytém
  prvku s textem projde. Ověř viditelnost přes `toBeVisible()` nebo hledej hlášku rolí:
  `getByRole('alert')`.
- **Nula v počítadle „sedí“ vždycky.** `cart-count` má v HTML `0`, dokud nepřijde odpověď
  API. Nejdřív počkej na prvek, který dokazuje, že se data načetla
  (proč, ukázala [M7](#/lekce/m07-l03/negativni-test)).
- **Bug `kosik-soucet` nebo `kosik-pocitadlo` sada nechytí.** S jedním kusem od každého
  zboží se chyba v množství neprojeví.
- **Bug `doprava-hranice` sada nechytí.** Testovaná částka je daleko od hranice. Potřebuješ
  nejbližší dosažitelnou hodnotu pod ní, hraniční hodnoty učila [M7](#/lekce/m07-l03/hodnoty-z-tabulky-do-kodu).
- **`getByRole('heading', { name: 'Dodací adresa' })` nic nenajde.** Část nadpisů a voleb
  v pokladně je bez diakritiky („Dodaci adresa“, „Dobirka“). Je to vada aplikace; piš
  lokátory podle popisků polí a volbu dobírky hledej jako `/Dob[ií]rka/`.
- **Po kliknutí na text souhlasu zůstane checkbox prázdný.** Klik trefil odkaz a otevřel
  novou záložku. Použij `check()` na roli checkboxu.
- **Registrace projde jen poprvé.** Pevné jméno už na serveru je („Uživatelské jméno již
  existuje“). Přidej k němu `Date.now()` a `test.info().workerIndex`
  (unikátní data naučila [M7](#/lekce/m07-l01/test-v-kodu)).
:::

:::shrnuti
- QA-142 je ticket: kontext, scope a mimo scope, akceptační kritéria, známé problémy,
  Definition of Done. Celý je v `kurzy/playwright/projekt/README.md`.
- U každého kritéria musí být jasné, čím se ověří.
- Plán na jednu stránku: chování ze scope, priority podle rizika, úroveň testu, data,
  sdílený stav a omezení.
- Smoke je 5 až 10 rychlých testů kritické cesty s tagem `@smoke`, regrese je celá sada.
- Po iteracích: každá končí zelenou sadou a commitem.
- Karty učebnice pouštějí celou složku `projekt/`; jeden test červený na zdravém e-shopu
  shodí všechny.
- Bugy jsou kontrolní body. Cílem je pokrýt chování ze scope, a tři skryté chyby to ověří.
- Do CI workflow přidej `projekt`.
:::

:::zdroje
- [ISTQB: Certified Tester Foundation Level Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) – testovací plán, akceptační kritéria, riziko jako pravděpodobnost a dopad, výstupní kritéria a Definition of Done (stav k prosinci 2026)
- [Microsoft Engineering Fundamentals Playbook: Smoke Testing](https://microsoft.github.io/code-with-engineering-playbook/automated-testing/smoke-testing/) – co smoke testy pokrývají a proč běží první (stav k prosinci 2026)
- [Playwright: Command line](https://playwright.dev/docs/test-cli) – filtr souborů je regulární výraz na celou cestu (stav k prosinci 2026)
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations) – tagy, `--grep` a `test.fixme` (stav k prosinci 2026)
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices) – testovat chování viditelné uživateli a izolovat testy (stav k prosinci 2026)
:::
