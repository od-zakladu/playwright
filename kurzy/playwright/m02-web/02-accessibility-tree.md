---
id: m02-l02
nazev: Jak stránku vidí čtečka – a Playwright
cas: 60
cil: |
  Po této lekci:
  - víš, co je accessibility tree a čím se liší od DOM,
  - umíš v Chrome DevTools zjistit roli, přístupné jméno a stav prvku,
  - víš, z čeho se přístupné jméno skládá a proč se může lišit od textu na obrazovce,
  - víš, proč testy hledají prvky podle role a jména a co tím neověří.
pojmy:
  - pojem: Accessibility tree
    anglicky: accessibility tree
    vysvetleni: |
      Strom, který prohlížeč odvodí z DOM pro asistivní technologie, například čtečku
      obrazovky. Popisuje prvky jejich **rolí**, **přístupným jménem** a stavem.
  - pojem: Role (ARIA)
    anglicky: role
    vysvetleni: |
      Co prvek je: `button`, `link`, `heading`, `textbox`, `checkbox`… Obvykle vyplývá
      z HTML elementu, atribut `role` ji může přepsat.
  - pojem: Přístupné jméno
    anglicky: accessible name
    vysvetleni: |
      Text, kterým je prvek pojmenovaný, například tlačítko **Přihlásit se**. Prohlížeč ho
      bere z `aria-labelledby`, `aria-label`, popisku, `alt` nebo obsahu prvku.
  - pojem: ARIA atribut
    anglicky: ARIA attribute
    vysvetleni: |
      Atribut `role` a atributy začínající `aria-`, například `aria-label`. Doplňují nebo
      mění to, co se o prvku dozví asistivní technologie. Vzhled stránky samy nemění.
