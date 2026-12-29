---
id: m02-l01
nazev: HTML, DOM a DevTools
cas: 60
cil: |
  Po této lekci:
  - umíš přečíst kus HTML: element, atribut, text, vnoření,
  - víš, čím se liší zdroj stránky od **DOM** a proč test pracuje s DOM,
  - umíš v Chrome DevTools najít prvek, prohlédnout jeho atributy a vyhledat v DOM,
  - víš, k čemu je `data-testid` a proč nekopírovat selektory z DevTools naslepo.
pojmy:
  - pojem: HTML element
    anglicky: HTML element
    vysvetleni: |
      Stavební prvek stránky, obvykle počáteční značka, obsah a koncová značka, například
      `<button>Přihlásit se</button>`. Elementy se do sebe vnořují a tvoří strom.
  - pojem: Atribut
    anglicky: attribute
    vysvetleni: |
      Informace navíc v počáteční značce elementu, obvykle ve tvaru `název="hodnota"`,
      například `id="password"` nebo `data-testid="cart-count"`. Některé atributy, jako
      `required`, hodnotu nemají.
  - pojem: DOM
    anglicky: Document Object Model
    vysvetleni: |
      Strom objektů, který prohlížeč postaví z HTML a drží v paměti. JavaScript ho za běhu
      mění. Playwright hledá prvky **v DOM**, ne v textu HTML, který poslal server.
  - pojem: DevTools
    anglicky: developer tools
    vysvetleni: |
      Vývojářské nástroje zabudované v prohlížeči. V téhle lekci z nich potřebuješ panel
      Elements (DOM) a panel Console.
  - pojem: data-testid
    vysvetleni: |
      Vlastní atribut, například `data-testid="cart-total"`, který vývojáři přidávají do
      HTML kvůli testům. Je to dohodnutá kotva, podle které test prvek najde.
