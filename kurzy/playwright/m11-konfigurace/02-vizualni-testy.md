---
id: m11-l02
nazev: Vizuální testy
cas: 60
cil: |
  Po této lekci:
  - umíš vytvořit, zkontrolovat a vědomě aktualizovat baseline přes `toHaveScreenshot`,
  - ze souborů expected, actual a diff poznáš, co se změnilo,
  - stabilizuješ snímek čekáním na obsah a maskou a víš, co výchozí nastavení a tolerance propustí,
  - víš, proč snímek z Windows nesedí na Linuxu a k čemu je tag `@vizualni`,
  - posoudíš, kdy zvolit snímek, ARIA snapshot nebo cílenou aserci.
pojmy:
  - pojem: Vizuální regresní test
    anglicky: visual regression test
    vysvetleni: |
      Test, který porovná aktuální snímek stránky nebo prvku s dříve schváleným snímkem a selže,
      když se liší víc, než dovoluje nastavení. Hlídá vzhled, ne chování. V Playwrightu aserce
      `toHaveScreenshot`.
  - pojem: Baseline (referenční snímek)
    anglicky: baseline
    vysvetleni: |
      Schválený snímek, se kterým se porovnává (v dokumentaci i *snapshot*). Leží ve složce
      `<soubor>.spec.ts-snapshots/`, v názvu má projekt a operační systém a commituje se spolu
      s testem.
  - pojem: Maskování
    anglicky: masking
    vysvetleni: |
      Překrytí vybraných prvků barevným obdélníkem před porovnáním (`mask: [lokátor]`). Používá
      se na obsah, který se legitimně mění při každém běhu, například číslo objednávky.
