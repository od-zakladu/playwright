---
id: m05-l02
nazev: getByRole a spol. v praxi
cas: 60
cil: |
  Po této lekci:
  - víš, jak `getByRole` porovnává přístupné jméno (část textu, `exact`, regulární výraz) a kdy tím test lže,
  - umíš zúžit hledání volbami `level` a `checked` a víš, kdy stav raději ověřit asercí,
  - umíš zvolit `getByLabel`, `getByPlaceholder`, `getByText`, `getByAltText` nebo `getByTestId` podle druhu prvku,
  - napíšeš testy filtrů katalogu jen s user-facing lokátory.
pojmy:
  - pojem: Přístupné jméno v lokátoru
    anglicky: accessible name (option name)
    vysvetleni: |
      Volba `name` v `getByRole(role, { name })`. Porovnává se s přístupným jménem prvku.
      Řetězec stačí jako **část** jména a na velikosti písmen nezáleží, na diakritice ano.
  - pojem: Přesná shoda
    anglicky: exact match
    vysvetleni: |
      Volba `exact: true`. Text musí odpovídat celý a včetně velikosti písmen, mezery na
      krajích se ignorují. S regulárním výrazem nemá účinek.
  - pojem: Regulární výraz
    anglicky: regular expression, regex
    vysvetleni: |
      Vzor pro hledání v textu, v TypeScriptu zapsaný mezi lomítky, například
      `/^\d+ produktů$/`: od začátku do konce jedna nebo víc číslic a slovo „produktů“.
