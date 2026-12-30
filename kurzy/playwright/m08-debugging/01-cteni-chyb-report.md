---
id: m08-l01
nazev: "Když test spadne: čtení chyb a HTML report"
cas: 75
cil: |
  Po této lekci:
  - přečteš chybovou hlášku Playwrightu po částech a z Call logu vyčteš, co se během čekání dělo,
  - podle výpisu rozlišíš nejčastější příčiny selhání,
  - víš, co najdeš v HTML reportu a ve složce `test-results/`,
  - zařadíš selhání: chyba v aplikaci, v testu, v datech, nebo v prostředí,
  - z padlého testu sestavíš bug report.
pojmy:
  - pojem: Call log
    anglicky: call log
    vysvetleni: |
      Část chybové hlášky, do které Playwright zapisuje průběh akce nebo aserce: na co čekal,
      co lokátor našel a proč ještě nebylo hotovo.
  - pojem: Expected / Received
    anglicky: expected / received
    vysvetleni: |
      Dvojice řádků v hlášce aserce: co test očekával a co aserce dostala při posledním
      pokusu. Odpovídá očekávanému a skutečnému výsledku z bug reportu.
  - pojem: Diagnostika selhání
    anglicky: failure triage
    vysvetleni: |
      Zjištění, proč test selhal, a zařazení příčiny: aplikace, test, testovací data, nebo
      prostředí. Teprve podle toho se píše bug report, nebo opravuje test.