kviz:
  - otazka: |
      Na `/products.html` otevřeš zdroj stránky (`Ctrl+U`) a hledáš „Bug Mug“. Nic nenajdeš,
      přestože ho na stránce vidíš. Co je nejpravděpodobnější vysvětlení?
    moznosti:
      - text: Prohlížeč ukazuje starý zdroj z mezipaměti. Po obnovení tam název bude.
        proc: |
          Ne. Server posílá pořád stejné HTML a produkty v něm nejsou, ať stránku obnovíš
          kolikrát chceš.
      - text: Produkty do stránky doplnil JavaScript. Jsou v DOM, ale ne v odpovědi serveru.
        spravne: true
        proc: |
          Ano. Zdroj stránky ukazuje, co poslal server: kontejner s textem „Načítání
          produktů...“. Karty do DOM vložil až skript, proto je uvidíš v panelu Elements.
      - text: Název produktu je součást obrázku, takže jako text na stránce vůbec není.
        proc: |
          Ne. Název je v nadpisu karty `<h3>` i v atributu `alt` obrázku. V DOM ho hledání
          najde.
      - text: Zdroj stránky obsahuje jen hlavičku dokumentu, tělo ukáže až panel Elements.
        proc: |
          Ne. Zdroj obsahuje celé HTML, jak ho server poslal, včetně filtrů a patičky. Chybí
          jen to, co vzniklo až v prohlížeči.
  - otazka: |
      Kolega napsal test špatného hesla. Po odeslání formuláře kontroluje jen to, že v DOM je
      prvek `#login-alert`. Test je zelený, i když vývojáři zobrazení hlášky rozbili. Proč?
    moznosti:
      - text: Prohlížeč si hlášku pamatuje z minulého pokusu a test našel tu starou.
        proc: |
          Ne. Test začíná s čistou stránkou. Prvek našel proto, že je v HTML od začátku.
      - text: Atribut `id` je na stránce jen jednou, takže prvek s ním se vždy považuje za viditelný.
        proc: |
          Ne. Jedinečné `id` pomáhá prvek najít. O tom, jestli je vidět, neříká nic.
      - text: Prvek je v DOM pořád, jen skrytý stylem. Existence neznamená, že ho někdo vidí.
        spravne: true
        proc: |
          Ano. `<div id="login-alert">` má od začátku `display: none`. Kontrola existence projde
          vždy, takže nic nehlídá. To je zelený test bez skutečného ověření z
          [M0](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci). Ověřovat je potřeba, že hláška je **vidět**.
      - text: Kontrola proběhla dřív, než server stihl odpovědět, a chybu tím minula.
        proc: |
          Na čase tady nezáleží. Prvek je v DOM před odesláním i po něm, takže delší čekání
          by výsledek nezměnilo.
  - otazka: |
      Po redesignu má pole hesla `id="user-password"`. Skript upravili, přihlášení funguje dál.
      Popisek ale zůstal `<label for="password">Heslo</label>`. Vzhled se nezměnil. Co z toho bude?
    moznosti:
      - text: Nic, popisek k poli patří díky tomu, že stojí v kódu hned nad ním.
        proc: |
          Ne. Sousedství v kódu vazbu nevytváří. Vytváří ji shoda `for` s `id`.
      - text: Prohlížeč vazbu opraví sám podle shodného atributu `name="password"`.
        proc: |
          Ne. `name` se používá při odesílání formuláře, popisek se podle něj nehledá.
      - text: Formulář přestane posílat heslo, protože server čeká pole s `id="password"`.
        proc: |
          Ne. Server `id` nevidí, dostává jen hodnoty, které mu pošle stránka. Popisek na
          odesílání nemá vliv.
      - text: Vazba je přerušená. Klik na „Heslo“ pole neaktivuje a popisek ho nepojmenuje.
        spravne: true
        proc: |
          Ano. `for` teď ukazuje na `id`, které neexistuje. Je to chyba, kterou najdeš i ručně
          klikem na popisek, a test hledající pole podle popisku na ni narazí také.
  - otazka: |
      V testu je selektor zkopírovaný z DevTools:
      `#products-grid > article:nth-child(6) > div.product-actions > button`. Dnes přidá do
      košíku Bug Mug. Jaké je hlavní riziko?
    moznosti:
      - text: Selektor vygenerovaný Chromem nebude fungovat v jiných prohlížečích.
        proc: |
          Ne. CSS selektory fungují ve všech prohlížečích. Potíž je v tom, na co se selektor
          váže, ne kdo ho vytvořil.
      - text: Atribut `id` se v selektorech testů nesmí používat, mění se při každém načtení.
        proc: |
          Ne. `products-grid` je pevně zapsané v HTML. Křehká je část, která počítá pořadí a
          strukturu.
      - text: Žádné, DevTools vytvářejí selektor tak, aby prvek našel vždy a přesně.
        proc: |
          Ne. Selektor popisuje, kde prvek je právě teď. O tom, co se na stránce stane
          příště, DevTools nic nevědí.
      - text: Po změně řazení nebo sortimentu klikne test na tlačítko jiného produktu.
        spravne: true
        proc: |
          Ano. `nth-child(6)` znamená šestou kartu, ne Bug Mug. Klik se na jiné kartě povede
          také, takže test si záměny nemusí všimnout.
  - otazka: |
      V [Bug módu](#/bugy) zapneš „Vývojáři přejmenovali CSS třídy“. Test A hledá karty
      selektorem `.product-card`, test B podle `data-testid="product-card"`. Co čekáš?
    moznosti:
      - text: Spadnou oba, protože po refaktoringu vznikne úplně jiný DOM.
        proc: |
          Ne. Struktura, texty, `id` i `data-testid` zůstávají. Mění se jen jména tříd.
      - text: Projdou oba, protože změna tříd je typu stabilita a testy nerozbíjí.
        proc: |
          Ne. Typ *stabilita* říká, že dobrý test projít **má**, protože uživatel rozdíl nevidí.
          Neznamená to, že projde každý test.
      - text: Spadne A, protože třída `product-card` zmizí. B projde, jeho atribut zůstal.
        spravne: true
        proc: |
          Ano. Třída se změní na `tile-item`, `data-testid` zůstane. Uživatel nic nepozná, takže
          červená u testu A je planý poplach, stejně jako u typu *stabilita* v
          [M0](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci).
      - text: A projde a B spadne, protože vlastní atributy se refaktoringem mažou.
        proc: |
          Ne. Je to naopak. Třídy slouží vzhledu a mění se s ním, `data-testid` je dohodnutý
          pro testy a tenhle refaktoring ho nechává být.
cviceni:
  - id: m02-c01
    nazev: Průzkum e-shopu v DevTools
    overeni: rucni
---

{{grafika m02-l01-kresba | Stránka je v prohlížeči složená jako krabičky v krabičkách. Téhle stavbě se říká DOM a Playwright v ní hledá prvky.}}

V [M1](#/lekce/m01-l04/prvni-spusteni) test ověřil nadpis domovské stránky. Takový krok začíná pokaždé stejně:
Playwright musí prvek na stránce nejdřív najít. Tahle lekce ukazuje, v čem ho hledá a jak se do
toho podívat v prohlížeči.

:::proc
Celý modul M2 odpovídá na otázku, **s čím Playwright na webové stránce pracuje**. Skládá se to
ze tří vrstev:

1. **DOM** (tahle lekce): strom prvků v prohlížeči. V něm Playwright prvky hledá.
2. **Accessibility tree** ([lekce 2](#/lekce/m02-l02)): pohled na stránku tak, jak ji vnímá
   čtečka obrazovky.
3. **HTTP** ([lekce 3](#/lekce/m02-l03)): komunikace se serverem, odkud do stránky přicházejí
   data.

Bez DOM se těžko vysvětluje, proč test „nenašel tlačítko“, proč našel dvě, nebo proč prošel,
i když na obrazovce nic nebylo. Nahraný test v [M3](#/lekce/m03-l01/precti-co-vzniklo) bude plný popisů prvků a
[M5](#/lekce/m05-l01/hierarchie-lokatoru) naučí vybírat ty dobré.
:::

:::tester
Při ručním testu najdeš tlačítko očima, podle textu, barvy a umístění. DevTools se nejspíš
otevírají, když do bug reportu patří chyba z konzole nebo když je potřeba zjistit, jestli prvek
na stránce opravdu chybí, nebo jen není vidět.

Automatizovaný test oči nemá. Prvek najde jen podle popisu, který dostane v kódu, a popsat jde
jen to, co v prohlížeči skutečně je.
:::

## HTML: stránka jako strom prvků

HTML je textový zápis, kterým server prohlížeči popisuje stránku. Skládá se z **elementů**
(*HTML element*, v běžné řeči prvek). Takhle vypadá část přihlašovacího formuláře e-shopu
(`kurzy/playwright/eshop/public/login.html`, zkráceno):

```html
<form id="login-form" novalidate>
  <div class="form-group">
    <label for="password">Heslo</label>
    <input type="password" id="password" name="password"
           required placeholder="Zadejte heslo">
  </div>
  <button type="submit" class="btn btn-primary">Přihlásit se</button>
</form>
```

Čtyři věci, které v něm rozlišuj:

- **Značka (*tag*)** je jméno v ostrých závorkách. Element obvykle tvoří počáteční značka,
  obsah a koncová značka (`<button>` a `</button>`). Některé elementy, třeba `<input>`, obsah
  mít nemohou a koncovou značku nemají.
- **Atribut** je informace navíc v počáteční značce, obvykle `název="hodnota"`. Některé hodnotu
  nemají: `required` znamená povinné pole.
- **Text** je obsah mezi značkami, tady „Heslo“ a „Přihlásit se“.
- **Vnoření:** `<label>` a `<input>` leží uvnitř `<div>`, ten uvnitř `<form>`. Vzniká strom,
  ve kterém má prvek rodiče a může mít potomky.

```mermaid
flowchart TD
  F["form id=login-form"] --> D["div class=form-group"]
  F --> B["button: Přihlásit se"]
  D --> L["label for=password: Heslo"]
  D --> I["input id=password"]
```

### Atributy, které budeš potkávat

| Atribut | K čemu je | Co z toho plyne pro test |
|---|---|---|
| `id` | Jedinečný identifikátor, na stránce smí být jen jednou. | Dobře prvek určí, ale je to vnitřní věc vývojářů. |
| `class` | Seznam jmen (CSS tříd), podle kterých se prvku přiřazuje vzhled: `btn btn-primary`. | Mění se s redesignem. Stejnou třídu mívá mnoho prvků. |
| `data-*` | Vlastní data stránky, například `data-product-id="6"`. | Patří sem i `data-testid`, o kterém je řeč níže. |
| `type`, `name` | Druh pole a jméno, pod kterým se pole odesílá s formulářem. | `type` mění chování pole. `name` je spíš technický detail. |
| `disabled`, `required`, `checked` | Stav prvku: neaktivní, povinný, zaškrtnutý. | Stav bývá přímo to, co ověřuješ. |

### Formulářové prvky

Ve formulářích se testuje nejvíc, proto se vyplatí je poznat v kódu:

| Element | Kde ho v e-shopu najdeš |
|---|---|
| `<input>` s `type` `text`, `password`, `checkbox` | Přihlášení: jméno, heslo, „Zapamatovat přihlášení“ |
| `<input>` s `type` `search`, `number` | Produkty: „Hledat“, „Cena od“ a „Cena do“ |
| `<select>` s volbami `<option>` | Produkty: „Kategorie“ a „Řadit podle“ |
| `<textarea>` | Kontakt: víceřádková zpráva |
| `<button>` | „Přihlásit se“, „Odeslat zprávu“ |

Dvě pasti stojí za zapamatování:

1. **Popisek patří k poli přes `for` a `id`.** `<label for="password">` se váže na prvek
   s `id="password"`, ne na to, co je zrovna pod ním. Díky vazbě klik na „Heslo“ aktivuje pole
   a čtečka obrazovky ho tím slovem ohlásí.
2. **U `<option>` se liší text a hodnota.** Uživatel vidí „Cena: nejnižší“, ale
   `value="price-asc"` je to, s čím pracuje skript stránky.

## Zdroj stránky a DOM

Tohle je nejdůležitější myšlenka lekce. Prohlížeč přečte HTML od serveru a postaví z něj
v paměti strom objektů: **DOM** (*Document Object Model*). Stránku zobrazuje podle DOM. A DOM
se dá za běhu měnit: JavaScript stránky do něj prvky přidává, maže je a přepisuje jejich texty
i atributy.

E-shop to dělá pořád. V HTML, které server pošle na `/products.html`, stojí na místě produktů
jen tohle:

```html
<div id="products-grid" class="product-grid">
  <div class="loading-spinner" aria-label="Načítání...">
    <div class="spinner"></div>
    <p>Načítání produktů...</p>
  </div>
</div>
```

Žádný produkt. Po načtení stránky si skript vyžádá od serveru seznam produktů
(`/api/products`) a pro každý vloží do DOM kartu místo spinneru:

```html
<article class="product-card" data-testid="product-card" data-product-id="6">
  <h3 class="product-name">Bug Mug</h3>
  <p class="product-price" data-testid="product-price">299 Kč</p>
  <!-- dál obrázek, popis a tlačítka (zkráceno) -->
</article>
```

```mermaid
sequenceDiagram
  participant P as Prohlížeč
  participant S as Server e-shopu
  P->>S: GET /products.html
  S-->>P: HTML se spinnerem, bez produktů
  Note over P: Prohlížeč postaví DOM a spustí skript
  P->>S: GET /api/products
  S-->>P: seznam 8 produktů
  Note over P: Skript nahradí spinner 8 kartami
```

Stejnou cestou se do stránky dostává pozdrav „Ahoj, Test Analytik!“, číslo u košíku i chybová
hláška po špatném heslu.

| | Zdroj stránky (`Ctrl+U`) | DOM (panel Elements) |
|---|---|---|
| Co to je | Text HTML, který poslal server | Strom, se kterým právě pracuje prohlížeč |
| Mění se? | Ne | Ano, s každou změnou stránky |
| Produkty z e-shopu | Nejsou | Jsou, jakmile je skript vloží |

Ve zdroji stránky je i text skriptu, takže řetězec `product-card` v něm najdeš. Je to ale kus
kódu, který kartu teprve vytvoří, ne karta. Data jako „Bug Mug“ tam nejsou.

### Co z toho plyne pro testy

- **Prvek nemusí být v DOM hned.** Karta vznikne až po odpovědi serveru. Playwright proto před
  akcí i při ověření umí počkat (uvidíš v M6: [akce](#/lekce/m06-l01/actionability-co-probehne-pred-akci) a [aserce](#/lekce/m06-l02/jak-funguje-auto-retry)).
- **Prvek může být v DOM, a přesto neviditelný.** Hláška `<div id="login-alert">` je na
  přihlášení od začátku, jen má `style="display: none;"`. Test, který hlídá to, co vidí
  uživatel, se ptá „je vidět?“, ne „existuje?“. Prvek s `display: none` Playwright za
  viditelný nepovažuje.
- **DOM se mění pod rukama.** Po výběru kategorie skript karty zahodí a vloží nové. Playwright
  proto prvek při každé akci hledá znovu v aktuálním DOM.

:::zkus
1. Otevři [stránku produktů](http://localhost:3000/products.html), stiskni `Ctrl+U` a ve zdroji
   hledej přes `Ctrl+F` text „Bug Mug“. Nenajdeš ho. „Načítání produktů...“ ano.
2. Vrať se na stránku, klikni pravým tlačítkem na název „Bug Mug“ a zvol **Inspect** (v českém
   Chromu **Prozkoumat**). DevTools ukážou `<h3 class="product-name">Bug Mug</h3>` uvnitř
   `<article>`. V DOM tedy je.
:::

## DevTools: okno do DOM

**DevTools** (*developer tools*) jsou vývojářské nástroje zabudované v prohlížeči. Kurz
popisuje Chrome, v Edge postupuj obdobně. Otevřeš je třemi způsoby:

- pravým tlačítkem na prvek a **Inspect**: otevře se panel Elements s tímhle prvkem označeným,
- `F12` nebo `Ctrl+Shift+I`: otevře se naposledy použitý panel,
- `Ctrl+Shift+C`: panel Elements v režimu výběru prvku myší.

### Panel Elements

Panel Elements ukazuje **aktuální DOM** jako strom. V něm potřebuješ umět:

- **Rozbalit větev** trojúhelníkem vlevo. Odsazení odpovídá vnoření.
- **Vybrat prvek na stránce:** klikni na ikonu šipky (*Select an element*) v levém horním rohu
  DevTools a potom na prvek ve stránce. Ve stromu se označí.
- **Přečíst atributy** přímo v řádku prvku. Záložka **Styles** vedle stromu ukazuje, jaká
  pravidla vzhledu na prvek působí.
- **Hledat v DOM:** klikni do stromu a stiskni `Ctrl+F`. Pod stromem se otevře pole, které
  bere prostý text i **CSS selektor** (zápis „jaké prvky chci“). U pole je počet shod ve tvaru
  „1 of 8“.

Na stránce produktů najde `[data-testid="product-card"]` 8 shod. Prosté `product-card` jich
najde 9: k osmi kartám přibude text skriptu. Selektor vybírá elementy, prostý text cokoli, co
se shoduje písmeny. Počítat prvky se ti bude hodit, až test ohlásí, že jeho popisu odpovídá
víc prvků najednou.

:::kapota CSS selektor: jen tolik, kolik teď potřebuješ
CSS selektory slouží k přiřazování vzhledu, ale dá se jimi i vyhledávat.

| Selektor | Vybere |
|---|---|
| `button` | všechny elementy `<button>` |
| `#password` | prvek s `id="password"` |
| `.product-card` | prvky s třídou `product-card` |
| `[data-testid="cart-count"]` | prvky s tímto atributem a hodnotou |
| `form button` | `<button>` kdekoli uvnitř `<form>` |
| `article:nth-child(6)` | `<article>`, který je šestým potomkem svého rodiče |
:::

### Zkopírovaný selektor je nápověda, ne lokátor

Klikni v Elements pravým tlačítkem na prvek a zvol **Copy** a **Copy selector**. Prohlížeč
zkopíruje CSS selektor, který prvek najde. U tlačítka „Do košíku“ na kartě Bug Mug dostaneš
typicky:

```text
#products-grid > article:nth-child(6) > div.product-actions > button
```

Čte se zleva: v prvku `products-grid` šestý potomek, a to `article`, v něm blok s tlačítky a
v něm tlačítko. O hrnku se tam nepíše nic. Po seřazení produktů od nejlevnějšího je na šestém
místě jiné zboží a stejný selektor vybere jeho tlačítko.

Ber ho proto jako nápovědu, kde prvek ve stromu leží. Do testu se jako popis prvku (*lokátor*)
nehodí: dokumentace Playwrightu CSS a XPath nedoporučuje, protože DOM se často mění. Jak popsat
prvek tak, aby to změny přežilo, je téma [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy).

### Console

Panel **Console** má dvě role: ukazuje hlášky a chyby stránky a dovoluje na stránce spustit
JavaScript.

Na domovské stránce i na produktech tam nepřihlášený návštěvník uvidí červené řádky se stavem
`401 (Unauthorized)`. Proč to není chyba aplikace, vysvětlí [lekce 3](#/lekce/m02-l03/dve-401-u-neprihlaseneho).

Pro rychlý dotaz na DOM stačí jeden příkaz:

```js
// kolik prvků právě odpovídá selektoru
document.querySelectorAll('[data-testid="product-card"]').length
```

Vrátí `8` na stránce produktů a `4` na domovské. Další zkratka je `$0`: znamená prvek právě
označený v Elements, takže `$0.textContent` vypíše jeho text.

:::pozor Úpravy v DevTools nejsou důkaz
Prvek jde v Elements i z konzole přepsat nebo smazat. Změna platí jen ve tvém prohlížeči a po
obnovení zmizí. Hodí se na pokus („co udělá dlouhý text?“), ne jako důkaz o chování aplikace.
:::

## data-testid: dohoda mezi vývojem a testováním

V e-shopu najdeš například `data-testid="cart-count"`, `data-testid="product-card"` nebo
v košíku `data-testid="cart-total"`. Atributy začínající `data-` jsou vlastní data stránky.
Prohlížeč jim sám žádné chování nepřiřazuje, význam jim může dát až skript nebo styl:
počítadlo košíku má třeba `data-count` a styl ho při nule skryje.

`data-testid` vývojáři přidávají kvůli testům. Je to kotva, která může zůstat, i když se změní
vzhled, třídy nebo text. Playwright ho hledá metodou `getByTestId`, takže počítadlo košíku je
`getByTestId('cart-count')`. Přesně to ukazuje bug „Vývojáři přejmenovali CSS třídy“: třída
`product-card` se změní na `tile-item`, `data-testid` zůstane.

Je to **dohoda, ne záruka**. Vývojář může atribut smazat nebo přejmenovat, pokud o tom, že na
něm stojí testy, neví. A uživatel ho nevidí: test postavený jen na něm si nevšimne, že se
tlačítko jmenuje špatně. Proto Playwright staví na první místo popisy podle toho, co uživatel
vnímá, a test id doporučuje tam, kde to tak nejde nebo kde na textu nezáleží. Co uživatel
„vnímá“ z pohledu testu, ukáže [lekce 2](#/lekce/m02-l02/od-dom-k-accessibility-tree).

## Cvičení: průzkum e-shopu v DevTools

{{cviceni m02-c01}}

Cvičení je ruční. Než začneš, zkontroluj, že je [Bug mód](#/bugy) vypnutý, a pokud je v e-shopu
vidět pozdrav „Ahoj, …“, klikni na **Odhlásit**. Odpovědi si piš do poznámek pod lekcí, potom
je porovnej s řešením a na kartě klikni na **Hotovo**.

1. **Počítadlo košíku.** Na [domovské stránce](http://localhost:3000) najdi v Elements počítadlo
   u ikony košíku. Jaký má `data-testid`? V jakém elementu leží a kam ten vede? Proč na
   obrazovce žádné číslo není?
2. **Popisek hesla.** Na [přihlášení](http://localhost:3000/login.html) zjisti, jaké `id` a
   `type` má pole hesla a čím je s ním spojený popisek „Heslo“.
3. **Počet karet.** Kolik prvků s `data-testid="product-card"` je na
   [stránce produktů](http://localhost:3000/products.html) a kolik na domovské? Spočítej je
   hledáním v Elements a ověř v Console.
4. **Živý DOM.** Na stránce produktů rozbal v Elements prvek `products-grid` a ve filtru
   „Kategorie“ vyber **Knihy**. Kolik karet v něm zůstalo? Co ukazuje nadpis s počtem?
5. **Skrytá hláška.** Na přihlášení najdi prvek s `id="login-alert"`. Je v DOM? Je vidět? Potom
   zadej jméno `tester`, špatné heslo a odešli. Co se na prvku a v něm změnilo?
6. **Zkopírovaný selektor.** Na stránce produktů zkopíruj selektor tlačítka „Do košíku“ u Bug
   Mug. Vyber řazení „Cena: nejnižší“ a vlož selektor do hledání v Elements. Na tlačítko kterého
   produktu ukazuje teď?

:::odpoved
1. `data-testid="cart-count"` na elementu `<span>`. Leží v odkazu `<a href="/cart.html">`, který
   má navíc `aria-label="Košík"` (k čemu, ukáže lekce 2). Skript stránky doplnil
   `data-count="0"` a styl takové počítadlo skrývá (`display: none`, uvidíš v záložce Styles).
   Prvek v DOM je, vidět není.
2. Pole má `id="password"` a `type="password"`, takže se znaky na obrazovce skrývají. Popisek je
   `<label for="password">`: spojuje je shoda `for` a `id`.
3. Na stránce produktů **8**, na domovské **4**. Hledej `[data-testid="product-card"]`, v
   Console stejný selektor přes `document.querySelectorAll(...).length`.
4. Zůstaly **2** karty, Playwright Handbook a TypeScript Masterclass. Nadpis ukazuje
   „2 produktů“: číslo přepsal skript a na tvar slova nemyslel, což je drobný nález do bug
   reportu.
5. V DOM je, vidět ne (`style="display: none;"`). Po špatném hesle se styl změní na
   `display: flex` a uvnitř se objeví text „Neplatné přihlašovací údaje“.
6. Na tlačítko produktu **USB-C Hub**, který je po seřazení šestý. Tvůj selektor se může drobně
   lišit, pokud ale počítá pořadí, ukáže také na šestou kartu.
:::

:::omyly
- **Hledání prvku ve zdroji stránky.** `Ctrl+U` ukazuje jen odpověď serveru. Produkty, jméno
  uživatele ani hlášky tam nebudou. Zkoumej panel Elements.
- **`Ctrl+F` hledá jinde, než chceš.** S kurzorem ve stránce se otevře hledání prohlížeče
  v textu stránky. Nejdřív klikni do stromu v Elements.
- **„Je v DOM“ zaměněné za „je vidět“.** Skryté prvky jsou ve stromu také. Zkontroluj atribut
  `style`, záložku Styles a samotnou stránku.
- **Zkopírovaný selektor jako hotový lokátor.** `nth-child` a dlouhý řetěz prvků a tříd jsou
  varovný signál.
- **Zapomenutá úprava v DevTools.** Když se stránka po pokusech chová divně, obnov ji (`F5`).
:::

:::shrnuti
- HTML je strom **elementů**: značka, **atributy**, text a vnoření. Popisek patří k poli přes
  `for` a `id`, volba v `<select>` má text a hodnotu.
- **DOM** je strom v paměti prohlížeče, který JavaScript za běhu mění. Zdroj stránky je jen to,
  co poslal server.
- **Playwright hledá v DOM.** Prvek tam nemusí být hned a může tam být skrytý.
- V Elements vybereš prvek a hledáš přes `Ctrl+F` textem nebo selektorem, v Console spočítáš
  prvky a přes `$0` se ptáš na označený.
- **Copy selector** popisuje polohu prvku, ne jeho význam.
- `class` slouží vzhledu, `data-testid` je dohoda pro testy.
:::

:::zdroje
- [MDN: Basic HTML syntax](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax),
  [MDN: input](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input),
  [WHATWG HTML: global attributes](https://html.spec.whatwg.org/multipage/dom.html) a
  [MDN: data-*](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/data-*)
  – stavba elementu, vazba popisku na pole, `id`, `class` a vlastní atributy (stav k prosinci 2026).
- [MDN: Introduction to the DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction)
  a [Chrome: View page source](https://support.google.com/chrome/answer/157179?hl=en)
  – co je DOM a zkratka pro zdroj stránky (stav k prosinci 2026).
- [Chrome DevTools: View and change the DOM](https://developer.chrome.com/docs/devtools/dom?hl=en),
  [Open Chrome DevTools](https://developer.chrome.com/docs/devtools/open?hl=en),
  [Console overview](https://developer.chrome.com/docs/devtools/console?hl=en),
  [What's New In DevTools (Chrome 72)](https://developer.chrome.com/blog/new-in-devtools-72?hl=en)
  a [MDN: :nth-child()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:nth-child)
  – zdroj stránky proti DOM, hledání v Elements, zkratky, Console a Copy selector (stav k prosinci 2026).
- [Playwright: Locators](https://playwright.dev/docs/locators) a
  [Auto-waiting](https://playwright.dev/docs/actionability) – `getByTestId`, křehkost CSS a
  XPath, čekání a viditelnost (stav k prosinci 2026).
:::