kviz:
  - otazka: |
      Nový vizuální test skončí napoprvé hláškou
      `A snapshot doesn't exist at …\karta-bug-mug-chromium-win32.png, writing actual.`
      Jaký je správný další krok?
    moznosti:
      - text: Ručně nafotit kartu v prohlížeči a uložit ji pod tímto názvem vedle testu.
        proc: |
          Ne. Playwright snímek právě uložil sám. Ruční snímek z jiného prohlížeče by navíc
          skoro jistě neseděl.
      - text: Otevřít uložený snímek, zkontrolovat ho očima a spustit test znovu.
        spravne: true
        proc: |
          Ano. Baseline je očekávaný výsledek. Selhání je záměrné, aby test neprošel dřív,
          než měl s čím porovnávat.
      - text: Zvednout timeout aserce, protože stránka se nestihla ustálit dřív, než došlo na porovnání.
        proc: |
          Ne. Neustálená stránka končí hláškou o tom, že se nepodařilo pořídit dva stejné
          snímky po sobě. Tady chybí baseline.
      - text: Nic neupravovat a počítat s tím, že lokálně druhý běh projde bez jakékoli kontroly.
        proc: |
          Druhý běh sice porovná, ale s čímkoli, co se napoprvé uložilo, třeba i s načítacím
          kolečkem.
  - otazka: |
      Test udělá `goto` na produkty a hned vyfotí kartu. Baseline vytvořená na pomalém serveru
      má místo obrázku prázdný obdélník, přestože `toHaveScreenshot` čeká na stabilní snímek.
      Proč?
    moznosti:
      - text: Vypnuté animace zastaví i stahování obrázků, takže se obrázek během focení nenačte.
        proc: |
          Ne. `animations: 'disabled'` zastavuje CSS animace a přechody. Se sítí nemá nic
          společného.
      - text: Stabilní snímek znamená jen dva stejné snímky po sobě. Prázdné místo se taky nemění.
        spravne: true
        proc: |
          Ano. Playwright neví, co na stránce má být. Před snímkem proto počkej na obsah
          web-first asercí.
      - text: Snímek prvku se pořizuje z HTML, ne z vykreslené stránky, takže obrázky v něm nebývají.
        proc: |
          Ne. Je to skutečný obrázek vykreslené stránky. Načtený obrázek na něm je.
      - text: Výchozí tolerance je dost velká na to, aby rozdíl mezi obrázkem a prázdnem přehlédla.
        proc: |
          Ne. Při vytváření baseline se s ničím neporovnává. A takový rozdíl by porovnání
          zachytilo.
  - otazka: |
      Potvrzení objednávky ukazuje číslo `ORD-…`, pokaždé jiné. Kolega navrhuje
      `maxDiffPixels: 500`, ať vizuální test prochází. Co je lepší?
    moznosti:
      - text: Nechat návrh být, pět set pixelů je na snímku celé stránky zanedbatelné množství.
        proc: |
          Změna ceny z 299 na 289 Kč na kartě produktu je 37 pixelů. Pět set pixelů schová
          mnohem víc.
      - text: Zamaskovat číslo objednávky a zbytek snímku porovnávat dál bez tolerance.
        spravne: true
        proc: |
          Ano. Maska vyřadí jedno místo, o kterém víš, že se mění, a z kódu je vidět které.
      - text: "Přidat `animations: 'disabled'`, protože měnící se text se tím na snímku zastaví."
        proc: |
          Ne. Animace jsou vypnuté už ve výchozím stavu a jiné číslo z dat to neovlivní.
      - text: Vizuální test téhle stránky vůbec nepsat, protože dynamický obsah porovnat nejde.
        proc: Jde. Dynamický obsah se maskuje, nebo se zajistí pevnými daty.
  - otazka: |
      Vývojář změní barvu tlačítka přihlášení na o něco tmavší odstín. Vizuální test
      formuláře bez dalších voleb zůstane zelený. Zadání přitom barvu určuje přesně. Co s tím?
    moznosti:
      - text: Smazat baseline a vytvořit ji znovu, protože stará evidentně vznikla už se změnou.
        proc: |
          Ne. Test porovnával se starou barvou a rozdíl mu nevadil. Nová baseline by jen
          schválila novou barvu.
      - text: "Přidat `maxDiffPixels: 0`, aby test nepropustil ani jediný odlišný pixel."
        proc: |
          Nula už platí. O tom, který pixel se počítá jako odlišný, rozhoduje `threshold`,
          a ten drobný posun barvy neřeší.
      - text: Ověřit barvu cílenou asercí `toHaveCSS` a snímek nechat hlídat zbytek vzhledu.
        spravne: true
        proc: |
          Ano. Výchozí `threshold` 0,2 menší posun barvy propustí. Přesnou hodnotu ověří
          web-first aserce z [M6](#/lekce/m06-l02/katalog-web-first-aserci).
      - text: Přepnout na snímek celé stránky, kde bude rozdíl v poměru k ploše lépe vidět.
        proc: |
          Ne. Porovnává se pixel po pixelu, takže větší plocha barvu jednoho pixelu nezmění.
  - otazka: |
      Na Windows jsou vizuální testy zelené. Kolega je pustí na Linuxu v CI a všechny selžou
      s tím, že `…-chromium-linux.png` neexistuje. Jak to vysvětlíš a co uděláš ve workflow
      z kurzu?
    moznosti:
      - text: Snímky se do repozitáře nedostaly. Stačí je znovu commitnout z Windows a běh zopakovat.
        proc: |
          Ne. Commitnuté mohou být, ale jen s `-win32` v názvu. Na Linuxu se hledá jiný soubor.
      - text: Na CI běží jiná verze Playwrightu. Stačí ji ve workflow sjednotit s lokální.
        proc: |
          Ne. Verzi drží `package-lock.json` a `npm ci`. Liší se systém, a ten je v názvu
          snímku.
      - text: Zapnuté retries snímky přepisují. Stačí opakování pro vizuální testy vypnout.
        proc: Ne. Opakování jen spustí selhaný test znovu, baseline nepřepisuje.
      - text: Vykreslení se mezi systémy liší. Testy s tagem `@vizualni` vyřadíš přes `--grep-invert`.
        spravne: true
        proc: |
          Ano, tak to dělá workflow v [M12](#/lekce/m12-l01/testy-co-ma-ci-hlidat). Druhá cesta je vytvořit
          linuxové baseline, třeba v Dockeru.
  - otazka: |
      Kolega nahradil snímek karty produktu ARIA snapshotem. Po úpravě CSS se cena na kartě
      vykresluje přes obrázek a nejde přečíst. Co test udělá?
    moznosti:
      - text: Selže, protože cena se v accessibility tree přesunula před obrázek produktu.
        proc: |
          Ne. Pořadí ve stromu vychází z DOM (to ukázala [M2](#/lekce/m02-l02/od-dom-k-accessibility-tree)), ne z polohy na obrazovce.
      - text: Selže, protože šablona obsahuje i polohu a velikost každého uvedeného prvku.
        proc: |
          Ne. Šablona obsahuje role, jména, texty a stavy. Souřadnice v ní nejsou.
      - text: Projde, protože struktura a texty se nezměnily. Na vzhled je potřeba snímek.
        spravne: true
        proc: |
          Ano. ARIA snapshot je levnější a nezávisí na vykreslení, ale barvy a rozložení
          nevidí.
      - text: Projde jen na Windows. Na Linuxu selže kvůli jinému písmu v uloženém stromu.
        proc: |
          Ne. Strom je text, v něm se písmo neprojeví.
cviceni:
  - id: m11-c02
    nazev: Vizuální kontrola karty a formuláře
    soubor: cviceni/m11/02-vizualni.spec.ts
    reseni: reseni/m11/02-vizualni.spec.ts
    bug: refaktor-css
---

{{grafika m11-l02-kresba | Vizuální test porovná nový snímek se schváleným pixel po pixelu. Na pravém snímku hrnku chybí ouško.}}

Funkční testy ověřují, co stránka dělá: že cena sedí a tlačítko vede do košíku. Neřeknou ti,
jestli cena neleží přes obrázek nebo jestli se nová verze CSS nerozsypala. V téhle lekci to
necháš porovnávat se schváleným snímkem a naučíš se poznat, kdy tomu výsledku věřit.

:::proc
V [minulé lekci](#/lekce/m11-l01/co-se-v-e-shopu-na-mobilu-meni) přetékala pokladna na mobilu, a aserce na text by přitom
prošla: **aplikace funguje, ale vypadá rozbitě**. Popsat vzhled přes `toHaveCSS` nebo
`boundingBox()` jde jen pro pár vybraných vlastností. Snímek pokryje všechno najednou, i barvu,
kterou [test case v M7](#/lekce/m07-l01/od-radku-test-casu-k-radku-kodu) přenechal vizuálnímu testu (s výhradou v oddílu o toleranci).

Má to cenu. Snímek reaguje na písmo, systém, prohlížeč, velikost okna i data, proto navazuje
na projekty z configu a na web-first čekání z [M6](#/lekce/m06-l02/jak-funguje-auto-retry). Jak s tím naloží CI,
řeší [M12](#/lekce/m12-l01/testy-co-ma-ci-hlidat).
:::

:::tester Z manuálního testování už znáš
Vizuální kontrola je porovnání s návrhem nebo se screenshotem z minulé verze. **Baseline** je
schválené „takhle to má vypadat“ a test s ním porovná každý nový build pixel po pixelu.
Rozdíl je v úsudku: člověk ví, že jinak vyhlazené písmo nevadí a že prázdné místo po obrázku
vadí. Automatu musíš připravit podmínky a očekávání nastavit.
:::

## Jak `toHaveScreenshot` porovnává

```ts
const karta = page.getByTestId('product-card').filter({ hasText: 'Bug Mug' });
await expect(karta).toHaveScreenshot('karta-bug-mug.png');
```

Je to web-first aserce, proto `await`. Na lokátoru fotí prvek (a nejdřív k němu odroluje),
na `page` fotí viditelnou část okna, s `fullPage: true` celou stránku.

```mermaid
flowchart TD
  A["Vypni animace a skryj kurzor,<br/>počkej na písma, vyfoť"] --> B{"Existuje baseline<br/>a snímek jí odpovídá?"}
  B -- ano --> G["Prošlo"]
  B -- "ne nebo chybí" --> C["Foť, dokud nejsou<br/>dva snímky po sobě stejné"]
  C --> D{"Existuje baseline?"}
  D -- ne --> E["Ulož baseline<br/>a test selže"]
  D -- ano --> F{"Odpovídá jí<br/>ustálený snímek?"}
  F -- ano --> G
  F -- ne --> H["Selže, uloží<br/>actual a diff"]
```

- **Stabilní snímek:** první snímek shodný s baseline projde hned. Jinak Playwright fotí, dokud
  obraz nevyjde dvakrát po sobě stejně, a teprve ten ustálený porovná. Na všechno má
  `expect.timeout` (u nás 5 s).
- **Animace a kurzor:** `animations: 'disabled'` a `caret: 'hide'` jsou výchozí, do testu je
  psát nemusíš.
- **Porovnání:** u každého pixelu se spočítá barevný rozdíl. Jako odlišný se počítá, když
  překročí `threshold` (0 až 1, výchozí 0,2). Vyhlazené hrany (*anti-aliasing*) porovnání
  rozpozná a nepočítá.
- **Limit:** `maxDiffPixels` není nastavené, takže už jeden odlišný pixel test shodí.

### Kde baseline leží

```text
cviceni/m11/
  02-vizualni.spec.ts
  02-vizualni.spec.ts-snapshots/
    karta-bug-mug-chromium-win32.png
    prihlasovaci-formular-chromium-win32.png
```

Název má tvar `{jméno}-{projekt}-{platforma}.png`. Se zapnutým `firefox` a `webkit` z minulé
lekce by každý projekt chtěl vlastní baseline, proto v téhle lekci spouštěj `--project=chromium`.
Složku commituj: je to očekávaný výsledek, bez kterého nemá test na jiném počítači s čím
porovnávat.

## Vytvoření a aktualizace baseline

První běh bez baseline skončí takhle (cesta je zkrácená):

```text
Error: A snapshot doesn't exist at …\karta-bug-mug-chromium-win32.png, writing actual.
```

Snímek se uložil, ale test selhal. Jinak by na CI mohl zeleně projít test, který nic
neporovnal. Co se zapíše nebo přepíše, řídí přepínač:

| Spuštění | Chybějící baseline | Nesedící baseline |
|---|---|---|
| bez přepínače | zapíše, test selže | test selže, baseline beze změny |
| `--update-snapshots` nebo `-u` | zapíše, test projde | přepíše, test projde |
| `--update-snapshots=missing` | zapíše, test projde | test selže |
| `--update-snapshots=none` | nezapíše, test selže | test selže |

Hodnota `all` navíc přepíše i snímky, které sedí.

:::pozor `-u` neopravuje test
`-u` znamená **schválení nového vzhledu**. Puštěné bez rozmyslu udělá z chyby očekávaný stav.
Nejdřív si prohlédni diff, rozhodni, jestli je změna záměrná, a novou baseline commitni spolu
se změnou, která ji způsobila, aby reviewer viděl obojí.
:::

## Čtení rozdílu

Takhle vypadá selhání, když ve formuláři přibude vyplněné jméno (zkrácený výpis):

```text
Error: expect(locator).toHaveScreenshot(expected) failed

Locator: locator('#login-form')
  450 pixels (ratio 0.01 of all image pixels) are different.

  Snapshot: prihlasovaci-formular.png
```

Číslo neřekne, co se změnilo. To ukážou tři soubory ve složce testu pod `test-results/`:

| Soubor | Co na něm je |
|---|---|
| `…-expected.png` | baseline |
| `…-actual.png` | stránka teď |
| `…-diff.png` | vybledlý snímek, počítané rozdíly červeně, vyhlazené hrany žlutě |

Jak trojice vypadá, ukazuje jiná změna téhož formuláře: tlačítko se místo „Přihlásit se“
jmenuje „Přihlásit“.

![Tři snímky přihlašovacího formuláře vedle sebe: expected s tlačítkem Přihlásit se, actual s tlačítkem Přihlásit a diff, kde je formulář vybledlý a červeně svítí jen nápis na tlačítku.](obrazky/m11-vizualni-diff.png)

Tytéž tři obrázky najdeš u testu v HTML reportu (popsala ho [M8](#/lekce/m08-l01/html-report)), navíc vedle sebe a
s posuvníkem. Ptej se: **kde** jsou červené pixely (souvislé místo, nebo hrany všech písmen),
je změna **záměrná** a není náhodou špatně sama **baseline**? Když má prvek jiný rozměr než
baseline, hláška začne `Expected an image …px by …px, received …`.

Diff z vlastního testu si vyrobíš na konci lekce, až budeš mít hotové cvičení.

## Stabilní ještě není načtené

Dva stejné snímky po sobě říkají jen, že se obraz nemění. Neříkají, že je na něm to, co tam
má být. Obojí se dá vyvolat:

- Když se obrázek na kartě Bug Mug stahuje 1,5 s, test bez čekání vytvoří baseline s prázdným
  obdélníkem. A proti správné baseline selže, i když je aplikace v pořádku. Prázdné místo je
  stabilní.
- S bugem `pomale-produkty` snímek stránky hned po `goto` zachytí kolečko a „0 produktů“.
  Vypnuté animace kolečko zastaví, takže dva snímky jsou stejné.

Proto před snímkem počkej web-first asercí na obsah:

```ts
await karta.scrollIntoViewIfNeeded(); // obrázek má loading="lazy", stahuje se až poblíž viditelné části
await expect(karta.getByRole('img')).toHaveJSProperty('complete', true); // stahování skončilo
await expect(karta).toHaveScreenshot('karta-bug-mug.png');
```

`toHaveJSProperty` čeká, dokud vlastnost prvku v prohlížeči nemá danou hodnotu.

| Zdroj nestability | Řešení |
|---|---|
| obsah, který teprve dorazí | aserce na konečný stav před snímkem |
| data sdílená s jinými testy | pevná testová data nebo mock (ukázala ho [M10](#/lekce/m10-l03/fulfill-podvrzena-odpoved)) |
| hodnota jiná při každém běhu | maska |
| focus, hover | fotit ve stejném, připraveném stavu |
| dlouhá stránka, kde se mění cokoli | fotit prvek, ne stránku |

### Maska

Číslo objednávky vzniká z času (`ORD-` a 13 číslic). Stránka potvrzení ho bere z adresy,
takže ji vyzkoušíš i bez objednávky:

```ts
await page.goto('/order-success.html?id=ORD-1762600000000');
await expect(page.getByRole('main')).toHaveScreenshot('potvrzeni.png', {
  mask: [page.getByTestId('order-id')], // překryje růžovým obdélníkem
});
```

S jiným třináctimístným číslem test projde. Bez masky (v baseline i v testu) selže na desítkách
až stovkách pixelů, u osmi zkoušených čísel na 30 až 324. Takový rozdíl by `maxDiffPixels: 500`
schoval, jenže by schoval i skutečnou chybu kdekoli na snímku, proto sem patří maska, ne
tolerance. S delším číslem selže test i s maskou, protože obdélník je širší: maska schová
**hodnotu**, ne posun **rozložení**. A pozor, maska na lokátor, který nic nenajde, neohlásí nic.

## Tolerance a co propustí

Volby `maxDiffPixels` (počet) a `maxDiffPixelRatio` (podíl) povolí odlišné pixely kdekoli na
snímku:

- Cena na kartě Bug Mug změněná z 299 na 289 Kč dělá 37 pixelů. S `maxDiffPixels: 500` test
  projde, a prošel by i se čtyřiceti.
- Přihlašovací tlačítko přebarvené z `rgb(31, 55, 136)` na světlejší `rgb(79, 70, 229)` projde
  i **bez jakékoli tolerance**: rozdíl každého pixelu zůstal pod výchozím `threshold`.
  S `threshold: 0.1` už test selže.

Vizuální test tedy nezaručí přesnou barvu. Tu ověří cílená aserce:

```ts
await expect(page.getByRole('button', { name: 'Přihlásit se' }))
  .toHaveCSS('background-color', 'rgb(31, 55, 136)');
```

Když už toleranci potřebuješ, nastav ji co nejmenší, u konkrétní aserce a s komentářem proč.
V configu pod `expect.toHaveScreenshot` by potichu platila pro všechny testy.

## Jiný systém, jiné pixely

Vykreslení se liší podle systému, verze, nastavení, hardwaru i headless režimu. Baseline proto
vytvářej i porovnávej ve stejném prostředí. Linuxové CI hledá `…-chromium-linux.png` a tvoje
`win32` snímky nepoužije. Máš tři možnosti:

1. Vizuální testy na CI vynechat. Proto mají tag `@vizualni` (tagy zavedla [M7](#/lekce/m07-l01/tagy-sady-testu)) a
   workflow v [M12](#/lekce/m12-l01/testy-co-ma-ci-hlidat) je vyřadí přes `--grep-invert "@vizualni"`.
2. Vytvářet a porovnávat snímky v Docker obrazu Playwrightu, lokálně i na CI. Verze obrazu
   musí odpovídat verzi Playwrightu v projektu.
3. Vytvořit linuxové baseline přímo na CI, stáhnout je z artefaktu, zkontrolovat a commitnout.

## Levnější protějšek: ARIA snapshot

V [M2 · Accessibility tree](#/lekce/m02-l02) stránku popisují role, jména a stavy. Tenhle
strom jde použít jako očekávaný výsledek zapsaný textem:

```ts
await expect(karta).toMatchAriaSnapshot(`
  - article:
    - img "Bug Mug"
    - heading "Bug Mug" [level=3]
    - paragraph: 299 Kč
    - button "Přidat Bug Mug do košíku"
`);
```

Šablona nemusí být úplná: popis a odkaz „Detail“ v ní chybí a test projde. Uvedené prvky ale
musí existovat v tomto pořadí. S bugem `refaktor-css` projde, při ceně 289 Kč selže a vypíše
řádkový rozdíl. Projde i tehdy, když CSS cenu posune přes obrázek nebo přebarví tlačítko,
protože **vzhled do stromu nepatří**.

Nevzniká žádné PNG a text nezávisí na vykreslení, takže tag `@vizualni` nepotřebuje. Kostru
šablony získáš z prázdného řetězce: `toMatchAriaSnapshot('')` napoprvé selže a zapíše patch
soubor s navrženou šablonou. I tu si před použitím přečti.

| Co hlídáš | Nástroj |
|---|---|
| jednu hodnotu (cena, počet) | cílená aserce, nejčitelnější hláška |
| strukturu a texty bloku nebo menu | ARIA snapshot |
| rozložení a vzhled | snímek |

## Kdy se snímek vyplatí

| Vyplatí se | Past |
|---|---|
| stabilní komponenty, kde záleží na vzhledu | stránky, které se každý sprint předělávají |
| refaktoring CSS, upgrade knihovny komponent | ověřování hodnot |
| několik pevných šířek okna | dlouhé stránky s měnícími se daty |
| prostředí se známým systémem a písmy | počítače s různými systémy |

Selhaný snímek říká „něco vypadá jinak“, ne „cena je špatně“, a každý planý poplach stojí
ruční kontrolu. Platí stejná úvaha o návratnosti jako u automatizace obecně
(jak ukázala [M0](#/lekce/m00-l02/kolik-to-stoji-roi-automatizace)).

:::kapota Kritické čtení `ukazky/advanced/visual-testing.spec.ts`
Soubor je dobrý přehled API, jako vzor ale neobstojí:

- kartu hledá přes `.product-card`, takže s `refaktor-css` selže (proč, ukázala [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy)),
- maskuje `.dynamic-date` a `.random-content`, které v e-shopu nejsou, a test to neohlásí,
- `beforeEach` vkládá CSS přes `addStyleTag` před `page.goto`, takže styl navigací zmizí.
  Animace by vypnula aserce sama,
- používá `waitForLoadState('networkidle')`, od kterého dokumentace odrazuje,
- snímky celé stránky shodí kterákoli změna kdekoli na ní,
- baseline má jen pro `win32`.
:::

## Cvičení

V `kurzy/playwright/cviceni/m11/02-vizualni.spec.ts` napíšeš dva testy: snímek karty „Bug Mug“
a snímek prázdného přihlašovacího formuláře. Kartu vyber přes `data-testid` a text, ne podle
pořadí. Před jejím snímkem počkej na obrázek. Formulář nemá přístupné jméno, a Playwright ho
proto pod rolí `form` nenajde (to vysvětlila [M2](#/lekce/m02-l02/role-co-prvek-je)); použij `page.locator('#login-form')`.
Tag `@vizualni` v kostře nech.

{{cviceni m11-c02}}

Ověření v učebnici spouští test **bez** `-u`, takže baseline musí existovat předem:

1. Doplň TODO, smaž řádky s `throw` a spusť
   `npx playwright test cviceni/m11/02-vizualni.spec.ts --project=chromium`. Oba testy selžou
   a snímky uloží.
2. Otevři obě PNG ve složce `-snapshots` a zkontroluj je. Má karta obrázek? Je formulář celý?
3. Spusť tentýž příkaz znovu. Musí projít.
4. Teprve teď klikni na ověření. Proběhne i s bugem `refaktor-css`, který vzhled nemění, takže
   test musí zůstat zelený.
5. Složku se snímky commitni spolu s testem.

Nepovinně přidej do prvního testu ARIA snapshot karty a porovnej, co která aserce prozradí.

:::zkus Vyrob si diff
Pracuj se svým hotovým cvičením, jehož baseline už máš zkontrolovanou.

1. V `kurzy/playwright/cviceni/m11/02-vizualni.spec.ts` přidej do druhého testu před aserci
   `await page.getByLabel('Uživatelské jméno').fill('tester');`.
2. Spusť `npx playwright test cviceni/m11/02-vizualni.spec.ts --project=chromium`.
   Přepínač `-u` nepoužívej, přepsal by ti baseline.
3. Otevři diff. Čím dalším kromě textu se pole liší?
4. Přidaný řádek smaž a spusť test znovu. Musí projít.

:::odpoved
Liší se i rámeček. `fill()` pole zaměřilo a zaměřené pole má v CSS jinou barvu okraje.
Snímek zachytí i stav, na který by tě aserce nenapadla, proto foť vždy ve stejném, záměrně
připraveném stavu. Totéž platí pro myš: prvek pod kurzorem se vyfotí s hover efektem.
:::
:::

:::omyly
- **`A snapshot doesn't exist at … writing actual.`**: první běh. Zkontroluj PNG a spusť znovu.
  Po kliknutí na ověření to znamená, že baseline předem nevznikla.
- **`… pixels … are different.`**: otevři diff. Souvislé místo je změna nebo jiný stav (focus,
  hover, data), rozdíly po všech hranách ukazují na jiné prostředí.
- **`Failed to take two consecutive stable screenshots.`**: na stránce se pořád něco mění.
  Počkej na konečný stav, nebo to místo zamaskuj.
- **Na baseline je kolečko nebo prázdné místo:** snímek vznikl před načtením. Přidej aserci na
  obsah, PNG smaž a vytvoř znovu.
- **`-u` „opravil“ červený test:** nový vzhled je tím schválený, ať je správný, nebo ne.
- **`…-chromium-linux.png` na CI neexistuje:** chybí `--grep-invert "@vizualni"`, nebo tag.
:::

:::shrnuti
- `toHaveScreenshot` porovná snímek s baseline pixel po pixelu; když nesedí, rozhoduje až
  ustálený obraz.
- První běh baseline zapíše a schválně selže. Zkontroluj ji očima a commitni.
- `-u` schvaluje nový vzhled. Nejdřív expected, actual a diff.
- Stabilní snímek není totéž co načtená stránka: před ním aserce na obsah.
- Maska schová měnící se hodnotu. Tolerance schová i skutečnou chybu a drobný posun barvy
  projde už při výchozím `threshold`.
- Snímky platí pro jeden projekt a systém. Tag `@vizualni` je umožní na CI vynechat.
- ARIA snapshot hlídá strukturu a texty, vzhled nevidí.
:::

:::zdroje
- [Visual comparisons](https://playwright.dev/docs/test-snapshots),
  [toHaveScreenshot](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-screenshot-1),
  [updateSnapshots](https://playwright.dev/docs/api/class-testconfig#test-config-update-snapshots) a
  [Command line](https://playwright.dev/docs/test-cli) – baseline, stabilní snímek, volby
  porovnání, názvy souborů a režimy aktualizace (stav k prosinci 2026).
- [page.ts ve verzi 1.65.2](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/playwright-core/src/server/page.ts)
  – pořadí kroků při porovnání: první snímek, ustálení, verdikt (stav k prosinci 2026).
- [ARIA snapshots](https://playwright.dev/docs/aria-snapshots) – šablona, částečná shoda,
  generování patch souboru (stav k prosinci 2026).
- [Docker](https://playwright.dev/docs/docker) a
  [waitForLoadState](https://playwright.dev/docs/api/class-page#page-wait-for-load-state) –
  verze obrazu, proč ne `networkidle` (stav k prosinci 2026).
- [pixelmatch](https://github.com/mapbox/pixelmatch) – knihovna, ze které porovnání vychází:
  vnímaný rozdíl barev a rozpoznání vyhlazených hran (stav k prosinci 2026).
:::
