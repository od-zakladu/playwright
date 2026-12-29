---
id: m07-l01
nazev: Od test casu k automatizovanému testu
cas: 70
cil: |
  Po této lekci:
  - převedeš manuální test case na test: předpoklady na přípravu, kroky na akce, očekávané výsledky na aserce,
  - rozhodneš, co z test casu do testu nepatří, a hledáš silný důkaz výsledku,
  - napíšeš test na jedno chování, se strukturou Arrange–Act–Assert a s názvem, který se čte jako specifikace,
  - vybereš, které test casy automatizovat jako první,
  - označíš test tagem a anotací s ID test casu a spustíš vybranou sadu přes `--grep`.
pojmy:
  - pojem: Arrange–Act–Assert
    anglicky: AAA
    vysvetleni: |
      Členění testu na tři části: **Arrange** (příprava dat a výchozího stavu), **Act** (akce,
      o kterou v testu jde) a **Assert** (ověření výsledku). Podobně se v BDD píše
      Given–When–Then.
  - pojem: Tag testu
    anglicky: test tag
    vysvetleni: |
      Štítek začínající `@`, například `@smoke`, kterým se test zařadí do sady. Zapisuje se
      volbou `{ tag: '@smoke' }` nebo přímo v názvu a sada se vybírá přes `--grep`.
  - pojem: Anotace
    anglicky: annotation
    vysvetleni: |
      Popisek testu ve tvaru `{ type, description }`, například ID test casu nebo odkaz na
      chybu. Ukáže se v HTML reportu u testu.
  - pojem: Traceability
    anglicky: traceability
    vysvetleni: |
      Dohledatelnost vazeb mezi požadavky, test casy, testy, výsledky a chybami. Pozná se
      z ní, co je pokryté a čeho se týká změna nebo selhání.