kviz:
  - otazka: |
      Test klikne v menu na „Produkty“ a potom ověří
      `await expect(page.getByRole('heading', { name: 'Produkty' })).toBeVisible()`.
      Po nasazení odkaz v menu nic nedělá a stránka zůstane na domovské. Co udělá ověření?
    moznosti:
      - text: Selže, protože na domovské stránce žádný nadpis „Produkty“ není.
        proc: |
          Celý nadpis „Produkty“ tam opravdu není. Bez `exact` ale stačí část jména, a tu jeden
          z nadpisů domovské stránky má.
      - text: Selže na strict mode, protože slovo „produkt“ je v řadě nadpisů.
        proc: |
          Lokátor hledá „Produkty“, ne „produkt“. Jména jako „Kategorie produktů“ ho
          neobsahují, takže shoda je jediná.
      - text: Projde, hledaný text obsahuje i nadpis „Doporučené produkty“.
        spravne: true
        proc: |
          Ano. Test je zelený, přestože navigace nefunguje. S `exact: true`, které použila
          [M3](#/lekce/m03-l03/text-v-uvozovkach-nebo-mezi-lomitky), by ověření selhalo.
      - text: Selže, protože v lokátoru je velké „P“ a ve stránce malé „p“.
        proc: |
          Velikost písmen se u řetězce ve výchozím stavu neřeší. Rozlišovala by ji až volba
          `exact: true` nebo regulární výraz bez příznaku `i`.
  - otazka: |
      Lokátor `getByRole('searchbox', { name: 'Hledat' })` prochází. Kolega do něj doplní
      `exact: true`, aby byl přesnější. Co se stane?
    moznosti:
      - text: Najde totéž pole, protože popisek nad ním zní přesně „Hledat“.
        proc: |
          Popisek na obrazovce nemusí být jméno prvku. Pole má `aria-label` a ten má před
          `<label>` přednost.
      - text: Nenajde nic, pole se ve skutečnosti jmenuje „Vyhledat produkt“.
        spravne: true
        proc: |
          Ano. Bez `exact` prošel jen proto, že „Vyhledat“ obsahuje „hledat“. Oprava je napsat
          do `name` skutečné jméno.
      - text: Najde totéž pole, protože `exact` hlídá jen velká a malá písmena.
        proc: |
          Hlídá i to, že jde o celé jméno. Část textu s ním nestačí.
      - text: Skončí typovou chybou, volba `exact` u role `searchbox` neexistuje.
        proc: |
          `exact` patří k volbě `name` u jakékoli role.
  - otazka: |
      Na katalogu je nadpis s počtem („8 produktů“, po filtru třeba „2 produktů“) a skrytý
      nadpis „Filtry produktů“. Který lokátor najde právě nadpis s počtem, ať je počet jakýkoli?
    moznosti:
      - text: "`page.getByRole('heading', { name: /^\\d+ produktů$/ })`"
        spravne: true
        proc: |
          Ano. U `name` se vzor porovnává se jménem se srovnanými mezerami a „Filtry
          produktů“ nezačíná číslicí.
      - text: "`page.getByRole('heading', { name: 'produktů' })`"
        proc: |
          Text „produktů“ obsahují oba nadpisy, lokátor tedy najde dva prvky.
      - text: "`page.getByRole('heading', { name: '8 produktů', exact: true })`"
        proc: |
          Funguje jen při osmi produktech. Po filtru nenajde nic.
      - text: "`page.getByText(/^\\d+ produktů$/)`"
        proc: |
          Regulární výraz v `getByText` dostane text se vším odsazením z HTML, takže `^` a `$`
          neprojdou. Nenajde nic.
  - otazka: |
      Test ověřuje souhlas na kontaktním formuláři takto:
      `await expect(page.getByRole('checkbox', { name: 'Souhlasím', checked: true })).toBeVisible()`.
      Když políčko zaškrtnuté není, hlásí jen `element(s) not found`. Jak test upravíš?
    moznosti:
      - text: Přidám `includeHidden`, aby lokátor viděl i nezaškrtnuté políčko.
        proc: |
          Nezaškrtnuté políčko skryté není. `includeHidden` se týká prvků skrytých před
          asistivními technologiemi, stav neřeší.
      - text: Najdu políčko bez stavu a ověřím ho přes `toBeChecked()`.
        spravne: true
        proc: |
          Ano. Hláška pak rozliší „políčko tu není“ od „políčko není zaškrtnuté“:
          `Expected: checked`, `Received: unchecked`.
      - text: Prodloužím timeout, aby se zaškrtnutí stihlo projevit.
        proc: |
          Delší čekání nezmění, co hláška říká. Když políčko nikdo nezaškrtl, nenajde se ani
          potom.
      - text: Nechám to, test při chybě spadne, a to jako kontrola stačí.
        proc: |
          Spadne, ale z hlášky nepoznáš proč. Zmizelé políčko a nezaškrtnuté políčko jsou dva
          různé nálezy.
  - otazka: |
      Na detailu produktu skončí `page.getByLabel('Množství').fill('3')` chybou
      `strict mode violation ... resolved to 3 elements`. Pole pro množství je tam jedno. Proč?
    moznosti:
      - text: Tlačítka plus a minus mají `aria-label`, který slovo „množství“ obsahuje.
        spravne: true
        proc: |
          Ano. `getByLabel` hledá i podle `aria-label` jakéhokoli prvku a stačí mu část textu.
          Pomůže `getByRole('spinbutton', { name: 'Množství' })` nebo `exact: true`.
      - text: Na stránce jsou další dvě pole pro množství, jen skrytá.
        proc: |
          Pole je jen jedno. Zbylé dva prvky nejsou pole.
      - text: "`getByLabel` hledá podle HTML `<label>` a ty jsou na detailu tři."
        proc: |
          `<label>` je u množství jediný. Všechny tři shody mají jméno z `aria-label`.
      - text: "`fill` se použije na každý prvek, u kterého je poblíž text „Množství“."
        proc: |
          Akce nikdy nepracuje s víc prvky a poloha textu nerozhoduje. Proto skončí chybou.
  - otazka: |
      Karty v katalogu mají `data-testid="product-card"`. Co najde
      `page.getByTestId('product')`?
    moznosti:
      - text: Všech osm karet, test id se porovnává jako část textu, stejně jako `name`.
        proc: |
          Na rozdíl od `name` se řetězec u `getByTestId` porovnává celý.
      - text: Karty i ceny, protože `product-price` začíná stejně jako `product-card`.
        proc: |
          Tohle by udělal regulární výraz `/product/`. Řetězec hledá přesnou hodnotu.
      - text: První kartu, `getByTestId` z více shod vždy vybere tu první.
        proc: |
          Lokátor sám nic nevybírá. Popisuje všechny shody a akce na víc prvcích selže.
      - text: Nic, atribut s hodnotou přesně `product` na stránce žádný není.
        spravne: true
        proc: |
          Ano. Test id je identifikátor dohodnutý s vývojáři, ne text pro lidi, a řetězec se
          porovnává přesně.
cviceni:
  - id: m05-c02
    nazev: Filtry katalogu user-facing lokátory
    soubor: cviceni/m05/02-formulare-lokatory.spec.ts
    reseni: reseni/m05/02-formulare-lokatory.spec.ts
    bug: vyhledavani-velikost-pismen
---

{{grafika m05-l02-kresba | S `getByRole` hledáš tlačítko podle role. Volbou `name` hledání zúžíš na tlačítka, která mají v přístupném jménu „Koupit“.}}

Z [lekce 1](#/lekce/m05-l01/hierarchie-lokatoru) víš, v jakém pořadí o lokátorech přemýšlet. Teď přijdou detaily:
jak přesně se porovnává jméno, které volby `getByRole` nabízí a kdy sáhnout po jiném
`getBy…`. Na konci napíšeš testy filtrů katalogu, které chytí chybu ve vyhledávání.

:::proc
Lokátor může selhat třemi způsoby a jen jeden je hned vidět. Když nenajde nic, test spadne.
Když popisuje víc prvků, spadne až akce. Nejhorší je třetí případ: najde jiný prvek, než
myslíš, a test je zelený. Všechny tři plynou z pravidel porovnávání textu.

Navazuješ na [M2 · Accessibility tree](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere), kde jsou role, jména a jejich
výpočet, a na [M4 · Objekty a pole](#/lekce/m04-l02/objekty-jako-konfigurace): druhý argument `getByRole` je obyčejný
objekt s volbami. Na víc shodujících se prvků se podívá [lekce 3](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku).
:::

:::tester
V test casu napíšeš „do pole **Cena do** zadej 1000“, protože „do pole Cena“ by v katalogu
neřeklo, které ze dvou polí myslíš. A když má být kdekoli číslo, které se mění s daty,
napíšeš „nadpis ukazuje počet produktů“, ne konkrétních osm.

V lokátorech dělá totéž celé jméno a regulární výraz.
:::

## getByRole: role a volby

```ts
page.getByRole('button', { name: 'Přihlásit se' });
//             ^ role    ^ volby: jak prvek zúžit
```

Role je povinná. Seznam platných rolí je součástí typů Playwrightu, takže překlep jako
`getByRole('buton')` VS Code podtrhne a `npx tsc --noEmit` ohlásí. Které role mají prvky
e-shopu, ukazuje [tabulka v M2](#/lekce/m02-l02/role-co-prvek-je).

Volby jsou nepovinné. Nejčastější je `name` a dokumentace doporučuje ho uvádět, aby lokátor
mířil na konkrétní prvek.

### Jméno: řetězec, `exact`, regulární výraz

Tlačítka v katalogu mají nápis „Do košíku“, ale přístupné jméno „Přidat Playwright Handbook
do košíku“, „Přidat Bug Mug do košíku“ a tak dál. Na nich je vidět celé porovnávání:

| Volby | Najde tlačítek | Proč |
|---|---|---|
| `{ name: 'Do košíku' }` | 8 | řetězec stačí jako část jména |
| `{ name: 'do KOŠÍKU' }` | 8 | na velikosti písmen nezáleží |
| `{ name: 'do kosiku' }` | 0 | na diakritice záleží, „i“ a „í“ jsou různé znaky |
| `{ name: 'Do košíku', exact: true }` | 0 | žádné tlačítko se tak celé nejmenuje |
| `{ name: 'Přidat Bug Mug do košíku', exact: true }` | 1 | celé jméno |
| `{ name: /bug mug/i }` | 1 | vzor, příznak `i` vypíná velikost písmen |
| `{ name: /bug mug/ }` | 0 | regulární výraz velikost písmen rozlišuje |

Bílé znaky se před porovnáním srovnají: mezery na krajích zmizí a více mezer nebo zalomení
řádku se počítá jako jedna mezera. Platí to i s `exact: true`. S regulárním výrazem se volba
`exact` ignoruje, přesnost si v něm určíš vzorem.

### Když část textu zradí

Pole hledání v katalogu má popisek „Hledat“ a zároveň `aria-label="Vyhledat produkt"`. Jménem
je druhý text (M2 už ukázala [proč](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere)). Přesto:

```ts
page.getByRole('searchbox', { name: 'Hledat' });               // 1 prvek, jen díky „vyHLEDAT“
page.getByRole('searchbox', { name: 'Hledat', exact: true });  // 0 prvků
page.getByRole('searchbox', { name: 'Vyhledat produkt' });     // 1 prvek, skutečné jméno
```

První lokátor prochází náhodou. Kdyby se jméno pole změnilo na „Vyhledávání“, test spadne a z
kódu nebude zřejmé proč, protože „Hledat“ na stránce pořád stojí.

Horší je ověření, které projde, ačkoli nemá. Na domovské stránce popisuje
`getByRole('heading', { name: 'Produkty' })` nadpis „Doporučené produkty“. Test, který po
kliknutí na „Produkty“ čeká na takový nadpis, je zelený i tehdy, když se nikam nepřešlo.
Proto [M3](#/lekce/m03-l03/text-v-uvozovkach-nebo-mezi-lomitky) tenhle nadpis ověřuje s `exact: true`:

```ts
await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
```

:::tip Kdy `exact: true`
Když je jméno krátké nebo obecné („Produkty“, „Detail“, „OK“) a může být součástí jiného.
Dlouhé jedinečné jméno jako „Odeslat zprávu“ ho nepotřebuje. Na dva prvky se **stejným** celým
jménem `exact` nestačí, to řeší [lekce 3](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku).
:::

### level, checked a další volby

`level` vybírá nadpis podle úrovně, tedy `<h1>` až `<h6>`:

```ts
page.getByRole('heading', { level: 1 });                    // hlavní nadpis stránky
page.getByRole('heading', { name: 'Bug Mug', level: 3 });   // název na kartě
page.getByRole('heading', { name: 'Bug Mug', level: 2 });   // nic, karta má <h3>
```

`checked` vybírá zaškrtávací pole a přepínače podle stavu:

```ts
await page.getByRole('checkbox', { name: 'Souhlasím', checked: false }).check();
```

Na kontaktním formuláři to funguje, dokud políčko zaškrtnuté není. Potom stejný lokátor
nenajde nic, protože popisuje jen nezaškrtnuté. Ze stejného důvodu se stav nehodí do
ověření. Porovnej dvě hlášky pro nezaškrtnuté políčko:

```text
Locator: getByRole('checkbox', { name: 'Souhlasím', checked: true })
Expected: visible
Error: element(s) not found
```

```text
Locator:  getByRole('checkbox', { name: 'Souhlasím' })
Expected: checked
Received: unchecked
```

Z první nepoznáš, jestli políčko chybí, nebo jen není zaškrtnuté. Druhá to říká rovnou.
Pravidlo: prvek popiš rolí a jménem, stav ověř asercí (asercím se věnuje [M6](#/lekce/m06-l02/katalog-web-first-aserci)).

Stejně se chovají `disabled`, `expanded`, `pressed` a `selected`. Hodí se tam, kde stav prvky
opravdu rozlišuje, například „tlačítko, které je právě rozbalené“:

```ts
// /about.html: po kliknutí na „Zobrazit“ se tlačítko jmenuje „Skrýt“ a je rozbalené
page.getByRole('button', { name: 'Skrýt', expanded: true });
```

Poslední volba, `includeHidden`, zahrne i prvky, které jsou pro čtečku skryté. Na přihlášení
před odesláním formuláře najde `getByRole('alert')` nulu prvků a s `includeHidden: true`
jeden. Do testu chování uživatele nepatří, protože uživatel skrytý prvek nevidí.

:::kapota Proč nejde najít kartu podle jména
`getByRole('article', { name: 'Bug Mug' })` nenajde nic, i když „Bug Mug“ na kartě stojí.
Specifikace WAI-ARIA určuje u každé role, odkud smí jméno vzít. Tlačítko, odkaz nebo nadpis
ho přebírají z obsahu (*Name From: contents, author*). `article` a `navigation` jen od autora
(*Name From: author*), tedy z `aria-label` nebo `aria-labelledby`. Karty v e-shopu žádný
nemají, takže jejich jméno je prázdné. Jak vybrat kartu podle obsahu, ukáže
[lekce 3](#/lekce/m05-l03/filtry-karta-ve-ktere-je).
:::

## Regulární výrazy: minimum pro lokátory

**Regulární výraz** je vzor místo konkrétního textu. Píše se mezi lomítka, bez uvozovek, za
druhé lomítko patří příznaky. Pro lokátory stačí pár znaků:

| Zápis | Význam | Příklad | Vyhoví mu |
|---|---|---|---|
| `^` | začátek textu | `/^Přidat/` | „Přidat Bug Mug do košíku“ |
| `$` | konec textu | `/košíku$/` | totéž |
| `\d` | jedna číslice | `/\d/` | „8 produktů“ |
| `+` | předchozí jednou nebo víckrát | `/\d+ produktů/` | „12 produktů“ |
| `.*` | libovolné znaky, i žádné | `/^Přidat .* do košíku$/` | všech osm tlačítek |
| `\s` | bílý znak, i nezlomitelná mezera | `/299\sKč/` | cena na kartě |
| `\D` | cokoli kromě číslice | `'2 499 Kč'.replace(/\D/g, '')` | zbyde „2499“ (`g` = všude) |
| `\` před znakem | ber ho doslova | `/\(min\. 10 znaků\)/` | „(min. 10 znaků)“ |
| `i` za lomítkem | bez ohledu na velikost písmen | `/přihlásit/i` | „Přihlásit se“ |

Bez `^` a `$` se vzor hledá kdekoli v textu, podobně jako část řetězce. S nimi musí sedět od
začátku do konce, a proto tenhle lokátor mine skrytý nadpis „Filtry produktů“:

```ts
page.getByRole('heading', { name: /^\d+ produktů$/ });  // „8 produktů“ i „2 produktů“
```

### Na co se vzor přikládá

U řetězce Playwright bílé znaky srovná v `getByRole` i `getByText`. U regulárního výrazu
záleží na metodě. `name` v `getByRole` dostane jméno už srovnané. `getByText`, `getByLabel` a
`getByPlaceholder` ve verzi 1.65 dávají vzoru text tak, jak je v DOM:

```ts
page.getByText('299 Kč');          // 1: řetězec se srovná
page.getByText(/^299 Kč$/);        // 0: v ceně je nezlomitelná mezera
page.getByText(/^299\sKč$/);       // 1
page.getByText(/^\d+ produktů$/);  // 0: kolem textu nadpisu je odsazení z HTML
```

Stejně `getByLabel(/^Souhlasím/)` na kontaktu nenajde nic, popisek v HTML začíná zalomením
řádku. `getByRole('checkbox', { name: /^Souhlasím/ })` políčko najde.

:::pozor Široký vzor je horší než řetězec
`/.*/` vyhoví všemu a `/produkt/i` u nadpisů katalogu chytí „Produkty“, „Filtry produktů“ i
nadpis s počtem. Když stačí řetězec, použij řetězec. Když píšeš vzor, ověř si, kolik prvků
našel.
:::

## getByLabel: pole formuláře

```ts
// /login.html
await page.getByLabel('Uživatelské jméno').fill('tester');
await page.getByLabel('Heslo').fill('test123');
// /products.html, vybírá se podle viditelného textu volby
await page.getByLabel('Kategorie').selectOption('Elektronika');
```

`getByLabel` najde pole podle popisku, tedy podle vazby `<label for>` a `id`, kterou popsala
[M2](#/lekce/m02-l01/formularove-prvky). Dokumentace ho doporučuje pro pole formuláře. Takové pole má zpravidla
i roli a jméno, takže stejně dobře poslouží `getByRole('textbox', { name: 'Heslo' })`. Vyber
si jeden zápis a drž se ho.

Kromě `<label>` bere `getByLabel` v úvahu i `aria-labelledby` a `aria-label`, a to u
jakéhokoli prvku. Na e-shopu z toho plynou tři věci:

- `getByLabel('Hledat', { exact: true })` nenajde nic, jméno z `aria-label` popisek přebije.
- `getByLabel('Cena')` najde dvě pole, „Cena od“ a „Cena do“.
- `getByLabel('Množství')` na detailu najde tři prvky: pole a tlačítka „Snížit množství“ a
  „Zvýšit množství“. Tady pomůže role: `getByRole('spinbutton', { name: 'Množství' })`.

## getByPlaceholder, getByText, getByAltText, getByTitle

Tyhle čtyři metody vyber podle toho, čím se prvek uživateli ukazuje. I u nich platí, že
řetězec stačí jako část textu bez ohledu na velikost písmen a `exact: true` chce celý text.

**`getByPlaceholder`** hledá podle nápovědy v prázdném poli. Podle dokumentace je pro pole,
která popisek nemají. Nápověda při psaní zmizí, popisek nenahradí.

```ts
await page.getByPlaceholder('Název produktu').fill('hub'); // tečky na konci psát nemusíš
```

**`getByText`** hledá prvek podle textu. Dokumentace ho doporučuje pro neinteraktivní obsah:
hlášky, pozdravy, potvrzení. Hodí se třeba na „Zpráva musí mít alespoň 10 znaků“ pod polem,
která žádnou roli nemá. Na tlačítka a odkazy patří `getByRole`: `getByText('Registrace')` na
domovské stránce najde dva prvky, které role rozliší na `link` a `button`.

**`getByAltText`** hledá obrázek podle atributu `alt`, například
`getByAltText('Bug Mug')`. **`getByTitle`** hledá podle atributu `title`. V e-shopu ho má
jen vložený výběr výdejního místa v pokladně.

## getByTestId

```ts
await expect(page.getByTestId('cart-count')).toHaveText('0');
```

Řetězec se s `data-testid` porovnává **přesně**: celý a včetně velikosti písmen.
`getByTestId('product')` nenajde nic, `getByTestId('product-card')` osm karet. Metoda přijme i
regulární výraz. Kdy po test id sáhnout, rozebrala [lekce 1](#/lekce/m05-l01/data-testid-dohoda-kterou-uzivatel-nevidi).

## Rozhodovací strom

```mermaid
flowchart TD
  A{"Má prvek roli a stálé přístupné jméno?"} -->|ano| R["getByRole s volbou name"]
  A -->|ne| B{"Podle čeho ho pozná uživatel?"}
  B -->|popisek pole| L["getByLabel"]
  B -->|jen nápověda v prázdném poli| P["getByPlaceholder"]
  B -->|text, na který se neklikne| T["getByText"]
  B -->|alt obrázku nebo title| AL["getByAltText nebo getByTitle"]
  B -->|podle ničeho stálého| C{"Má data-testid, nebo ho jde doplnit?"}
  C -->|ano| TI["getByTestId"]
  C -->|ne| CSS["locator s CSS a komentářem proč"]
```

Poslední větev je nouzová. CSS selektor je přijatelný, když prvek nemá roli, jméno, stálý text
ani test id a doplnit ho teď nejde, typicky u komponenty od jiného dodavatele. V e-shopu je
takový případ druh oznámení: chybu od úspěchu odlišuje jen třída `error` a znak X před textem,
role `alert` ani test id chybí.

```ts
await page.goto('/');
await page.getByRole('button', { name: 'Přidat Playwright Handbook do košíku' }).click();
// CSS jen proto, že chybu od úspěchu odlišuje jen třída error a znak X před textem,
// role alert ani test id chybí
await expect(page.locator('.toast.error')).toContainText('Pro přidání do košíku se přihlaste');
```

K takovému řádku patří komentář a prosba vývojářům o `role="alert"` nebo test id.

:::zkus
1. Otevři v UI Mode libovolný test nad katalogem a do záložky **Locator** piš lokátory
   (s UI Mode seznámila [M3](#/lekce/m03-l02/pick-locator-nad-snapshotem)).
2. U každého nejdřív odhadni, kolik prvků se zvýrazní:
   `getByRole('button', { name: 'do košíku' })`, `getByRole('heading', { level: 2 })`,
   `getByLabel('Cena')`, `getByText(/^Skladem$/)`.
3. U posledního zjisti, jak ho přepsat, aby něco našel.

:::odpoved
Popořadě 8, 2 (skrytý „Filtry produktů“ a nadpis s počtem), 2 a 0. Kolem slova „Skladem“ je v
HTML odsazení, takže vzor ukotvený přes `^` a `$` neprojde. Pomůže řetězec:
`getByText('Skladem', { exact: true })`.
:::
:::

## Cvičení: filtry katalogu

Product owner hlásí, že hledání nefunguje, když zákazník napíše název malými písmeny. V
`cviceni/m05/02-formulare-lokatory.spec.ts` napiš tři testy filtrů: hledání malými písmeny,
kombinaci kategorie a ceny a hledání bez výsledku. Mini test casy jsou v hlavičce souboru.

Jak začít:

1. Zjisti roli a skutečné přístupné jméno pole hledání, ne popisek nad ním.
2. Karty produktů mají roli `article`, jejich názvy jsou nadpisy.
3. Výsledky se načítají ze serveru až po chvíli. `toHaveCount` a `toBeVisible` na ně počkají
   (jak čekají, vysvětlí [M6](#/lekce/m06-l02/jak-funguje-auto-retry)).
4. Spusť testy zdravé a potom s bugem. S ním musí aspoň jeden spadnout.

```powershell
npx playwright test cviceni/m05/02-formulare-lokatory.spec.ts

$env:ESHOP_BUG="vyhledavani-velikost-pismen"
npx playwright test cviceni/m05/02-formulare-lokatory.spec.ts
Remove-Item Env:ESHOP_BUG
```

{{cviceni m05-c02}}

:::omyly
- **Překlep v roli u spuštěného testu.** `npx playwright test` typy nekontroluje, takže
  `getByRole('buton')` jen nic nenajde a akce skončí na `Test timeout`. Červené podtržení ve
  VS Code neignoruj.
- **`exact: true` a hvězdička.** Pole kontaktu se jmenuje „Jméno *“, takže
  `getByLabel('Jméno', { exact: true })` nenajde nic. Napiš celé jméno, nebo `exact` vynech.
- **Závorky a tečky v regulárním výrazu.** `/^Napište vaši zprávu (min. 10 znaků)$/` nenajde
  pole zprávy: závorky tvoří skupinu, doslova se nehledají. Napiš `\(`, `\)` a `\.`, nebo
  použij řetězec.
- **`getByText` na ovládací prvek.** Kliknutí na `getByText('Registrace')` skončí hláškou
  `strict mode violation: getByText('Registrace') resolved to 2 elements`. Za ní stojí u
  každé shody po slově `aka` návrh jednoznačného lokátoru.
- **Volba seznamu podle `value`.** `selectOption('price-asc')` projde, ale váže test na
  atribut, který uživatel nevidí. `selectOption('Cena: nejnižší')` popisuje, co vybírá člověk.
:::

:::shrnuti
- `name` jako řetězec: **část** jména, bez ohledu na velikost písmen, s ohledem na diakritiku.
- `exact: true` znamená celé jméno. Regulární výraz je vzor a `exact` u něj neplatí.
- Část textu umí **falešně projít**: „Hledat“ ve „Vyhledat produkt“, „Produkty“ v
  „Doporučené produkty“.
- Stav (`checked`, `expanded`) raději ověř asercí než lokátorem.
- V `getByText` a `getByLabel` regulární výraz vidí text s odsazením a nezlomitelnými mezerami.
- Ostatní `getBy…` voli podle druhu prvku, pak `getByTestId` a CSS jako poslední možnost.
:::

:::zdroje
- [Playwright: Locators](https://playwright.dev/docs/locators) a
  [Other locators](https://playwright.dev/docs/other-locators)
  – kdy který lokátor použít, bílé znaky, test id a CSS (stav k prosinci 2026).
- [Playwright: getByRole](https://playwright.dev/docs/api/class-page#page-get-by-role),
  [getByLabel](https://playwright.dev/docs/api/class-page#page-get-by-label),
  [getByText](https://playwright.dev/docs/api/class-page#page-get-by-text) a
  [getByTestId](https://playwright.dev/docs/api/class-page#page-get-by-test-id)
  – volby a pravidla porovnávání (stav k prosinci 2026).
- [injectedScript.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/injected/src/injectedScript.ts)
  a
  [roleSelectorEngine.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/injected/src/roleSelectorEngine.ts)
  ve verzi 1.65.2 – na jaký text se přikládá regulární výraz (stav k prosinci 2026).
- [MDN: Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
  – zápis vzoru, zvláštní znaky a příznaky (stav k prosinci 2026).
- [W3C: WAI-ARIA 1.2, role article](https://www.w3.org/TR/wai-aria-1.2/#article)
  – odkud smí role vzít jméno (stav k prosinci 2026).
:::
