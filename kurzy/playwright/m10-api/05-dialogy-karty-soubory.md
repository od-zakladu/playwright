---
id: m10-l05
nazev: Dialogy, karty, iframe a soubory
cas: 75
cil: |
  Po této lekci:
  - potvrdíš i zrušíš nativní dialog a víš, co se stane, když ho test neobslouží,
  - počkáš na novou kartu a ověříš v ní obsah,
  - najdeš prvek uvnitř iframe,
  - nahraješ přílohu a ověříš jméno i obsah staženého souboru.
pojmy:
  - pojem: Nativní dialog
    vysvetleni: |
      Okno, které na pokyn stránky kreslí sám prohlížeč (`alert`, `confirm`, `prompt`). Není v DOM,
      takže na něj lokátory nedosáhnou. Dokud je otevřené, stránka stojí.
  - pojem: Popup
    vysvetleni: |
      Nová karta nebo okno, které otevřela stránka, třeba odkazem s `target="_blank"`. Playwright
      o něm dá vědět událostí `popup` a předá ho jako další objekt `Page`.
  - pojem: Iframe
    vysvetleni: |
      Prvek, který do stránky vloží jinou stránku s vlastním DOM. Lokátory volané na `page` v něm
      nehledají, do rámu vede `frameLocator`.
  - pojem: Download
    vysvetleni: |
      Objekt, který Playwright předá s událostí `download`. Nese navržené jméno souboru
      a cestu k jeho dočasné kopii.
