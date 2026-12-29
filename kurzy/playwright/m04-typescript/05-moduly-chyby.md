---
id: m04-l05
nazev: Moduly, importy a čtení chyb
cas: 70
cil: |
  Po této lekci:
  - víš, proč se kód dělí do souborů, a umíš exportovat a importovat funkce, data a typy,
  - rozlišíš import vlastního souboru (relativní cesta) od importu balíčku,
  - víš, kdo a kdy ohlásí syntaktickou, typovou a běhovou chybu,
  - přečteš výstup typové kontroly celého projektu (`npx tsc --noEmit -p .`),
  - ve stack trace najdeš svůj soubor a řádek a poznáš nejčastější hlášky začátečníka.
pojmy:
  - pojem: Modul
    anglicky: module
    vysvetleni: |
      Soubor s `import` nebo `export`. Má vlastní scope: co v něm vznikne, je vidět jen
      uvnitř, dokud to neexportuješ.
  - pojem: Import / export
    vysvetleni: |
      `export` zpřístupní funkci, konstantu nebo typ jiným souborům a `import` si je vezme.
      Cesta začínající `./` nebo `../` míří na vlastní soubor, název bez tečky na začátku
      na balíček v `node_modules`.
  - pojem: Stack trace
    anglicky: stack trace
    vysvetleni: |
      Řádky `at …` pod chybovou hláškou: řetěz volání od místa, kde chyba vznikla (nahoře),
      po místo, odkud se tam program dostal (dole). Každý ukazuje soubor, řádek a sloupec.
  - pojem: Typová chyba vs. běhová chyba
    anglicky: type error vs. runtime error
    vysvetleni: |
      **Typovou chybu** najde typová kontrola bez spuštění, běh testu ji nezastaví.
      **Běhová chyba** (výjimka) nastane až při vykonávání kódu a test na tom řádku skončí.
