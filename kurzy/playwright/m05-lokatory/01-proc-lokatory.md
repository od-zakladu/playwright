---
id: m05-l01
nazev: Proč na lokátorech stojí všechno
cas: 60
cil: |
  Po této lekci:
  - víš, že lokátor je popis prvku, ne nalezený prvek, a že se vyhodnocuje znovu při každém použití,
  - umíš vysvětlit, na co se vážou CSS selektory a XPath z DevTools a kdy tím test zkřehne,
  - umíš zvolit lokátor podle doporučení Playwrightu a svou volbu zdůvodnit,
  - přepíšeš test postavený na CSS třídách tak, aby přežil refaktoring frontendu.
pojmy:
  - pojem: User-facing lokátor
    anglicky: user-facing locator
    vysvetleni: |
      Lokátor, který popisuje prvek podle toho, co vnímá uživatel: roli a přístupné jméno
      (`getByRole`), popisek pole (`getByLabel`), viditelný text (`getByText`). Na CSS
      třídách ani na struktuře HTML nezávisí.
  - pojem: CSS selektor
    anglicky: CSS selector
    vysvetleni: |
      Zápis z jazyka CSS, kterým se vybírají prvky podle značky, třídy, `id`, atributů a
      polohy ve stromu, například `#username` nebo `article:nth-child(6) button`. V
      Playwrightu se předává do `page.locator()`.
  - pojem: XPath
    vysvetleni: |
      Jazyk, který popisuje místo v dokumentu cestou stromem, například
      `//article[6]/div[2]/button`. Playwright ho přijímá v `page.locator()`, ale do testů
      ho nedoporučuje.
  - pojem: Křehký test
    anglicky: brittle test
    vysvetleni: |
      Test, který selže nebo začne ověřovat jiný prvek po změně, jež na funkci pro uživatele
      nic nemění, například po přejmenování CSS třídy nebo přeskládání obalů.
  - pojem: Hierarchie lokátorů
    vysvetleni: |
      Pořadí úvahy při výběru lokátoru: nejdřív `getByRole`, pak vestavěný lokátor podle
      druhu prvku (popisek, placeholder, text, `alt`, `title`), potom `getByTestId` jako
      dohoda s vývojáři a CSS nebo XPath jen když nic jiného nejde.
