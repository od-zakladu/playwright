---
id: m12-l02
nazev: Testy v týmu
cas: 75
cil: |
  Po této lekci:
  - podáš výsledky testů vývojáři, product ownerovi i managementu tak, aby z nich každý něco měl,
  - projdeš cizí test podle kontrolního seznamu a napíšeš komentáře, které vedou ke změně,
  - dáš sadě konvence a hlídání chybějícího `await` lintrem,
  - naložíš s flaky testem jako s pracovní položkou: triáž, karanténa s ticketem, oprava, návrat,
  - domluvíš s vývojáři testovatelnost a zařadíš automatizaci do Definition of Done.
pojmy:
  - pojem: Code review
    anglicky: code review
    vysvetleni: |
      Kontrola změny kódu jiným členem týmu před začleněním, typicky v pull requestu. Hledá
      chyby, rizika a nečitelnost a sdílí znalosti. Týká se testů stejně jako aplikace.
  - pojem: Karanténa flaky testů
    anglicky: test quarantine
    vysvetleni: |
      Dočasné a viditelné vyřazení nestabilního testu z běhu, který blokuje merge. Test má
      ticket, vlastníka a termín a po opravě příčiny se vrací.
  - pojem: Definition of Done
    anglicky: Definition of Done (DoD)
    vysvetleni: |
      Popis stavu, ve kterém je práce opravdu hotová, tedy splňuje dohodnuté požadavky na
      kvalitu. Co je nesplňuje, se nevydává.