kviz:
  - otazka: |
      V `pomocnici.ts` stojí `function cenaSDopravou(…) { … }` bez `export`. Test má
      `import { cenaSDopravou } from './pomocnici'` a funkci volá. Jak dopadne běh testu?
    moznosti:
      - text: Soubor se vůbec nenačte s hláškou `Cannot find module './pomocnici'`.
        proc: |
          Soubor existuje a cesta je správná. `Cannot find module` znamená, že se nenašel
          soubor nebo balíček, ne jedna funkce v něm.
      - text: Test spadne na volání s hláškou, že `cenaSDopravou` není funkce.
        spravne: true
        proc: |
          Ano. Import neexportované věci dodá `undefined` a volat `undefined` nejde:
          `TypeError: (0 , _pomocnici.cenaSDopravou) is not a function`. Typová kontrola to
          řekne přesněji: *declares 'cenaSDopravou' locally, but it is not exported.*
      - text: Test projde, protože oba soubory leží vedle sebe ve stejné složce.
        proc: |
          Stejná složka nestačí. Každý modul má vlastní scope a ven pustí jen to, co
          exportuje.
      - text: "Playwright soubor odmítne s hláškou `SyntaxError: … Unexpected token`."
        proc: |
          Zápis je z hlediska gramatiky v pořádku, oba soubory se načtou. Potíž nastane až
          při volání.
  - otazka: |
      Spec v `cviceni/m04/05-moduly/` má `import { ucty } from './data'`. Test spouštíš
      z kořene projektu, kde žádný `data.ts` není. Co se stane?
    moznosti:
      - text: Import selže, protože cesta `./` se počítá od složky, kde běží terminál.
        proc: |
          Tak se počítají cesty zadané v terminálu (pravidla vysvětlila [M1](#/lekce/m01-l02/absolutni-a-relativni-cesty)). Cesta
          v importu se počítá od souboru, ve kterém import stojí.
      - text: Import projde jen po přepnutí do složky se specem příkazem `cd`.
        proc: |
          Pracovní složka terminálu na import nemá vliv. Testy se spouštějí z kořene
          projektu.
      - text: Import najde `data.ts` vedle specu, ať je terminál kdekoli v projektu.
        spravne: true
        proc: |
          Ano. `./` znamená „ve složce souboru, který importuje“. Proto se soubory najdou
          i po přesunutí celé složky.
      - text: Import se hledá v `node_modules`, protože v kořeni soubor není.
        proc: |
          V `node_modules` se hledají jen názvy, které nezačínají `./`, `../` ani `/`.
  - otazka: |
      Typová kontrola vypsala devět chyb v několika souborech. Ve tvém souboru je jako první
      *has no exported member named 'produkty'* a pod ní dvakrát *Parameter 'p' implicitly
      has an 'any' type*. Co uděláš?
    moznosti:
      - text: Ke všem parametrům `p` připíšeš typ a teprve potom budeš řešit import.
        proc: |
          Tím opravuješ následek. TypeScript nezná typ `p` jen proto, že nezná typ pole
          `produkty`.
      - text: Doplníš `export` k datům a spustíš kontrolu znovu, než budeš řešit zbytek.
        spravne: true
        proc: |
          Ano. Jedna příčina mívá víc projevů. Po opravě některé chyby zmizí a jiné se
          naopak teprve objeví.
      - text: Chyby necháš být a spustíš test, protože Playwright typy nekontroluje.
        proc: |
          Test se opravdu spustí, ale bez exportu dostane místo dat `undefined` a spadne.
      - text: Začneš od poslední chyby ve výpisu, protože ta je nejblíž místu pádu.
        proc: |
          `tsc` nic nespouští, takže žádné místo pádu nezná. Pořadí ve výpisu jde po
          souborech.
  - otazka: |
      Test spadne s tímto výpisem. Kde nejspíš opravíš příčinu?

      ```text
      Error: locator.fill: value: expected string, got undefined
          at prihlas (C:\…\cviceni\m04\pokus\pomocnici.ts:6:34)
          at C:\…\cviceni\m04\pokus\prihlaseni.spec.ts:5:3
      ```
    moznosti:
      - text: V `pomocnici.ts` na řádku 6, kde do pole místo textu přišla prázdná hodnota.
        proc: |
          Tam se chyba projevila. Funkce ale jen použila, co dostala od volajícího.
      - text: V `prihlaseni.spec.ts` na řádku 5, odkud se `prihlas` s argumenty volala.
        spravne: true
        proc: |
          Ano. Shora čteš, kde to spadlo, o řádek níž, kdo to zavolal. `undefined` místo
          hesla obvykle znamená, že volání má o argument méně.
      - text: V `node_modules`, protože metoda `locator.fill` je součástí Playwrightu.
        proc: |
          Playwright jen hlásí, že dostal nesmyslný vstup. Hodnotu mu předal tvůj kód.
      - text: Nikde, protože po opakovaném spuštění se taková chyba obvykle neobjeví.
        proc: |
          Nejde o načasování jako u chybějícího `await`. Argument chybí při každém běhu.
  - otazka: |
      Po úpravě vypíše `npx playwright test` jen `SyntaxError: … Unexpected token,
      expected "," (4:21)` a `Error: No tests found.` Co to znamená pro ostatní testy
      v tom souboru?
    moznosti:
      - text: Proběhly a prošly, selhal jen test, který obsahuje řádek 4.
        proc: |
          Ne. Se syntaktickou chybou Playwright soubor nepřečte, takže o žádném jeho testu
          neví.
      - text: Proběhly, ale do výpisu se nedostaly, protože první chyba běh ukončila.
        proc: |
          Běh testů vůbec nezačal. Hláška `No tests found` říká, že nebylo co spustit.
      - text: Neproběhl žádný z nich, protože soubor se vůbec nepodařilo načíst.
        spravne: true
        proc: |
          Ano. Čísla v závorce jsou řádek a sloupec. Skutečná chyba bývá na tom místě nebo
          před ním, typicky neuzavřená závorka.
      - text: Jsou označené jako přeskočené a spustí se po opravě toho jednoho řádku.
        proc: |
          Přeskočený test by Playwright znal a vypsal. Tady žádný test ze souboru nezná.
cviceni:
  - id: m04-c05
    nazev: Moduly, importy a čtení chyb
    soubor: cviceni/m04/05-moduly/05-moduly.spec.ts
    reseni: reseni/m04/05-moduly/05-moduly.spec.ts
---

{{grafika m04-l05-kresba | Ve stack trace najdeš místo, kde se chyba projevila. O řádek níž uvidíš, odkud přišlo volání.}}

Poslední lekce M4 spojuje dvě věci: dělení kódu do souborů a čtení chyb. Spousta chyb
začátečníka vzniká právě na hranici mezi soubory, ze špatné cesty nebo zapomenutého exportu.

:::proc
Zatím byla data, pomocné funkce i testy v jednom souboru. To přestane stačit ve chvíli, kdy
`prihlas` z [lekce 03](#/lekce/m04-l03/pomocna-funkce-ktera-ovlada-prohlizec) potřebuje i druhý soubor. Kopie by byla přesně ta
duplikace, kvůli které funkce vznikly. Na dělení do souborů stojí pozdější architektura:
[Page Object](#/lekce/m09-l02/kde-page-objecty-lezi) i [fixtures](#/lekce/m09-l03/export-vlastniho-test-z-modulu) žijí ve vlastních modulech, které
testy importují.

Čtení chyb skládá dohromady hlášky z lekcí [01](#/lekce/m04-l01) až
[04](#/lekce/m04-l04) a přidává k nim stack trace a výstup typové kontroly. V
[M8](#/lekce/m08-l01/diagnosticky-postup) na to naváže rozhodování, jestli je chyba v aplikaci, nebo v testu.
:::

:::tester
- **Modul je sdílený dokument s testovacími daty.** Test casy nemají každý vlastní kopii
  seznamu účtů, odkazují na jeden. `export` je sdílení, `import` je odkaz.
- **Chybová hláška je bug report.** Má druh chyby, popis, někdy očekávaný a skutečný výsledek
  a místo (soubor a řádek). Bug reporty píšeš, teď je budeš číst.
- **Stack trace jsou kroky k reprodukci pozpátku.** Nahoře je místo, kde se to rozbilo, pod
  ním cesta, jak se tam program dostal.
- **Typová kontrola je review, běh je exekuce.** Review najde rozpory v dokumentu, exekuce
  ukáže chování systému.
:::

## Proč dělit kód do souborů

- **Jeden zdroj.** Účty a `prihlas` potřebuje víc souborů s testy. Změní-li se přihlašovací
  formulář, opravíš jedno místo.
- **Čitelnost.** Soubor s testy říká, *co* se ověřuje. Podrobnosti *jak* jsou vedle.
- **Orientace.** Když jsou data v `data.ts` a kroky v `pomocnici.ts`, víš, kde hledat.

## `export` a `import`

Soubor, ve kterém je `import` nebo `export`, je **modul** a má vlastní scope. Pravidlo z
[lekce 03](#/lekce/m04-l03/kde-je-promenna-videt) tak platí i pro celý soubor: co v něm vytvoříš, je vidět jen
uvnitř. Ven pustíš jen to, před co napíšeš **`export`**.

```ts
// data.ts
export type Produkt = { id: number; name: string; price: number; category: string; stock: number };

export const produkty: Produkt[] = [
  { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky', stock: 100 },
];

const interniPoznamka = 'jen pro tento soubor';   // bez export: zvenku nedostupné
```

```ts
// pomocnici.ts
import { type Page } from '@playwright/test';   // typ z balíčku
import { type Produkt } from './data';          // typ z vlastního souboru

export function soucetCen(polozky: Produkt[]): number { /* ... */ }
export async function prihlas(page: Page, jmeno: string, heslo: string) { /* ... */ }
```

```ts
// 05-moduly.spec.ts
import { test, expect } from '@playwright/test';
import { produkty } from './data';
import { prihlas, soucetCen } from './pomocnici';
```

```mermaid
flowchart TD
  S["05-moduly.spec.ts"] --> D["data.ts"]
  S --> P["pomocnici.ts"]
  P --> D
  S --> B["balíček @playwright/test"]
  P --> B
```

Šipka znamená „bere si z“. Pravidla:

- Ve složených závorkách jsou **jména, která modul exportuje**. Musí sedět přesně, včetně
  velikosti písmen.
- Importy piš na začátek souboru.
- Slovo `type` říká, že jde jen o typ, jak ukázala [lekce 03](#/lekce/m04-l03/pomocna-funkce-ktera-ovlada-prohlizec). Takový import
  se při převodu na JavaScript odstraní.
- Zápis `import * as data from './data'` vezme celý modul pod jedním jménem a k exportům se
  pak přistupuje tečkou: `data.produkty`.

:::kapota `export default` a proč ho má `playwright.config.ts`
Kromě pojmenovaných exportů existuje **výchozí export**, `export default …`, nejvýš jeden na
soubor. Importuje se bez složených závorek a pod libovolným jménem. Najdeš ho v
`playwright.config.ts` (`export default defineConfig({ … })`). U vlastních dat a funkcí
zůstaň u pojmenovaných exportů: jméno je pak všude stejné a překlep v něm se ohlásí.
:::

### Cesta k vlastnímu souboru

Cesta začínající `./` nebo `../` je **relativní k souboru, ve kterém import píšeš**. Složka,
ve které zrovna stojí terminál, na to nemá vliv. Význam zápisů už vysvětlila
[M1 · Terminál](#/lekce/m01-l02/absolutni-a-relativni-cesty):

| Zápis | Význam | Příklad ze složky `cviceni/m04/05-moduly/` |
|---|---|---|
| `./` | stejná složka | `'./data'` je `data.ts` vedle specu |
| `../` | o složku výš | `'../hriste'` je `cviceni/m04/hriste.ts` |
| `../../../` | o tři složky výš | `'../../../ukazky/pages'` je složka `ukazky/pages` |

Podobný zápis `../pages/LoginPage` uvidíš v [M9](#/lekce/m09-l02/kde-page-objecty-lezi): o složku výš, potom do
`pages` pro soubor `LoginPage.ts`.

**Příponu `.ts` nepiš.** Při spuštění přes Playwright v tomto projektu projde `'./data'` i
`'./data.ts'`, ale typová kontrola druhý zápis odmítne: *error TS5097: An import path can
only end with a '.ts' extension when 'allowImportingTsExtensions' is enabled.* Jiné projekty
mívají moduly nastavené jinak, tam se řiď tím, co už v kódu je.

:::tip Import může doplnit VS Code
Začni psát jméno exportované věci, třeba `soucetCen`, a vyber ho z nabídky. VS Code přidá
řádek s importem i s cestou sám.
:::

### Import z balíčku

Název, který **nezačíná** `./`, `../` ani `/`, je **balíček**. Node.js ho hledá ve složce
`node_modules` (popsala ji [M1](#/lekce/m01-l01/node-modules-stazene-balicky)). `@playwright/test` je tedy jméno balíčku, ne cesta:
zavináč i lomítko k němu patří.

Ve složce `node_modules/@playwright/test` je jen tenká vstupní brána, která odkazuje dál na
balíček `playwright`. Tam je kód i soubory `.d.ts`, které popisují typy. Z nich VS Code ví, že
`page` má metodu `goto`. Klávesa <kbd>F12</kbd> na slově `test` v importu tě dovede k jeho
definici.

:::kapota Co se s importy děje při spuštění testu
Playwright TypeScript před spuštěním převede na JavaScript. Soubor
`kurzy/playwright/package.json` obsahuje `"type": "commonjs"`, takže se z `import` stane
starší systém modulů CommonJS s funkcí `require`. Odtud dvě věci v hláškách:

- volání importované funkce vypadá jako `(0 , _pomocnici.cenaSDopravou)`, kde `_pomocnici`
  je jméno, pod kterým převedený kód drží modul `./pomocnici`,
- u nenalezeného souboru je pod chybou `Require stack`, seznam souborů, které ho chtěly
  načíst.
:::

:::zkus Rozbij import a přečti, co se stalo
1. Vytvoř `kurzy/playwright/cviceni/m04/pokus-import.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import { soucetCen } from './05-moduly/pomocnice';

test('prázdný košík', () => {
  expect(soucetCen([])).toBe(0);
});
```

2. Spusť `npx playwright test cviceni/m04/pokus-import.spec.ts`. Kolik testů proběhlo?
3. Oprav `pomocnice` na `pomocnici` a spusť znovu.
4. Na obou místech napiš `soucetcen` a spusť potřetí. Čím se hláška liší od první?
5. Soubor smaž.

:::odpoved
Napoprvé `Error: Cannot find module './05-moduly/pomocnice'` a `Error: No tests found.`: soubor
se nenačetl, neproběhlo nic. Po opravě cesty test projde. Se `soucetcen` se soubor načte,
test se spustí a spadne na volání: `TypeError: (0 , _pomocnici.soucetcen) is not a function`.
Cesta je v pořádku, chybí jen export s tímto jménem. Typová kontrola to řekne rovnou:
*has no exported member named 'soucetcen'. Did you mean 'soucetCen'?*
:::
:::

## Tři druhy chyb

| | Syntaktická | Typová | Běhová |
|---|---|---|---|
| **Co to je** | porušená gramatika jazyka | rozpor v typech | operace selže při vykonávání |
| **Kdo ji hlásí** | VS Code, `tsc`, Playwright při načtení | VS Code, `tsc` | Playwright při běhu |
| **Zastaví test** | ano, ze souboru neproběhne žádný | ne, typy se odstraní | ano, na tom řádku |
| **Příklad** | `Unexpected token` | `is not assignable to type` | `TypeError: …` |

Běhové chybě se říká **výjimka** (*exception*): program ji vyhodí a test na tom místě skončí.
Od ní se liší **selhaná aserce** s řádky `Expected` a `Received`. Kód proběhl, jen se výsledek
neshoduje s očekáváním.

## Výstup typové kontroly

Příkaz zavedla [lekce 01](#/lekce/m04-l01/javascript-a-typescript). Zkontroluje najednou všechny soubory, které
vyjmenovává `include` v `tsconfig.json`, tedy i ty, které nemáš otevřené:

```powershell
npx tsc --noEmit -p .
```

Takhle vypadá jedna chyba z barevného výstupu a souhrn pod ním (zkráceno, soubor `sklad` je
pomocná ukázka a počty u tebe budou jiné):

```text
kurzy/playwright/cviceni/m04/pokus/sklad.spec.ts:5:22 - error TS2551: Property 'stok' does not exist on type 'Produkt'. Did you mean 'stock'?

5   expect(produkty[0].stok).toBe(100);
                       ~~~~

  kurzy/playwright/cviceni/m04/pokus/data.ts:4:3
    4   stock: number;
        ~~~~~
    'stock' is declared here.

Found 9 errors in 5 files.
```

Čti shora: **soubor:řádek:sloupec**, kód chyby (`TS2551`, dá se podle něj hledat), zpráva,
řádek kódu s vlnovkou pod místem chyby a někdy odkaz na související místo. Na konci `tsc`
vypíše počty po souborech.

Když výstup pošleš do dalšího příkazu, `tsc` píše stručně, jeden řádek na chybu. Hodí se to
k filtrování, protože rozpracovaná cvičení jiných lekcí mají chyby schválně:

```powershell
npx tsc --noEmit -p . | Select-String 05-moduly
```

Dvě pravidla:

1. **Začni první chybou ve svém souboru a kontrolu pouštěj znovu.** Jedna příčina má často
   víc projevů. Když chybí `export` u pole, TypeScript nezná typ jeho prvků a přidá další
   chyby tam, kde se s nimi pracuje. Jiné chyby se naopak objeví až po opravě.
2. **Syntaktickou chybu oprav jako první.** Dokud v projektu nějaká byla, vypsal `tsc` v
   našich bězích jen syntaktické chyby a typové zamlčel.

## Běhové chyby a stack trace

Pomocná funkce `prihlas` leží v `pomocnici.ts`, test ji volá z jiného souboru a chybí mu
heslo:

```ts
test('přihlášení testera', async ({ page }) => {
  await prihlas(page, 'tester');            // chybí třetí argument
});
```

Skutečný výpis, cesty zkrácené:

```text
Error: locator.fill: value: expected string, got undefined

   at cviceni\m04\pokus\pomocnici.ts:6

  4 |   await page.goto('/login.html');
  5 |   await page.getByLabel('Uživatelské jméno').fill(jmeno);
> 6 |   await page.getByLabel('Heslo').fill(heslo);
    |                                  ^
  7 |   await page.getByRole('button', { name: 'Přihlásit se' }).click();
  8 | }
    at prihlas (C:\…\cviceni\m04\pokus\pomocnici.ts:6:34)
    at C:\…\cviceni\m04\pokus\prihlaseni.spec.ts:5:3
```

Čti po částech:

1. **První řádek:** druh chyby a zpráva. `fill` čekal text a dostal `undefined`.
2. **Výřez kódu:** šipka `>` označuje řádek, stříška `^` místo na něm.
3. **Stack trace:** řádky `at …`. **Nahoře** je volání, ve kterém chyba vznikla, **pod ním**
   ten, kdo ho zavolal.

Najdi shora **první řádek, který ukazuje do tvého souboru** (ne do `node_modules`). Tam se
chyba projevila. Potom se podívej o řádek níž, odkud se tam program dostal a s jakými
hodnotami. Tady je projev v `pomocnici.ts:6`, příčina ve specu na řádku 5. Typová kontrola
řekne totéž bez spouštění: *error TS2554: Expected 3 arguments, but got 2.*

Ve VS Code terminálu otevřeš soubor z výpisu i s číslem řádku kliknutím na cestu s
<kbd>Ctrl</kbd>.

## Katalog hlášek začátečníka

Hlášky pocházejí z běhů na TypeScriptu 5.9 a Playwrightu 1.65. `tsc` značí typovou kontrolu,
`běh` spuštění testu.

### `Cannot find name`

```text
tsc:  error TS2304: Cannot find name 'pgae'.
běh:  ReferenceError: pgae is not defined
```

Jméno tu neexistuje: překlep, jiná velikost písmen, proměnná z jiného scope, nebo chybějící
import. Když v řádku s importem chybí `expect`, běh ohlásí `ReferenceError: expect is not
defined`.

### `is not assignable to type`

```text
tsc:  error TS2322: Type 'string' is not assignable to type 'number'.
tsc:  error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
běh:  žádná výjimka, jen špatný výsledek, třeba Received: "59999"
```

První typ je to, co dáváš, druhý to, co se čeká. Typicky jde o text ze stránky tam, kde má být
číslo (`Number(…)`), nebo o `Promise` bez `await` (proč, vysvětlila [lekce 04](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi)).

### `Cannot find module`

```text
tsc:  error TS2307: Cannot find module './dat' or its corresponding type declarations.
běh:  Error: Cannot find module './dat'
      Require stack: …
      Error: No tests found.
```

Soubor nebo balíček se nenašel. Zkontroluj překlep, počet `../` a u balíčku, jestli proběhl
`npm install`. Bez `./` se vlastní soubor nenajde: `from 'data'` hledá balíček `data`.

Na Windows projde za běhu i `'./Data'`, když se soubor jmenuje `data.ts`. Na systému, který
velikost písmen rozlišuje, typicky na Linuxu v CI, ke kterému se dostaneš v [M12](#/lekce/m12-l01/co-se-na-ci-chova-jinak), se nenajde.
Typová kontrola to ohlásí slovy *differs … only in casing*.

### `has no exported member`

```text
tsc:  error TS2724: '"./data"' has no exported member named 'produkty'. Did you mean 'Produkt'?
běh:  TypeError: Cannot read properties of undefined (reading 'filter')
```

*has no exported member* znamená, že modul takové jméno neexportuje: buď v něm není
(překlep), nebo mu chybí `export`. Otevři modul a zkontroluj. *Did you mean* jen nabízí
podobné jméno, které modul exportuje, a nemusí to být to, co hledáš.

### `is not a function`

```text
tsc:  error TS2551: Property 'getByRol' does not exist on type 'Page'. Did you mean 'getByRole'?
běh:  TypeError: page.getByRol is not a function

tsc:  error TS2459: Module '"./pomocnici"' declares 'cenaSDopravou' locally, but it is not exported.
běh:  TypeError: (0 , _pomocnici.cenaSDopravou) is not a function
```

Voláš něco, co funkcí není, nejčastěji `undefined`: překlep v názvu metody, nebo chybějící
`export` u importované funkce.

### `undefined` v hlášce

```text
tsc:  error TS18048: 'kniha' is possibly 'undefined'.
běh:  TypeError: Cannot read properties of undefined (reading 'price')

tsc:  error TS2551: Property 'stok' does not exist on type 'Produkt'. Did you mean 'stock'?
běh:  Expected: 100 / Received: undefined
```

Hodnota chybí: `find` nic nenašel (jak ukázala [lekce 02](#/lekce/m04-l02/kdyz-find-nic-nenajde)), překlep ve vlastnosti,
neexportovaná konstanta, chybějící argument. Ve výpočtu se z `undefined` stane `NaN`
(`Received: NaN`). Hledej, **odkud** `undefined` přišlo.

### `Unexpected token`

```text
tsc:  error TS1005: ')' expected.
běh:  SyntaxError: …: Unexpected token, expected "," (4:21)

      > 4 |   await page.goto('/';
          |                      ^
      Error: No tests found.
```

Chybí nebo přebývá závorka, čárka či uvozovka. Čísla v závorce jsou řádek a sloupec. Chyba
bývá na tom místě nebo před ním. Chybějící `}` se ukáže až na konci souboru.

### Hlášky z předchozích lekcí

| Hláška | Co znamená | Lekce |
|---|---|---|
| `TypeError: Assignment to constant variable.` | nová hodnota pro `const` | [01](#/lekce/m04-l01/promenne-const-a-let) |
| `Received: serializes to the same string` | `toBe` u pole nebo objektu | [02](#/lekce/m04-l02/porovnavani-v-asercich-tobe-vs-toequal) |
| `First argument must use the object destructuring pattern` | hlavička testu bez `{ }` | [03](#/lekce/m04-l03/test-nazev-async-page-po-castech) |
| `Received: Promise {}`, `Test ended.` | chybí `await` | [04](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi) |
| `Unexpected reserved word 'await'` | `await` ve funkci bez `async` | [04](#/lekce/m04-l04/await-a-async) |

## Postup, když něco spadne

```mermaid
flowchart TD
  A["Něco spadlo"] --> B{"Načetl se soubor?"}
  B -- ne --> C["Oprav syntaxi nebo cestu<br/>podle řádku v hlášce"]
  B -- ano --> D{"Je to výjimka?"}
  D -- ano --> E["Čti stack trace<br/>shora dolů"]
  D -- ne --> F["Porovnej Expected a Received<br/>včetně typu"]
  E --> G["Spusť typovou kontrolu,<br/>často ukáže příčinu přesněji"]
  F --> G
```

Že se soubor nenačetl, poznáš podle `Error: No tests found.` pod chybou.

## Moduly v praxi

Cvičení má tři soubory v `cviceni/m04/05-moduly/`. Do `data.ts` přesuň ze specu účty a do
`pomocnici.ts` tři funkce, vše tam exportuj a ve specu to importuj. K tomu oprav čtyři
záměrné chyby. U každé si **nejdřív přečti typovou i běhovou hlášku** a řekni si, co znamená.

{{cviceni m04-c05}}

```powershell
npx tsc --noEmit -p . | Select-String 05-moduly
npx playwright test cviceni/m04/05-moduly
```

Na začátku je zelený jen přihlašovací test a po přesunu musí zelený zůstat, jako regresní
test po úpravě aplikace. První test hlídá, že moduly přesunuté věci opravdu exportují. Hotovo
je, když první příkaz nevypíše nic a všech šest testů projde. Potom klikni na **Ověřit**.

:::omyly
- **Import přidaný, původní kód ponechaný.** Jedno jméno je v souboru dvakrát:
  `TypeError: Duplicate declaration "prihlas"` a `Error: No tests found.` Typová kontrola píše
  *Import declaration conflicts with local declaration*. Původní kód smaž.
- **Zapomenutý `export`.** Za běhu `is not a function` u funkce, `Cannot read properties of
  undefined` nebo `Received has value: undefined` u dat.
- **Chybějící složené závorky.** `import produkty from './data'` chce výchozí export. `tsc`:
  *error TS2613: Module … has no default export.* Za běhu je v proměnné `undefined`.
- **Čtení jen konce výpisu.** Druh chyby a zpráva jsou nahoře.
- **Oprava následku.** `Received: NaN` se neopravuje v aserci, ale tam, odkud přišlo
  `undefined`.
:::

:::shrnuti
- **Modul** má vlastní scope. Ven jde jen to, co má **`export`**, dovnitř přes `import`.
- `./` a `../` je vlastní soubor, počítáno od importujícího souboru, **bez přípony**. Ostatní
  názvy jsou **balíčky** z `node_modules`.
- **Syntaktická** chyba: soubor se nenačte. **Typová:** hlásí ji VS Code a `tsc`, běh ji
  nezastaví. **Běhová:** výjimka, test skončí.
- Ve výstupu `tsc` čti `soubor:řádek:sloupec`, kód `TS…` a zprávu. Po opravě spusť znovu.
- Stack trace čti shora: první řádek do tvého souboru je projev, řádek pod ním volající.
- `Cannot find name`: jméno. `not assignable`: typ. `Cannot find module`: cesta.
  `is not a function`: metoda nebo export. `undefined`: chybějící hodnota.
  `Unexpected token`: syntaxe.
:::

:::zdroje
- TypeScript: [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html),
  [tsc CLI Options](https://www.typescriptlang.org/docs/handbook/compiler-options.html),
  [allowImportingTsExtensions](https://www.typescriptlang.org/tsconfig/allowImportingTsExtensions.html)
  a [forceConsistentCasingInFileNames](https://www.typescriptlang.org/tsconfig/forceConsistentCasingInFileNames.html):
  co je modul, přepínače `tsc`, přípony a velikost písmen v cestách (stav k prosinci 2026).
- Node.js 24: [Modules: CommonJS](https://nodejs.org/docs/latest-v24.x/api/modules.html) a
  [Errors](https://nodejs.org/docs/latest-v24.x/api/errors.html#errorstack): hledání balíčků v
  `node_modules`, relativní cesty a tvar stack trace (stav k prosinci 2026).
- MDN: [import](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import)
  a [Error.prototype.stack](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack):
  druhy importu a pořadí volání ve stack trace (stav k prosinci 2026).
- Playwright: [TypeScript](https://playwright.dev/docs/test-typescript): převod testů na
  JavaScript bez typové kontroly (stav k prosinci 2026).
- Visual Studio Code: [TypeScript editing](https://code.visualstudio.com/docs/typescript/typescript-editing),
  [TypeScript](https://code.visualstudio.com/docs/languages/typescript) a
  [Terminal basics](https://code.visualstudio.com/docs/terminal/basics): automatické importy,
  přechod na definici a odkazy v terminálu (stav k prosinci 2026).
:::