kviz:
  - otazka: |
      Kolega si lokátor vytvořil jednou na začátku testu a používá ho dvakrát:

      ```ts
      const karty = page.getByRole('article');
      await page.goto('/products.html');
      await expect(karty).toHaveCount(8);
      await page.getByLabel('Kategorie').selectOption('Knihy');
      await expect(karty).toHaveCount(2);
      ```

      Katalog se po výběru kategorie vykreslí znovu. Jak dopadne poslední řádek?
    moznosti:
      - text: Selže, protože `karty` drží osm prvků nalezených při prvním použití.
        proc: |
          Ne. V proměnné nejsou prvky, ale popis „všechny prvky s rolí `article`“. Žádný
          seznam z dřívějška se neukládá.
      - text: Selže s chybou, že prvky byly při překreslení odpojeny od dokumentu.
        proc: |
          Tak se chová odkaz na konkrétní prvek (`page.$()`), ne lokátor. Lokátor žádný
          konkrétní prvek nedrží.
      - text: Projde, lokátor hledá znovu a najde dvě karty, které tam teď jsou.
        spravne: true
        proc: |
          Ano. Každé použití lokátoru hledá v aktuálním DOM, proto stejná proměnná jednou
          odpovídá osmi prvkům a podruhé dvěma.
      - text: Projde jen proto, že `toHaveCount` si lokátor před kontrolou vytvoří znovu.
        proc: |
          Ne. Aserce používá tentýž objekt. Hledání proti aktuální stránce je vlastnost
          každého použití lokátoru, i kliknutí nebo čtení textu.
  - otazka: |
      Test klikne na „Do košíku“ u Bug Mug přes XPath
      `//*[@id="products-grid"]/article[6]/div[2]/button`. S bugem „Vývojáři přejmenovali CSS
      třídy“ prošel. Kolega z toho vyvozuje, že je lokátor odolný. Co na to?
    moznosti:
      - text: |
          Má pravdu. Co přežilo přejmenování tříd, na implementaci stránky vázané není.
        proc: |
          Ne. Třídy jsou jen jedna z vazeb. Cesta dál spoléhá na `id`, na vnoření a na pořadí
          karet i obalů.
      - text: Nedá se posoudit, dokud se XPath nepřepíše na odpovídající CSS selektor.
        proc: |
          Přepis do druhého zápisu nic nezmění. Obě podoby popisují stejnou polohu ve stromu a
          mají stejné slabiny.
      - text: Nemá. XPath se na rozdíl od CSS selektoru vyhodnotí jen jednou, na začátku testu.
        proc: |
          Ne. I `page.locator()` s XPath je lokátor a hledá se znovu při každém použití. Potíž
          je v tom, co popisuje.
      - text: Nemá. Ten bug se cesty netýká, ta ale dál závisí na pořadí karet a obalů.
        spravne: true
        proc: |
          Ano. V cestě žádná třída není, takže tenhle refaktoring ji minul. Stačí ale seřadit
          produkty od nejlevnějšího a šestá karta je USB-C Hub.
  - otazka: |
      Po přidání zboží chceš ověřit číslo u ikony košíku. Je to
      `<span data-testid="cart-count">` uvnitř odkazu se jménem „Košík“. Jaký lokátor zvolíš?
    moznosti:
      - text: "`page.getByText('3')`"
        proc: |
          Text „3“ je právě hodnota, kterou chceš ověřit, a mění se. Stejná číslice navíc může
          být jinde, třeba v ceně.
      - text: "`page.getByRole('link', { name: 'Košík' })`"
        proc: |
          Tím popíšeš celý odkaz. Na kliknutí je to správný lokátor, na čtení počtu kusů ale
          cílí o úroveň výš.
      - text: "`page.getByTestId('cart-count')`"
        spravne: true
        proc: |
          Ano. Počítadlo nemá vlastní roli, popisek ani stálý text. Přesně na to je dohodnutý
          atribut, který znáš z [M2](#/lekce/m02-l01/data-testid-dohoda-mezi-vyvojem-a-testovanim).
      - text: "`page.locator('.cart-badge')`"
        proc: |
          Dnes prvek najde, váže se ale na třídu, která určuje vzhled. `data-testid` na tomtéž
          prvku je pro test stálejší.
  - otazka: |
      Na detailu produktu navrhl Codegen `getByTestId('add-to-cart-btn')`. Zadání říká, že
      tlačítko musí nést nápis „Přidat do košíku“, a test má selhat, když nápis zmizí. Co
      uděláš?
    moznosti:
      - text: Návrh nechám, generátor vybral nejstabilnější lokátor, a ten nápis hlídá také.
        proc: |
          Stabilní je, ale právě proto nápis nehlídá: tlačítko s prázdným nebo špatným textem
          má `data-testid` pořád stejný.
      - text: "Použiji `getByRole('button', { name: 'Přidat do košíku' })`."
        spravne: true
        proc: |
          Ano. Tlačítko má roli a stálé jméno. Lokátor je najde, jen dokud je to tlačítko a
          jmenuje se tak, takže změnu nápisu test ohlásí.
      - text: "Použiji `locator('.add-to-cart-detail')`, ta třída patří jen tomuhle tlačítku."
        proc: |
          Třída nápis nehlídá o nic víc než test id a navíc se může změnit s redesignem.
      - text: "Použiji `getByText('košíku')`, ten najde nápis, ať je na jakémkoli prvku."
        proc: |
          „Ať je na jakémkoli prvku“ je slabina: nepozná, že z tlačítka je obyčejný text. Pro
          ovládací prvky dokumentace doporučuje role.
  - otazka: |
      Po nasazení nového vzhledu spadne test s hláškou `Test timeout of 30000ms exceeded` a
      ve výpisu stojí `waiting for locator('.hero .btn-primary')`. Stránka vypadá a funguje
      stejně. Jak to vyhodnotíš?
    moznosti:
      - text: Flaky test. Spustím ho znovu, po několika pokusech se tlačítko stihne načíst.
        proc: |
          [Flaky test](#/lekce/m00-l02/flaky-testy-cena-planych-poplachu), pojem z M0, padá a prochází bez změny kódu. Tady se kód aplikace
          změnil a test bude padat pokaždé.
      - text: Křehký test. Lokátor stojí na CSS třídě, popíšu tlačítko rolí a jménem.
        spravne: true
        proc: |
          Ano. Změnila se implementace, ne chování. Oprava patří do testu, a to tak, aby příští
          redesign přežil.
      - text: Pomalé prostředí. Zvýším timeout testu a příští běh tím projde.
        proc: |
          Delší čekání nic nenajde. Prvek s takovou třídou na stránce není, ať čekáš jakkoli
          dlouho.
      - text: Chyba aplikace. Tlačítko se po nasazení nevykreslilo do třiceti sekund.
        proc: |
          Stránka funguje a tlačítko na ní je. Hláška říká jen to, že mu neodpovídá tenhle
          popis.
cviceni:
  - id: m05-c01
    nazev: Přepiš lokátory na user-facing
    soubor: cviceni/m05/01-prepis-lokatory.spec.ts
    reseni: reseni/m05/01-prepis-lokatory.spec.ts
    bug: refaktor-css
---

{{grafika m05-l01-kresba | Když se změní pořadí, „První vlevo“ tě zavede ke špatným dveřím. Odkaz na košík hledej podle role a jména „Košík“.}}

V [M3](#/lekce/m03-l01/vyber-lokatoru-bez-nahravani) lokátory psal Codegen a stačilo jim rozumět přibližně. Od téhle lekce
je vybíráš: co lokátor v Playwrightu je, proč selektory zkopírované z DevTools snadno zkřehnou
a podle čeho volit tak, aby test přežil změny, které uživatel nevidí.

:::proc
Skoro každý krok testu začíná tím, že Playwright musí prvek najít. Teprve potom klikne,
vyplní ho nebo zkontroluje jeho text. Když je popis prvku špatný, test padá, přestože aplikace
funguje, nebo hůř: kontroluje něco jiného, než si myslíš.

Stavíš na věcech z dřívějška: v [M2 · HTML a DOM](#/lekce/m02-l01/zdroj-stranky-a-dom) na tom, že JavaScript
stránku za běhu přepisuje, v [M2 · Accessibility tree](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere) na roli a přístupném
jménu a v [M4 · Async/await](#/lekce/m04-l04/kam-await-patri) na tom, před co patří `await`. Na lokátory pak
navazují [akce](#/lekce/m06-l01) a [aserce](#/lekce/m06-l02) v M6 a
[Page Object](#/lekce/m09-l02) v M9.
:::

:::tester
V kroku test case stojí „klikni na tlačítko **Přihlásit se**“. Prvek popisuje tím, co vidí
uživatel: je to tlačítko a má nápis. Nestojí tam „klikni na třetí `button` v druhém `div`“,
protože takový krok nikdo nepřečte a po prvním redesignu neplatí.

U lokátorů platí totéž. Dobrý lokátor je krok test case převedený do kódu.
:::

## Lokátor je popis, ne prvek

Vezmi tenhle řádek:

```ts
const prihlasit = page.getByRole('button', { name: 'Přihlásit se' });
```

V prohlížeči se při něm nestane nic. V proměnné `prihlasit` není tlačítko, ale objekt typu
`Locator`: popis „prvek s rolí `button` a jménem Přihlásit se“. Proto před ním nestojí
`await`, není na co čekat.

Stránka přijde ke slovu, až s lokátorem něco uděláš:

```ts
await prihlasit.click(); // teď Playwright prvek hledá a klikne na něj
```

```mermaid
sequenceDiagram
  participant T as Test
  participant P as Playwright
  participant B as Prohlížeč
  T->>P: getByRole button Přihlásit se
  Note over T,P: vznikne jen popis
  T->>P: await click()
  P->>B: najdi prvek podle popisu v aktuálním DOM
  B-->>P: jeden prvek
  P->>B: klikni, až bude připravený
  B-->>P: hotovo
  P-->>T: Promise splněn, test pokračuje
```

Říká se tomu **líné vyhodnocení** (*lazy evaluation*): prvek se hledá až ve chvíli, kdy ho
akce nebo ověření potřebuje, a **při každém dalším použití znovu**. Uvidíš to na katalogu,
který po každé změně filtru karty zahodí a vloží nové:

```ts
const karty = page.getByRole('article');   // stránka ještě není otevřená, nevadí
await page.goto('/products.html');
await expect(karty).toHaveCount(8);        // osm produktů

await page.getByLabel('Kategorie').selectOption('Knihy');
await expect(karty).toHaveCount(2);        // tatáž proměnná, dvě nové karty
```

Kdyby si `karty` pamatovaly prvky, poslední řádek by viděl osm starých karet. Lokátor si
nepamatuje nic, takže ho překreslení stránky nezaskočí. Dokumentace Playwrightu to říká stejně:
pro každou akci se prvek dohledá v aktuálním DOM.

:::kapota Když si nástroj prvek zapamatuje
Playwright má i starší volání `page.$()`, které místo popisu vrátí odkaz na konkrétní uzel DOM
(*element handle*). Dokumentace ho označuje jako nedoporučované. Zkus si to na katalogu: získej
odkaz na první nadpis přes `page.$('h3.product-name')`, změň řazení a na odkaz klikni. Ve verzi
1.65 to skončí chybou:

```text
elementHandle.click: Element is not attached to the DOM
```

Uzel, na který odkaz ukazoval, už v dokumentu není, i když nadpis se stejným textem na stránce
vidíš. Když `page.$()` potkáš v návodu nebo v návrhu od AI asistenta, nahraď ho lokátorem.
:::

## CSS selektor a XPath: adresa ve stromu

CSS selektor z nabídky **Copy selector**, se kterým pracovala [M2](#/lekce/m02-l01/zkopirovany-selektor-je-napoveda-ne-lokator), popisuje polohu prvku
ve stromu, ne jeho význam. Tatáž nabídka **Copy** má i položku **Copy XPath**. **XPath** je
jazyk, který místo v dokumentu popisuje jako cestu stromem. Pro tlačítko „Do košíku“ na kartě
Bug Mug vypadá takhle:

```text
//*[@id="products-grid"]/article[6]/div[2]/button
```

Selektor i XPath jde předat do `page.locator()` a oba dnes najdou správné tlačítko. O hrnku ale
neříká nic ani jeden.

Stačí změnit řazení: po volbě „Cena: nejnižší“ oba zápisy ukazují na tlačítko se jménem
„Přidat **USB-C Hub** do košíku“. Test by klikl, nespadl a přidal jiné zboží. Po filtru
„Knihy“ zůstanou na stránce dvě karty a oba zápisy nenajdou nic. Aplikace přitom funguje
správně, seřadit a filtrovat je její práce.

| Vazba lokátoru | V zápisu | Kdy přestane platit |
|---|---|---|
| CSS třída | `.btn-primary` | redesign, přejmenování tříd |
| Struktura | `div > button`, `div[2]` | přidaný obal, přesunutý prvek |
| Pořadí | `:nth-child(6)`, `article[6]` | jiné řazení, nový produkt |
| `id` | `#products-grid` | přejmenování při přestavbě stránky |

Test svázaný s takovou věcí je **křehký** (*brittle*). Selže, nebo začne ověřovat jiný prvek,
aniž by se pro uživatele něco rozbilo. Neplést s [flaky testem](#/lekce/m00-l02/flaky-testy-cena-planych-poplachu) z M0: ten padá a
prochází bez jakékoli změny, křehký test reaguje na změnu, na které nezáleží.

XPath navíc Playwright pozná podle toho, že zápis začíná `//`, takže se do testu dá vložit
nenápadně, bez jakékoli předpony.

## User-facing lokátory: popiš, co vnímá uživatel

Vestavěné metody `getBy…` popisují prvek tím, co z něj má uživatel:

```ts
page.getByRole('button', { name: 'Přihlásit se' }); // role a přístupné jméno
page.getByLabel('Uživatelské jméno');               // popisek pole formuláře
page.getByPlaceholder('Název produktu...');         // nápověda v prázdném poli
page.getByText('Ahoj, Test Analytik!');             // viditelný text
page.getByAltText('Bug Mug');                       // alternativní text obrázku
```

Takovým se říká **user-facing lokátory**. Dokumentace doporučuje dávat přednost rolím, protože
jsou nejblíž tomu, jak stránku vnímají lidé i asistivní technologie. Co je role a odkud se bere
jméno, rozebrala [lekce o accessibility tree](#/lekce/m02-l02). Připomeň si z ní dvě věci,
které rozhodují o tom, jestli lokátor něco najde:

- Roli si ověř, neodhaduj. „Prohlédnout produkty“ je v HTML `<a>`, ale díky `role="button"`
  je to tlačítko.
- Jméno není totéž co viditelný text. Tlačítka v katalogu nesou nápis „Do košíku“, jmenují se
  ale „Přidat Bug Mug do košíku“ a podobně.

Jméno v `name` se ve výchozím stavu hledá jako část textu a bez ohledu na velikost písmen.
`name: 'Do košíku'` proto v katalogu najde osm tlačítek. Jak porovnávání zpřísnit, ukáže
[další lekce](#/lekce/m05-l02/jmeno-retezec-exact-regularni-vyraz).

Z role a jména plyne i to, co test hlídá. Když tlačítko přijde o přístupné jméno nebo z něj
někdo udělá obyčejný `div`, lokátor ho nenajde. Viditelný nápis hlídá jen tam, kde jméno vzniká
z textu; u tlačítek v katalogu ho dává `aria-label`. Audit přístupnosti to ale nenahrazuje, jen
na část problémů upozorní brzy.

## `data-testid`: dohoda, kterou uživatel nevidí

S atributem `data-testid` seznámila už [M2](#/lekce/m02-l01/data-testid-dohoda-mezi-vyvojem-a-testovanim): vývojáři ho přidávají kvůli testům a
`getByTestId` podle něj prvek najde.

```ts
await expect(page.getByTestId('cart-count')).toHaveText('0');
```

Podle dokumentace je to nejodolnější způsob hledání: text i role se mohou změnit a test projde
dál. To je zároveň jeho slabina. Uživatel atribut nevidí, takže test na něm postavený nepozná,
že tlačítko má špatný nápis. Hodí se tam, kde prvek rolí ani textem popsat nejde nebo kde na
textu nezáleží: počítadlo košíku je holé číslo, ceny v kartách se mění s daty.

## Hierarchie lokátorů

Z doporučení v dokumentaci vychází pořadí úvahy, tedy **hierarchie lokátorů**. Řádky jsou v
pořadí, v jakém vestavěné lokátory vyjmenovává příručka Playwrightu. Sloupec „Stupeň“ říká, co
je opravdu přednost: mezi řádky se stupněm 2 nerozhoduje místo v tabulce, ale druh prvku.

| Stupeň | Lokátor | Kdy po něm sáhnout | Příklad z e-shopu |
|---|---|---|---|
| 1 | `getByRole` | výchozí volba | tlačítka, odkazy, nadpisy, karty (`article`) |
| 2 | `getByText` | text, na který se neklikne | pozdrav „Ahoj, …!“, „Skladem“ |
| 2 | `getByLabel` | pole formuláře | „Heslo“, „Kategorie“, „Cena do“ |
| 2 | `getByPlaceholder` | pole bez popisku | „Název produktu...“ (tady má i popisek) |
| 2 | `getByAltText` | obrázek | obrázek „Bug Mug“ |
| 2 | `getByTitle` | prvek s atributem `title` | vložený výběr výdejního místa v pokladně |
| 3 | `getByTestId` | role ani text nejdou, nebo na nich nezáleží | počítadlo košíku, ceny |
| 4 | `locator()` s CSS nebo XPath | jen když nic z výše nejde | k volání patří komentář proč |

```mermaid
flowchart TD
  A["Má prvek roli a stálé jméno?"] -->|ano| R["getByRole"]
  A -->|ne| B["Pozná ho uživatel podle popisku, textu nebo alt?"]
  B -->|ano| U["getByLabel, getByText, getByAltText..."]
  B -->|ne| C["Má nebo může dostat data-testid?"]
  C -->|ano| T["getByTestId"]
  C -->|ne| L["locator s CSS"]
```

:::tip Codegen rozhoduje jinak
U tlačítka „Přidat do košíku“ na detailu produktu nabídne generátor lokátorů (Codegen i
*Pick locator* z [M3](#/lekce/m03-l01/vyber-lokatoru-bez-nahravani)) `getByTestId('add-to-cart-btn')`. V jeho zdrojovém kódu
(verze 1.65) má atribut `data-testid` přednost před rolí se jménem: nástroj hledá popis, který
prvek dnes spolehlivě najde. Ty se navíc ptáš, co má test hlídat. Má prvek roli a stálé jméno
a záleží na nich? Přepiš na `getByRole`. Je to holé číslo nebo proměnlivý text? Test id nech.
:::

Takhle ten návrh vypadá na stránce: prvek pod kurzorem se zvýrazní a lokátor se ukáže pod ním.

![Detail produktu Bug Mug s nástrojem Pick locator: tlačítko Přidat do košíku je zvýrazněné a bublina pod ním nabízí getByTestId add-to-cart-btn.](obrazky/m05-pick-locator.png)

## Demonstrace: vývojáři přejmenovali CSS třídy

Bug „Vývojáři přejmenovali CSS třídy“ (`refaktor-css`) napodobuje refaktoring frontendu.
E-shop posílá stránky s novými názvy tříd:

| Původní třída | Nová třída |
|---|---|
| `product-card` | `tile-item` |
| `product-name` | `tile-title` |
| `product-price` | `tile-amount` |
| `btn-primary`, `btn-secondary` | `button-main`, `button-alt` |
| `nav-link` | `menu-item` |
| `cart-link` | `basket-link` |
| `category-card` | `segment-card` |

Texty, role, `id` i `data-testid` zůstávají. Uživatel rozdíl nevidí, proto je to bug typu
**stabilita**: dobrý test musí zůstat zelený. Na testu, který hledá karty přes
`locator('.product-card')`, vypadá selhání takhle:

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.product-card')
Expected: 8
Received: 0
Timeout:  5000ms
```

A takhle, když třídu potřebuje kliknutí:

```text
Test timeout of 30000ms exceeded.

Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.hero .btn-primary')
```

Obě hlášky říkají totéž: tomuhle popisu nic neodpovídá. Aserce to vzdala po 5 sekundách,
kliknutí čekalo, dokud nevypršel čas celého testu (30 sekund). Akce totiž ve výchozím
nastavení vlastní časový limit nemají, víc o tom řekne [M6 · Čekání a timeouty](#/lekce/m06-l03/hierarchie-timeoutu).
Dlouhé ticho a potom `Test timeout` na řádku s akcí často znamená, že lokátor nic nenašel.

:::zkus
1. Zapni v [Bug módu](#/bugy) „Vývojáři přejmenovali CSS třídy“ a otevři
   [katalog](http://localhost:3000/products.html). Vypadá stejně jako dřív.
2. V DevTools v panelu Elements stiskni `Ctrl+F` a vlož XPath zkopírovaného tlačítka z této
   lekce. Najde ho ještě?
3. V seznamu „Řadit podle“ vyber „Cena: nejnižší“ a XPath vyhledej znovu. Míří pořád na stejný
   produkt?
4. Bug zase vypni.

:::odpoved
XPath tlačítko najde, protože v něm žádná třída není, a míří na Bug Mug. Po seřazení ukáže
tentýž zápis na tlačítko u USB-C Hubu. Jeden bug tedy křehkost neodhalí celou: vazbu na pořadí
prozradí až jiné pořadí karet.
:::
:::

## Cvičení: přepiš lokátory

Soubor `cviceni/m05/01-prepis-lokatory.spec.ts` obsahuje pět testů, které kolega napsal podle
CSS tříd. Na zdravém e-shopu projdou všechny, s bugem `refaktor-css` všechny padnou. Přepiš
lokátory tak, aby prošly v obou případech. Kroky a očekávané výsledky neměň.

```powershell
npx playwright test cviceni/m05/01-prepis-lokatory.spec.ts

$env:ESHOP_BUG="refaktor-css"
npx playwright test cviceni/m05/01-prepis-lokatory.spec.ts
Remove-Item Env:ESHOP_BUG
```

Jak začít:

1. Spusť soubor v [UI Mode](#/lekce/m03-l02/pick-locator-nad-snapshotem) a přes *Pick locator* si u prvku zjisti roli a
   jméno.
2. Zeptej se, jestli je jméno stálé a jestli na něm testu záleží.
3. Přepiš jeden test, spusť ho a teprve potom pokračuj dalším.
4. Nakonec spusť celý soubor i s bugem.

Dvě nápovědy. `#username`, `#password` a `h1` by tenhle refaktoring přežily, přepiš je ale
taky: jsou vázané na `id` a značku, ne na to, co vidí uživatel. A ikona košíku nemá viditelný
text, jméno ale má.

{{cviceni m05-c01}}

:::omyly
- **Role podle značky.** `getByRole('link', { name: 'Prohlédnout produkty' })` nic nenajde a
  kliknutí skončí na `Test timeout of 30000ms exceeded`. Prvek má `role="button"`.
- **Jméno opsané z obrazovky.** `getByRole('button', { name: 'Do košíku', exact: true })` v
  katalogu najde 0 prvků, protože jméno tlačítek dává `aria-label`.
- **Delší timeout jako oprava.** Prvek, který popisu neodpovídá, se neobjeví ani po minutě.
  Nejdřív ověř lokátor.
- **Jedna vazba vyměněná za jinou.** Přepis CSS třídy na XPath nebo na `#id` z testu
  user-facing lokátor neudělá.
:::

:::shrnuti
- **Lokátor je popis prvku.** Hledá se až při akci nebo ověření a pokaždé znovu, proto
  přežije překreslení stránky.
- **CSS selektor** a **XPath** z DevTools popisují třídy a polohu ve stromu. Test je pak
  **křehký**: spadne, nebo potichu sáhne na jiný prvek.
- **User-facing lokátory** popisují to, co vnímá uživatel. Výchozí volba je `getByRole` se
  jménem.
- U polí formuláře se hodí popisek, u textu `getByText`, u obrázku `alt`.
- **`getByTestId`** je odolný, ale neověří, co vidí uživatel.
- **CSS a XPath** jen když nic jiného nejde.
- Zelený běh s jedním bugem stabilitu nedokazuje, jen vylučuje jednu vazbu.
:::

:::zdroje
- [Playwright: Locators](https://playwright.dev/docs/locators),
  [Best Practices](https://playwright.dev/docs/best-practices) a
  [Other locators](https://playwright.dev/docs/other-locators)
  – vyhodnocení při každém použití, doporučené lokátory, test id, CSS a XPath (stav k prosinci 2026).
- [Playwright: getByRole](https://playwright.dev/docs/api/class-page#page-get-by-role),
  [page.$](https://playwright.dev/docs/api/class-page#page-query-selector),
  [locator.click](https://playwright.dev/docs/api/class-locator#locator-click) a
  [Timeouts](https://playwright.dev/docs/test-timeouts)
  – porovnání jména, element handle a výchozí časové limity (stav k prosinci 2026).
- [Playwright: Test generator](https://playwright.dev/docs/codegen) a
  [selectorGenerator.ts ve verzi 1.65.2](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/injected/src/selectorGenerator.ts)
  – jak generátor vybírá lokátor (stav k prosinci 2026).
- [MDN: CSS selectors](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Selectors),
  [MDN: XPath](https://developer.mozilla.org/en-US/docs/Web/XML/XPath) a
  [Chrome DevTools: View and change the DOM](https://developer.chrome.com/docs/devtools/dom?hl=en),
  [nabídka Copy ve zdrojovém kódu DevTools](https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/panels/elements/DOMTreeContextMenu.ts)
  – co je CSS selektor a XPath, jejich hledání v Elements a kopírování (stav k prosinci 2026).
:::
