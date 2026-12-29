---
id: m04-l01
nazev: "Jak program běží: hodnoty, typy, proměnné"
cas: 60
cil: |
  Po této lekci:
  - popíšeš, jak se program vykonává a čím se TypeScript liší od JavaScriptu,
  - víš, kdo typy kontroluje (VS Code a `tsc`) a kdo je při spuštění jen odstraní (Playwright a Node.js),
  - rozlišíš hodnoty typů `string`, `number`, `boolean`, `undefined` a `null`, spočítáš s nimi výsledek a porovnáš je přes `===`,
  - vybereš mezi `const` a `let` a přečteš jednoduchou typovou chybu,
  - vyzkoušíš si kód na hřišti a v testu, který nepotřebuje prohlížeč.
pojmy:
  - pojem: Proměnná
    anglicky: variable
    vysvetleni: |
      Jméno pro hodnotu. `const` = jméno, kterému nejde přiřadit jinou hodnotu (výchozí volba),
      `let` = jméno, kterému lze přiřadit novou. `var` je starší způsob, v novém kódu se
      nepoužívá.
  - pojem: Datový typ
    anglicky: data type
    vysvetleni: |
      Druh hodnoty, který určuje, co s ní jde dělat. Základní typy: `string` (text),
      `number` (číslo), `boolean` (`true`/`false`), `undefined` (hodnota chybí), `null`
      (záměrně „nic“). Za běhu ho prozradí `typeof hodnota`.
  - pojem: TypeScript
    vysvetleni: |
      JavaScript rozšířený o zápis typů (`const cena: number = 299`). Typy slouží ke
      kontrole **před** spuštěním. Při spuštění se odstraní a běží obyčejný JavaScript.
  - pojem: Typová kontrola
    anglicky: type checking
    vysvetleni: |
      Kontrola kódu bez jeho spuštění: sedí typy hodnot k tomu, jak se používají? Dělá ji
      VS Code (červené podtržení) a příkaz `npx tsc --noEmit -p .`. Playwright ani Node.js
      typy při spuštění **nekontrolují**.
  - pojem: Template literal
    anglicky: template literal
    vysvetleni: |
      Text ve zpětných apostrofech, do kterého lze vložit hodnotu přes `${...}`:
      `` `Ahoj, ${jmeno}!` ``. V obyčejných apostrofech `'…'` se `${...}` nevyhodnotí.
