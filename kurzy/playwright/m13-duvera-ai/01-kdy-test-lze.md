---
id: m13-l01
nazev: Kdy test lže
cas: 60
cil: |
  Po této lekci:
  - rozlišíš tři druhy lživého testu: falešně zelený, falešně červený a flaky,
  - poznáš v kódu typické příčiny falešně zeleného testu (slabá nebo chybějící aserce, jednorázové čtení, nic neověřeno po akci),
  - víš, co dělá retry a proč štítek flaky v reportu není vyřešený problém,
  - přepíšeš test, který na zdravém e-shopu prochází, ale chybu v aplikaci nechytí.
pojmy:
  - pojem: Falešně zelený test
    anglicky: false pass
    vysvetleni: |
      Test, který prošel, ačkoli aplikace nedělá to, co má. Aserce chybí, je příliš volná
      nebo se ověřuje něco jiného, než co test tvrdí. Zelená barva pak neříká nic.
  - pojem: Falešně červený test
    anglicky: false fail
    vysvetleni: |
      Test, který selhal, ačkoli je aplikace v pořádku. Chyba je v testu, v datech
      nebo v prostředí, ne v produktu.
  - pojem: Slabá aserce
    anglicky: weak assertion
    vysvetleni: |
      Ověření, které projde pro mnoho různých stavů aplikace včetně chybných, například
      „prvek je vidět“ nebo „text obsahuje Kč“. Testuje existenci, ne správnost.
  - pojem: Štítek flaky
    anglicky: flaky label
    vysvetleni: |
      Označení v reportu u testu, který napoprvé selhal a při opakování (retry) prošel.
      Upozorňuje na nestabilitu, ale sám nic neopravuje.