kviz:
  - otazka: |
      Manažer chce do měsíčního reportu „počet automatických testů a procento úspěšnosti“.
      Sada má 340 testů a 97 % jich prošlo. Co s tím?
    moznosti:
      - text: Poslat to tak. Obě čísla jsou přesná, dají se porovnat s minulým měsícem a výklad si manažer udělá sám.
        proc: |
          Přesná jsou, ale na otázku „můžeme vydat?“ neodpoví. V těch 3 % může být platba
          a z 340 testů jich 300 může zkoušet přihlášení.
      - text: Poslat odkaz na HTML report z posledního běhu, kde je u každého testu výsledek, kroky i trace.
        proc: |
          HTML report slouží k diagnostice. Kdo nezná testy, v něm odpověď na svou otázku
          nenajde.
      - text: Před odesláním dát selhávající testy do karantény, aby report ukazoval 100 % a neplašil.
        proc: |
          Číslo se zlepší a produkt zůstane stejný. Karanténa je nástroj na nestabilní testy,
          ne na úpravu reportu.
      - text: Doplnit, které klíčové toky jsou pokryté, co selhává, s jakým dopadem a jaký je trend.
        spravne: true
        proc: |
          Ano. Management rozhoduje o vydání a o tom, kam dát čas. K tomu potřebuje rizika
          a směr vývoje, čísla jsou jen doprovod.
  - otazka: |
      V pull requestu je test „pokladna účtuje dopravu pod 1 000 Kč“. Jeho jediná aserce zní
      `await expect(page.getByTestId('checkout-total')).toBeVisible()`. Který komentář
      napíšeš?
    moznosti:
      - text: "„Aserce používá `getByTestId` a test je zelený i na CI. Schvaluju, lokátor je podle pravidel.“"
        proc: |
          Lokátor je v pořádku, ale zelený běh neříká, že test umí zčervenat. Tenhle hlídá jen
          to, že na stránce nějaká částka je.
      - text: "„Doporučení: přidat před aserci `waitForTimeout`, ať se cena stihne spočítat.“"
        proc: |
          Pevné čekání aserci nezpřísní, jen test zpomalí. Problém je v tom, co se ověřuje.
      - text: "„Tenhle test je napsaný špatně a takhle do hlavní větve nemůže. Přepiš ho prosím.“"
        proc: |
          Autor neví, co je špatně ani proč. Komentář popisuje dojem, ne riziko, a nedá se
          podle něj nic udělat.
      - text: "„Blokující: špatná doprava testem projde, částka je vidět tak jako tak. Ověřme ji přes `toHaveText`.“"
        spravne: true
        proc: |
          Ano. Komentář má závažnost, problém, dopad i návrh. Aserce `toBeVisible()` neodpovídá
          názvu testu, protože částku nečte.
  - otazka: |
      Test přidání do košíku padá na CI zhruba jednou z deseti běhů a při opakování projde.
      Vydává se zítra. Jak s ním naložíš?
    moznosti:
      - text: Zvýším v configu `retries` na 5, ať má dost pokusů a běh je spolehlivě zelený.
        proc: |
          Víc opakování příčinu neopraví, jen ji schová. Může jít i o chybu aplikace, na kterou
          narazí zákazník.
      - text: Z trace zjistím příčinu. Chyba testu znamená karanténu s ticketem a ruční kontrolu košíku.
        spravne: true
        proc: |
          Ano. Nejdřív triáž, potom viditelné vyřazení s vlastníkem a vědomé pokrytí rizika
          jinou cestou. Kdyby z trace vyšla chyba aplikace, rozhoduje se o vydání.
      - text: Smažu ho. Košík se před vydáním stejně zkouší ručně a červené běhy tým jen zdržují.
        proc: |
          Se smazáním zmizí ochrana i znalost, kterou test nesl. Karanténa se dá vrátit a je
          vidět.
      - text: Nechám ho být. Když spadne, stačí workflow pustit znovu, takže zítřejší vydání nic nezdrží.
        proc: |
          Tým si zvykne, že červená nic neznamená. Pak projde bez povšimnutí i skutečná chyba.
  - otazka: |
      Do kroku s testy ve workflow přibylo
      `--grep-invert "@vizualni" --grep-invert "@karantena"`. Co se bude dít?
    moznosti:
      - text: Vynechají se testy s oběma tagy, protože přepínače se sčítají stejně jako cesty ke složkám.
        proc: |
          Cesty se sčítají, `--grep-invert` ne. Přepínač má jednu hodnotu a druhý zápis první
          přepíše.
      - text: Příkaz hned skončí chybou o dvakrát zadaném přepínači, takže se to opraví dřív, než to někomu ublíží.
        proc: |
          Žádná chyba nepřijde, příkaz proběhne. Proto se omyl snadno přehlédne.
      - text: Platí jen poslední přepínač, takže na CI se spustí i vizuální testy a budou padat.
        spravne: true
        proc: |
          Ano. Vynechá se jen `@karantena`. Snímky z Windows na Linuxu nemají protějšek. Správně
          je jeden přepínač `--grep-invert "@vizualni|@karantena"`.
      - text: Platí jen první přepínač, takže testy z karantény běží dál a blokují merge jako dřív.
        proc: |
          Je to naopak, rozhoduje poslední zápis. Ověříš to přepínačem `--list`.
  - otazka: |
      Projekt má `eslint-plugin-playwright` s doporučeným nastavením. Řádek
      `page.goto('/cart.html');` bez `await` přesto lintem projde. Proč?
    moznosti:
      - text: "`goto` nic nevrací, takže tu `await` není potřeba."
        proc: |
          `goto` vrací Promise jako ostatní akce. Bez `await` test pokračuje dřív, než je
          stránka otevřená.
      - text: Pravidlo pluginu ve výchozím stavu hlídá hlavně asynchronní aserce a `waitFor*`, ne `goto` a kliknutí.
        spravne: true
        proc: |
          Ano. Chytí ho `@typescript-eslint/no-floating-promises`, které z typů pozná každý
          nezpracovaný Promise. Proč na `await` záleží, vysvětlila M4.
      - text: Lint kontroluje kód až podle průběhu testu, a test zrovna prošel, takže nic nehlásí.
        proc: |
          Lintr testy nespouští. Čte zdrojový kód, případně se ptá TypeScriptu na typy.
      - text: Lintr hledá chyby jen v souborech Page Objectů.
        proc: |
          Rozsah určuje `files` v konfiguraci a výběr cest v příkazu, ne druh třídy.
  - otazka: |
      Vývojář v pull requestu přejmenoval `data-testid="cart-total"` na `order-total`.
      CI zčervenalo na testech košíku. Jaká je rozumná reakce?
    moznosti:
      - text: Přepsat lokátory v testech na CSS třídu prvku, aby je příští přejmenování testid nerozbilo.
        proc: |
          CSS třídy se při úpravách vzhledu mění běžně, tím by se křehkost zvětšila. Připomíná
          to `refaktor-css` z M5.
      - text: Dát testy košíku do karantény, dokud se frontend neustálí.
        proc: |
          Testy nejsou flaky, padají pokaždé a ze známého důvodu. Karanténa by sebrala ochranu
          košíku.
      - text: Probrat to v review. Testid je dohoda, takže změna i úprava testů patří do téhož PR.
        spravne: true
        proc: |
          Ano. Buď má přejmenování důvod a testy se upraví hned, nebo se název vrátí. Na
          hierarchii lokátorů z M5 se tím nic nemění.
      - text: Upravit testy potichu po sloučení. Atributy v HTML patří vývojářům a testy se jim přizpůsobí.
        proc: |
          Do té doby je hlavní větev červená a příště se to zopakuje. O smlouvě se musí vědět
          na obou stranách.