kviz:
  - otazka: |
      Test přečte cenu ze stránky do proměnné `const cenaText = '599'` a potom počítá
      `cenaText + 99`. Co vyjde?
    moznosti:
      - text: "Číslo `698`."
        proc: |
          To by platilo pro číslo `599`. Tady je ale `'599'` v apostrofech, tedy text, a `+`
          s textem neznamená sčítání.
      - text: "Text `'59999'`."
        spravne: true
        proc: |
          Ano. Když je jedna strana `+` text, JavaScript převede na text i druhou a obě
          spojí. Před počítáním je potřeba `Number(cenaText)`.
      - text: Test tady spadne, protože text a číslo nejde sčítat.
        proc: |
          JavaScript chybu nevyhodí, hodnoty potichu spojí. Proto je ta past zrádná: test
          běží dál a selže až na nesmyslné hodnotě (`Received: "59999"`).
      - text: "Hodnota `NaN`, protože text není číslo."
        proc: |
          `NaN` vzniká, když se nepovede převod nebo aritmetika, třeba `Number('599 Kč')`.
          U `+` s textem se nepočítá, ale spojuje.
  - otazka: |
      V testu je řádek `const limit: number = 'tisíc';` a VS Code ho podtrhává červeně. Co
      se stane, když test spustíš přes `npx playwright test`?
    moznosti:
      - text: Playwright test nespustí a vypíše seznam typových chyb, které je třeba opravit.
        proc: |
          Ne. Playwright převede TypeScript na JavaScript a typy nekontroluje. Seznam
          typových chyb vypíše `tsc`.
      - text: Test se spustí. Jestli projde, záleží na tom, jak se `limit` dál použije.
        spravne: true
        proc: |
          Ano. Typ je popis pro kontrolu před spuštěním. Za běhu je v `limit` text `'tisíc'`
          a program se k němu chová jako k textu.
      - text: Test spadne na tomto řádku s hláškou „Type 'string' is not assignable to type 'number'“.
        proc: |
          Tuhle hlášku ukáže VS Code a `tsc`, ne běh testu. Za běhu už typy neexistují.
      - text: Test se spustí a `limit` bude číslo, protože anotace `number` hodnotu převede.
        proc: |
          Ne. Anotace nic nepřevádí a na chování programu nemá vliv. Převod se píše
          výslovně, například `Number(...)`.
  - otazka: |
      Po přihlášení ukazuje e-shop „Ahoj, Test Analytik!“. Test má
      `const jmeno = 'Test Analytik'` a hledá `page.getByText('Ahoj, ${jmeno}!')`. Pozdrav
      nenajde. V čem je chyba?
    moznosti:
      - text: Metoda `getByText` přijme jen text napsaný přímo v závorce, ne proměnnou.
        proc: |
          Proměnná nevadí, `getByText` dostane obyčejný text. Jde o to, jaký text to je.
      - text: V apostrofech se `${jmeno}` nevyhodnotí, hledá se doslova „Ahoj, ${jmeno}!“.
        spravne: true
        proc: |
          Ano. Hodnoty se vkládají jen do textu ve zpětných apostrofech:
          `` `Ahoj, ${jmeno}!` ``.
      - text: Proměnná založená přes `const` se nedá vložit dovnitř jiného textu.
        proc: |
          `const` zakazuje jen nové přiřazení. Číst hodnotu a vkládat ji lze.
      - text: Čárku a vykřičník je v hledaném textu potřeba zapsat se zpětným lomítkem.
        proc: |
          Ne. Zpětné lomítko se píše před znak, který by jinak text ukončil, například
          apostrof uvnitř `'…'`. Čárka ani vykřičník to nejsou.
  - otazka: |
      V testu stojí `await expect(page).toHaveTitle(/QA E-Shop/)`, ověření stránky známé
      z [M3](#/lekce/m03-l03/aserce-expect). Dnešní test bez prohlížeče má `expect(celkem).toBe(897)`.
      Co tato dvě ověření odlišuje?
    moznosti:
      - text: Ničím podstatným, obě porovnávají dvě hodnoty a obě potřebují `await`.
        proc: |
          `toBe` porovnává číslo, které už je v paměti. Na nic nečeká, a proto `await`
          nepotřebuje. Proč, vysvětlí [lekce 04](#/lekce/m04-l04/kam-await-patri).
      - text: První se ptá prohlížeče opakovaně, druhé porovná hodnoty jen jednou.
        spravne: true
        proc: |
          Ano. První zkouší titulek znovu a znovu, až odpovídá vzoru mezi lomítky nebo vyprší
          čas, a potřebuje `await`. Druhé je jedno porovnání hodnot. Podrobně to rozebírá
          [M6](#/lekce/m06-l02/dve-rodiny-aserci).
      - text: Druhé umí porovnávat jen čísla, pro texty je potřeba první způsob zápisu.
        proc: |
          `toBe` porovná i texty a boolean hodnoty. Rozdíl je v tom, odkud hodnota je a
          jestli se na ni čeká.
      - text: První kontroluje typ hodnoty, druhé kontroluje jen její obsah na stránce.
        proc: |
          Ani jedno nekontroluje typy v TypeScriptu. První zjišťuje stav stránky, druhé
          porovnává hodnoty, které test už má.
  - otazka: Které z těchto zápisů VS Code podtrhne jako chybu? (vyber všechny)
    vice: true
    moznosti:
      - text: "`let pocet = 1; pocet = 'tři';`"
        spravne: true
        proc: |
          Ano. Z `= 1` TypeScript odvodil typ `number` a text do proměnné nepatří:
          *Type 'string' is not assignable to type 'number'.*
      - text: "`const kusy = 1; kusy = 2;`"
        spravne: true
        proc: |
          Ano: *Cannot assign to 'kusy' because it is a constant.* Tahle chyba shodí i běh,
          protože nové přiřazení do `const` zakazuje samotný JavaScript.
      - text: "`const cena = '599'; const stejna = cena === 599;`"
        spravne: true
        proc: |
          Ano: *This comparison appears to be unintentional because the types 'string' and
          'number' have no overlap.* Text se číslu přísně nikdy nerovná.
      - text: "`let mena = 'Kč'; mena = 'EUR';`"
        proc: |
          Je v pořádku. `mena` je `let` a nová hodnota má stejný typ, `string`.
  - otazka: |
      API má podle specifikace vracet cenu jako číslo. Po chybě v serveru vrací text
      `'599'`. Test ověřuje `expect(cena == 599).toBe(true)`. Jak dopadne?
    moznosti:
      - text: Selže, protože text a číslo mají různé typy, a tak se chyba odhalí.
        proc: |
          Tak by se choval `===`. Operátor `==` před porovnáním typy převádí.
      - text: Projde, protože `==` převede text na číslo, a chyba zůstane skrytá.
        spravne: true
        proc: |
          Ano. `'599' == 599` je `true`. Přesný typ by ohlídalo `===`, nebo přímo
          `expect(cena).toBe(599)`.
      - text: Test se nespustí, protože Playwright odmítne porovnat text s číslem.
        proc: |
          Playwright typy nekontroluje a v JavaScriptu je takové porovnání platné.
      - text: Skončí chybou za běhu, protože `==` nejde použít na různé typy hodnot.
        proc: |
          Jde, a právě to je potíž: `==` si různé typy upraví a žádnou chybu neohlásí.
cviceni:
  - id: m04-c01
    nazev: Hodnoty, typy a proměnné
    soubor: cviceni/m04/01-hodnoty.spec.ts
    reseni: reseni/m04/01-hodnoty.spec.ts
---

{{grafika m04-l01-kresba | Hranol kulatým otvorem neprojde. Když do proměnné typu `number` přiřadíš text, TypeScript tě na chybu upozorní ještě před spuštěním.}}

Testy z [M3](#/lekce/m03-l03) umíš přečíst a upravit. M4 vysvětluje, proč se píšou zrovna
takhle. Začíná se u základů: jak počítač vykonává program, co jsou hodnoty a typy a k čemu je
TypeScript. Většinou bez prohlížeče, jen s hodnotami v paměti.

:::proc
Test v Playwrightu je program. Dokud z něj poznáš jen tvar, dá se opisovat a upravovat podle
vzoru, ale po prvním `Received: "59999"` nebo `Assignment to constant variable.` je potřeba
vědět, co se děje uvnitř.

M4 jde po kouscích k zápisu `test('…', async ({ page }) => { await … })`. Dnes hodnoty, typy a
proměnné, potom objekty a pole ([lekce 02](#/lekce/m04-l02)), funkce
([lekce 03](#/lekce/m04-l03)) a čekání na prohlížeč ([lekce 04](#/lekce/m04-l04)). Typovou
kontrolu pak využiješ v celém kurzu: hlídá například i překlep v roli, `getByRole('buton')`
podtrhne ještě před spuštěním.
:::

:::tester
- **Program jako test case.** Kroky jdou shora dolů. Když některý selže, další se neprovedou.
- **Proměnná jako parametr testovacích dat.** V test casu stojí „Uživatel: `tester`“ a v krocích
  „zadej uživatele“. Proměnná je pojmenovaná hodnota, na kterou se odkazuje jménem.
- **Typ jako validace pole.** Pole „Množství“ přijme jen číslo. Typ říká, jaké hodnoty kam patří.
- **Typová kontrola jako review test casu před provedením.** Nic se nespouští, jen se čte a hledají
  se rozpory. Jak se chová aplikace, ukáže až běh.
:::

## Co je program

Program je posloupnost **instrukcí** (*statements*), které se vykonají shora dolů. Instrukce
pracují s **hodnotami**: čísly, texty, odpověďmi ano/ne. Kus kódu, ze kterého vyjde hodnota, je
**výraz** (*expression*): `299 * 3` je výraz s hodnotou `897`.

```ts
const cenaZaKus = 299;                 // instrukce: pojmenuj hodnotu 299
const pocetKusu = 3;
const celkem = cenaZaKus * pocetKusu;  // nejdřív se vyhodnotí výraz vpravo, pak se pojmenuje
console.log(celkem);                   // vypíše 897
```

Na pořadí záleží stejně jako v test casu. Kdyby řádek s `celkem` stál nad řádkem s `pocetKusu`,
program skončí hláškou `ReferenceError: Cannot access 'pocetKusu' before initialization`: jméno
je v tu chvíli ještě bez hodnoty.

Zápis má také svá pravidla (**syntaxi**). Chybějící závorka nebo špatná uvozovka znamená, že se
soubor nespustí vůbec, ani jeho správné řádky. Chyba za běhu naopak nastane až na konkrétním
řádku a všechno před ním proběhne.

## JavaScript a TypeScript

**JavaScript** je jazyk, který běží ve webových stránkách a díky Node.js
(ten popsala [M1 · Nástroje](#/lekce/m01-l01/node-js-javascript-mimo-prohlizec)) i mimo prohlížeč. Je **dynamicky typovaný**: v jedné
proměnné může být chvíli číslo a chvíli text a jazyk to dovolí. Rozpor se ukáže až za běhu,
a někdy jen jako podivný výsledek.

**TypeScript** je JavaScript, do kterého jde navíc zapsat **typy**: tahle proměnná je číslo, tahle
hodnota je text. Díky nim umí nástroj kód **zkontrolovat před spuštěním**. Podobá se to kontrole
pravopisu: chybu podtrhne, ale dokument jde vytisknout i s ní.

Rozhodující je, kdo typy kontroluje a kdo ne:

```mermaid
flowchart TD
  F["Soubor .ts"] --> K["VS Code a tsc<br/>kontrolují typy,<br/>test nespouštějí"]
  F --> S["Playwright a Node.js<br/>typy nekontrolují<br/>a odstraní je"]
  S --> J["Běží obyčejný JavaScript"]
```

- **VS Code** kontroluje kód průběžně, jak ho píšeš, a chyby podtrhává.
- **`npx tsc --noEmit -p .`** zkontroluje najednou celý projekt. `tsc` je překladač TypeScriptu,
  `--noEmit` znamená „jen zkontroluj, nic nevytvářej“ a `-p .` „podle `tsconfig.json` v této
  složce“.
- **Playwright** si testy sám převede na JavaScript a spustí je. Typy nekontroluje, takže test
  s typovou chybou poběží.
- **Node.js** umí soubor `.ts` spustit přímo (`node soubor.ts`). Typy z něj jen vymaže
  (*type stripping*) a nic neověřuje. V řadě 24 je to zapnuté samo, od verze 24.3 bez varování
  o experimentální funkci a od 24.12 je označené za stabilní. V řadě 22 to funguje od 22.18
  (stav k prosinci 2026). Svou verzi zjistíš příkazem `node --version`.

:::pozor Zelený test neznamená správné typy
Typová chyba je předpověď: tady se za běhu nejspíš stane něco jiného, než autor zamýšlel. Test
s ní může projít, protože zrovna na tom místě nic neověřuje. Ber ji jako nález z review a zjisti,
odkud je.
:::

:::kapota Co Node.js z TypeScriptu neumí
Vymazat jde jen zápis, po jehož odstranění zbude platný JavaScript. Některé konstrukce
TypeScriptu ale musí něco vytvořit, typicky `enum` (výčet pojmenovaných hodnot). Na nich Node.js
skončí chybou `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. Soubor `tsconfig.json` Node.js nečte vůbec.
Na testy se to nevztahuje: ty převádí Playwright, ne samotné odstraňování typů v Node.js.
:::

## Hřiště a `console.log`

`console.log(hodnota)` vypíše hodnotu do terminálu. Je to nejrychlejší pohled dovnitř programu,
funguje i uvnitř testu.

Na zkoušení je v projektu **hřiště** `kurzy/playwright/cviceni/m04/hriste.ts`. Není to test, je to
obyčejný program s komentovanými ukázkami ke lekcím M4. Z kořene projektu:

```powershell
node kurzy/playwright/cviceni/m04/hriste.ts
```

Začátek výpisu:

```text
=== Lekce 01: hodnoty a typy ===
tester string
3 number
897 boolean
Ahoj, tester! Košík: 3 ks za 897 Kč
'5' == 5  -> true
'5' === 5 -> false
'599' + 99 -> 59999
```

Pozor na cestu. Příkaz `npx playwright test cviceni/m04` bere argument jako filtr, takže stačí
její část. `node` potřebuje cestu k souboru celou.

## Hodnoty a jejich typy

| Typ | Co to je | Příklady | Kdy ho potkáš |
|---|---|---|---|
| `string` | text | `'Bug Mug'`, `"Přihlásit se"` | nadpisy, popisky, všechno přečtené ze stránky |
| `number` | číslo | `299`, `0.5`, `-1` | ceny a počty; celá i desetinná čísla jsou jeden typ |
| `boolean` | pravda nebo nepravda | `true`, `false` | výsledek porovnání |
| `undefined` | hodnota chybí | `undefined` | proměnná bez přiřazení, hledání, které nic nenašlo |
| `null` | záměrně „nic“ | `null` | když má být výslovně řečeno, že hodnota není |

Typ hodnoty za běhu prozradí `typeof`: `typeof 299` je `'number'`, `typeof '299'` je `'string'`.
Jedna zvláštnost jazyka: `typeof null` vrací `'object'`, na `null` se proto ptej přímo
(`hodnota === null`).

Rozdíl mezi `299` a `'299'` vypadá drobně, ale pro program je zásadní. Text na stránce je vždy
`string`, i když v něm jsou jen číslice.

:::kapota Proč 0.1 + 0.2 není 0.3
`number` je desetinné číslo ve dvojkové soustavě s 64 bity (formát IEEE 754). Některá desítková
čísla v něm nejdou zapsat přesně, podobně jako 1/3 nejde přesně zapsat desetinným číslem. Proto
`0.1 + 0.2` vyjde `0.30000000000000004`. Celá čísla běžné velikosti, třeba ceny v korunách,
jsou uložená přesně.
:::

### Operátory

- **Aritmetika:** `+`, `-`, `*`, `/` a `%` (zbytek po dělení).
- **Porovnání:** `<`, `>`, `<=`, `>=`, `===` (rovná se) a `!==` (nerovná se). Výsledkem je
  `boolean`.
- **Logické:** `&&` (a zároveň), `||` (nebo), `!` (negace). Hodí se v podmínkách,
  které probírá [lekce 03](#/lekce/m04-l03/podminky-if-a-else).

`+` má dva významy: čísla sečte, ale když je jedna strana text, **spojí** je. `'599' + 99` je
`'59999'`. Na číslo převádí text `Number(...)`: `Number('599')` je `599`. Když text číslo není,
třeba `Number('599 Kč')`, vyjde `NaN` (*Not a Number*), zvláštní hodnota typu `number` pro
nepovedený výpočet. Jak z ceny na stránce získat číslo, ukáže [M5](#/lekce/m05-l03/2-preved-texty-na-cisla).

### Template literal: text s hodnotami

Text ve **zpětných apostrofech** umí vložit hodnotu přes `${...}`. Na české klávesnici se zpětný
apostrof píše <kbd>AltGr</kbd>+<kbd>ý</kbd> a potom mezerník (jde o takzvanou mrtvou klávesu, která
na další stisk čeká), na anglické je to klávesa vlevo od jedničky.

```ts
const jmeno = 'Test Analytik';
const pozdrav = `Ahoj, ${jmeno}!`;       // 'Ahoj, Test Analytik!'
const souhrn = `Celkem: ${299 * 3} Kč`;  // v ${} může být jakýkoli výraz
const chyba = 'Ahoj, ${jmeno}!';         // doslova dolar a závorky, nic se nevloží
```

V testech se tak skládají texty, které závisí na datech: `` page.getByText(`Ahoj, ${jmeno}!`) ``.

### Proč `===` a ne `==`

JavaScript má dvě porovnání. `==` před porovnáním **převádí typy** podle vlastních pravidel,
`===` nepřevádí nic: různé typy znamenají `false`.

```ts
'5' == 5           // true, text se převedl na číslo
'5' === 5          // false, text není číslo
null == undefined  // true
null === undefined // false
```

V testu je převod nebezpečný: ověření projde, i když aplikace vrací text místo čísla. Proto piš
`===` a `!==`. TypeScript pomáhá i tady: když porovnáš hodnotu typu `string` s číslem, ohlásí
*This comparison appears to be unintentional because the types 'string' and 'number' have no
overlap.*

## Proměnné: `const` a `let`

```ts
const uzivatel = 'tester';  // tomuhle jménu už nepůjde přiřadit nic jiného
let pocetVKosiku = 0;       // tady se hodnota bude měnit
pocetVKosiku = pocetVKosiku + 1;
```

- **`const`** je výchozí volba. Kdo čte kód, ví, že jméno bude ukazovat pořád na totéž, a má o jednu
  věc méně k hlídání.
- **`let`** jen tam, kde se hodnota opravdu mění: počítadlo, průběžný součet.
- **`var`** je starší zápis. Jeho proměnná platí v celé funkci, a to už od jejího začátku, což vede
  k těžko hledaným chybám. V novém kódu se nepoužívá. Návod, který ho používá, je nejspíš starý.

Nové přiřazení do `const` je chyba dvojí: VS Code ji podtrhne (*Cannot assign to '…' because it
is a constant.*) a při běhu skončí řádek hláškou `TypeError: Assignment to constant variable.`
`const` ale nezamyká obsah objektu nebo pole, jak ukáže [lekce 02](#/lekce/m04-l02/objekty).

**Názvy proměnných** začínají malým písmenem a další slova velkým (*camelCase*):
`pocetVKosiku`. Na velikosti písmen záleží, `cena` a `Cena` jsou dvě jména. Kurz používá české
názvy bez diakritiky, v práci bývají anglické.

## Anotace typu a inference

Typ jde napsat za dvojtečku (**anotace**), nebo ho TypeScript odvodí sám z hodnoty
(**inference**):

```ts
const cena: number = 299;  // anotace: typ je napsaný
const pocet = 3;           // inference: typ plyne z hodnoty

let mena = 'Kč';           // odvozeno: string
mena = 99;                 // chyba: Type 'number' is not assignable to type 'string'.
```

U proměnných s hodnotou se anotace obvykle nepíše, byla by jen navíc. Potřebná bývá u **parametrů
funkcí** (ty rozebere [lekce 03](#/lekce/m04-l03/parametry-typy-vychozi-a-volitelne)) a u proměnné, která hodnotu dostane až později:
`let velikost: string | undefined;`, kde svislítko znamená „nebo“.

Když ve VS Code najedeš myší na jméno proměnné, ukáže se její typ. Je to nejrychlejší způsob, jak
zjistit, s čím kód pracuje, a v [lekci 04](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi) pomůže najít zapomenutý `await`.

:::kapota Proč VS Code ukazuje typ `"Bug Mug"` místo `string`
Po najetí na `const nazev = 'Bug Mug'` se objeví `const nazev: "Bug Mug"`. Hodnota `const` se
nezmění, takže její typ je přesně tahle jedna hodnota (*literal type*). U `let nazev = 'Bug Mug'`
je typ `string`, protože později tam může být jiný text. Ze stejného principu vychází kontrola
role u `getByRole`: parametr nepřijme libovolný text, jen jeden z vyjmenovaných.
:::

### Jak číst typovou chybu

Na podtržené místo najeď myší, nebo otevři panel **Problems**
(<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Příkaz `tsc` vypíše totéž do terminálu:

```text
kurzy/playwright/cviceni/m04/hriste.ts(86,3): error TS2322: Type 'string' is not assignable to type 'number'.
```

Zleva: soubor, v závorce řádek a sloupec, kód chyby a sdělení. To se čte jako věta: *hodnotu typu
`string` nelze přiřadit tam, kde se čeká `number`.* První typ je to, **co dáváš**, druhý to, **co
se čeká**. Další časté hlášky probere [lekce 05](#/lekce/m04-l05/katalog-hlasek-zacatecnika).

:::zkus Typová chyba, která nezabrání běhu
1. Spusť hřiště a najdi řádek `po pokusu:`.
2. V souboru smaž `//` před `pocetKusu = 'tři';` a ulož. Podtrhl VS Code ten řádek?
3. Spusť hřiště znovu. Proběhne? Co vypíše `po pokusu:`?
4. Zkontroluj typy: `npx tsc --noEmit -p . | Select-String hriste`
5. Vrať `//` zpátky.

:::odpoved
Hřiště proběhne celé a vypíše `po pokusu: tři string`. Node.js anotace vymazal a do proměnné
klidně uložil text. Chybu ukáže jen VS Code a `tsc`.

`Select-String hriste` z výpisu `tsc` vybere řádky tohoto souboru. Bez filtru uvidíš i chyby
z nedodělaných cvičení, která je mají záměrně v zadání.
:::
:::

## Testy bez prohlížeče

Cvičení v M4 jsou hlavně testy Playwrightu, které s prohlížečem nepracují:

```ts
import { test, expect } from '@playwright/test';

test('cena košíku', () => {
  const celkem = 299 * 3;
  expect(celkem).toBe(897);
});
```

Proti testům z M3 chybí v hlavičce `async` a `{ page }`. Playwright připravuje jen to, o co si test
řekne, a tenhle si o stránku neříká, takže se prohlížeč nespustí. Co ty dva zápisy znamenají,
vysvětlí lekce [03](#/lekce/m04-l03/test-nazev-async-page-po-castech) a [04](#/lekce/m04-l04/await-a-async). Zatím ber
`test('název', () => { … })` jako hotový rámeček.

`expect(hodnota).toBe(ocekavana)` je **obyčejná aserce**: jednou porovná hodnoty, které už jsou
v paměti. Když nesedí, hláška má tvar známý z [M1](#/lekce/m01-l04/cerveny-test-jak-ho-cist). Takhle dopadne
`const pocet = '2'; expect(pocet).toBe(2);`:

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: "2"
```

Hodnoty vypadají stejně, liší se uvozovkami: čekalo se číslo, přišel text. Uvozovky v Expected
a Received prozrazují **typ**, dívej se na ně jako první.

{{cviceni m04-c01}}

Kostra má čtyři testy a v nich místa `TODO`. Piš **výrazy** z připravených proměnných, ne hotové
výsledky: `celkem` má vzniknout z ceny a počtu kusů, ne jako `897`. Začni spuštěním, na začátku
jsou všechny čtyři testy červené, a jeden z nich skončí na `TypeError` ještě před prvním
ověřením.

```powershell
npx playwright test cviceni/m04/01-hodnoty.spec.ts
```

Opravuj po jednom testu. Až budou všechny zelené, klikni na kartě cvičení na **Ověřit**.

:::omyly
- **`Received: "59999"` místo čísla.** Sčítá se text s číslem. Převeď text přes `Number(...)`.
- **`TypeError: Assignment to constant variable.`** Nová hodnota pro `const`. Pokud se má opravdu
  měnit, patří tam `let`.
- **Ve výsledku je doslova `${jmeno}`.** Text je v `'…'` místo ve zpětných apostrofech.
- **`Cannot find name 'Cena'. Did you mean 'cena'?`** Jiná velikost písmen. Při běhu totéž vypadá
  jako `ReferenceError: Cena is not defined`.
- **`SyntaxError: … Unexpected character '„'.`** a pod tím `Error: No tests found.` V kódu jsou
  typografické uvozovky, typicky po kopírování z Wordu nebo e-mailu. Platí jen `'`, `"` a `` ` ``.
- **`Error: Cannot find module '…hriste.ts'`.** Příkaz `node` dostal neúplnou cestu. Z kořene
  projektu začíná `kurzy/playwright/`.
- **`==` místo `===`.** Při běhu nic neohlásí, ale může dát `true` tam, kde má být `false`.
:::

:::shrnuti
- Program běží **shora dolů**. Chyba v syntaxi zastaví celý soubor, chyba za běhu vše od svého
  řádku dál.
- **TypeScript = JavaScript + typy.** Kontroluje je VS Code a `npx tsc --noEmit -p .`. Playwright
  a Node.js je nekontrolují.
- Základní typy: `string`, `number`, `boolean`, `undefined`, `null`. Text ze stránky je `string`.
- `'599' + 99` je `'59999'`, převod na číslo dělá `Number(...)`.
- Hodnoty do textu vkládá `` `…${...}…` `` ve zpětných apostrofech.
- Porovnávej přes `===` a `!==`.
- `const` jako výchozí, `let` pro měněné hodnoty, `var` vůbec.
- Typovou chybu čti jako „co dávám“ a „co se čeká“.
:::

:::zdroje
- TypeScript Handbook: [The Basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)
  a [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html); dokumentace
  [tsc CLI Options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) – kontrola
  před spuštěním, `tsc`, přepínače `--noEmit` a `-p`, odstranění anotací, inference a literal types
  (stav k prosinci 2026).
- Node.js: Modules: TypeScript pro [řadu 24](https://nodejs.org/docs/latest-v24.x/api/typescript.html)
  a [řadu 22](https://nodejs.org/docs/latest-v22.x/api/typescript.html) – type stripping, od které
  verze funguje, co neumí (stav k prosinci 2026).
- Playwright: [TypeScript](https://playwright.dev/docs/test-typescript) a
  [Fixtures](https://playwright.dev/docs/test-fixtures) – převod testů na JavaScript bez typové
  kontroly a příprava jen toho, co test potřebuje (stav k prosinci 2026).
- MDN: [Data structures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures),
  [Strict equality](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality),
  [Addition](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition),
  [Template literals](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals),
  [const](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const) a
  [var](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var) – typy
  hodnot, porovnání, spojování textů a proměnné (stav k prosinci 2026).
- Visual Studio Code: [TypeScript](https://code.visualstudio.com/docs/languages/typescript) – typ po
  najetí myší, podtržení chyb a panel Problems (stav k prosinci 2026).
:::