kviz:
  - otazka: |
      Vývojáři nahradili tlačítko „Odebírat“ prvkem `<div class="btn btn-primary">Odebírat</div>`
      a klik obsloužili skriptem. Vypadá stejně a myší funguje. Test s
      `getByRole('button', { name: 'Odebírat' })` je červený. Jak to vyhodnotíš?
    moznosti:
      - text: Planý poplach. Vzhled i text zůstaly, takže test má prvek najít přes CSS třídu.
        proc: |
          Vzhled stejný je, chování ne. Přechod na CSS třídu by jen schoval chybu, kterou test
          právě ukázal.
      - text: Chyba testu. Třída `btn` dává prvku roli tlačítka, jen se načetla pozdě.
        proc: |
          CSS třída určuje vzhled, roli nedává. Ta plyne z elementu a z atributu `role`.
      - text: Nijak. U prvků obsluhovaných skriptem Playwright roli neurčuje.
        proc: |
          Role se odvozuje z HTML a ARIA. To, že na prvku visí obsluha kliknutí, na ní nic
          nemění a ani jí nebrání.
      - text: Nález. `div` nemá roli tlačítka, takže ho čtečka jako tlačítko neohlásí.
        spravne: true
        proc: |
          Ano. Na rozdíl od planého poplachu z [M0](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci) se tady pro část uživatelů
          něco změnilo. Takový `div` navíc sám nedostane fokus klávesnicí.
  - otazka: |
      Po úpravě vypadá pole takto: `<label for="zip">PSČ</label>` a
      `<input id="zip" aria-label="Poštovní směrovací číslo" placeholder="12345">`.
      Jaké má přístupné jméno?
    moznosti:
      - text: „Poštovní směrovací číslo“, `aria-label` má přednost.
        spravne: true
        proc: |
          Ano. Test hledající textové pole jménem „PSČ“ ho teď nenajde, přestože „PSČ“ na
          stránce čteš.
      - text: „PSČ“, protože popisek je na obrazovce vidět.
        proc: |
          Viditelnost o pořadí nerozhoduje. `aria-label` stojí před `<label>`.
      - text: „12345“, protože placeholder je přímo v poli.
        proc: |
          Placeholder je poslední záložní zdroj. Použije se, jen když dřívější nic nedaly.
      - text: „PSČ, Poštovní směrovací číslo“, oba popisky se spojí.
        proc: |
          Zdroje se nesčítají. Vyhraje první použitelný v pořadí a ostatní se ignorují.
  - otazka: |
      Na domovské stránce vidí nepřihlášený návštěvník „Registrace“ dvakrát: v hlavičce obyčejný
      odkaz, v úvodním banneru `<a href="/register.html" role="button">`. Co udělá
      `page.getByRole('link', { name: 'Registrace' }).click()`?
    moznosti:
      - text: Selže, protože najde dva odkazy se stejným jménem.
        proc: |
          Oba prvky jsou sice v HTML elementy `<a>`, ale ten v banneru má roli `button`. Odkaz
          s tímto jménem je jen jeden.
      - text: Klikne na odkaz v hlavičce, prvek v banneru má roli `button`.
        spravne: true
        proc: |
          Ano. Atribut `role` přepsal roli `link`. Test projde, ale klikl na jiný prvek, než mohl
          autor zamýšlet, když měl na mysli velké tlačítko v banneru.
      - text: Klikne na oba po sobě v pořadí, v jakém stojí na stránce.
        proc: |
          `click()` nikdy neklikne na víc prvků. Kdyby jich lokátor našel víc, akce selže.
      - text: Selže, protože `<a>` s `role="button"` má obě role a nejde mezi nimi vybrat.
        proc: |
          Prvek má jen jednu výslednou roli. Explicitní `role` implicitní roli nahradí.
  - otazka: |
      Na přihlášení najdeš v Elements `<div id="login-alert" role="alert">`. Přesto před
      odesláním formuláře vrátí `page.getByRole('alert').count()` nulu. Proč?
    moznosti:
      - text: Prvek má `display:none`, takže v accessibility tree vůbec není.
        spravne: true
        proc: |
          Ano. V DOM je, ale pro všechny skrytý. Po špatném hesle se styl změní a počet je 1.
          Stejný rozdíl mezi „existuje“ a „je vidět“ jako v [lekci 1](#/lekce/m02-l01/co-z-toho-plyne-pro-testy).
      - text: Atribut `role` se do stromu propíše, až když ho nastaví skript stránky.
        proc: |
          `role="alert"` je v HTML od začátku a platí hned. Skript mění jen styl a text.
      - text: Prvek bez přístupného jména se do accessibility tree nikdy nezařadí.
        proc: |
          Jméno k zařazení potřeba není. Po chybě prvek ve stromu je, i když jméno nemá.
      - text: Playwright role počítá jen u prvků, na které se už někdy kliklo.
        proc: |
          Ne. Role se počítá při každém hledání z aktuálního DOM, bez ohledu na kliknutí.
  - otazka: |
      Na domovské stránce nevidíš žádný nadpis „Výhody nákupu“, v ARIA snapshotu ale je. V HTML
      má `<h2 class="visually-hidden">`. Jak to jde dohromady?
    moznosti:
      - text: Snapshot se čte z HTML od serveru, ne z toho, co prohlížeč zobrazuje.
        proc: |
          Snapshot popisuje aktuální stránku v prohlížeči. Obsahuje i karty produktů, které
          v HTML od serveru nejsou.
      - text: Třída skrývá nadpis jen pro oči, čtečka i Playwright ho dál mají.
        spravne: true
        proc: |
          Ano. Sekce tak má pro uživatele čtečky nadpis, i když vzhled žádný nepotřebuje.
      - text: Nadpisy v accessibility tree zůstávají vždy, i s `display:none`.
        proc: |
          Ne. `display: none` vyřadí ze stromu jakýkoli prvek, nadpis také.
      - text: Snapshot je z minulé verze stránky, kde byl nadpis ještě vidět.
        proc: |
          `ariaSnapshot()` se vytvoří v okamžiku volání. Nic si z dřívějška nepamatuje.
cviceni:
  - id: m02-c02
    nazev: Role a přístupná jména v e-shopu
    overeni: rucni
---

{{grafika m02-l02-kresba | Na stránce vidíš hrnek a tlačítko Koupit. Strom přístupnosti u každého říká, co to je a jak se jmenuje.}}

[Lekce 1](#/lekce/m02-l01/zdroj-stranky-a-dom) skončila u DOM, stromu se vším, co na stránce je, včetně obalů a tříd.
Uživatele ale zajímá něco jiného: co ten prvek je a jak se jmenuje. V
[M1](#/lekce/m01-l04/cerveny-test-jak-ho-cist) stál v chybové hlášce lokátor `getByRole('heading', { level: 1 })`, tedy
popis „nadpis první úrovně“. Tahle lekce vysvětluje, odkud se takový popis bere.

:::proc
Čtečce obrazovky jsou třídy a obalové elementy k ničemu. Potřebuje vědět, že něco je tlačítko,
že se jmenuje „Přihlásit se“ a jestli zrovna jde použít. Test potřebuje totéž: najít
prvek podle toho, co to je a jak se jmenuje, ne podle toho, jak je poskládaný.

Proto Playwright doporučuje popisovat prvky rolí a jménem. Stejné popisy bude zapisovat nahrávání
testu v [M3](#/lekce/m03-l01/nahravani-akci) a na nich stojí výběr lokátorů v [M5](#/lekce/m05-l01/hierarchie-lokatoru).
:::

:::tester
V test case nestojí „klikni na `<button class="btn btn-primary">`“, ale „klikni na tlačítko
**Přihlásit se**“. To je přesně role (tlačítko) a jméno (Přihlásit se). Když takový krok nejde
napsat, protože ovládací prvek je ikona bez popisu, je to nález i při ručním testování.
:::

## Od DOM k accessibility tree

Z DOM prohlížeč odvodí druhý strom pro asistivní technologie: **accessibility tree**. Každý jeho
uzel má především:

- **roli**: co prvek je,
- **přístupné jméno** (*accessible name*): jak se jmenuje,
- **stav**: například zaškrtnuté nebo neaktivní.

Ne všechno z DOM se do něj dostane jako samostatný prvek. Obalový `<div>`, který slouží jen
rozložení, nic neznamená a nástroje ho vynechávají. Prvky s `display: none`, `visibility: hidden`,
atributem `hidden` nebo `aria-hidden="true"` ve stromu nejsou vůbec. Naopak prvek skrytý jen pro
oči, v e-shopu třída `visually-hidden`, tam zůstává.

Přihlašovací formulář má v DOM obalové `<div>`, třídy a spoustu atributů. Z jeho stromu přístupnosti
zbude tohle (zkrácený zápis, který vypisuje Playwright):

```yaml
- heading "Přihlášení" [level=1]
- textbox "Uživatelské jméno"
- textbox "Heslo"
- checkbox "Zapamatovat přihlášení"
- button "Přihlásit se"
- link "Zaregistrujte se"
```

Čte se jako osnova: role, v uvozovkách jméno, v hranatých závorkách stav nebo úroveň.

```mermaid
flowchart LR
  H["HTML ze serveru"] --> D["DOM"]
  D --> A["Accessibility tree"]
  A --> C["Čtečka obrazovky"]
```

Playwright strom od prohlížeče pro `getByRole` nepřebírá. Role a jména si počítá z DOM podle
stejných specifikací W3C. Výsledek se většinou shoduje s DevTools, ale u drobností se může lišit:
obrázek má v Chrome roli `image`, Playwright mu říká `img` (stav k prosinci 2026).

## Role: co prvek je

Většina rolí plyne přímo z elementu (*implicitní role*). Kdo napíše `<button>`, dostane roli
`button` i s ovládáním z klávesnice. `<div>` s obsluhou kliknutí nedostane nic.

| HTML | Role | Kde v e-shopu |
|---|---|---|
| `<button>` | `button` | „Odeslat zprávu“ |
| `<a href="…">` | `link` | „Produkty“ v menu |
| `<h1>` až `<h6>` | `heading` s úrovní | „Kategorie produktů“ (úroveň 2) |
| `<input type="text">`, `type="email"`, `<textarea>` | `textbox` | pole zprávy na kontaktu |
| `<input type="password">` | `textbox` | heslo |
| `<input type="search">` | `searchbox` | hledání produktů |
| `<input type="number">` | `spinbutton` | „Cena od“ |
| `<input type="checkbox">`, `type="radio"` | `checkbox`, `radio` | souhlas na kontaktu, způsob platby |
| `<select>` | `combobox`, volby jsou `option` | „Kategorie“ |
| `<ul>`, `<li>` | `list`, `listitem` | menu |
| `<nav>`, `<main>` | `navigation`, `main` | hlavní menu, obsah |
| `<article>` | `article` | karta produktu |
| `<img alt="…">` | `img` | obrázek produktu |
| `<section>`, `<form>` se jménem | `region`, `form` | filtry produktů |

Poslední řádek má podmínku: sekci i formulář Playwright pod těmito rolemi najde, jen když mají
přístupné jméno. U pole hesla specifikace žádnou ARIA roli neurčuje. Chrome i Playwright ho přesto vykazují jako
`textbox`.

### Explicitní role

Atribut `role` implicitní roli **přepíše**. Úvodní banner domovské stránky obsahuje:

```html
<a href="/register.html" class="btn btn-secondary" role="button">Registrace</a>
```

V HTML je to odkaz, v accessibility tree tlačítko. Vzhled o roli nerozhoduje a element sám také
ne, proto roli ověřuj, ne odhaduj. Atribut navíc mění jen to, co se o prvku hlásí: chování
tlačítka, třeba aktivaci mezerníkem, nedodá. Proto platí pravidlo W3C: když to jde nativním HTML
elementem, má přednost před ARIA.

## Přístupné jméno: odkud se bere

Prohlížeč jméno počítá podle specifikace *Accessible Name and Description Computation* (zkráceně
accname). Zjednodušeně zkouší zdroje po řadě a použije první, který něco dá:

```mermaid
flowchart TD
  A["1. aria-labelledby: text prvků podle id"] --> B["2. aria-label"]
  B --> C["3. popisek z HTML: label u pole, alt u obrázku"]
  C --> D["4. text uvnitř prvku: tlačítko, odkaz, nadpis"]
  D --> E["5. title, u textového pole nakonec placeholder"]
```

Takhle pořadí vypadá na skutečných prvcích e-shopu:

| Prvek | Role a jméno | Odkud jméno |
|---|---|---|
| Ikona košíku, `aria-label="Košík"` | `link "Košík"` | `aria-label`, i když je uvnitř číslo |
| Logo na domovské, `aria-label="Domovská stránka"` | `link "Domovská stránka"` | `aria-label` |
| Logo na stránce Kontakt, bez `aria-label` | `link "QA QA E-Shop"` | text uvnitř |
| Sekce filtrů, `aria-labelledby="filter-heading"` | `region "Filtry produktů"` | text nadpisu s tímto `id` |
| E-mail v newsletteru, `<label class="visually-hidden">` | `textbox "Email"` | `<label>`, i když není vidět |
| Obrázek hrnku, `alt="Bug Mug"` | `img "Bug Mug"` | `alt` |

Odkaz na košík má jen ikonu a počítadlo, proto dostal `aria-label`. Bez něj by u prázdného košíku
neměl jméno žádné a se dvěma kusy zboží by se jmenoval „2“.

Dvě loga vypadají stejně a jmenují se jinak. Na stránce Kontakt se do jména slijí oba texty
uvnitř odkazu: ikonka „QA“ a název „QA E-Shop“. Takové rozdíly stojí za bug report.

:::pozor Jméno není totéž co text na obrazovce
`aria-label` na stránce neuvidíš, a přitom přebíjí viditelný text i `<label>`. Když test hlásí,
že prvek nenašel, a ty ho na obrazovce vidíš, první otázka zní: jakou má roli a jméno doopravdy?
:::

## Stavy a vlastnosti

Stav se mění podle toho, co uživatel nebo stránka dělá. Často je to právě to, co ověřuješ.
`level` a `required` jsou podle WAI-ARIA vlastnosti, ne stavy: v e-shopu se akcí uživatele nemění.

| Stav nebo vlastnost | Význam | Kde v e-shopu |
|---|---|---|
| `checked` | zaškrtnuté | souhlas na stránce Kontakt |
| `disabled` | nejde použít | tlačítko v kartě Zpožděné tlačítko na [O nás](http://localhost:3000/about.html), první 3 sekundy |
| `expanded` | rozbalené | tlačítko „Zobrazit“ v sekci Přepínač tamtéž |
| `selected` | vybraná volba | „Všechny kategorie“ ve filtru |
| `level` | úroveň nadpisu | `h1` je 1, `h2` je 2 |
| `required` | povinné | pole přihlášení |

Po kliknutí na „Zobrazit“ se tlačítko přejmenuje na „Skrýt“ a dostane stav `expanded`. Změní se
tedy jméno i stav najednou.

## ARIA atributy

ARIA (*Accessible Rich Internet Applications*) je sada atributů, kterými vývojář doplní to, co
samotné HTML neřekne. V e-shopu potkáš:

| Atribut | Co dělá | Příklad |
|---|---|---|
| `role` | přepíše roli | `<a role="button">` |
| `aria-label` | zadá jméno přímo | ikona košíku |
| `aria-labelledby` | jméno vezme z textu jiného prvku | sekce filtrů |
| `aria-describedby` | přidá popis navíc ke jménu | newsletter a věta o slevě |
| `aria-expanded` | říká, jestli je něco rozbalené | tlačítko „Zobrazit“ |
| `aria-required` | označí povinné pole | přihlášení |
| `aria-live` | oblast, jejíž změny má čtečka ohlásit | kontejner oznámení |
| `aria-hidden` | `true` vyřadí prvek ze stromu | ozdobné ikony na stránce O nás |

Atributy `aria-label` nebo `role` nic nepřekreslí. Stránka může vypadat v pořádku a přitom mít
pole pojmenované úplně jinak, než ukazuje popisek.

## Jak zjistit roli a jméno v DevTools

1. Klikni na prvek pravým tlačítkem a zvol **Inspect** (**Prozkoumat**), stejně jako v
   [lekci 1](#/lekce/m02-l01/devtools-okno-do-dom).
2. V postranním panelu vedle záložky **Styles** otevři **Accessibility**. Když ji nevidíš, je
   schovaná pod šipkou `»`.
3. V oddíle **Computed Properties** najdi **Name**, **Role** a stavy. Po rozbalení **Name** uvidíš
   jednotlivé zdroje: použitý je zapsaný normálně, ostatní ztlumeně nebo přeškrtnutě.

Celý strom místo jednoho prvku ukáže přepínač **Show accessibility tree** v téže záložce:
v panelu Elements nahradí strom DOM stromem přístupnosti a zpět se dá přepnout kdykoli.

:::zkus
1. Na [domovské stránce](http://localhost:3000) prozkoumej odkaz košíku v hlavičce. V DOM je to
   `<a href="/cart.html">` s ikonou a skrytou nulou. Kde v rozpisu **Name** vidíš, že jméno „Košík“
   pochází z `aria-label`?
2. Prozkoumej logo vlevo nahoře a potom totéž na stránce [Kontakt](http://localhost:3000/contact.html).
   Označ si vždy odkaz `<a>`, ne `<span>` uvnitř.
3. Na [přihlášení](http://localhost:3000/login.html) najdi v Elements `login-alert` a otevři
   **Accessibility**. Dostane se tenhle prvek do stromu?

:::odpoved
1. Mezi zdroji **Name** je použitý `aria-label` s hodnotou „Košík“, obsah odkazu se nepoužil.
2. Na domovské „Domovská stránka“ z `aria-label`, na stránce Kontakt „QA QA E-Shop“ z obsahu
   (**Contents**).
3. Nedostane. Má `display: none`, takže pro něj panel neukáže roli ani jméno, jen důvod, proč ve
   stromu chybí.
:::
:::

:::kapota ARIA snapshot: strom jako text v testu
Zápis s rolemi a jmény z této lekce se jmenuje **ARIA snapshot**. Playwright ho umí vypsat pro
kteroukoli část stránky:

```ts
// vypíše role, jména a stavy uvnitř navigace jako YAML
console.log(await page.getByRole('navigation').ariaSnapshot());
```

A umí ho použít jako očekávaný výsledek:

```ts
// šablona nemusí být úplná: hlídá jen uvedené prvky a jejich pořadí
await expect(page.getByRole('navigation')).toMatchAriaSnapshot(`
  - list:
    - listitem:
      - link "Domů"
    - listitem:
      - link "Produkty"
`);
```

Hodí se na kontrolu struktury, třeba menu. Na ověření jedné hodnoty je cílená aserce čitelnější.
Nahrávání testu v [M3](#/lekce/m03-l01/nahravani-aserci) umí takovou šablonu vytvořit tlačítkem.
:::

## Proč na tom stojí stabilní testy

Tlačítko přihlášení jde v testu popsat třemi způsoby:

| Popis | Na čem stojí | Kdy přestane platit |
|---|---|---|
| `#login-form > button.btn.btn-primary` | struktura DOM a třídy | přejmenování tříd, přestavba formuláře |
| `data-testid` (tohle tlačítko ho nemá) | dohoda s vývojáři | smazání atributu. Špatný popisek test nepozná |
| `button "Přihlásit se"` | role a jméno | jiný text nebo jiný druh prvku |

Rozdíl je vidět s bugem „Vývojáři přejmenovali CSS třídy“ z [Bug módu](#/bugy): třída
`btn-primary` se změní na `button-main`, první popis nenajde nic, popis podle role a jména najde
tlačítko dál. Kdyby ho vývojář přejmenoval na „Login“, spadne i ten, a to je změna, kterou pozná
každý uživatel. Jestli je to chyba, nebo záměr a test se má upravit, rozhodne zadání.

Má to vedlejší účinek pro přístupnost. Když prvek nemá rozumnou roli nebo jméno, popis podle nich
jde napsat jen krkolomně, a to je podnět k nálezu. Audit přístupnosti to ale nenahrazuje: podle
dokumentace Playwrightu lokátory podle rolí dávají jen brzkou zpětnou vazbu k pravidlům ARIA.

## Cvičení: role a přístupná jména v e-shopu

{{cviceni m02-c02}}

Cvičení je ruční. Zkontroluj, že je [Bug mód](#/bugy) vypnutý. Pro šest prvků zjisti v DevTools
roli, přístupné jméno a zdroj jména. Zapiš je do poznámek pod lekcí ve tvaru `role "jméno"`
(zdroj), porovnej s řešením a na kartě klikni na **Hotovo**.

1. „Prohlédnout produkty“ na [domovské stránce](http://localhost:3000).
2. Vyhledávací pole na [stránce produktů](http://localhost:3000/products.html).
3. Tlačítko „Do košíku“ na kartě **Bug Mug** tamtéž.
4. Políčko „Zapamatovat přihlášení“ na [přihlášení](http://localhost:3000/login.html). Zapiš stav
   před kliknutím a po něm.
5. Hlavní nadpis stránky [Kontakt](http://localhost:3000/contact.html). Zapiš i úroveň.
6. Pole pro e-mail na téže stránce.

Nakonec odpověz: u kterých prvků se jméno liší od textu, který u nich vidíš? A kolik tlačítek na
stránce produktů bude mít ve jméně „do košíku“?

:::odpoved
1. `button "Prohlédnout produkty"` (**Contents**). Je to `<a href>`, ale `role="button"` z něj dělá
   tlačítko.
2. `searchbox "Vyhledat produkt"` (`aria-label`). Popisek „Hledat“ i placeholder se nepoužily.
3. `button "Přidat Bug Mug do košíku"` (`aria-label`), text „Do košíku“ se nepoužil.
4. `checkbox "Zapamatovat přihlášení"` (**From `label`**). **Checked** je `false`, po kliknutí `true`.
5. `heading "Kontaktujte nás"` (**Contents**), **Level** 1.
6. `textbox "Email *"` (**From `label`**), povinné pole. Hvězdička je součást popisku, a tedy
   i jména.

Jméno se od viditelného textu liší u prvků 2 a 3. „Do košíku“ má ve jméně všech osm tlačítek:
Playwright jméno ve výchozím nastavení porovnává jako část textu a nerozlišuje velikost písmen,
takže `getByRole('button', { name: 'Do košíku' })` najde osm prvků. Jak vybrat ten jeden, řeší
[M5](#/lekce/m05-l03/filtry-karta-ve-ktere-je).
:::

:::omyly
- **Role podle vzhledu.** „Přihlásit“ v hlavičce vypadá jako tlačítko, ale je to `link`: má jen
  třídu `btn`, žádné `role`.
- **Prozkoumaný vnitřek.** Klik pravým tlačítkem na ikonu označí `<svg>` nebo `<span>`. Vyber
  o úroveň výš ve stromu samotný `<a>` nebo `<button>`.
- **Opsané znaky ve jméně.** Do jména patří i „Testovaci ucty:“ s dvojtečkou na přihlášení. Jméno
  zkopíruj z panelu, neopisuj z hlavy.
- **`visually-hidden` zaměněné za `display: none`.** První skrývá jen pro oči, druhé vyřazuje prvek
  i ze stromu.
:::

:::shrnuti
- **Accessibility tree** vzniká z DOM a popisuje prvky **rolí**, **přístupným jménem** a stavem.
- Roli dává element, atribut `role` ji přepíše. Chování tím nedodá.
- Jméno: `aria-labelledby`, `aria-label`, popisek z HTML, obsah, nakonec `title` a placeholder.
- Jméno ověř v DevTools v záložce **Accessibility**, ne pohledem na stránku.
- Popis podle role a jména přežije změnu tříd, ale ne změnu textu nebo druhu prvku.
- Nepřístupný prvek se v testu popisuje špatně. Audit přístupnosti to nenahradí.
:::

:::zdroje
- [W3C: WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/),
  [Accessible Name and Description Computation 1.2](https://www.w3.org/TR/accname-1.2/),
  [HTML Accessibility API Mappings](https://www.w3.org/TR/html-aam-1.0/) a
  [Using ARIA](https://www.w3.org/TR/using-aria/)
  – role, stavy, vyřazení ze stromu, výpočet jména a přednost nativního HTML (stav k prosinci 2026).
- [MDN: Accessibility tree](https://developer.mozilla.org/en-US/docs/Glossary/Accessibility_tree),
  [button role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role) a
  [aria-hidden](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-hidden)
  – strom z DOM a co `role` neudělá (stav k prosinci 2026).
- [Chrome DevTools: Accessibility features reference](https://developer.chrome.com/docs/devtools/accessibility/reference?hl=en)
  – záložka Accessibility, Computed Properties a strom v panelu Elements (stav k prosinci 2026).
- [Playwright: Locators](https://playwright.dev/docs/locators),
  [ARIA snapshots](https://playwright.dev/docs/aria-snapshots),
  [Best practices](https://playwright.dev/docs/best-practices),
  [getByRole](https://playwright.dev/docs/api/class-page#page-get-by-role) a
  [roleUtils.ts ve verzi 1.65.2](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/injected/src/roleUtils.ts)
  – lokátory podle role a jména, porovnání jména, snapshoty a vlastní výpočet rolí a jmen z DOM
  (stav k prosinci 2026).
:::