cviceni:
  - id: m12-c02
    nazev: Code review cizího testu
    overeni: rucni
---

{{grafika m12-l02-kresba | Když ti kolega předá test k review, zeptej se, jakou chybu by test odhalil.}}

Testy už běží po každé změně a výsledek vidí celý tým. Tím přibývá otázek: rozumí testům i
někdo jiný než autor, věří jim a ví, co s nimi, když zčervenají? Tahle lekce má méně
Playwrightu a víc týmového řemesla.

:::proc
Sada testů je společný majetek. Když jí tým nerozumí, nevěří jí kvůli planým poplachům, nebo
z jejích reportů nic nevyčte, přestane ji používat a investice z
[M0](#/lekce/m00-l02/kolik-to-stoji-roi-automatizace) je ztracená.

Potkává se tu několik věcí, které kurz odložil na tým. [M6](#/lekce/m06-l03/flaky-testy) odkázala flaky
testy, které nejdou opravit hned, do karantény s ticketem. [M4](#/lekce/m04-l04/kam-await-patri) nechala
otevřený lint na chybějící `await` a [M11](#/lekce/m11-l01/spusteni-jen-casti-sady) otázku, jak v týmu zacházet se
`skip` a `fixme`. Na review a karanténu pak naváže modul o důvěře v testy a závěrečný projekt.
:::

:::tester Z manuálního testování už znáš
**Peer review test casů** se ptá, jestli je krok jednoznačný a očekávaný výsledek
ověřitelný. Review testu se ptá na totéž, jen nad kódem. **Test case ve stavu Blocked
s číslem ticketu** je obdoba karantény: nespouští se, ale nikdo na něj nezapomene. A rozdíl
mezi **bug reportem pro vývojáře** a **status reportem pro vedení** je rozdíl mezi publiky.
:::

## Reporting: jeden běh, čtyři publika

Stejný výsledek čtou lidé s různými otázkami:

| Publikum | Ptá se | Co mu dát |
|---|---|---|
| Vývojář | Co je rozbité a jak to zopakuju? | selhání s očekávanou a skutečnou hodnotou, trace, commit |
| Tester, QA lead | Co je pokryté a co je nestabilní? | pokrytí podle oblastí, flaky testy, obsah karantény |
| Product owner | Funguje, co jsme slíbili? | stav akceptačních kritérií a klíčových toků |
| Management | Můžeme vydat? Zlepšuje se to? | krátký souhrn rizik a trend |

Vývojáři stačí to, co už umíš: HTML report z [M8](#/lekce/m08-l01/html-report), na CI stažený jako
artefakt z [předchozí lekce](#/lekce/m12-l01/kde-najdes-vysledek), a v něm trace z [M8](#/lekce/m08-l02/kde-trace-najit-a-jak-ho-otevrit). Ostatní
publika potřebují překlad. Pomáhá tomu to, co do testů zapíšeš předem:

- **Názvy testů jsou řádky reportu.** Z `test 1` se product owner nedozví nic, z „zákazník
  nedokončí objednávku bez souhlasu s podmínkami“ pozná, o co jde
  (pojmenovávání naučila [M7](#/lekce/m07-l01/nazev-testu-jako-specifikace)).
- **Tagy a anotace** spojují test s oblastí, požadavkem nebo ticketem. HTML report anotace
  zobrazí u testu.

U souhrnu pro lidi mimo tým platí dvě pravidla. **Počet testů a procento úspěšnosti samy nic
neříkají**, vždy dopiš, co selhává a s jakým dopadem. A **trend je cennější než snímek**:
„nestabilních testů ubylo z osmi na dva“ je informace, „dva flaky“ není.

Vedle reporterů z [configu](#/lekce/m11-l01/vystup-a-reporty) se hodí `junit`, který zapíše XML pro CI a
nástroje kolem něj:

```powershell
$env:PLAYWRIGHT_JUNIT_OUTPUT_NAME="results.xml"
npx playwright test cviceni/m06 --add-reporter=junit
```

`--add-reporter` přidá reporter k těm z configu, takže HTML report vznikne dál. Samotné
`--reporter` by je nahradilo.

Ve firmách se můžeš potkat i s **Allure**, reporterem třetí strany s vlastním reportem. Pro
kurz ho nepotřebuješ.

## Code review testů

Test je kód, a v kódu bývají chyby. U testu jsou zrádnější: zelený test, který nic neověřuje,
dává falešnou jistotu a tu oblast už nikdo nezkontroluje ručně. Ve větvi a pull requestu
z [minulé lekce](#/lekce/m12-l01/vetev-a-pull-request) proto review dostává testy stejně jako aplikace.

### Kontrolní seznam

Seznam se ptá po oblastech. Jména a opravy jednotlivých chyb jsou v katalogu anti-patternů
v [M7](#/lekce/m07-l03/anti-patterny).

| Oblast | Ptej se | Lekce |
|---|---|---|
| **Název a účel** | Je z názvu jasné, jaké chování test hlídá? Jeden test, jedno chování? | [M7](#/lekce/m07-l01/jeden-test-jedno-chovani) |
| **Aserce** | Ověřuje výsledek, který vidí uživatel, a dost přesně? Který bug by test chytil? | [M6](#/lekce/m06-l02/co-vlastne-overovat) |
| **Čekání** | Bez `waitForTimeout`? Web-first aserce místo jednorázového `textContent()`, `count()`, `isVisible()`? | [M6](#/lekce/m06-l03/waitfortimeout-hard-wait) |
| **Lokátory** | Role, label, text nebo testid místo CSS tříd a pořadí? | [M5](#/lekce/m05-l01/hierarchie-lokatoru) |
| **Izolace** | Projde test sám i souběžně s ostatními? Nesdílí s nimi proměnnou ani stav? | [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili) |
| **Data** | Připraví si je test sám? Jsou unikátní, kde je to potřeba? | [M7](#/lekce/m07-l02/pevna-a-jedinecna) |
| **Řízení toku** | Žádné `if` podle stavu stránky ani `try/catch`, který spolkne chybu? | [M7](#/lekce/m07-l03/podminka-v-testu) |
| **Struktura** | Opakované kroky v Page Objectu nebo fixture? Stav přes API, kde to jde? | [M9](#/lekce/m09-l03/fixtures-pro-page-objecty-a-prihlaseneho-uzivatele), [M10](#/lekce/m10-l02/hybridni-test) |
| **Údržba** | Žádný zakomentovaný kód, `console.log` ani `test.only`? `skip` a `fixme` s důvodem a ticketem? | [M11](#/lekce/m11-l01/soubeh-a-chovani-na-ci) |
| **CI** | Relativní adresy? Poběží na Linuxu? Vizuální testy otagované? | [M12](#/lekce/m12-l01/co-se-na-ci-chova-jinak) |

Nejsilnější je otázka **„který bug by test chytil?“**. Odpověď se dá ověřit stejně jako
v [M1 u ověření s bugem](#/lekce/m01-l04/bug-mod-v-overeni): dočasně změň očekávanou hodnotu nebo rozbij aplikaci (u nás bug
módem) a sleduj, jestli test zčervená. Google to ve svých pravidlech pro review říká stejně:
testy samy sebe netestují, takže jejich platnost musí posoudit člověk.

### Komentář, který vede ke změně

Komentář má čtyři části:

1. **Závažnost:** `blokující` (bez opravy neslučovat), `doporučení` (šlo by to lépe), `dotaz`
   (chci pochopit záměr). Drobnost se dá označit `nit` a autor ji smí nechat být.
2. **Co** je na konkrétním řádku.
3. **Proč**, tedy jaké riziko z toho plyne, nejlépe s důkazem.
4. **Návrh**, nebo otázka, která k němu navede.

```text
blokující: Aserce ověřuje jen, že je částka vidět. S bugem doprava-hranice test
projde, i když se za zboží za 998 Kč neúčtuje doprava. Návrh: toHaveText('1 097 Kč').
```

Piš o kódu, ne o autorovi: „tahle aserce nečte částku“ se přijímá lépe než „neumíš aserce“.
Když záměru nerozumíš, zeptej se. A napiš i to, co je dobře, ať autor ví, čeho se držet.

Na GitHubu review končí jedním ze tří verdiktů: **Approve** (může se sloučit),
**Request changes** (nejdřív opravit) a **Comment** (poznámky bez verdiktu). Cílem není
dokonalý kód. Změna, která sadu zjevně zlepšuje, může projít i s drobnostmi. Test, který nic
neověří, ji ale nezlepšuje.

## Konvence a struktura sady

Když sadu píše víc lidí, potřebuje dohodnutá pravidla. Projekt kurzu má pro závěrečnou sadu
připravené místo v `kurzy/playwright/projekt/` a obvyklé rozdělení vypadá takhle:

```text
projekt/
  pages/          Page Objecty
  fixtures.ts     vlastní test a expect
  data/           testovací data
  tests/          specy podle oblastí: prihlaseni, kosik, kontakt
```

Do `README.md` sady se vyplatí zapsat hlavně to, o čem by se jinak vedly spory v review:

- jazyk a styl názvů testů,
- význam tagů, například kdy `@smoke` a kdy `@regrese`,
- kde a jak se připravují data,
- kdy `skip` (test se tu netýká) a kdy `fixme` (test čeká na opravu), vždy s důvodem.

Formátování nenech na lidech, zvládne ho formátovač, například Prettier. A chyby, které jdou
poznat z kódu, hlídá lintr.

## Lint: chybějící await

**Lintr** čte kód a hlásí porušení pravidel, aniž by testy spustil. Pro JavaScript a
TypeScript je to **ESLint**. Dokumentace Playwrightu doporučuje pravidlo
`@typescript-eslint/no-floating-promises`, které najde Promise, na který nikdo nečeká, tedy
[chybějící `await`](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi), známý z M4.

Projekt kurzu lint nemá. Přidáš ho ve svém repozitáři dvěma balíčky:

```powershell
npm install -D eslint typescript-eslint
```

Nastavení patří do souboru `eslint.config.mjs` v kořeni projektu:

```js
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig({
  files: ['kurzy/playwright/**/*.ts'],
  // base přidá jen parser TypeScriptu a plugin, žádná další pravidla
  extends: [tseslint.configs.base],
  languageOptions: {
    parserOptions: {
      projectService: true, // typy vezme z tsconfig.json
    },
  },
  rules: {
    '@typescript-eslint/no-floating-promises': 'error',
  },
});
```

Dokumentace typescript-eslint pravidlo ukazuje nad sadou `recommended`, která přidá řadu
dalších kontrol. Tady začni jen s jedním pravidlem, ať se nález o `await` neutopí mezi
ostatními. Samotnou sadu `base` dokumentace k přímému použití nedoporučuje: tady je to záměrné
minimum pro jedno pravidlo, dlouhodobě se vyplatí přejít na `recommendedTypeChecked`.
Zkušební test se dvěma chybějícími `await`:

```ts
test('počítadlo košíku začíná na nule', async ({ page }) => {
  page.goto('/products.html');
  expect(page.getByTestId('cart-count')).toHaveText('0');
});
```

Příkaz `npx eslint` s cestou k souboru vypíše u obou řádků tuhle hlášku:

```text
error  Promises must be awaited, end with a call to .catch, end with a call to .then
with a rejection handler or be explicitly marked as ignored with the `void` operator
@typescript-eslint/no-floating-promises
```

(v terminálu je na jednom řádku). Oprava je doplnit `await`. Volbu `void`, kterou hláška
nabízí, v testech nepoužívej: chybu jen umlčí a test dál nebude čekat.

:::kapota Proč pravidlo potřebuje typy
Z textu `page.goto('/x')` nejde poznat, že volání vrací Promise. Lintr se proto ptá
TypeScriptu, a k tomu slouží `projectService`. Kontrola je pak pomalejší než u pravidel, která
čtou jen jeden soubor, u sady velikosti té kurzové to ale nevadí.
:::

Existuje i **`eslint-plugin-playwright`**. Jeho doporučená sada hlásí mimo jiné
`waitForTimeout`, podmínky v testu, test bez aserce a `.skip`. Má i pravidlo
`playwright/missing-playwright-await`, to ale ve výchozím stavu hlídá hlavně asynchronní
aserce, `test.step` a `waitFor*`. Ve zkušebním testu nahlásí jen `toHaveText`, ne `goto`.
Oba nástroje se proto doplňují.

V CI je lint další krok s `run: npx eslint …`, kde cesty jsou skutečné složky, například
`kurzy/playwright/cviceni/m06`. Upravený `package.json` i `package-lock.json` commitni, jinak
`npm ci` skončí chybou. Lint ohlídá mechanické chyby, takže se review může soustředit na to,
co stroj neposoudí: jestli test ověřuje správnou věc.

:::zkus Co lint najde v kurzu
S tímto nastavením spusť `npx eslint kurzy/playwright/cviceni`. Ve kterých modulech něco
hlásí a proč zrovna tam?

:::odpoved
V nevyřešených kostrách jsou nálezy v `m04` a `m08`. Tam `await` chybí záměrně: jde
o cvičení na jeho hledání, o hříště k pořadí asynchronních operací a o rozbité testy
k ladění. Po vyřešení cvičení část nálezů zmizí. Když lint hlásí jiný soubor, našel
v něm opravdu chybějící `await` nebo jiný nezpracovaný Promise.
:::
:::

## Flaky testy v týmu

Poznat a opravit flaky test umíš z [M6](#/lekce/m06-l03/jak-je-rozpoznat-repeat-each). V týmu je potřeba se navíc
dohodnout, kdo s ním co udělá, aby neblokoval ostatní a zároveň nezmizel.

```mermaid
flowchart TD
  A["Zjištění: flaky v reportu"] --> B{"Trace: chyba testu,<br/>nebo aplikace?"}
  B -- aplikace --> C["Bug report"]
  B -- test --> D{"Jde opravit hned?"}
  D -- ano --> E["Oprava příčiny"]
  D -- ne --> F["Karanténa: ticket,<br/>vlastník, termín"]
  F --> E
  E --> G["Opakované běhy<br/>a návrat přes review"]
```

**Zjištění.** Test, který napoprvé spadl a při opakování prošel, Playwright označí jako
*flaky*. Přepínač `--fail-on-flaky-tests` takový běh shodí, když to tým chce řešit hned.

**Triáž.** Z trace rozhodni, jestli je chyba v testu (časování, data, izolace), nebo
v aplikaci. Nedeterministická aplikace je skutečný bug a patří do bug reportu, ne pod
koberec.

**Karanténa** vypne test tak, aby to bylo vidět. První způsob je `test.fixme` s anotací:

```ts
test.fixme(
  'přidání do košíku zvýší počítadlo',
  { annotation: { type: 'issue', description: 'QA-187: počítadlo se občas neaktualizuje' } },
  async ({ page }) => {
    // tělo testu zůstává celé
  },
);
```

Test se nespustí, ale v reportu je jako přeskočený i s ticketem. Druhý způsob nechá test
běžet stranou, takže je vidět, jestli selhává dál:

```ts
test(
  'přidání do košíku zvýší počítadlo',
  { tag: '@karantena', annotation: { type: 'issue', description: 'QA-187' } },
  async ({ page }) => {
    // …
  },
);
```

Hlavní běh ho pak vynechá. Ve workflow z minulé lekce se přepínač v kroku s testy změní na
`--grep-invert "@vizualni|@karantena"` a za upload reportu přibude neblokující krok:

```yaml
      - name: Testy v karanténě (neblokují)
        if: ${{ !cancelled() }}
        continue-on-error: true
        run: >-
          npx playwright test cviceni/m06/ cviceni/m07/
          --project=chromium --grep "@karantena"
          --pass-with-no-tests --reporter=list
```

- `continue-on-error: true` zajistí, že selhání kroku neshodí job.
- `--pass-with-no-tests` drží krok zelený, když je karanténa prázdná. Bez něj by skončil
  s `Error: No tests found`.
- `--reporter=list` nepřepíše HTML report hlavního běhu.
- Složky uprav na stejný výběr, jaký má hlavní běh.

Oba výběry si ověříš bez spouštění: přidej k příkazu `--list`.

**Vlastník a termín.** Ticket má přiřazeného člověka a tým se pravidelně dívá, kolik testů
v karanténě je a jak dlouho. Když kryje klíčový tok, řekni, čím ho do opravy ověříš. Po
opravě test několikrát zopakuj přes `--repeat-each` a vrať ho pull requestem.

Smazání testu, zvýšení `retries` a „ono to projde napodruhé“ karanténa nejsou.

## Spolupráce s vývojáři

Testovatelnost se domlouvá nejlépe dřív, než kód vznikne:

- **Přístupná jména prvků.** Pomáhají lokátorům i lidem se čtečkou
  (proč, ukázala [M5](#/lekce/m05-l01/user-facing-lokatory-popis-co-vnima-uzivatel)).
- **`data-testid` jako smlouva.** Atribut uživatel nevidí a vývojář bez dohody netuší, že na
  něm něco stojí. V `kurzy/playwright/eshop/bugs.js` ho `refaktor-css` záměrně zachovává,
  s komentářem, že je to smlouva s testery. V týmu taková smlouva platí, když je zapsaná a
  změnu vývojář ohlásí, nebo rovnou upraví i test.
- **API pro přípravu stavu.** Přihlášení a naplnění košíku přes API
  (postup ukázala [M10](#/lekce/m10-l02/page-request-api-se-stejnymi-cookies-jako-stranka)) zrychlí a zpevní testy. Když chybí, řekni si o ně.
- **Test ve stejném pull requestu jako funkce.** Review pak vidí obojí a nová funkce není ani
  chvíli bez ochrany.

## Automatizace v Definition of Done a ve sprintu

**Definition of Done** popisuje stav, ve kterém je práce hotová. Scrum Guide říká, že co ji
nesplňuje, nelze vydat. Co do ní patří, určuje organizace nebo tým. Když tam automatizace
není, odkládá se na později a vzniká dluh: funkce bez testů a regrese zase ručně. Rozumné body:

- akceptační kritéria pokrytá testy tam, kde se to podle rizika a nákladů vyplatí
  (úvahu o návratnosti popsala [M0](#/lekce/m00-l02/kdy-se-to-vyplati)),
- testy prošly review a jsou zelené v CI,
- žádný test v karanténě bez ticketu,
- nové prvky, na které testy cílí, mají přístupné jméno nebo dohodnutý testid.

Ve sprintu to znamená, že se testy **odhadují a plánují spolu se story**. Už při
refinementu se z akceptačního kritéria dá napsat název testu: „doprava pod 1 000 Kč se
účtuje“. Když kritérium do názvu nejde přepsat, bývá nejasné, a to je dobré zjistit před
vývojem.

## Cvičení: code review cizího testu

{{cviceni m12-c02}}

Soubor `kurzy/playwright/cviceni/m12/02-review.spec.ts` je pull request kolegy Petra s testy
košíku, vyhledávání, řazení a kontaktu. CI ve workflow z minulé lekce ho nespouští, protože
`cviceni/m12/` ve výběru není. Úkolem je **napsat review, soubor neopravovat**.

1. Spusť `npx playwright test cviceni/m12/02-review.spec.ts`. Přečti celý výstup, i to, co
   testy vypisují do konzole.
2. Projdi kontrolní seznam oblast po oblasti, ne test po testu.
3. U každého testu odpověz na otázku, který bug by chytil. Aspoň dvě odpovědi ověř bug módem
   (`$env:ESHOP_BUG="kosik-soucet"`, potom `Remove-Item Env:ESHOP_BUG`) a zkus i oba bugy
   typu *stabilita*.
4. Nad nálezy napiš komentáře `// REVIEW [blokující|doporučení|dotaz]: …`.
5. Dole doplň souhrn: verdikt, tři nejdůležitější problémy podle rizika a co je na PR dobře.
6. Klikni na **Hotovo**.

Review obstojí, když má každý z šesti testů aspoň jeden komentář, komentáře říkají proč a co
s tím a aspoň dva nálezy dokládá běh s bugem. Vezmi ho s sebou na checkpoint.

:::omyly
- **Review jako seznam drobností.** Deset komentářů k formátování a žádný k tomu, že test nic
  neověřuje. Začni otázkou, co by test chytil.
- **„Zelené, tak Approve.“** Zelený běh říká jen, že test nic nenašel.
- **`skip` bez důvodu.** Za půl roku nikdo neví, jestli ho smazat, nebo opravit.
- **Dva přepínače `--grep-invert`.** Platí jen poslední. Více tagů spoj svislítkem v jednom.
- **``You have used a rule which requires type information, but don't have parserOptions set``**
  V configu lintu chybí `projectService: true`.
- **`was not found by the project service`** Soubor nepokrývá `include` v `tsconfig.json`.
  Přidej ho tam, nebo ho z lintu vyřaď.
:::

:::shrnuti
- Report se píše pro publikum: vývojář chce selhání a trace, product owner stav kritérií,
  management rizika a trend.
- Testy se reviewují jako kód aplikace. Rozhodující otázka: který bug by test chytil?
- Komentář má závažnost, problém, důvod a návrh; míří na kód, ne na autora.
- `no-floating-promises` najde chybějící `await` z typů; potřebuje `projectService`.
  `eslint-plugin-playwright` přidá pravidla pro testy.
- Flaky test se třídí podle trace. Karanténa je `test.fixme` nebo tag `@karantena` s
  ticketem, vlastníkem a termínem, ne smazání ani víc retries.
- `data-testid`, API pro přípravu dat a testy ve stejném pull requestu se domlouvají s vývojáři.
- Automatizace patří do Definition of Done a odhaduje se spolu se story.
:::

:::zdroje
- Playwright: [Best Practices](https://playwright.dev/docs/best-practices),
  [Annotations](https://playwright.dev/docs/test-annotations),
  [Reporters](https://playwright.dev/docs/test-reporters) a
  [Command line](https://playwright.dev/docs/test-cli) – doporučení lintu, `fixme`, tagy,
  anotace, reportery včetně Allure, flaky testy a přepínače (stav k prosinci 2026).
- typescript-eslint: [no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/)
  [Linting with Type Information](https://typescript-eslint.io/getting-started/typed-linting/) a
  [Shared Configs](https://typescript-eslint.io/users/configs/) – pravidlo, jeho konfigurace a sady;
  plugin Playwrightu:
  [missing-playwright-await](https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/missing-playwright-await.md)
  a [přehled pravidel](https://github.com/mskelton/eslint-plugin-playwright) (stav k prosinci 2026).
- Google Engineering Practices:
  [How to write code review comments](https://google.github.io/eng-practices/review/reviewer/comments.html),
  [What to look for](https://google.github.io/eng-practices/review/reviewer/looking-for.html) a
  [The Standard of Code Review](https://google.github.io/eng-practices/review/reviewer/standard.html)
  – komentáře, testy v review, kdy schválit (stav k prosinci 2026).
- GitHub: [Pull request reviews](https://docs.github.com/en/pull-requests/reference/pull-request-reviews)
  a [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
  – verdikty review a `continue-on-error` (stav k prosinci 2026).
- [Scrum Guide](https://scrumguides.org/scrum-guide.html) – Definition of Done (stav k prosinci 2026).
:::