kviz:
  - otazka: |
      Test klikne na „Smazat účet“ a hned ověří, že je vidět nadpis „Účet byl smazán“. Ručně to
      funguje, v testu nadpis nepřijde a klik přitom proběhl bez chyby. Ručně se stránka
      nejdřív zeptá systémovým oknem. Co se v testu stalo?
    moznosti:
      - text: Dialog zůstal otevřený a zakryl nadpis, takže ho aserce nemohla vidět.
        proc: |
          Otevřený dialog by zastavil už samotný klik. Ten ale proběhl.
      - text: Playwright dialog sám zrušil, takže stránka účet vůbec nemazala.
        spravne: true
        proc: |
          Ano. Bez handleru Playwright dialogy ruší a v testu po tom nezůstane žádná chyba.
      - text: Playwright dialog sám potvrdil, jen smazání trvalo déle než limit aserce.
        proc: |
          Potvrzuje se samo jen varování před odchodem ze stránky (`beforeunload`). Ostatní se ruší.
  - otazka: |
      Kolega si chce jen vypsat text dialogu:
      `page.on('dialog', (d) => console.log(d.message()))`. Text se vypíše a test pak spadne na
      `locator.click: Test timeout of 30000ms exceeded.` Proč?
    moznosti:
      - text: Handler dialog nepotvrdil ani nezrušil, takže stránka stojí a klik neskončí.
        spravne: true
        proc: |
          Ano. Jakmile handler existuje, odpovědnost je na něm. Playwright už dialog sám nezavře.
      - text: Handler je zaregistrovaný pozdě, a proto zachytil až druhý dialog v pořadí.
        proc: |
          Text se vypsal, handler tedy dialog dostal. Jen o něm nerozhodl.
      - text: Tlačítko dialog překrývá a kontrola actionability čeká, až bude zase volné.
        proc: |
          Nativní dialog není v DOM a prvky nepřekrývá tak, jak to kontroluje
          [actionability z M6](#/lekce/m06-l01/actionability-co-probehne-pred-akci).
  - otazka: |
      Po kliknutí na odkaz s `target="_blank"` test ověřuje
      `await expect(page.getByRole('heading', { name: 'Ceník' })).toBeVisible()`. Na snímku
      obrazovky z pádu je původní stránka. Jak test opravit?
    moznosti:
      - text: Přidat po kliknutí `await page.waitForLoadState()`, aby se ceník stihl načíst.
        proc: |
          Čekalo by se pořád na původní stránku. Ta je načtená dávno.
      - text: Zavolat po kliknutí `await page.goto('/cenik')` a ověřit nadpis tam.
        proc: |
          Test by prošel, i kdyby odkaz vedl jinam. Právě odkaz se přitom zkouší.
      - text: Začít před kliknutím čekat na `popup` a nadpis hledat v té nové kartě.
        spravne: true
        proc: |
          Ano. `page` zůstává původní kartou, nová přijde jako další objekt `Page`.
  - otazka: |
      Platební brána je v iframe s titulkem „Platba kartou“. Lokátor
      `page.getByLabel('Číslo karty')` nenajde nic, i když je pole vidět. Co napíšeš?
    moznosti:
      - text: "`page.getByLabel('Číslo karty').first()`, protože polí je na stránce víc."
        proc: |
          Víc prvků by ohlásilo porušení strict mode. Tady lokátor nenašel žádný.
      - text: "`page.frameLocator('iframe[title=\"Platba kartou\"]').getByLabel('Číslo karty')`"
        spravne: true
        proc: |
          Ano. Nejdřív určíš rám, potom v něm hledáš jako na běžné stránce.
      - text: "`page.getByTitle('Platba kartou').getByLabel('Číslo karty')`"
        proc: |
          Takové řetězení hledá mezi potomky prvku `<iframe>` ve vnější stránce. Vložený
          dokument mezi ně nepatří, k němu by chybělo `contentFrame()`.
  - otazka: |
      Dva testy běží souběžně pod účtem tester. Každý si přes API založí objednávku, otevře Moje
      objednávky a klikne na `getByRole('link', { name: 'Stáhnout doklad' })`. Občas jeden spadne na
      `strict mode violation`. Co je příčina?
    moznosti:
      - text: Testy sdílejí browser context, takže se jim otevřely obě stránky naráz.
        proc: |
          Každý test má vlastní kontext. Objednávky ale nejsou v prohlížeči.
      - text: Objednávky patří k účtu na serveru, test tedy vidí i tu od druhého testu.
        spravne: true
        proc: |
          Ano. Je to stejná hranice izolace, kterou ukázala
          [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili). Pomůže vlastní účet, nebo lokátor s číslem objednávky.
      - text: Událost `download` přišla oběma testům, protože se čekalo ještě před kliknutím.
        proc: |
          Událost dostane jen stránka, ze které se stahuje. Chyba je navíc už v lokátoru odkazu.
cviceni:
  - id: m10-c05
    nazev: Dialog, nová karta a iframe
    soubor: cviceni/m10/05-dialogy-karty-iframe.spec.ts
    reseni: reseni/m10/05-dialogy-karty-iframe.spec.ts
    bug: kosik-pocitadlo
  - id: m10-c06
    nazev: Příloha a stažený doklad
    soubor: cviceni/m10/06-soubory.spec.ts
    reseni: reseni/m10/06-soubory.spec.ts
---

{{grafika m10-l05-kresba | Okno s otázkou kreslí prohlížeč, ne stránka. Test musí říct předem, jak na ni odpoví.}}

Zatím se všechno odehrávalo na jedné stránce, v jednom DOM. Aplikace ale otevírají systémová okna
a nové karty, vkládají cizí stránky a pracují se soubory. V téhle lekci zjistíš, jak na každou
z těch situací dosáhne test.

:::proc
Běžný zápis tady selže tiše nebo matoucím způsobem. Potvrzovací okno se zavře samo a test nic
nesmaže. Aserce hledá nadpis v původní kartě, i když je nová už otevřená. Lokátor nevidí platební
formulář, na který se díváš. Když víš, kde je hranice stránky, poznáš příčinu podle hlášky.
:::

:::tester
Při ručním testování tohle děláš bez přemýšlení: klikneš na OK, přepneš kartu, otevřeš stažený
soubor. Zvyky si nech. Test casy „uživatel potvrzení zruší“, „příloha má nepovolený typ“
a „v dokladu sedí částka“ patří i do automatizace, kde se na ně snadno zapomene.
:::

## Společný vzor: nejdřív čekat, pak kliknout

Dialog, nová karta i stahování mají jedno společné. Nejsou to prvky na stránce, ale **události**,
o kterých dá `page` vědět ve chvíli, kdy nastanou. Kdo v tu chvíli neposlouchá, událost mine.

Stejný problém řešilo [čekání na odpověď v M6](#/lekce/m06-l03/waitforresponse): Promise se založí
před akcí, `await` přijde až po ní. Pro novou kartu a stažený soubor platí tentýž postup, jen se
volá `page.waitForEvent` se jménem události. Dialog je výjimka, na něj se nečeká, ale odpovídá.

| Situace | Co napíšeš | S čím pak pracuješ |
|---|---|---|
| nativní dialog | před kliknutím `page.once('dialog', …)` | objekt `Dialog` uvnitř handleru |
| nová karta | před kliknutím `page.waitForEvent('popup')` | druhý objekt `Page` |
| stažení souboru | před kliknutím `page.waitForEvent('download')` | objekt `Download` |
| iframe | `page.frameLocator(…)`, na nic se nečeká | lokátory uvnitř rámu |
| nahrání souboru | `setInputFiles(…)` na poli, na nic se nečeká | formulář s vybraným souborem |

Ukázky v lekci počítají s přihlášeným testerem a dvěma hrnky Bug Mug v košíku. Obojí připravíš přes
API jako v [hybridním testu](#/lekce/m10-l02/hybridni-test). Jen registrace a kontaktní formulář přípravu nepotřebují.

## Nativní dialogy

Otevři v e-shopu košík s jakýmkoli zbožím a klikni na **Vyprázdnit košík**. Otázku „Opravdu chcete
vyprázdnit košík?“ nekreslí stránka. Ta jen zavolala funkci `confirm` a čeká na odpověď: `true` po
**OK**, `false` po **Zrušit**. Takovému oknu se říká **nativní dialog** (*native dialog*).
V panelu Elements ho nenajdeš a `getByRole` na něj nedosáhne.

Běžné jsou tři druhy:

- `confirm`: otázka s odpovědí ano, nebo ne. Má ho košík,
- `alert`: oznámení s jediným tlačítkem,
- `prompt`: otázka s textovým polem.

Náš e-shop používá jen `confirm`. Ostatní dva se obsluhují stejně, u `prompt` navíc předáš text:
`dialog.accept('Eva')`.

Okna, která si stránka kreslí sama z HTML, nativní nejsou, i když vypadají podobně. Ta obsloužíš
běžnými lokátory.

### Bez handleru se dialog zruší sám

Zkus, co se stane, když o dialogu v testu nenapíšeš nic:

```ts
await page.goto('/cart.html');
await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();
await expect(page.getByRole('heading', { name: 'Váš košík je prázdný' })).toBeVisible();
```

Klik projde. Playwright dialog ve výchozím stavu sám **zruší**, stránka dostane `false` a košík
nechá být. Test spadne až na nadpisu:

```text
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Váš košík je prázdný' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found
```

O dialogu v hlášce není ani slovo. Když po kliknutí „nic nezačalo“, zkus si stejný krok ručně
a podívej se, jestli se aplikace na něco neptá.

### Potvrdit, nebo zrušit

O dialogu rozhoduje **handler**, tedy funkce, kterou zaregistruješ před kliknutím:

```ts
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();
await expect(page.getByRole('heading', { name: 'Váš košík je prázdný' })).toBeVisible();
```

`dialog.accept()` odpovídá tlačítku **OK**, `dialog.dismiss()` tlačítku **Zrušit**. Metoda
`page.once` obslouží jen první dialog, `page.on` všechny, které v testu přijdou. Pro jedno
očekávané okno je lepší `once`: další dialog, se kterým nepočítáš, se zase zruší sám.

Co se s dialogem stane, shrnuje diagram:

```mermaid
flowchart TD
  A["stránka zavolá confirm"] --> B{"je zaregistrovaný<br/>handler?"}
  B -->|ne| C["Playwright dialog zruší,<br/>test běží dál"]
  B -->|ano| D{"co handler udělá?"}
  D -->|accept| E["stránka dostane true"]
  D -->|dismiss| F["stránka dostane false"]
  D -->|nic| G["stránka stojí,<br/>klik čeká až do limitu"]
```

Poslední větev je častá past. Handler, který dialog jen vypíše do konzole, ho nechá otevřený
a klik neskončí. Playwright počítá s tím, že když posloucháš, rozhodneš ty.

### Jak ověřit zrušení

U potvrzení je výsledek vidět. U zrušení se nemá stát nic, a to se dokazuje hůř. Test, který po
kliknutí najde zboží v košíku, projde i tehdy, když se stránka vůbec nezeptá, protože tlačítko
přestalo fungovat. Ověř proto dvě věci:

```ts
let zprava = '';
page.once('dialog', async (dialog) => {
  zprava = dialog.message();
  await dialog.dismiss();
});
await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();

expect(zprava).toBe('Opravdu chcete vyprázdnit košík?');   // stránka se zeptala
await page.reload();                                       // stav ze serveru
await expect(page.getByTestId('cart-count')).toHaveText('2');
```

Text se v handleru jen uloží a porovná se až po kliknutí. Na proměnnou se čekat nemusí: klik
skončí teprve po zavření dialogu, takže hodnota už v ní je. Aserce přímo v handleru by při
neshodě přeskočila `dismiss()`, dialog by zůstal otevřený a do výpisu by přibyla druhá, matoucí
chyba kliknutí.

:::zkus
Do dočasného souboru `kurzy/playwright/cviceni/m10/zkus-dialog.spec.ts` napiš test, který přes API
přihlásí testera a vloží do košíku dva hrnky. Otevři košík, zaregistruj
`page.on('dialog', (d) => console.log(d.type(), d.message()))` a klikni na **Vyprázdnit košík**. Handler
o dialogu nerozhodne, takže test spadne. Odhadni, co bude na posledním řádku call logu. Soubor pak smaž.

:::odpoved
Konzole vypíše `confirm Opravdu chcete vyprázdnit košík?` a test po 30 sekundách spadne na řádku
s klikem:

```text
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Vyprázdnit košík' })
  ...
    - performing click action
```

Poslední řádek call logu je `performing click action`. Tlačítko se tedy našlo a prohlížeč na něj
klikl, jen se od kliknutí nevrátil.
:::
:::

## Nová karta: událost `popup`

V registraci je odkaz **obchodními podmínkami**. Má `target="_blank"`, a proto se otevře v nové kartě.
Kartě nebo oknu, které otevřela stránka, říká Playwright **popup**.

Proměnná `page` po kliknutí ukazuje pořád na registraci, nic se samo nepřepne. Novou kartu získáš
z události:

```ts
await page.goto('/register.html');

const cekaniNaKartu = page.waitForEvent('popup');   // bez await, jen začne poslouchat
await page.getByRole('link', { name: 'obchodními podmínkami' }).click();
const podminky = await cekaniNaKartu;               // druhý objekt Page

await expect(podminky.getByRole('heading', { name: 'Obchodní podmínky', level: 1 })).toBeVisible();
```

`podminky` je plnohodnotná stránka: má lokátory, `goto` i vlastní události. Obě karty jsou
otevřené zároveň a s oběma pracuješ bez přepínání, jen voláš tu správnou proměnnou. Patří do stejného
browser contextu, takže sdílejí cookies. Kdo je přihlášený v jedné, je přihlášený i v druhé.

Nezapomeň ověřit i původní kartu. Smyslem nové karty je, že rozepsaný formulář zůstane, jak byl.

## Iframe: stránka ve stránce

V pokladně je výběr výdejního místa. Vypadá jako další část formuláře, ale je to samostatná
stránka `/pickup.html` vložená prvkem `<iframe>`. Podobně bývají vložené platební brány, mapy nebo
chat, často z úplně jiného webu.

**Iframe** má vlastní DOM. Lokátor volaný na `page` ho neprohledá, takže
`page.getByRole('button', { name: 'Vybrat Brno, Regresní 8' })` nenajde nic, i když je tlačítko
vidět. Cestu dovnitř otevře `frameLocator`:

```ts
await page.goto('/checkout.html');

const vyber = page.frameLocator('iframe[title="Výběr výdejního místa"]');
await vyber.getByRole('button', { name: 'Vybrat Brno, Regresní 8' }).click();

await expect(page.getByText('Vybráno: Brno, Regresní 8')).toBeVisible();   // zase vnější stránka
```

Na tlačítku je vidět jen „Vybrat“. Celé jméno „Vybrat Brno, Regresní 8“ má v atributu `aria-label`, aby
se tlačítka jednotlivých míst dala rozlišit. Odkud se přístupné jméno bere, ukázala
[M2](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere).

`frameLocator` bere CSS selektor rámu a dál nabízí stejné metody `getBy…` jako stránka. Chová se
jako každý lokátor: hledá znovu při každém použití, čeká, až se rám načte, a platí
pro něj i [strict mode, který ukázala M5](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku). Když selektoru odpovídá víc rámů, akce skončí chybou.

Atribut `title` je dobrá volba selektoru. Čtečka obrazovky podle něj rám ohlásí, takže má popisovat
jeho obsah a autoři ho nemění kvůli vzhledu. Totéž jde zapsat i od lokátoru:
`page.getByTitle('Výběr výdejního místa').contentFrame()`.

Všimni si poslední aserce. Text „Vybráno: Brno, Regresní 8“ vypisuje pokladna, ne vložená stránka.
Test tak ověří i to, že si obě stránky výběr předaly.

:::zkus
Otevři pokladnu s něčím v košíku, klikni pravým tlačítkem na **Vybrat** u Brna a zvol **Prozkoumat**.
Najdi v panelu Elements nejbližší prvek `<iframe>` nad tlačítkem a podívej se, co je hned pod ním.

:::odpoved
Pod `<iframe>` začíná nový `#document` s vlastním `<html>`, `<head>` a `<body>`. To je ta hranice,
přes kterou lokátor z `page` nehledá. Na prvku `<iframe>` je vidět i `title`, podle kterého
rám hledá selektor v ukázce výš.
:::
:::

## Soubory

### Nahrání: `setInputFiles`

Okno operačního systému pro výběr souboru test neotevírá. Metoda `setInputFiles` předá soubor rovnou
poli `<input type="file">`:

```ts
const priloha = page.getByLabel('Příloha');

await priloha.setInputFiles({                // soubor vytvořený v paměti
  name: 'prasklina.png',
  mimeType: 'image/png',
  buffer: Buffer.from('obrázek'),
});
await priloha.setInputFiles([]);             // zrušení výběru
```

Soubor, který máš na disku, předáš cestou: `setInputFiles('cesta/k/prasklina.png')`. Relativní cesta se
počítá od složky, ze které testy spouštíš. Varianta z paměti (`Buffer` je v Node.js
balík bajtů) žádný soubor v repozitáři nepotřebuje. Hodí se tam, kde na obsahu nezáleží, třeba
u kontroly přípony: náš kontaktní formulář se dívá jen na jméno. Když aplikace obrázek opravdu
zpracovává, dej jí skutečný.

Pole má v HTML atribut `accept=".png,.jpg,.jpeg,.pdf"`. Ten jen napovídá oknu pro výběr, co má
nabídnout, a `setInputFiles` ho obejde. Díky tomu jde snadno zkusit, co stránka udělá se souborem
`skript.exe`. Správně ho má odmítnout hláškou **Přiložte soubor PNG, JPG nebo PDF**.

### Stažení: událost `download`

Odkaz **Stáhnout doklad** v Moje objednávky pošle soubor s názvem `doklad-ORD-….txt`. Čeká se na něj
stejně jako na kartu:

```ts
const cekaniNaSoubor = page.waitForEvent('download');
await page.getByRole('link', { name: `Stáhnout doklad k objednávce ${order.id}` }).click();
const soubor = await cekaniNaSoubor;

expect(soubor.suggestedFilename()).toBe(`doklad-${order.id}.txt`);
const obsah = await readFile(await soubor.path(), 'utf8');
expect(obsah).toContain('2 ks  Bug Mug  598 Kč');
```

Proměnná `order` je objednávka, kterou test předtím založil přes API. Její číslo je v přístupném jménu
odkazu, i když na stránce vidíš jen „Stáhnout doklad“. Díky tomu test stáhne ten správný. Funkce `readFile` je z Node.js
a importuje se z `node:fs/promises`.

Událost přijde, když stahování **začne**. `soubor.path()` počká na jeho konec a vrátí cestu
k dočasnému souboru. Ten má náhodné jméno, proto se název ověřuje přes `suggestedFilename()`. Po
zavření browser contextu, tedy po konci testu, se dočasný soubor smaže. Když ho chceš zachovat,
ulož si kopii:

```ts
await soubor.saveAs(test.info().outputPath(soubor.suggestedFilename()));
```

`test.info().outputPath` vrátí cestu do výstupní složky daného testu v `test-results/`, takže se
souběžné testy nepřepisují.

Ověř jméno i obsah. Událost `download` sama říká jen to, že prohlížeč něco stahuje. Prázdný soubor
nebo doklad k cizí objednávce by s ní prošel také.

:::kapota Když tohle nestačí
- **Pole pro soubor vznikne až po kliknutí.** Pak nemáš na čem volat `setInputFiles`. Počkej na
  událost `filechooser` stejným vzorem a soubor předej přes `vyberSouboru.setFiles(…)`.
- **Varování před odchodem ze stránky** (`beforeunload`) je také dialog. Bez handleru ho Playwright
  na rozdíl od ostatních potvrdí, aby šlo ze stránky odejít.
- **První požadavek nové karty** neuvidí `page.route` ani události původní stránky. Karta se hlásí
  až po něm. Zachytíš ho přes `context.route`.
- **Adresa souboru** jde zavolat i přes `page.request.get`. Je to rychlejší test obsahu, ale
  neověří, že tlačítko funguje a prohlížeč soubor opravdu stáhne.
:::

## Cvičení

### Dialog, nová karta a iframe

Přihlášení a košík se dvěma hrnky připraví hotový `beforeEach`. Doplň čtyři testy: zrušený
dialog, potvrzený dialog, obchodní podmínky v nové kartě a výdejní místo v iframe. Bug
`kosik-pocitadlo` má odhalit první z nich.

{{cviceni m10-c05}}

### Příloha a doklad

Dva testy se soubory. V prvním formulář odmítne `skript.exe` a přijme obrázek, ve druhém
ověříš jméno a obsah dokladu k objednávce, kterou založí hotová příprava. Cvičení nemá bug, po
ověření proto zkus schválně změnit očekávanou částku a podívej se, jak test spadne.

{{cviceni m10-c06}}

:::omyly
- **`locator.click: Test timeout of 30000ms exceeded.`, i když na dialog čekáš přes
  `waitForEvent('dialog')`.** Klik čeká na zavření dialogu a `accept()` je až za klikem. Použij handler.
- **`dialog.dismiss: Cannot dismiss dialog which is already handled!`** O jednom dialogu rozhodly dva
  handlery, často jeden z `beforeEach` a druhý z testu. Nech jen jeden.
- **`page.waitForEvent: Test timeout of 30000ms exceeded.` a pod tím `waiting for event "popup"`.**
  Čekání začalo až po kliknutí a karta se otevřela dřív. Takový test někdy i projde, když čekání
  událost ještě stihne, a proto padá zdánlivě náhodně. Přesuň čekání před akci a vynech u něj `await`.
- **`element(s) not found` u prvku, který na snímku obrazovky vidíš.** Zkontroluj, jestli není
  v iframe. Když už `frameLocator` používáš, porovnej jeho selektor s HTML: překlep v `title` dá stejnou hlášku.
- **`locator.setInputFiles: Error: Node is not an HTMLInputElement`.** Lokátor míří na tlačítko
  nebo jiný prvek. Potřebuje samotné pole `<input type="file">`.
- **`ENOENT: no such file or directory` u `setInputFiles`.** Soubor na cestě z hlášky není. Hláška ji
  vypisuje celou, porovnej ji se skutečným umístěním.
:::

:::shrnuti
- Dialog, nová karta a stažení jsou události. Posluchač patří před akci, která je vyvolá.
- Bez handleru Playwright `alert`, `confirm` i `prompt` potichu zruší. Handler musí zavolat
  `accept()`, nebo `dismiss()`.
- U zrušeného dialogu ověř, že se stránka zeptala, a po obnovení, že se data nezměnila.
- Nová karta je další objekt `Page` ve stejném contextu. `page` zůstává tou původní.
- Do iframe vede `page.frameLocator(…)`, výsledek ve vnější stránce se hledá zase přes `page`.
- `setInputFiles` přijme cestu i soubor z paměti a atribut `accept` ho neomezí.
- U staženého souboru ověř jméno přes `suggestedFilename()` a obsah přes `path()`.
:::

:::zdroje
- [Playwright: Dialogs](https://playwright.dev/docs/dialogs) – výchozí zrušení, povinnost
  rozhodnout, `beforeunload` (stav k lednu 2027)
- [Playwright: Pages](https://playwright.dev/docs/pages#handling-popups) – událost `popup`
  a pořadí čekání a kliknutí (stav k lednu 2027)
- [Playwright: FrameLocator](https://playwright.dev/docs/api/class-framelocator) – hledání v iframe,
  striktnost, `contentFrame` (stav k lednu 2027)
- [Playwright: Upload files](https://playwright.dev/docs/input#upload-files)
  a [Downloads](https://playwright.dev/docs/downloads) – `setInputFiles`, `filechooser`, událost
  `download`, dočasné soubory a jejich smazání (stav k lednu 2027)
- [MDN: iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)
  a [accept](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept) – `title`
  rámu pro čtečky, `accept` jako nápověda bez kontroly (stav k lednu 2027)
:::
