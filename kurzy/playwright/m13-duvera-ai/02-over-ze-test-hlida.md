---
id: m13-l02
nazev: Ověř, že test hlídá
cas: 60
cil: |
  Po této lekci:
  - vysvětlíš myšlenku mutačního testování a vztah bug módu k ní,
  - u konkrétní aserce umíš říct, co by se muselo v aplikaci rozbít, aby zčervenala,
  - ověříš bug módem, že test chytí chybu, kterou má chytit,
  - napíšeš test změny množství v košíku tak, aby ho chyba nepropustila, i když předem nevíš, co přesně se rozbije.
pojmy:
  - pojem: Mutační testování
    anglicky: mutation testing
    vysvetleni: |
      Postup, při kterém do aplikace záměrně vneseš malou chybu a podíváš se, jestli
      ji testy zachytí. Zčervená-li test, hlídá. Zůstane-li zelený, ten kus
      chování nehlídá nic. Myšlenku popsali DeMillo, Lipton a Sayward v roce 1978.
  - pojem: Mutant
    anglicky: mutant
    vysvetleni: |
      Aplikace s jednou záměrně vnesenou chybou. V kurzu je mutantem e-shop se zapnutým
      bugem z bug módu. Test mutanta „zabije“, když na něm zčervená.
kviz:
  - otazka: |
      Test přidá do košíku jeden kus trička a ověří, že počítadlo v hlavičce ukazuje
      `1`. Zapneš bug `kosik-pocitadlo` (počítadlo ukazuje počet druhů zboží místo
      kusů) a test zůstane zelený. Co z toho plyne?
    moznosti:
      - text: Bug mód je rozbitý, test přece ověřuje počítadlo.
        proc: |
          Bug mód funguje. Jeden druh zboží o jednom kusu dává `1` při správném i chybném
          počítání, takže se oba stavy v tomhle testu neliší.
      - text: Test nehlídá rozdíl mezi kusy a druhy zboží, protože ho zvolená data nerozliší.
        spravne: true
        proc: |
          Přesně. Aserce je v pořádku, ale data jsou slabá. Dva kusy jednoho zboží dají `2`
          správně a `1` s bugem, takže teprve takový test zčervená.
      - text: Test je dobrý, bug se v praxi stejně nestane.
        proc: |
          Tohle není úvaha o pravděpodobnosti. Test, který nezčervená ani na chybě, kterou
          měl hlídat, nehlídá nic, ať je chyba jakkoli vzácná.
  - otazka: |
      U aserce `await expect(page.getByTestId('cart-total')).toBeVisible()` se ptáš: „co by
      se muselo rozbít, aby zčervenala?“ Jaká odpověď je správná?
    moznosti:
      - text: Musel by se rozbít výpočet ceny v košíku.
        proc: |
          Výpočet ceny může být rozbitý a „Celkem“ pořád bude vidět. Aserce na to nereaguje.
      - text: Musel by zmizet prvek s celkovou cenou. Výpočet nehlídá.
        spravne: true
        proc: |
          Ano. Taková odpověď je znamení slabé aserce: zčervená jen při zmizení prvku,
          ne při špatné částce.
      - text: Nemohlo by se rozbít nic, protože Playwright aserci vždy splní.
        proc: |
          Aserce selže, pokud prvek na stránce není. Jen je to jediná chyba, kterou ohlídá.
  - otazka: |
      Zapneš bug `kosik-soucet` (celková cena se nenásobí množstvím) a test, který ověřuje
      `2 × 499 Kč` v košíku, zčervená. Co z toho plyne?
    moznosti:
      - text: Že test hlídá výpočet ceny v košíku, aspoň pro tuhle chybu.
        spravne: true
        proc: |
          Přesně. Tahle chyba by se neschovala. O jiných chybách, třeba o dopravě nebo počítadle,
          to nic neříká.
      - text: Že je test úplný a nemusí se už nic ověřovat.
        proc: |
          Jedna zabitá chyba ještě neznamená, že test hlídá všechno. Bug mód ověřuje jednu
          chybu po druhé.
      - text: Že je aplikace v pořádku.
        proc: |
          Opak. Test zčervenal, protože aplikace s bugem počítá špatně. Zdravá aplikace test
          má vždy splnit.
  - otazka: |
      Test přihlášení ověří jen to, že po odeslání formuláře je na stránce vidět nějaký nadpis.
      Jak zjistíš jeho slabinu, aniž znáš konkrétní bug?
    moznosti:
      - text: Přečíst název testu a věřit mu.
        proc: |
          Název je tvrzení autora, ne důkaz. Hlídá to, co dělá aserce.
      - text: Zeptat se, co by se muselo rozbít, aby aserce zčervenala, a ověřit odpověď. Nadpis je vidět i po přihlášení s nesprávným heslem.
        spravne: true
        proc: |
          Ano. Aserce na existenci prvku platí pro správný i chybný stav. Požadavek říká,
          co přesně se po akci má stát, a test má ověřit právě tyto důsledky.
      - text: Spustit test víckrát a ověřit, že je stabilní.
        proc: |
          Stabilita je jiná otázka než hlídání. Test, který stabilně zeleně prochází vedle chyby,
          je stabilně falešně zelený (to ukázala lekce [M13 · Kdy test lže](#/lekce/m13-l01/falesne-zeleny-test)).
  - otazka: |
      Ověříš test bug módem a projde na všech vyzkoušených bugech. Říká to, že test
      zachytí každou chybu košíku?
    moznosti:
      - text: Ano, bugy z bug módu pokrývají všechny možné chyby.
        proc: |
          Seznam bugů je konečný a vybrali jsme ho my. Skutečná chyba může být jiná.
      - text: Ne. Říká to jen to, že test zachytí chyby, které jsi vyzkoušel. Proto test navíc ověřuje všechny důsledky požadavku, ne jen ty, na které bugy z kurzu míří.
        spravne: true
        proc: |
          Přesně. Bug mód je kontrola, ne záruka. Proto cvičení u této lekce nechce, aby
          sis hledal chybu: chce test požadavku, který bude hlídat všechny důsledky.
      - text: Ano, pokud test dostane zelenou i na zdravém e-shopu.
        proc: |
          Zelená na zdravém e-shopu neříká nic o chybách. K ověření hlídání potřebuješ
          i červenou na rozbitém.
cviceni:
  - id: m13-c02
    nazev: Množství v košíku
    soubor: cviceni/m13/02-mnozstvi-v-kosiku.spec.ts
    reseni: reseni/m13/02-mnozstvi-v-kosiku.spec.ts
    bug: skryta-m13-1
---

{{grafika m13-l02-kresba | Test vyzkoušíš záměrnou chybou jako hlásič kouře sirkou. Když kvůli ní selže právě ta aserce, která ji má odhalit, víš, že tuhle chybu hlídá.}}

Zelený test po první lekci tohoto modulu už nepovažuješ za důkaz. Tahle lekce dává do ruky
způsob, jak důkaz získat: aplikaci na chvíli rozbiješ a podíváš se, jestli to test pozná.

:::proc
V [M13 · Kdy test lže](#/lekce/m13-l01/slaba-aserce) je vidět, že test s asercí `toBeVisible()` zůstane
zelený i s chybou v dopravě. Tady z toho uděláš postup, který použiješ na každý test:
**zkus ho rozbít**. Otázku „co by se muselo rozbít, aby tahle aserce zčervenala?“ z předchozí lekce
tu spojíš s ověřením, které na ni odpoví pokusem. Na lekci navazuje
[AI jako pomocník](#/lekce/m13-l03), kde stejný postup použiješ na test, který napsala AI.
:::

:::tester Z manuálního testování už znáš
Když píšeš test case, ptáš se, jak by se chyba projevila a jestli ji tvůj krok uvidí. Při
revizi cizího test casu si třeba říkáš: „kdyby tohle nefungovalo, všiml bych si?“ Přesně
to tady děláš s automatizovaným testem, jen místo představy chybu skutečně zapneš.
:::

## Mutační testování

Myšlenka je jednoduchá. Vezmeš aplikaci, která funguje, a **záměrně do ní vneseš malou
chybu**. Pak spustíš testy. Pokud zčervenají, hlídají. Pokud zůstanou zelené, aplikace
s chybou prošla a ta oblast je bez ochrany. Aplikace s jednou záměrně vnesenou chybou se
nazývá **mutant** (anglicky *mutant*) a postupu se říká **mutační testování**
(*mutation testing*). Myšlenku v roce 1978 popsali DeMillo, Lipton a Sayward; odkaz na
jejich článek je ve zdrojích.

Pro tento kurz se hodí tahle definice: mutant je **e-shop se zapnutým bugem**. Test ho
„zabije“, když na něm zčervená. Test, který mutanta nezabije, má v daném místě slepou
skvrnu.

## Bug mód jako ruční mutační testování

Bug mód, se kterým od [M1](#/lekce/m01-l04/bug-mod-v-overeni) pracuje ověření cvičení, je přesně ten mechanismus. E-shop umí na povel
rozbít konkrétní věc a ty se můžeš podívat, co s tím test udělá. Zapnout bug lze na stránce
[Bug mód](#/bugy) nebo proměnnou prostředí:

```powershell
$env:ESHOP_BUG="kosik-soucet"
npx playwright test cviceni/m06/02-kosik-soucet.spec.ts
Remove-Item Env:ESHOP_BUG
```

Postup má čtyři kroky:

1. **Spusť test na zdravém e-shopu.** Musí být zelený. Červený test na zdravé aplikaci
   nic nedokazuje, protože nevíš, jestli je rozbitý on, nebo aplikace.
2. **Vyber bug, který patří k tomu, co test hlídá.** Test ceny v košíku rozbíjí
   `kosik-soucet`, test počítadla `kosik-pocitadlo`. Seznam bugů najdeš na stránce Bug mód.
3. **Spusť test s tímto bugem.** Má zčervenat.
4. **Zčervenal? Hlídá.** Nezčervenal? Právě jsi našel falešně zelený test. Oprav ho a
   ověř znovu.

### Příklad: test, který bug nepozná

Test přidá do košíku jedno tričko a ověří počítadlo v hlavičce:

```ts
await page.request.post('/api/cart/add', { data: { productId: 5, quantity: 1 } });
await page.goto('/cart.html');
await expect(page.getByTestId('cart-count')).toHaveText('1');
```

Aserce je přesná, a přesto neodliší, jestli počítadlo počítá kusy, nebo druhy zboží. Jedno
tričko je jeden kus i jeden druh, takže `1` vyjde v obou případech. S bugem `kosik-pocitadlo`
zůstane test zelený. Oprava je v datech, ne v aserci: přidej dva kusy téhož zboží.
Správné počítání ukáže `2`, chybné `1`:

```ts
await page.request.post('/api/cart/add', { data: { productId: 5, quantity: 2 } });
await page.goto('/cart.html');
await expect(page.getByTestId('cart-count')).toHaveText('2');
```

Z toho plyne pravidlo pro návrh testu: volit **data, ve kterých se správné a chybné
chování liší**. Samotná přesná aserce nestačí, když dosadíš hodnoty, u kterých vyjde
totéž tak či tak.

### Příklad: aserce, která nic nehlídá

Test `toBeVisible()` na „Celkem“ zůstane zelený i s `kosik-soucet`, protože „Celkem“ je
vidět i s chybným součtem. Přesná aserce `toHaveText('1 097 Kč')` pro dvě trička (2 × 499 Kč
plus doprava 99 Kč) s bugem zčervená, protože se množství nenásobí a vyjde jiná částka.

### Jak číst výsledek

Po běhu s bugem mohou nastat tři situace a každá znamená něco jiného:

| Výsledek s bugem | Význam | Co dělat |
|---|---|---|
| Test zčervenal na aserci, která se týká chyby | Test chybu chytil správně | Nic, test hlídá |
| Test zůstal zelený | Test chybu nechytil | Posílit aserci, nebo změnit data |
| Test zčervenal, ale z jiného důvodu (například nenašel lokátor) | Červená je náhoda, ne důkaz | Přečti chybové hlášení a ověř, že padá aserce o chybě |

Třetí řádek se přehlíží nejčastěji. Červená barva ještě neznamená, že test chybu chytil.
Přečti si hlášení: pokud selhal lokátor nebo čekání, test by zčervenal i na zdravé aplikaci
při jiné změně stránky a bug nezachytil. Správně selže aserce, která ověřuje právě to, co bug
pokazil.

## Otázka, kterou si klást u každé aserce

U každé aserce, ať ji píšeš ty, kolega nebo AI, si polož otázku:

> Co by se muselo v aplikaci rozbít, aby tahle aserce zčervenala?

Odpovědi se dají rozdělit do tří skupin:

| Odpověď | Co to znamená |
|---|---|
| Konkrétní chování („částka by se přestala násobit množstvím“) | Aserce něco hlídá |
| „Musel by zmizet prvek“ | Slabá aserce, hlídá existenci |
| „Nevím“ nebo „nic“ | Aserce nehlídá nic |

Ke každé odpovědi patří pokus. Pokud existuje bug, který by měl aserci shodit, zapni ho.
Pokud takový bug v bug módu není, aspoň si chybu představ a zeptej se, jestli ji test
pozná. Nedokážeš-li popsat chybu, kterou by aserce chytila, nemáš o jejím významu žádný
důkaz. E-shop přitom nepřepisuj: bug mód je k tomu určený a kód aplikace zůstane
nedotčený.

## Bug mód nestačí: hlídej požadavek

Bug mód ověřuje jednu chybu po druhé, a to jen z těch, které jsou v seznamu. Skutečná chyba
může být jiná. Proto se vyplatí obrátit postup: nezačínej otázkou „čím rozbiju tenhle
test“, ale **požadavkem**. Požadavek často říká, že se po akci změní víc věcí najednou. Změna
množství v košíku mění pole množství, cenu řádku, souhrn, celkem a počítadlo v hlavičce.
Test, který ověří všechno, co požadavek slibuje, pozná i chybu, která zasáhne jen jednu
z těch věcí. Test, který ověří jen jednu z nich, propustí chybu v ostatních.

To je také důvod, proč má test ověřovat **konkrétní výsledek** („celkem je 996 Kč“), ne
jen to, že se na stránce něco zobrazilo („souhrn je vidět“). Existenci prvku splní správná
i chybná aplikace.

:::pozor Červená s bugem nestačí
Test, který zčervená s jedním bugem, může stále propouštět jiné chyby. Bug mód je kontrola,
ne důkaz úplnosti. Úplnost se jmenuje: ověřit **všechny důsledky požadavku**.
:::

:::kapota Proč nestačí zelená na zdravé aplikaci
Zelená na zdravém e-shopu dokazuje jen to, že aplikace a test se shodují. Test, který by
prošel i na rozbité aplikaci, se na zdravé chová stejně jako test, který chybu opravdu
hlídá. Rozdíl odhalí jen běh na rozbité aplikaci, a to je přesně to, co dělá bug mód.
Mutantem je tedy „aplikace, která má selhat“ a test se zkouší tím, že na ni musí
zareagovat.
:::

## Cvičení: množství v košíku

Zadání cvičení je napsáno jako požadavek, stejně jako ho dostaneš v práci: uživatel má v
košíku jeden hrnek Bug Mug za 299 Kč a změní jeho množství na 3 kusy. Soubor
`cviceni/m13/02-mnozstvi-v-kosiku.spec.ts` obsahuje dva testy s TODO. Doplň aserce tak,
aby ověřily vše, co požadavek slibuje.

{{cviceni m13-c02}}

Postup:

1. Přečti požadavek v hlavičce souboru a rozepiš si očekávané hodnoty. Spočítej je ze
   specifikace: řádek 3 × 299 Kč, doprava, celkem a počítadlo.
2. Doplň první test: změna množství, pak aserce na všechny důsledky.
3. Doplň druhý test: změna množství, obnovení stránky, aserce znovu. Obnovení
   načte košík znovu, takže test ověří i stav po novém načtení stránky.
4. U každé aserce si polož otázku z lekce a zapiš odpověď. Odpověď „nic by ji neshodilo“
   znamená, že aserci posiluješ.
5. Spusť soubor na zdravém e-shopu: musí být zelený.
6. Klikni na „Ověřit cvičení“. Ověření pustí test i na dalších verzích e-shopu. Test musí
   zůstat zelený na zdravé verzi a zčervenat tam, kde požadavek neplatí.

Které verze to jsou, ti ověření neřekne. Hlídej požadavek. Čím přesněji aserce vyjadřují požadavek, tím méně záleží na tom, co přesně se kde rozbije.

:::zkus Zeptej se AI, jak by otestovala změnu množství
Máš-li po ruce AI asistenta, popiš mu požadavek ze cvičení a požádej o test. Pak se u každé
jeho aserce zeptej: „co by se muselo rozbít, aby zčervenala?“ Neposílej mu tajné údaje
ani firemní kód. Cvičení se bez AI obejde.
:::

:::omyly
- **Aserce na existenci místo na výsledek**: `toBeVisible()` na souhrnu platí pro správnou
  i chybnou částku. Ověř konkrétní hodnotu.
- **Data, ve kterých se správné a chybné chování neliší**: jeden kus jednoho zboží ukáže `1` kus
  i `1` druh. Zvol množství, u kterého se rozdíl ukáže.
- **Test jen pro jednu hodnotu**: jediná dvojice vstupu a výstupu může vyjít správně i při
  chybném výpočtu. Přidej druhou, odlišnou hodnotu, aby se správné a chybné chování rozešlo.
- **Očekávaná hodnota opsaná z aplikace**: test pak potvrdí i chybu. Spočítej ji z pravidel.
- **„S jedním bugem zčervenal, takže je hotovo“**: bug mód je výběr z konečného seznamu.
  Ověřuj všechny důsledky požadavku.
:::

:::shrnuti
- Mutační testování: do aplikace vneseš záměrnou chybu a podíváš se, jestli test zčervená.
- Bug mód je ruční mutační testování: mutant je e-shop se zapnutým bugem.
- Postup: zelený na zdravé, vybrat vhodný bug, spustit, červená znamená, že test hlídá.
- Test, který s bugem zůstane zelený, je falešně zelený. Oprava bývá v datech nebo v aserci.
- U každé aserce otázka: „co by se muselo rozbít, aby zčervenala?“ Odpověď „zmizel prvek“
  nebo „nic“ znamená slabou aserci.
- Bug mód je kontrola, ne záruka. Hlídej všechny důsledky požadavku a ověřuj konkrétní výsledek, ne jen existenci prvku.
:::

:::zdroje
- [DeMillo, Lipton, Sayward: Hints on Test Data Selection: Help for the Practicing Programmer](https://doi.org/10.1109/C-M.1978.218136) – IEEE Computer 11(4), s. 34-41, duben 1978; původní článek, ve kterém autoři popsali myšlenku mutačního testování (odkaz na bibliografický záznam, text článku se v kurzu necituje)
- [Playwright: Assertions](https://playwright.dev/docs/test-assertions) – web-first aserce `toHaveText` a `toHaveValue` (stav k prosinci 2026)
:::