kviz:
  - otazka: |
      Krok 5 test casu TC-REG-01 čeká po odeslání registrace čtyři věci. Které z nich patří
      jako aserce do testu, který hlídá, že registrace funguje? (vyber všechny)
    vice: true
    moznosti:
      - text: Hláška o úspěšné registraci v prvku s rolí `alert`.
        spravne: true
        proc: |
          Ano. Je to trvalý a viditelný výsledek odeslání.
      - text: Zelená barva, kterou je hláška o úspěšné registraci vysázená.
        proc: |
          Ne. Barva je vzhled. Funkční test by kvůli ní padal při úpravě stylů, i když
          registrace funguje.
      - text: Registrační formulář po úspěšném odeslání na stránce zmizí.
        spravne: true
        proc: |
          Ano. Je to chování: uživatel nemůže stejnou registraci odeslat znovu.
      - text: Toast „Registrace úspěšná!“, který se na chvíli objeví vpravo nahoře.
        proc: |
          Spíš ne. Po třech sekundách zmizí a nese stejnou informaci jako hláška, takže test
          jen získá další místo, kde může selhat.
  - otazka: |
      Test registrace vyplní formulář, odešle ho a ověří hlášku „Registrace úspěšná!“. Po
      úpravě serveru se hláška dál ukazuje, ale účet se neuloží. Co udělá test a co z toho
      plyne?
    moznosti:
      - text: Selže, protože odpověď serveru bez uloženého účtu aplikace vyhodnotí jako chybu.
        proc: |
          Ne. Stránka se řídí tím, co server odpoví. Když odpoví, že se registrace povedla,
          ukáže hlášku bez ohledu na to, co se opravdu uložilo.
      - text: Projde. Důkazem účtu je až přihlášení novým jménem, to v testu chybí.
        spravne: true
        proc: |
          Ano. Hláška je tvrzení aplikace. Přihlášení novým účtem ověří, že účet existuje.
      - text: Projde, a je to v pořádku, protože uložení účtu má hlídat jiný test.
        proc: |
          Ne. Test se tváří, že hlídá registraci. Registrace bez použitelného účtu je
          nefunkční, takže tenhle test ji měl chytit.
      - text: Selže při druhém běhu, protože stejné jméno půjde zaregistrovat podruhé.
        proc: |
          Ne. Test nic neříká o tom, že by druhá registrace měla selhat, a se správně
          připravenými daty má každý běh jiné jméno.
  - otazka: |
      Test registruje pevné jméno `novak01`. První běh projde, každý další skončí u aserce na
      hlášku s `element(s) not found`. Co je příčina?
    moznosti:
      - text: Prohlížeč si z prvního běhu nese cookies, takže formulář vidí přihlášeného uživatele.
        proc: |
          Ne. Každý test dostává nový kontext bez cookies, to vysvětlila
          [M3 · Anatomie testu](#/lekce/m03-l03/page-cista-karta-prohlizece).
      - text: Server si účet z prvního běhu pamatuje a registraci stejného jména odmítne.
        spravne: true
        proc: |
          Ano. Nový kontext prohlížeče data na serveru nemaže. Předpoklad „jméno neexistuje“
          se zajišťuje jedinečným jménem v každém běhu.
      - text: Hláška se ukáže později, než aserce čeká, a test je proto nestabilní.
        proc: |
          Ne. Nestabilní test padá občas. Tenhle padá pokaždé po prvním běhu, a delší limit
          by na tom nic nezměnil.
      - text: Playwright po prvním úspěchu test neopakuje a aserce nemá co ověřovat.
        proc: Ne. Každé spuštění provede všechny vybrané testy znovu od začátku.
  - otazka: |
      Jeden test přihlásí uživatele, vyhledá produkt, vloží ho do košíku a dokončí objednávku.
      Dnes spadl na vyhledávání. Co z tohoto běhu víš o objednávce?
    moznosti:
      - text: Že funguje, protože ve výpisu chyb o objednávce nic není.
        proc: |
          Ne. K objednávce test vůbec nedošel. Chybějící chyba tu neznamená úspěch.
      - text: Že nefunguje, protože test, který ji ověřuje, skončil jako neúspěšný.
        proc: |
          Ne. Neúspěch celého testu nic neříká o krocích, které se neprovedly.
      - text: Nic, protože první nesplněný krok test ukončil a další se neprovedly.
        spravne: true
        proc: |
          Ano. Po prvním selhání test končí (jak ukázala [M3](#/lekce/m03-l03/aserce-expect)). Kdyby vyhledávání
          a objednávka byly v samostatných testech, report by ukázal výsledek obou.
      - text: Že se ověří sama, až Playwright test po selhání spustí od dalšího kroku.
        proc: |
          Ne. Playwright od dalšího kroku nepokračuje. Opakování, pokud je zapnuté, spustí
          celý test od začátku.
  - otazka: |
      Čtyři scénáře se procházejí při každé regresi a jejich obrazovky se nemění. Teď se stihne
      zautomatizovat jen jeden. Který vybereš?
    moznosti:
      - text: Smazání účtu. Chyba by byla vážná, ale na tenhle kód roky nikdo nesáhl.
        proc: |
          Ne. Dopad je velký, ale pravděpodobnost chyby malá. Na seznam patří, jen ne jako
          první.
      - text: Cena v pokladně. Výpočet se právě přepsal a chyba znamená špatnou částku.
        spravne: true
        proc: |
          Ano. Riziko tvoří pravděpodobnost spolu s dopadem. Čerstvě přepsaný kód se spíš
          rozbije a špatná částka stojí peníze i důvěru.
      - text: Řazení archivu novinek. Kód se nemění a špatné pořadí nikomu neublíží.
        proc: |
          Ne. Pravděpodobnost i dopad jsou malé, takže by test chránil nejméně.
      - text: Odkazy v patičce. Občas některý přestane fungovat, nákup to ale nezdrží.
        proc: |
          Ne. Chyba je pravděpodobná, ale skoro nic nestojí. Samotná četnost chyb velké riziko
          nedělá.
  - otazka: |
      V PowerShellu spustíš `npx playwright test cviceni --grep @smoke`. Místo testů s tagem
      dostaneš hlášku, že u `--grep` chybí argument. Co pomůže?
    moznosti:
      - text: "Uvozovky: `--grep \"@smoke\"` předá zavináč dál jako text."
        spravne: true
        proc: |
          Ano. Bez uvozovek je `@smoke` pro PowerShell zápis splattingu proměnné `smoke`.
          Ta neexistuje, takže Playwright za `--grep` nedostane nic.
      - text: Tag přesunout z volby `tag` do názvu testu, kde ho `--grep` najde.
        proc: |
          Ne. `--grep` najde tag z volby i z názvu. Potíž vzniká dřív, v příkazové řádce.
      - text: Vynechat `--grep` a napsat tag jako další argument za cestu ke složce.
        proc: |
          Ne. Argument bez přepínače vybírá soubory podle cesty, a zavináč by PowerShell
          vyložil stejně.
      - text: Nahradit tag anotací, protože podle anotací se testy vybírají spolehlivěji.
        proc: |
          Ne. Anotace slouží k popisu testu v reportu. Sady se v Playwrightu tvoří tagy.
cviceni:
  - id: m07-c01
    nazev: Registrace podle test casu
    soubor: cviceni/m07/01-registrace.spec.ts
    reseni: reseni/m07/01-registrace.spec.ts
---

{{grafika m07-l01-kresba | Kroky z papírového test casu převedeš na akce v kódu. Z očekávaných výsledků vybereš ty, které ověříš asercemi.}}

Psát akce, aserce a čekat na správný stav už umíš. Teď jde o to, **jaký test napsat** a podle
čeho se rozhodnout. V lekci převedeš jeden manuální test case na automatizovaný test a u
každého řádku rozhodneš, co s ním.

:::proc
Test, který projde, ještě nemusí být dobrý test. Dobrý test hlídá chování, na kterém záleží,
při selhání jasně říká, co se rozbilo, a dá se spustit kdykoli znovu. To jsou otázky návrhu
testů (*test design*).

Navazuje to na [M3 · Anatomie testu](#/lekce/m03-l03/z-test-casu-do-testu), kde k částem test casu přibyly jejich
protějšky v kódu, na [M6 · Web-first aserce](#/lekce/m06-l02) a na výběr toho, co automatizovat,
z [M0 · Proč automatizovat](#/lekce/m00-l02/kolik-to-stoji-roi-automatizace). Izolaci testů a testovací data rozebere
[další lekce](#/lekce/m07-l02), negativní scénáře [třetí lekce](#/lekce/m07-l03).
:::

:::tester
Test case má ID, název, předpoklady, data, kroky a očekávané výsledky. Člověk, který ho
provádí, si domyslí souvislosti, odpustí nepřesnou formulaci a všimne si i divné věci mimo
scénář. Test nedomyslí nic a neověří nic, co v něm není napsané. Převod je proto hlavně
analytická práce s test casem, a tu znáš.
:::

## Test case, který převedeme

Tohle je test case z manuální regresní sady cvičného e-shopu:

| Položka | Obsah |
|---|---|
| **ID** | TC-REG-01 |
| **Název** | Registrace nového uživatele a první přihlášení |
| **Priorita** | Vysoká (smoke) |
| **Předpoklady** | Uživatel není přihlášený. Jméno `novak01` v systému neexistuje. |
| **Data** | Jméno `novak01`, email `novak01@example.com`, heslo `Heslo123` |

| Krok | Akce | Očekávaný výsledek |
|---|---|---|
| 1 | Otevři `/register.html` | Stránka „Registrace“ s formulářem |
| 2 | Vyplň Uživatelské jméno | Pod polem je nápověda „Bude použito pro přihlášení“ |
| 3 | Vyplň Email, Heslo a Potvrzení hesla | Hesla se zobrazují jako tečky |
| 4 | Zaškrtni „Souhlasím s obchodními podmínkami“ | Pole je zaškrtnuté |
| 5 | Klikni na „Zaregistrovat se“ | Zelená hláška „Registrace úspěšná! Nyní se můžete přihlásit.“, formulář zmizí, vpravo nahoře se objeví toast |
| 6 | V hlášce klikni na odkaz „přihlásit“ | Otevře se stránka Přihlášení |
| 7 | Přihlas se novým jménem a heslem | Toast „Přihlášení úspěšné!“, domovská stránka, v hlavičce „Ahoj, novak01!“ a tlačítko „Odhlásit“ |

## Od řádku test casu k řádku kódu

Základní převod má tři pravidla:

- **Předpoklady** se stávají přípravou. Test je nesmí jen předpokládat, musí je zajistit. Když
  je sdílí víc testů, patří do `beforeEach`, jinak na začátek testu.
- **Kroky** se stávají akcemi (`goto`, `fill`, `check`, `click`).
- **Očekávané výsledky** se stávají asercemi (`expect`). Ne nutně všechny a ne nutně doslova.

U každého výsledku si polož dvě otázky: je to chování, které má **tenhle** test hlídat? A dá
se ověřit tak, aby test nepadal z jiných důvodů?

| Řádek test casu | Rozhodnutí | Proč |
|---|---|---|
| Uživatel není přihlášený | nic nepsat | Každý test dostane nový kontext bez cookies. |
| Jméno neexistuje | **jinak**: jedinečné jméno | Server si účty pamatuje do restartu, pevné jméno projde jen jednou. |
| 1: stránka s formulářem | jen `goto` | Chybějící pole prozradí hned další `fill`. |
| 2: nápověda pod polem | vynechat | S registrací účtu nesouvisí. |
| 3: hesla jako tečky | vynechat, případně vlastní test | Je to jiné chování: heslo není čitelné. |
| 4: pole zaškrtnuté | jen `check()` | `check()` stav sám ověří (to ukázala [M6 · Akce](#/lekce/m06-l01/check-a-uncheck)). |
| 5: hláška | **aserce** | Hlavní viditelný výsledek. |
| 5: zelená barva | vynechat | Vzhled patří člověku nebo vizuálnímu testu, který ukáže [M11](#/lekce/m11-l02). |
| 5: formulář zmizí | **aserce** | Uživatel nemůže registraci odeslat znovu. |
| 5 a 7: toasty | vynechat | Po 3 sekundách zmizí a opakují to, co stránka ukazuje trvale. |
| 6: stránka Přihlášení | bez zvláštní aserce | Ověří ji vyplnění a odeslání přihlášení v dalším kroku. |
| 7: adresa, pozdrav, Odhlásit | **aserce** | Důkaz, že nový účet funguje. |

Zbylo pět asercí (hláška, formulář, adresa, pozdrav, tlačítko). Každá další by přidala místo,
kde test může zčervenat kvůli něčemu, co s registrací nesouvisí, třeba kvůli přepsané nápovědě.
Plané poplachy berou sadě důvěru.

Pozor na opačný směr: co z testu vypadne, nehlídá nikdo. Vzhled a to, čeho si člověk všímá
mimochodem, zůstává v ruční nebo explorativní kontrole.

:::pozor Hláška ještě není důkaz
„Registrace úspěšná!“ je tvrzení aplikace. Zkusili jsme to: odpověď serveru jsme v testu
podvrhli tak, že hlásí úspěch a žádný účet neuloží. Aserce na hlášku i na zmizelý formulář
prošly, teprve přihlášení skončilo na „Neplatné přihlašovací údaje“. Proto při převodu hledej
**silný důkaz** výsledku: podle čeho by uživatel poznal, že se to opravdu povedlo?
:::

## Test v kódu

```ts
import { test, expect } from '@playwright/test';

test.describe('Registrace', () => {
  test(
    'nový uživatel se zaregistruje a hned se může přihlásit',
    {
      tag: '@smoke',
      annotation: { type: 'TC', description: 'TC-REG-01' },
    },
    async ({ page }) => {
      // Arrange: předpoklad „jméno neexistuje“ zajišťují data
      const jmeno = `novak${Date.now()}-${test.info().workerIndex}`;
      const heslo = 'Heslo123';
      await page.goto('/register.html');

      // Act: kroky 2 až 5
      await page.getByLabel('Uživatelské jméno').fill(jmeno);
      await page.getByLabel('Email').fill(`${jmeno}@example.com`);
      await page.getByLabel('Heslo').fill(heslo);
      await page.getByLabel('Potvrzení hesla').fill(heslo);
      await page.getByLabel('Souhlasím s obchodními podmínkami').check();
      await page.getByRole('button', { name: 'Zaregistrovat se' }).click();

      // Assert
      const hlaska = page.getByRole('alert');
      await expect(hlaska).toContainText('Registrace úspěšná!');
      await expect(page.getByLabel('Uživatelské jméno')).toBeHidden();

      // Act: kroky 6 a 7
      await hlaska.getByRole('link', { name: 'přihlásit' }).click();
      await page.getByLabel('Uživatelské jméno').fill(jmeno);
      await page.getByLabel('Heslo').fill(heslo);
      await page.getByRole('button', { name: 'Přihlásit se' }).click();

      // Assert: nový účet funguje
      await expect(page).toHaveURL('/');
      await expect(page.getByText(`Ahoj, ${jmeno}!`)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
    },
  );
});
```

Čtyři místa stojí za vysvětlení:

- **Jméno** skládá čas a číslo workera. Čas odlišuje jednotlivé běhy. `workerIndex` je
  jedinečné číslo workeru, takže se jména neshodnou ani u testů, které běží souběžně a sáhnou
  pro čas ve stejné milisekundě.
- **`getByRole('alert')`**, ne `getByText('Registrace úspěšná!')`. Stejný text nese hláška i
  toast, takže textový lokátor skončí na `strict mode violation`
  (popsala ji [M5 · Filtrování a strict mode](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku)).
- **Zmizení formuláře** se ověřuje na poli. Nabízí se tlačítko, jenže to se po kliknutí
  přejmenuje na „Registrace...“. Lokátor se jménem „Zaregistrovat se“ pak nenajde nic a
  `toBeHidden()` projde ještě před odpovědí serveru, když je formulář pořád vidět. To je past
  negativní aserce z [M6](#/lekce/m06-l02/negace-not).
- **Na přesměrování se nečeká zvlášť.** E-shop po přihlášení přesměruje asi po sekundě a
  `toHaveURL` na to počká sama.

## Arrange–Act–Assert

Test se dobře čte, když má tři oddělené části:

```mermaid
flowchart LR
  A["Arrange<br/>data a výchozí stav"] --> B["Act<br/>akce, o kterou jde"]
  B --> C["Assert<br/>ověření výsledku"]
```

Stejné myšlence odpovídá v BDD (vývoji řízeném chováním) zápis **Given–When–Then**: *Given* popisuje výchozí stav,
*When* událost a *Then* očekávaný výsledek. V kódu části odděl prázdným řádkem nebo
komentářem.

Náš test má Act a Assert dvakrát. U E2E scénáře to jde obhájit, pokud všechny kroky slouží
jednomu chování. U malých unit testů se naopak doporučuje jediný Act na test. Varovný signál
je věta „a když už tam jsem, ověřím ještě tohle“: ta patří do dalšího testu.

## Jeden test = jedno chování

Chování je to, co by mohlo stát v akceptačním kritériu: „nový uživatel se zaregistruje a
přihlásí“, „neplatné heslo uživatele nepustí dovnitř“. Neznamená to jeden krok ani jednu
aserci.

Důvod vysvětlila [M3](#/lekce/m03-l03/aserce-expect): první selhání test ukončí. Test, který prochází
registraci, vyhledávání i objednávku, po chybě ve vyhledávání o objednávce neřekne nic a v
reportu svítí jediná červená položka.

Asercí může být pět a pořád jde o jedno chování. Poznáš to podle bug reportu: kdyby selhání
různých asercí vedlo na **různé** reporty o nesouvisejících funkcích, test dělá víc věcí. Kdy
použít obyčejnou a kdy soft aserci, rozebírá [M6 · Web-first aserce](#/lekce/m06-l02/soft-aserce).

:::kapota Není registrace a přihlášení dvojí chování?
Přihlášení je tady **nástroj ověření**, ne testovaná funkce. Když selže, čte se to jako
„registrace nevytvořila použitelný účet“. Přihlášení samo hlídají jiné testy s pevným účtem
`tester`.

Obhajitelná je i druhá varianta: jeden test ověří hlášku a druhý si účet připraví a zkusí se
přihlásit. Selhání pak přesněji ukazuje místo chyby, ale druhý test musí účet nějak vytvořit.
Přípravu přes API, bez klikání ve formuláři, ukáže [M10 · Hybridní testy](#/lekce/m10-l02/hybridni-test).
:::

## Název testu jako specifikace

Report čtou i lidé, kteří kód neotevřou. Název má říkat, **kdo** co udělá a **co se stane**:

| Slabý název | Proč | Lepší |
|---|---|---|
| `test registrace 2` | neříká nic | `nový uživatel se zaregistruje a hned se může přihlásit` |
| `klik na tlačítko a kontrola alertu` | popisuje kroky a implementaci | `neplatné heslo zobrazí chybovou hlášku` |
| `košík` | neříká, co má platit | `košík přičte dopravu 99 Kč k ceně pod 1 000 Kč` |
| `TC-REG-01` | ID bez obsahu | ID do anotace, název popisný |

Název z `test.describe` se ve výpisu a v reportu řadí před název testu:
`Registrace › nový uživatel se zaregistruje a hned se může přihlásit`. Červený řádek pak
skoro sám tvoří nadpis bug reportu.

## Co automatizovat jako první

Regresní sada mívá stovky test casů a cílem není převést všechny. Filtr z
[M0](#/lekce/m00-l02/kdy-se-to-vyplati) zůstává: **riziko, frekvence, stabilita**. Riziko se v testování běžně
posuzuje podle toho, jak je problém pravděpodobný a jaký by měl dopad.

| Scénář | Riziko | Frekvence | Stabilita | Pořadí |
|---|---|---|---|---|
| Přihlášení, košík, objednávka | vysoké | každá regrese | vysoká | nejdřív |
| Registrace (TC-REG-01) | vysoké | každá regrese | vysoká | nejdřív |
| Kontaktní formulář | střední | občas | vysoká | později |
| Stránka, která se každý sprint mění | podle obsahu | často | nízká | počkat |

U každého kandidáta zvaž i úroveň podle [pyramidy z M0](#/lekce/m00-l02/testovaci-pyramida). Desítky kombinací
neplatného hesla a emailu jsou přes rozhraní pomalé a levněji se ověří přes API;
v prohlížeči stačí jeden až dva testy, že se chyba uživateli ukáže.

## Tagy: sady testů

Smoke a regresní sadu vytvoříš **tagy**. Tag začíná `@` a zapisuje se do objektu mezi název a
funkci, nebo přímo do názvu:

```ts
import { test } from '@playwright/test';

// jeden tag ve volbě
test('přihlášení platným účtem', { tag: '@smoke' }, async ({ page }) => { /* … */ });

// víc tagů najednou
test('neplatné heslo zobrazí hlášku', { tag: ['@regrese', '@bezpecnost'] }, async ({ page }) => { /* … */ });

// tag přímo v názvu
test('odhlášení uživatele @regrese', async ({ page }) => { /* … */ });

// tag pro skupinu dostanou všechny testy uvnitř
test.describe('Košík', { tag: '@regrese' }, () => { /* … */ });
```

Sadu vybereš přepínačem `--grep`, opačný výběr dělá `--grep-invert`:

```powershell
npx playwright test --grep "@smoke"               # jen smoke
npx playwright test --grep "@smoke|@bezpecnost"   # aspoň jeden z obou
npx playwright test --grep-invert "@pomale"       # všechno kromě pomalých
```

Za `--grep` je regulární výraz, proto `|` znamená „nebo“. Porovnává se s řetězcem, který
obsahuje název projektu, soubor, název skupiny, název testu a tagy. Proto `--grep "Košík"`
najde i testy bez tagu, které jsou ve skupině Košík.

Kde tag uvidíš, se liší. Výpis běhu ho připíše za název testu:

```text
✓  1 [chromium] › kurzy\playwright\cviceni\m07\01-registrace.spec.ts:15:3 › Registrace › nový uživatel se zaregistruje a hned se může přihlásit @smoke (1.9s)
```

Výpis přes `--list` tag zapsaný ve volbě neukazuje, přestože podle něj `--grep` filtruje:

```text
  [chromium] › cviceni\m07\01-registrace.spec.ts:15:3 › Registrace › nový uživatel se zaregistruje a hned se může přihlásit
```

V HTML reportu je tag štítek `smoke` (bez zavináče) vedle názvu prohlížeče.

## Anotace a traceability

Tag říká, **do které sady** test patří. **Anotace** říká, **k čemu se vztahuje**: ID test
casu, odkaz na chybu nebo požadavek. Má `type` a `description` a testu jich můžeš dát víc jako
pole.

Anotaci lze přidat i za běhu, když se údaj dozvíš až uvnitř testu:

```ts
test.info().annotations.push({ type: 'uživatel', description: jmeno });
```

V HTML reportu, se kterým seznámila [M1 · První běh](#/lekce/m01-l04/html-report), je v detailu testu oddíl **Annotations** s
řádkem `TC: TC-REG-01`. Výjimkou jsou typy začínající `_`, ty report neukazuje.

Tím vzniká **traceability**: z červeného testu dohledáš test case a od něj požadavek. Vazba
funguje oběma směry, při změně požadavku najdeš testy, kterých se týká. Zvol jednu konvenci
(typ anotace a tvar ID) a drž ji v celé sadě.

:::zkus Tagy a výběr
1. Spusť `npx playwright test ukazky --grep "@smoke" --list`. Ukázky tagy nemají, takže
   výsledek je `Error: No tests found.`
2. Zkus `npx playwright test ukazky --grep @smoke` bez uvozovek a porovnej hlášku.
3. Vezmi poznámky k osmi test casům z [M0](#/lekce/m00-l02/kdy-se-to-vyplati) a u těch, které chceš
   automatizovat, urči pořadí podle rizika, frekvence a stability.

:::odpoved
Bez uvozovek čte PowerShell `@smoke` jako *splatting*, tedy rozbalení proměnné `smoke` do
parametrů příkazu. Taková proměnná neexistuje, takže za `--grep` nic nepřijde. Na konci příkazu to skončí hláškou
`error: option '-g, --grep <grep>' argument missing`. Když za tagem následuje další přepínač,
třeba `--list`, spolkne ho `--grep` jako hledaný text a výsledek je `Error: No tests found.`
:::
:::

## Cvičení: TC-REG-01 jako test

Převeď TC-REG-01 do souboru `kurzy/playwright/cviceni/m07/01-registrace.spec.ts`. Začni tím,
že test case projdeš ručně v prohlížeči. Potom v kostře doplň přípravu, akce a aserce, dej
testu popisný název, tag `@smoke` a anotaci s ID `TC-REG-01` a smaž řádek s `throw`.

Test musí projít pokaždé, i opakovaně a souběžně:

```powershell
npx playwright test cviceni/m07/01-registrace.spec.ts --repeat-each=5 --workers=4
```

Cvičení nemá kontrolu bugem, žádný bug v e-shopu registraci nerozbíjí. Ověření v učebnici
pozná jen to, že test prošel, takže sílu asercí zkontroluj podle tabulky výše.

{{cviceni m07-c01}}

:::omyly
- **Pevné jméno.** Druhý běh skončí na aserci hlášky: `expect(locator).toContainText(expected)
  failed` a `Error: element(s) not found`. Na snímku je pod polem „Uživatelské jméno již
  existuje“. Oprava: jméno s časem a číslem workera.
- **Heslo kratší než 6 znaků.** Stránka formulář neodešle, hláška se neukáže a u pole stojí
  „Heslo musí mít alespoň 6 znaků“.
- **Tag bez zavináče** (`{ tag: 'smoke' }`). Soubor se nenačte a běh skončí na
  `Error: Tag must start with '@'`.
- **`annotations` místo `annotation`** v objektu testu. Test projde, ale anotaci nedostane.
  VS Code řádek podtrhne: `'annotations' does not exist in type 'TestDetails'`.
:::

:::shrnuti
- Předpoklady se stávají přípravou, kroky akcemi a očekávané výsledky asercemi, ale ne 1 : 1.
- Vynech vzhled, přechodné prvky a kontroly, které s chováním nesouvisí.
- Hledej silný důkaz: nový účet ověří přihlášení, ne hláška.
- Jeden test ověřuje jedno chování; aserce může mít víc.
- Test člení Arrange–Act–Assert a jeho název se čte jako specifikace.
- Nejdřív automatizuj to, co je rizikové, časté a stabilní.
- Tag tvoří sadu (`--grep "@smoke"` v uvozovkách), anotace váže test na ID test casu.
:::

:::zdroje
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations),
  [TestConfig.grep](https://playwright.dev/docs/api/class-testconfig#test-config-grep) a
  [TestInfo.workerIndex](https://playwright.dev/docs/api/class-testinfo#test-info-worker-index)
  – tagy, `--grep`, anotace v reportu a číslo workera (stav k prosinci 2026).
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices) – ověřovat chování,
  které vidí uživatel, a držet testy nezávislé (stav k prosinci 2026).
- [ISTQB: Certified Tester Foundation Level Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
  – traceability (1.4.4) a hodnocení rizika (5.2) (stav k prosinci 2026).
- [Microsoft Learn: Unit testing best practices](https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-best-practices)
  a [Cucumber: Gherkin Reference](https://cucumber.io/docs/gherkin/reference/) –
  Arrange–Act–Assert, jeden Act v unit testu a Given–When–Then (stav k prosinci 2026).
- [Microsoft Learn: about_Splatting](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_splatting)
  – význam zavináče v PowerShellu (stav k prosinci 2026).
:::