kviz:
  - otazka: |
      Aserce spadla s `Expected: "3"`, `Received: "1"`. V Call logu je nejdřív
      `unexpected value "0"` a potom `13 × locator resolved to <span …>1</span>`. Co z toho plyne?
    moznosti:
      - text: Aplikace byla pomalá a s delším timeoutem by se počítadlo časem dostalo až na hodnotu 3.
        proc: |
          Hodnota se jednou změnila a pak 13 pokusů zůstala stejná. Nic nenaznačuje, že se
          ještě pohne. Delší timeout by jen prodloužil čekání.
      - text: Aplikace na klik zareagovala a ustálila se na 1. O chybě rozhodne specifikace.
        spravne: true
        proc: |
          Ano. Prvek se našel, hodnota se změnila a pak držela. Zbývá zjistit, jestli má
          počítadlo po třech kusech ukazovat 3, nebo 1.
      - text: Lokátor ukazuje na nesprávný prvek, protože při prvním pokusu v něm byla nula a potom jednička.
        proc: |
          Lokátor našel pokaždé `data-testid="cart-count"`, tedy počítadlo. Změna textu je
          reakce aplikace, ne známka jiného prvku.
  - otazka: |
      `locator.click: Test timeout of 30000ms exceeded.` V Call logu je
      `locator resolved to <div id="toggle-content" …>`, pak opakovaně `element is not visible`
      a `retrying click action`. Jaká je diagnóza?
    moznosti:
      - text: Lokátor nenašel vůbec nic, takže v `getByTestId` bude nejspíš překlep.
        proc: |
          Při překlepu zůstane v Call logu jen `waiting for …`. Řádek `locator resolved to`
          říká, že prvek se našel.
      - text: Prvek na stránce je, ale skrytý. Chybí krok, který ho zobrazí, nebo test míří jinam.
        spravne: true
        proc: |
          Ano. Playwright prvek našel a celou dobu čekal, až bude viditelný. Zbývá zjistit,
          co ho má zobrazit a jestli test klikat opravdu na něj.
      - text: Aplikace odpovídá pomalu, takže pomůže zvýšit timeout testu ze 30 na 60 sekund, nebo i víc.
        proc: |
          Call log ukazuje desítky pokusů se stejným výsledkem. Delší limit přidá další
          pokusy, ale skrytý prvek sám viditelný neudělá.
      - text: Lokátoru odpovídá víc prvků a Playwright neví, na který z nich má kliknout.
        proc: |
          Víc nalezených prvků hlásí `strict mode violation` hned, bez čekání do timeoutu.
  - otazka: |
      Test má otevřít detail hrnku Bug Mug a skončí na `strict mode violation`, protože odkazů
      „Detail“ je v katalogu osm. U toho správného nabízí hláška za `aka` jen
      `getByRole('link', { name: 'Detail' }).nth(5)`. Kam selhání zařadíš a jak ho opravíš?
      (propojení s M5)
    moznosti:
      - text: Do testu. Hledání zúžím na kartu s názvem Bug Mug, protože tím se tyhle odkazy liší.
        spravne: true
        proc: |
          Ano. Popis v testu sedí na osm prvků. `aka` je jen návrh podle stránky v tu chvíli,
          který hrnek myslíš, řekne až karta ([filtrování a řetězení](#/lekce/m05-l03/filtry-karta-ve-ktere-je) probírala M5).
      - text: Do testu. Převezmu `.nth(5)`, protože ten lokátor sestavil Playwright a je jednoznačný.
        proc: |
          Dnes míří správně. Po přeřazení nebo přidání zboží bude na šestém místě jiný produkt
          a test klikne na něj bez jakékoli chyby.
      - text: Do aplikace. Osm odkazů se stejným jménem nejde v testu rozlišit, takže založím bug report.
        proc: |
          Rozlišit je jde, každý stojí v kartě s vlastním názvem. Strict mode tady hlásí, že
          popis v testu je neúplný.
      - text: Do prostředí. Stránka se nenačetla celá, takže test pustím znovu s delším timeoutem.
        proc: |
          Osm nálezů znamená, že se vykreslily všechny karty. Strict mode navíc na timeout
          nečeká.
  - otazka: |
      Test po zadání špatného hesla čeká hlášku a spadne s `element(s) not found`. V error
      context stojí `text: Ahoj, Administrátor!` a `button "Odhlásit"`. Kam selhání zařadíš?
      (propojení s M2)
    moznosti:
      - text: Do testu. Text hlášky je v lokátoru špatně, protože na stránce žádný takový není.
        proc: |
          Snapshot ukazuje, že stránka je v úplně jiném stavu. Hláška tu být nemá proč,
          protože přihlášení prošlo.
      - text: Do aplikace. Se špatným heslem přihlásila uživatele, a proto se hláška neukázala.
        spravne: true
        proc: |
          Ano. Snímek accessibility tree ukazuje přihlášeného uživatele. Před bug reportem
          to ještě ověř ručně, jde o bezpečnostní chybu.
      - text: Do prostředí. E-shop neodpověděl, a stránka tak zůstala v předchozím stavu.
        proc: |
          Přihlášený uživatel znamená, že server odpověděl. Nedostupný server by shodil už
          `page.goto` nebo přihlášení by neproběhlo.
      - text: Do dat. Účet `admin` zůstal přihlášený z předchozího testu, který neuklidil.
        proc: |
          Každý test má vlastní kontext bez cookies (to ukázala [anatomie testu](#/lekce/m03-l03/page-cista-karta-prohlizece) v M3).
          Přihlášení se z jiného testu nepřenáší.
  - otazka: |
      Po dvou kusech Playwright Handbook (599 Kč) spadne test ceny: `Expected: "1 198 Kč"`,
      `Received: "698 Kč"`. Doprava 99 Kč je od 1 000 Kč zdarma. Co uděláš?
    moznosti:
      - text: Přepíšu očekávání na 698 Kč, protože tuhle cenu aplikace ukazuje při každém běhu.
        proc: |
          Stabilní hodnota není správná hodnota. Test by od té chvíle chybu hlídal jako
          požadované chování.
      - text: Zvýším timeout aserce, protože košík zřejmě ještě nestihl cenu přepočítat.
        proc: |
          698 je 599 + 99, tedy hotový součet za jeden kus. Čekáním se nezmění.
      - text: Spočítám cenu podle pravidel a nahlásím bug, aplikace účtuje jen jeden kus.
        spravne: true
        proc: |
          Ano. 2 × 599 = 1 198 Kč a doprava je zdarma. Očekávání v testu je správně.
      - text: Test označím jako flaky a pustím ho s retries, aby sadu neblokoval.
        proc: |
          Nic nenasvědčuje náhodě. Retries by jen skryly, že cena je špatně.
  - otazka: |
      Test dopoledne spadl. Po opravě proběhl dvakrát s `--reporter=list`, naposledy zeleně.
      `npx playwright show-report` pořád ukazuje červený test. Proč?
    moznosti:
      - text: Volba `--reporter=list` nahradila reportery z configu, HTML nevznikl.
        spravne: true
        proc: |
          Ano. Report pochází z posledního běhu, který ho vytvořil
          (jak ukázal [první běh testů](#/lekce/m01-l04/html-report) v M1). Pusť test bez přepínače.
      - text: Report sbírá historii všech běhů a nejnovější výsledek je v seznamu až úplně dole.
        proc: |
          HTML report popisuje jeden běh.
      - text: Report se obnoví až po smazání složky `test-results/`, odkud si bere výsledky testů.
        proc: |
          Report má vlastní kopie příloh. Mazat kvůli němu nic nemusíš.
      - text: Test je flaky, proto report vedle zeleného běhu ukazuje i ten předchozí neúspěšný.
        proc: |
          Flaky test v reportu je ten, který v **jednom běhu** napoprvé spadl a při
          opakování prošel.
cviceni:
  - id: m08-c01
    nazev: Čtyři rozbité testy
    soubor: cviceni/m08/01-rozbite-testy.spec.ts
    reseni: reseni/m08/01-rozbite-testy.spec.ts
    bug: kosik-pocitadlo
---

{{grafika m08-l01-kresba | Na účtence porovnej, co test čekal, s tím, co přišlo. Zakroužkovaný řádek patří hodnotě z posledního pokusu.}}

Test spadl. Dá se něco změnit, spustit znovu a doufat, jenže u sady se stovkou testů to
nestačí. Tahle lekce projde hlášku Playwrightu po částech, ukáže HTML report a dá ti postup,
jak určit, kde je chyba.

:::proc
Červený test říká jen to, že se skutečnost rozešla s očekáváním. Příčina může být v aplikaci,
a tu hledáš. Stejně dobře ale může být v testu, v datech nebo v prostředí. Kdo to nerozliší,
zakládá neplatné bugy, nebo „opravuje“ testy tak, že přestanou chybu hlídat.

Části hlášky už znáš: `Expected` a `Received` z [anatomie testu](#/lekce/m03-l03/aserce-expect), chybějící
`await` z [async/await](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi), stack trace a katalog hlášek z
[čtení chyb](#/lekce/m04-l05/behove-chyby-a-stack-trace). Nově přibývá Call log, HTML report a diagnostický postup.
V [další lekci](#/lekce/m08-l02) přijde Trace Viewer a krokování pro případy, kdy hláška
nestačí.
:::

:::tester
[M4](#/lekce/m04-l05) přirovnává chybovou hlášku k bug reportu. U selhaného testu se dá
přirovnání dotáhnout do konce:

| Bug report | Hláška Playwrightu |
|---|---|
| Název | název testu |
| Prostředí | projekt `[chromium]`, soubor, řádek |
| Očekávaný a skutečný výsledek | `Expected` a `Received` |
| Co se dělo při ověřování | `Call log` |
| Přílohy | screenshot, video, trace, error context |

Rozdíl je v tom, že tenhle report psal stroj. Neví, jestli je chyba v aplikaci. To je triáž,
kterou děláš i u hlášení od uživatelů.
:::

## Anatomie chybové hlášky

Ukázkový test (v projektu není) se přihlásí, na detailu hrnku nastaví množství 3, přidá ho do
košíku a ověří počítadlo v hlavičce. Spuštěný s bugem `kosik-pocitadlo` v Playwrightu 1.65
vypsal tohle. Zkrácené jsou jen cesty.

```text
Running 1 test using 1 worker

  ✘  1 [chromium] › kurzy\playwright\cviceni\m08\ukazka.spec.ts:3:1 › počítadlo košíku ukazuje počet kusů (8.0s)


  1) [chromium] › kurzy\playwright\cviceni\m08\ukazka.spec.ts:3:1 › počítadlo košíku ukazuje počet kusů

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('cart-count')
    Expected: "3"
    Received: "1"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('cart-count') with timeout 5000ms
      - waiting for getByTestId('cart-count')
        - locator resolved to <span data-count="0" id="cart-count" class="cart-badge" data-testid="cart-count">0</span>
        - unexpected value "0"
        13 × locator resolved to <span data-count="1" id="cart-count" class="cart-badge" data-testid="cart-count">1</span>
           - unexpected value "1"


      10 |   await page.getByTestId('product-quantity').fill('3');
      11 |   await page.getByRole('button', { name: 'Přidat do košíku' }).click();
    > 12 |   await expect(page.getByTestId('cart-count')).toHaveText('3');
         |                                                ^
      13 | });
      14 |
        at C:\…\kurzy\playwright\cviceni\m08\ukazka.spec.ts:12:48

    attachment #1: screenshot (image/png) ───────────────
    test-results\…\test-failed-1.png

    attachment #2: video (video/webm) ───────────────────
    test-results\…\video.webm

    Error Context: test-results\…\error-context.md

    attachment #4: trace (application/zip) ──────────────
    test-results\…\trace.zip
    Usage:

        npx playwright show-trace test-results\…\trace.zip

  1 failed
    [chromium] › kurzy\playwright\cviceni\m08\ukazka.spec.ts:3:1 › počítadlo košíku ukazuje počet kusů
```

Čti odshora:

1. **Řádek průběhu** s `✘`: projekt, soubor, řádek, sloupec, název a **doba běhu**. Tady
   8 sekund, z toho 5 čekala aserce. Zlomek sekundy, 5 sekund a 30 sekund ukazují na různé
   příčiny.
2. **Hlavička selhání** `1) …`: pořadové číslo, když padlo testů víc.
3. **Typ chyby**: co selhalo. `expect(locator).toHaveText(expected) failed` je aserce,
   `locator.click: …` akce, `page.goto: …` navigace.
4. **Detail aserce**: lokátor, `Expected`, `Received` z posledního pokusu a limit.
5. **Call log**: průběh v čase. Rozebereme ho hned.
6. **Výřez kódu**: `>` značí řádek, `^` místo na něm. Řádek `at …` pod ním je stack trace;
   jak v něm najít svůj soubor, ukazuje [M4](#/lekce/m04-l05/behove-chyby-a-stack-trace).
7. **Přílohy**: snímek, video, error context a trace. Cesty vedou do `test-results/`.

## Call log: deník toho, co se dělo

`Received` je jediný okamžik. Call log ukazuje, jak se k němu došlo. Pro aserci výše:

- `waiting for getByTestId('cart-count')`: Playwright začal prvek hledat,
- `locator resolved to …0</span>`: našel ho a byla v něm nula,
- `unexpected value "0"`: hodnota nesedí, zkusí to znovu,
- `13 × locator resolved to …1</span>`: dalších 13 pokusů se stejným výsledkem.

Počítadlo tedy existovalo, aplikace na klik zareagovala a hodnota se ustálila na 1. To není
„nestihlo se to“. Řádky s nulou závisejí na časování a někdy chybí, protože už první pokus
vidí jedničku.

U akce zapisuje Call log **kontroly actionability**, tedy podmínky, na které akce před
kliknutím čeká (popsala je lekce [akce](#/lekce/m06-l01/actionability-co-probehne-pred-akci) v M6). Takhle vypadá pokus kliknout na skrytý blok na
`/about.html` (`getByTestId('toggle-content')`):

```text
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('toggle-content')
    - locator resolved to <div id="toggle-content" data-testid="toggle-content">↵                            Skryty obsah je nyni…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and stable
       - element is not visible
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable
```

Prvek se našel (`resolved to`), Playwright se pokusil kliknout (`attempting click action`) a
pokaždé narazil na `element is not visible`. Přestávky mezi pokusy se prodlužují. Test
ukončil až jeho vlastní limit 30 sekund: akce v našem configu samostatný timeout nemají
(to rozebrala M6 v lekci [čekání a timeouty](#/lekce/m06-l03/hierarchie-timeoutu)).

U každého Call logu si odpověz na čtyři otázky:

1. **Našel se prvek?** Je tam `resolved to`, nebo jen `waiting for`?
2. **Co na něm vadilo?** Jiná hodnota, skrytý, zakázaný, něco ho překrývá?
3. **Měnil se stav?** Změna během čekání mluví o časování, stejná hodnota o ustáleném stavu.
4. **Čím to skončilo?** Limit aserce, limit testu, nebo konec testu?

Když Call log napřed hlásí `locator resolved to …` a hláška přesto skončí `element(s) not found`,
prvek na stránce byl a během čekání zmizel, třeba proto, že stránka přešla jinam.

## Otisky typických příčin

| Ve výpisu | Obvyklá příčina | První krok |
|---|---|---|
| `element(s) not found`, `Timeout: 5000ms`, jen `waiting for` | lokátor nic nenašel, nebo je test jinde | podívat se na snímek |
| `element(s) not found`, bez `Timeout`, `- Test ended.` | chybí `await` (viz [M4](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi), kde se to vysvětlilo) | najít řádek bez `await` |
| akce, 30 s, jen `waiting for` | lokátor akce nic nenajde | porovnat jméno se stránkou |
| `resolved to` a pak `element is not visible` | prvek je skrytý | zjistit, co ho má zobrazit |
| `strict mode violation … resolved to N elements` | nejednoznačný lokátor (popsala ho [M5](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku)) | zpřesnit podle významu |
| prvek nalezen, stejná jiná hodnota | aplikace, nebo očekávání | otevřít specifikaci |
| `net::ERR_CONNECTION_REFUSED` | na adrese nic neběží | zkontrolovat e-shop a port |
| `browserType.launch: Executable doesn't exist` | chybí stažený prohlížeč | `npx playwright install` |
| `value: expected string, got undefined` | chybějící hodnota: argument, export nebo data (hlášku rozebrala [M4](#/lekce/m04-l05/undefined-v-hlasce)) | dohledat, kdo měl hodnotu dodat |

**Strict mode** přijde hned, bez čekání, a poznáš ho podle prvního řádku:

```text
Error: locator.click: Error: strict mode violation: getByRole('link', { name: 'Kontakt' }) resolved to 2 elements:
```

V plné hlášce pod ním následuje výpis nalezených prvků, u každého s návrhem za `aka`.
Jak hlášku přečíst a lokátor zúžit, rozebírá
[filtrování a řetězení](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku).

Další dvě hlášky stojí za to vidět. **Nalezený, ale skrytý** prvek u aserce vypadá jinak než
nenalezený. Počítadlo prázdného košíku v DOM je, jen ho CSS skrývá:

```text
Locator:  getByTestId('cart-count')
Expected: visible
Received: hidden
```

**Prostředí** se často ozve dřív, než test cokoli ověří:

```text
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:3999/login.html
Call log:
  - navigating to "http://localhost:3999/login.html", waiting until "load"
```

## HTML report

Report a filtry podle prohlížeče a stavu popsal oddíl u [prvního běhu testů](#/lekce/m01-l04/html-report):
`npx playwright show-report` otevře přehled z posledního běhu, který ho vytvořil, a běh
s vlastním `--reporter`, například `list`, ho nepřepíše. Pro diagnostiku je podstatný
**detail testu**, který otevřeš kliknutím. Obsahuje tyto oddíly (některé se ukážou, jen když k nim
běh něco uložil):

| Oddíl | Co v něm najdeš |
|---|---|
| Errors | hlášku jako v terminálu a tlačítko *Copy prompt*, které ji s kontextem zkopíruje pro AI asistenta (práci s ním rozebere [M13](#/lekce/m13-l03)) |
| Test Steps | strom kroků s dobou trvání: `Before Hooks`, `Navigate`, `Fill`, `Click`, `Expect "toBeVisible"`, `After Hooks` |
| Screenshots | snímek stránky při selhání |
| Traces | vstup do Trace Vieweru (ten ukáže [další lekce](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika)) |
| Videos | záznam běhu testu |
| Attachments | ostatní přílohy, třeba `error-context` a výpisy `console.log` jako `stdout` |

Na snímku je detail padlého testu počítadla z ukázky výše. Oddíly pod kroky jsou sbalené.

![Detail testu v HTML reportu: nahoře název a soubor testu, oddíl Errors s hláškou Expected 3, Received 1, v Test Steps zelené kroky a červený krok Expect toHaveText, pod nimi sbalené Screenshots, Traces, Videos a Attachments.](obrazky/m08-html-report.png)

Z kroků je nejrychleji vidět, **kam test došel**. U dlouhého testu to ušetří hádání.

### Odkud se přílohy berou

Sám Playwright snímky, video ani trace nenahrává. Zapíná je `playwright.config.ts`:

| Volba | V projektu | Výchozí v Playwrightu |
|---|---|---|
| `screenshot` | `'only-on-failure'` | `'off'` |
| `video` | `'retain-on-failure'` | `'off'` |
| `trace` | `'retain-on-failure'` | `'off'` |

Po selhání najdeš ve složce testu v `test-results/` soubory `test-failed-1.png`, `video.webm`,
`trace.zip` a `error-context.md`. Celá složka `test-results/` se **na začátku každého běhu
maže**.

:::kapota Report má vlastní kopie
`playwright-report/` je samostatná složka: přílohy si do podsložky `data/` zkopíruje. Další
běh bez HTML reporteru proto smaže `test-results/`, ale report s přílohami zůstane. Celou
složku lze zabalit a poslat kolegovi nebo kolegyni. Počítej s tím, že v ní může být citlivý
obsah.
:::

### Error context: co bylo na stránce

`error-context.md` je textový soubor s pokyny pro AI asistenta (anglicky), názvem testu,
hláškou, **snímkem accessibility tree** v okamžiku selhání a zdrojovým kódem testu. Strom popsala
[M2](#/lekce/m02-l02/od-dom-k-accessibility-tree). Na rozdíl od obrázku se v něm dá hledat.

Příklad: test zadá špatné heslo, čeká hlášku „Neplatné přihlašovací údaje“ a s bugem
`login-libovolne-heslo` spadne na `element(s) not found`. Vypadá to jako špatný lokátor.
Snímek v error context ale říká něco jiného:

```yaml
  - text: Ahoj, Administrátor!
  - link "Admin":
    - /url: /admin.html
  - button "Odhlásit"
- banner:
  - heading "Vítejte v QA E-Shopu" [level=1]
```

Uživatel je přihlášený a na domovské stránce. Server pustil dovnitř špatné heslo.

## Diagnostický postup

Než cokoli změníš, projdi stejné otázky jako při triáži bugu:

```mermaid
flowchart TD
  A["Test spadl"] --> B{"Padá pokaždé?"}
  B -- "jen občas" --> F["Flaky: hledej, co se<br/>mezi běhy liší"]
  F --> D
  B -- "pokaždé" --> C{"Padá mnoho testů<br/>stejně?"}
  C -- "ano" --> E["Prostředí nebo<br/>společná příprava"]
  C -- "ne" --> D["Hláška a to,<br/>co Playwright viděl"]
  D --> G{"Uvidíš totéž<br/>i ručně?"}
  G -- "ne" --> T["Chyba v testu<br/>nebo v datech"]
  G -- "ano" --> H{"Odporuje to<br/>specifikaci?"}
  H -- "ano" --> APP["Chyba v aplikaci:<br/>bug report"]
  H -- "ne" --> T2["Chybné očekávání:<br/>oprav test"]
```

Flaky není pátá kategorie. Říká jen, že selhání nepřichází pokaždé; příčina bývá v časování,
v datech nebo ve sdíleném stavu a zařadíš ji stejně jako u ostatních selhání.

Opakovatelnost ověříš rychle: `npx playwright test --last-failed` spustí jen testy, které
minule spadly. Na podezření z náhody je `--repeat-each`, který zavedla [M6](#/lekce/m06-l03/jak-je-rozpoznat-repeat-each).

| Kategorie | Typické stopy |
|---|---|
| **Aplikace** | prvek nalezen, stav odporuje specifikaci, ruční průchod to potvrdí |
| **Test** | lokátor nic nenajde, strict mode, chybějící `await` nebo argument, špatné očekávání |
| **Data** | účet už existuje, zbytek po jiném testu, chybějící testovací údaj, projde jen napoprvé |
| **Prostředí** | padá mnoho testů naráz, odmítnuté spojení, chybí prohlížeč, jiná adresa |

Jeden test může spadnout jednou kvůli aplikaci a jindy kvůli prostředí, takže zařaď
**selhání**, ne test. Ruční průchod je tady silný nástroj: nejrychleji oddělí rozbitý test od
rozbité aplikace.

## Z padlého testu bug report

Když diagnóza ukáže na aplikaci, padlý test dodá většinu podkladů. Pro selhání z anatomie:

> **Název:** Počítadlo košíku v hlavičce ukazuje počet druhů zboží místo počtu kusů
>
> **Prostředí:** QA E-Shop, `http://localhost:3000`, Chromium, Playwright 1.65
>
> **Předpoklady:** přihlášený uživatel `admin`, prázdný košík
>
> **Kroky:**
> 1. Otevři `/product.html?id=6` (Bug Mug).
> 2. Nastav množství na 3.
> 3. Klikni na „Přidat do košíku“.
>
> **Očekávaný výsledek:** počítadlo ukazuje 3 (celkový počet kusů).
>
> **Skutečný výsledek:** počítadlo ukazuje 1. Košík přitom obsahuje hrnek s množstvím 3.
>
> **Upřesnění:** `GET /api/cart` vrací `"itemCount": 1`, chyba tedy vzniká na serveru.
>
> **Reprodukce:** `npx playwright test <soubor> -g "počítadlo"`
>
> **Přílohy:** screenshot, `trace.zip`

Proti ručnímu reportu přibývá příkaz, kterým si vývojář selhání přehraje, a záznam běhu.
Upřesnění o API získáš z odpovědi serveru v DevTools (jak na to, ukázala lekce [HTTP a API](#/lekce/m02-l03/panel-network) v M2). Než přílohy
pošleš, podívej se, co v nich je: error context obsahuje zdrojový kód testu i s heslem.

:::zkus Nejdřív jen diagnóza
1. Spusť `npx playwright test cviceni/m08/01-rozbite-testy.spec.ts` a nic neopravuj.
2. U každého ze čtyř selhání si zapiš typ chyby, `Expected` a `Received` (pokud jsou),
   poslední řádek Call logu a dobu běhu.
3. Otevři `npx playwright show-report`, rozklikni jeden padlý test a projdi Test Steps,
   snímek a error context.
4. Ke každému selhání připiš hypotézu: aplikace, test, data, nebo prostředí.
:::

## Cvičení: čtyři rozbité testy

Soubor `cviceni/m08/01-rozbite-testy.spec.ts` obsahuje čtyři testy a každý padá z jiného
důvodu. Nad každý napiš diagnózu a teprve pak ho oprav. Správné chování popisuje specifikace
v hlavičce souboru, ne to, co zrovna ukazuje aplikace. Po opravě projdou všechny čtyři a se
zapnutým bugem `kosik-pocitadlo` spadne právě jeden. Zkus předem odhadnout který.

{{cviceni m08-c01}}

:::omyly
- **Čtení jen prvního řádku.** `Error: element(s) not found` píše Playwright u špatného
  lokátoru, u chybějícího `await` i u stránky v nečekaném stavu. Rozhodne Call log, doba
  běhu a snímek.
- **Delší timeout jako oprava.** U `strict mode violation` nebo ustálené hodnoty nezmění nic.
  Má smysl jen tam, kde Call log ukazuje, že se stav k cíli opravdu blíží.
- **`Received` zkopírovaný do `Expected`.** Test zezelená a případnou chybu aplikace odteď
  hlídá jako správné chování. Očekávání ber ze specifikace; když mlčí, zeptej se týmu.
- **`toBeVisible()` na počítadlo s nulou.** Skončí `Received: hidden`. Na hodnotu použij
  `await expect(page.getByTestId('cart-count')).toHaveText('0')`, které viditelnost
  nevyžaduje.
- **`.first()` proti strict mode.** Chyba zmizí a test je vázaný na pořadí prvků. Zúž lokátor
  podle jména nebo oblasti.
- **Hledání včerejších příloh.** `test-results/` se při dalším běhu maže. Co potřebuješ k bug
  reportu, zkopíruj hned.
:::

:::shrnuti
- Hlášku čti celou: typ chyby, `Expected` a `Received`, Call log, řádek, přílohy.
- Call log ukazuje, jestli se prvek našel, co na něm vadilo a jestli se stav měnil.
- Zlomek sekundy, 5 sekund a 30 sekund jsou tři různé stopy.
- HTML report (`npx playwright show-report`) obsahuje hlášku, kroky a přílohy posledního
  běhu, který ho vytvořil.
- Error context je snímek accessibility tree v okamžiku selhání, dá se v něm hledat.
- Selhání zařaď: aplikace, test, data, nebo prostředí. Teprve potom opravuj nebo hlas.
- O správnosti rozhoduje specifikace, ne aplikace ani test.
:::

:::zdroje
- [Running tests](https://playwright.dev/docs/running-tests), [Reporters](https://playwright.dev/docs/test-reporters) a [Trace viewer intro](https://playwright.dev/docs/trace-viewer-intro) – HTML report, filtry, detail testu, `--last-failed` (stav k prosinci 2026)
- [Recording options](https://playwright.dev/docs/test-use-options) a [TestConfig](https://playwright.dev/docs/api/class-testconfig#test-config-output-dir) – screenshot, video, trace a složka `test-results/` (stav k prosinci 2026)
- [Timeouts](https://playwright.dev/docs/test-timeouts), [Actionability](https://playwright.dev/docs/actionability) a [Locators: strictness](https://playwright.dev/docs/locators#strictness) – limity, kontroly před akcí, strict mode (stav k prosinci 2026)
- [Release notes 1.51](https://playwright.dev/docs/release-notes#version-151) – tlačítko Copy prompt u chyb (stav k prosinci 2026)
- [Browsers](https://playwright.dev/docs/browsers) – každá verze Playwrightu potřebuje své prohlížeče, instaluje je `npx playwright install` (stav k prosinci 2026)
:::