kviz:
  - otazka: |
      Test pro košík ověřuje jen `await expect(page.getByTestId('cart-total')).toBeVisible()`.
      Aplikace po změně počítá cenu špatně, ale „Celkem“ pořád zobrazuje. Co se stane?
    moznosti:
      - text: Test zčervená, protože cena je špatně.
        proc: |
          Ne. Aserce se na cenu vůbec neptá, ověřuje jen, že prvek existuje. Špatná
          částka je pro ni stejně dobrá jako správná.
      - text: Test projde, takže je falešně zelený.
        spravne: true
        proc: |
          Přesně. Aserce na viditelnost platí pro správnou i špatnou cenu. Test, který
          nemůže zčervenat, nic nehlídá.
      - text: Test projde, a to je správně, protože prvek je přítomen.
        proc: |
          Prvek je přítomen, ale test má hlídat výpočet ceny. Přítomnost prvku je jiná
          otázka než jeho obsah.
  - otazka: |
      Kolega napsal `expect(await page.getByTestId('cart-count').textContent()).toBe('3')`.
      Počítadlo se aktualizuje až po odpovědi serveru. Co je na tom nejvíc rizikové?
    moznosti:
      - text: Test se při pomalejším serveru může občas dostat k textu dřív, než se změní, a spadne bez zjevné příčiny.
        spravne: true
        proc: |
          Ano. `textContent()` přečte text v jednom okamžiku a `toBe` je obyčejné
          porovnání, které nečeká ani neopakuje. Výsledek závisí na časování, tedy flaky test,
          o kterém byla řeč v [M6](#/lekce/m06-l02/anti-pattern-precist-a-porovnat).
      - text: Test nikdy neprojde, protože `textContent()` vrací číslo.
        proc: Vrací řetězec, a ten se s `'3'` porovnat dá. Problém je v časování, ne v typu.
      - text: Žádné, `toBe` je nejpřesnější aserce.
        proc: |
          Přesná je v tom, co porovnává, ale nečeká. U hodnoty, která se mění asynchronně,
          je web-first aserce `toHaveText` spolehlivější.
  - otazka: |
      Na CI s `retries: 2` test v reportu skončil jako „flaky“ a běh je zelený. Jak to
      správně číst?
    moznosti:
      - text: Test je v pořádku, protože nakonec prošel.
        proc: |
          Nakonec prošel až po opakování. Napoprvé selhal, takže v něm nebo v aplikaci
          je něco nestabilního.
      - text: Test napoprvé selhal a při opakování prošel. Příčinu je potřeba zjistit, retry ji jen skryl.
        spravne: true
        proc: |
          Přesně. Štítek flaky je upozornění, ne oprava. Příčina může být v testu, v datech,
          v prostředí, ale i ve skutečném chybném chování aplikace.
      - text: Playwright test omylem označil, štítek lze ignorovat.
        proc: |
          Štítek vzniká přesně podle pravidla „selhal napoprvé, prošel při opakování“.
          Není to omyl nástroje.
  - otazka: |
      Dva testy košíku: druhý předpokládá, že první už do košíku přidal hrnek. Spuštěné
      samostatně druhý selže. Do které skupiny problém patří a jak souvisí s [M7](#/lekce/m07-l02/zavisle-testy)?
    moznosti:
      - text: Je to falešně zelený test, protože ten první prošel.
        proc: |
          Druhý test nefalšuje úspěch, naopak neprojde. Navíc nezáleží na tom, jestli prošel
          první. Problém je ve vazbě mezi nimi.
      - text: Test není izolovaný, závisí na stavu a pořadí jiného testu. Každý test si má připravit vlastní stav.
        spravne: true
        proc: |
          Ano. Druhý test spuštěný samostatně padá pokaždé, protože hrnek v košíku nikdo
          nepřidal. Každý test si má připravit vlastní stav, to je izolace testů z [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili).
      - text: Je to chyba aplikace, protože košík si nepamatuje hrnek.
        proc: |
          Každý test má nový kontext, a tedy nový košík. Aplikace se chová správně, chyba
          je v předpokladu testu.
  - otazka: |
      Jak nejpřímočařeji zjistíš, jestli test s asercí `toBeVisible()` na celkové ceně
      opravdu hlídá výpočet?
    moznosti:
      - text: Spustím ho na zdravé aplikaci několikrát po sobě.
        proc: |
          Tím zjistíš, jestli je stabilní, ne jestli něco hlídá. Zelený test na zdravé
          aplikaci je zelený i bez aserce.
      - text: Zapnu v e-shopu bug, který počítá cenu špatně, a podívám se, jestli test zčervená.
        spravne: true
        proc: |
          Přesně tak funguje bug mód, který u ověření cvičení popsala [M1](#/lekce/m01-l04/bug-mod-v-overeni). Když test s bugem zůstane
          zelený, nic nehlídá.
      - text: Přečtu název testu, ten říká, co hlídá.
        proc: |
          Název je jen tvrzení autora. Hlídá to, co dělá aserce, ne to, co slibuje název.
cviceni:
  - id: m13-c01
    nazev: Falešně zelený test dopravy
    soubor: cviceni/m13/01-falesne-zeleny.spec.ts
    reseni: reseni/m13/01-falesne-zeleny.spec.ts
    bug: doprava-hranice
    od_ai: true
---

{{grafika m13-l01-kresba | I když ti test projde, v aplikaci se může skrývat chyba. Zelená říká jen to, že prošlo, co test ověřuje.}}

Zelený běh je příjemný, ale sám o sobě neříká, že aplikace funguje. Říká jen, že žádná aserce
v testech nezačala selhávat. V téhle lekci se naučíš poznat testy, kterým se zelená ani červená
nedá věřit, a jeden takový test opravíš.

:::proc
V [M6](#/lekce/m06-l02/dve-rodiny-aserci) je vysvětlený rozdíl mezi web-first asercí a obyčejným porovnáním a v
[M6 · Čekání, timeouty a flaky testy](#/lekce/m06-l03/flaky-testy) to, jak vznikají nestabilní testy. Teď se na to díváš z druhé strany: ne „jak napsat test“, ale
„jak poznám, že mu mohu věřit“. Sada, kterou nikdo nečte, protože občas zbytečně červená, a
sada, která zelená i při chybě, mají stejný důsledek: tým jí přestane důvěřovat.

Lekce otevírá modul o důvěře v testy. Navazuje na ni lekce [Ověř, že test hlídá](#/lekce/m13-l02),
kde si to bug módem ověříš systematicky, a [AI jako pomocník](#/lekce/m13-l03), protože
test od AI vypadá přesvědčivě a spadá do stejných pastí.
:::

:::tester Z manuálního testování už znáš
Test case s očekávaným výsledkem „stránka se zobrazí“ znáš. Projde u každé verze, která se
zobrazí, i u té se špatnou cenou. Dobrý test case má očekávaný výsledek, který se dá porušit:
„Celkem je 1 097 Kč“. Automatizovaný test má stejnou vlastnost. Kdo ho neumí porušit,
nemá test, ale kontrolu, že stránka existuje.
:::

## Tři způsoby, jak test lže

| Druh | Test říká | Ve skutečnosti | Typická příčina |
|---|---|---|---|
| Falešně zelený | „vše v pořádku“ | aplikace má chybu | slabá aserce, nic neověřeno |
| Falešně červený | „chyba“ | aplikace je v pořádku | špatný lokátor, data, prostředí |
| Flaky | někdy tak, někdy tak | beze změny kódu | časování, závislosti, data |

Lže-li test, kterému věříš, mohou nastat dvě věci: ztratí se čas hledáním chyby, která není, nebo
projde chybu, kterou měl test chytit. První je drahé, druhé nebezpečné. Nejhorší je
falešně zelený test, protože na rozdíl od červeného **nikdo nic nezkoumá**.

## Falešně zelený test

Falešně zelený test je ten, který by prošel i na rozbité aplikaci. Důvody se opakují.

### Slabá aserce

Slabá aserce platí pro mnoho stavů, včetně chybných:

```ts
// Platí pro 998 Kč i pro 1 Kč, pro správnou i špatnou cenu.
await expect(page.getByTestId('cart-total')).toBeVisible();

// Platí pro jakoukoli částku v korunách.
expect(await page.getByTestId('cart-total').textContent()).toContain('Kč');
```

Obě aserce jsou pravdivé, a přesto nehlídají výpočet. Dobrá aserce má **očekávanou hodnotu
ze specifikace**, ne z toho, co aplikace právě ukazuje:

```ts
// 2 × 499 Kč = 998 Kč pod hranicí 1 000 Kč, doprava 99 Kč -> 1 097 Kč.
await expect(page.getByTestId('cart-total')).toHaveText('1 097 Kč');
```

### Kontrola jednou místo web-first

Z [M6](#/lekce/m06-l02/anti-pattern-precist-a-porovnat) víš, že `expect(await locator.textContent()).toBe(…)` přečte
hodnotu v jednom okamžiku a `toBe` ji pak jen porovná. Dokumentace Playwrightu řadí takové
aserce mezi ty, které se **automaticky neopakují**, a varuje, že u asynchronních stránek
mohou vést k flaky testu. Web-first aserce se naopak opakují, dokud nejsou splněny nebo
nevyprší timeout (výchozí 5 s). Obyčejné porovnání může zelenat i červenat podle toho, jak rychle
právě odpověděl server, a v obou případech lže.

### Nic neověřeno po akci

Test, který něco udělá a nic nezkontroluje, je nejčistší případ:

```ts
await page.getByRole('button', { name: 'Přidat do košíku' }).click();
// Konec. Co se po kliknutí stalo, test neví.
```

Takový test selže, jen když zmizí tlačítko. Že se položka opravdu přidala, nezjistí.
Po akci patří **ověření jejího důsledku**: počítadlo v hlavičce, obsah košíku, hlášení.

### Jedna otázka na každou aserci

Pomůcka pro kontrolu cizího i vlastního testu: u každé aserce si polož otázku „co by se
muselo v aplikaci rozbít, aby tahle aserce zčervenala?“. Když na ni umíš odpovědět konkrétně
(„cena v košíku by se přestala násobit množstvím“), aserce něco hlídá. Když se ti nic
nenabízí, nebo odpověď zní „musel by zmizet prvek“, je aserce slabá. Tuhle otázku
v lekci [Ověř, že test hlídá](#/lekce/m13-l02) změníš na systematický postup s bug módem a v lekci
[AI jako pomocník](#/lekce/m13-l03) ji použiješ na test od AI.

### Test, který se nespustí

Nespuštěný test je zvláštní případ. Anotace `test.skip` označí test jako nerelevantní a
`test.fixme` jako selhávající a Playwright takový test nespustí. Nehlídá nic, i když
v sadě stále je. Ke karanténě se kurz vrátí v lekci [Pravidla pro tým](#/lekce/m13-l04/karantena-flaky-testu-aby-ochrana-nezmizela-potichu).

:::pozor Zelený není důkaz
Zelená barva potvrzuje jen to, že aserce, které v testu jsou, prošly. Neříká nic o aserci,
která v testu chybí.
:::

## Falešně červený test

Falešně červený test selže, ačkoli je aplikace v pořádku. Častá příčina je v samotném testu:
lokátor, který už neodpovídá stránce, očekávaná hodnota napsaná podle starého chování,
test závislý na datech, která mezitím někdo změnil. Dopad je jiný než u zeleného: tým
**chybu hledá**, nenajde ji, protože není v aplikaci, a příště hlášení bere méně vážně.

Poznáš ho tak, že selhání se dá vysvětlit jen tím, že test nebo jeho data jsou jiné, než
spec říká. Po otevření [trace](#/lekce/m08-l02/prohlidka-padleho-testu) z M8, vidíš, že aplikace dělá, co má, a test
čeká na něco jiného. Rozhodnutí „je chyba v testu, nebo v aplikaci“ patří člověku. Nikdy ne
test, který se automaticky „opraví“ na aktuální chování.

## Flaky test

Flaky test na stejném kódu někdy projde a někdy ne. V [M6](#/lekce/m06-l03/flaky-testy) je
tabulka příčin, tady jen tři hlavní skupiny z pohledu důvěry:

- **Časování.** Test čte nebo kliká dřív, než je stránka hotová. Léčba: web-first aserce
  a čekání na stav, ne na čas.
- **Závislost testů na sobě.** Test projde jen po jiném testu nebo ve zvláštním pořadí.
  Léčba: každý test si připraví vlastní stav (to naučila [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)).
- **Data.** Test počítá s daty, která se mění, nebo která si vzal jiný test (registrace
  stejného jména podruhé). Léčba: unikátní nebo vlastní testovací data.

Jak flaky test najít, ukázala M6 (spuštění opakovaně a při zátěži). Podrobnosti o
volbách příkazové řádky jsou v dokumentaci Playwrightu, odkaz je ve zdrojích.

Flaky test nelže tak často, aby byl vždy červený, ale ani tak málo, aby ho šlo ignorovat. Lže
statisticky: každé další spuštění je loterie. Navíc může signalizovat **skutečný** problém
aplikace (závod mezi dvěma požadavky), který uživatel potká také.

## Retry a štítek flaky

Konfigurace umí neúspěšný test automaticky zopakovat (`retries`). V našem
`playwright.config.ts` je to na CI 2×, lokálně 0×. Playwright test, který selhal napoprvé a
při opakování prošel, zařadí do kategorie **flaky**: dokumentace jej popisuje jako test, který
„failed on the first run, but passed when retried“.

Retry je dvojsečný:

- **Diagnostika:** v reportu vidíš, který test je nestabilní. To je užitečné.
- **Maskování:** běh je zelený a štítek snadno přehlédneš. Příčina přitom zůstala a test je
  stále nestabilní.

Dobrá praxe zní: štítek flaky není „vyřešeno“, ale **úkol**. Zjisti příčinu, nebo test
dočasně vyřaď s ticketem. Pravidla týmu k tomu přijdou v lekci [Pravidla pro tým](#/lekce/m13-l04/karantena-flaky-testu-aby-ochrana-nezmizela-potichu).

```mermaid
flowchart LR
    A["Test selže napoprvé"] --> B["Retry"]
    B --> C["Projde: štítek flaky, běh zelený"]
    B --> D["Selže: běh červený"]
    C --> E["Zjistit příčinu"]
```

:::kapota Proč zelený běh po retry nestačí
Retry zlepšuje statistiku běhu, ne kvalitu testu. Test, který projde na druhý pokus, může
mít závod v testu, v datech, ale i v aplikaci. Bez zkoumání příčiny nevíš, kterého z nich
se to týká. Proto se vyplatí štítek flaky sledovat a testy, které ho dostávají opakovaně,
řešit přednostně.
:::

## Cvičení: falešně zelený test dopravy

E-shop má pravidlo „doprava zdarma od 1 000 Kč“ a bug `doprava-hranice`, kvůli kterému je
doprava zdarma už od 901 Kč. Soubor `cviceni/m13/01-falesne-zeleny.spec.ts` obsahuje dva
testy, které připravil AI asistent. Vypadají úplně, mají jména, přihlášení i aserce, a na
zdravém e-shopu jsou zelené. Posuď je jako test od kolegy.

{{cviceni m13-c01}}

Postup:

1. Spusť soubor na zdravém e-shopu: je zelený.
2. Spusť ho s bugem (`$env:ESHOP_BUG="doprava-hranice"`): zůstane zelený. Tím je prokázáno,
   že test nic nehlídá.
3. U každé aserce se zeptej: „co by se muselo rozbít, aby zčervenala?“
4. Nahraď slabé aserce přesnými hodnotami ze specifikace. Pozor, přesně 1 000 Kč se z ceníku
   poskládat nedá, protože všechny ceny končí na 99. Například **998 Kč**
   (pod hranicí) a **1 098 Kč** (nad ní). Ověř hodnotu u obou a spočítej ji sám, ne
   z aplikace.
5. Klikni na „Ověřit cvičení“. Test musí projít na zdravém e-shopu a s bugem aspoň jeden
   musí selhat.

:::zkus Jak by AI napsala slabou aserci
Máš-li po ruce AI asistenta, zadej mu: „Napiš Playwright test, který ověří dopravu zdarma
od 1 000 Kč.“ Pak se podívej, jestli jeho aserce zná konkrétní částky, nebo jen ověřují
viditelnost. Neposílej mu žádné tajné údaje ani firemní kód. Cvičení se bez AI nástroje obejde.
:::

:::omyly
- **Test zůstal zelený i s bugem**: aserce ověřuje existenci nebo „Kč“, ne částku. Dosaď
  očekávanou hodnotu ze specifikace.
- **Očekávaná částka okopírovaná z aplikace**: test pak potvrdí i chybu. Spočítej ji z pravidel
  (998 + 99 = 1 097).
- **`expect(await …textContent()).toBe(…)`**: čtení jednou a porovnání, které nečeká. Použij
  `toHaveText`.
- **Hranice jen na hodnotě „hluboko pod“**: chyba posunutá o pár stovek korun unikne. Ověř nejbližší
  dosažitelné hodnoty kolem hranice.
- **Štítek flaky bez zásahu**: běh je zelený, nestabilita zůstává. Založ ticket.
:::

:::shrnuti
- Test může lhát třemi způsoby: falešně zeleně, falešně červeně a flaky.
- Nejnebezpečnější je falešně zelený test, protože nikoho nevede k zásahu.
- Slabá aserce (`toBeVisible()`, `toContain('Kč')`) platí pro správný i chybný stav. Dobrá aserce
  má očekávanou hodnotu ze specifikace.
- `expect(await …).toBe(…)` čte jednou a nečeká, web-first aserce se opakují do timeoutu.
- Test bez ověření po akci nezjistí, že akce nic neudělala. Přeskočený test nehlídá nic.
- Flaky: časování, závislosti mezi testy, data. Retry je diagnostika, ne léčba.
- Rozhodnutí „chyba je v testu, nebo v aplikaci“ patří člověku.
:::

:::zdroje
- [Playwright: Assertions](https://playwright.dev/docs/test-assertions) – web-first (opakované) aserce, výchozí timeout 5 s a neopakované aserce (stav k prosinci 2026)
- [Playwright: Test retries](https://playwright.dev/docs/test-retries) – kategorie flaky, test selhal napoprvé a při opakování prošel (stav k prosinci 2026)
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations) – `test.skip` a `test.fixme` test nespouštějí (stav k prosinci 2026)
- [Playwright: Test CLI](https://playwright.dev/docs/test-cli) – volby příkazové řádky pro opakované spuštění testů (stav k prosinci 2026)
:::
