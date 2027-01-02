---
id: m07-l03
nazev: Negativní scénáře a anti-patterny
cas: 75
cil: |
  Po této lekci:
  - převedeš třídy ekvivalence a hraniční hodnoty na testovací data a řekneš, co takový test nehlídá,
  - napíšeš negativní test, který ověří odmítnutí i nezměněný stav a má aserce ve správném pořadí,
  - poznáš v testu dvanáct častých anti-patternů, vysvětlíš, proč škodí, a opravíš je.
pojmy:
  - pojem: Negativní test
    anglicky: negative test
    vysvetleni: |
      Test, který ověřuje, že aplikace neplatný vstup nebo nepovolenou akci **odmítne**: dá to
      najevo a nezmění stav.
  - pojem: Anti-pattern
    anglicky: anti-pattern
    vysvetleni: |
      Zápis nebo postup, který vypadá rozumně, ale má prokazatelně špatný důsledek: nestabilní
      test, test, který nic nehlídá, nebo drahou údržbu.
  - pojem: Hraniční hodnoty v automatizaci
    anglicky: boundary value analysis
    vysvetleni: |
      Technika z manuálního testování převedená do testovacích dat: hodnota na hranici a její
      soused za hranicí, každá jako jeden řádek parametrizovaného testu.
kviz:
  - otazka: |
      Test zadá špatné heslo, klikne na „Přihlásit se“ a ověří jen
      `toHaveURL(/login\.html/)` a `toBeHidden()` na textu „Přihlášení úspěšné!“. Co udělá se
      zapnutým bugem `login-libovolne-heslo`, kdy server pustí existujícího uživatele s
      jakýmkoli heslem?
    moznosti:
      - text: Spadne na adrese, protože e-shop po úspěšném přihlášení přejde na `/`.
        proc: |
          Ne. Přesměrování přijde asi za sekundu. `toHaveURL` porovná adresu hned, ta ještě
          sedí, a tím aserce končí.
      - text: Projde, obě aserce platí dřív, než aplikace na kliknutí zareaguje.
        spravne: true
        proc: |
          Ano. Web-first aserce čeká jen do chvíle, kdy podmínka platí. Tady platí hned.
      - text: Spadne na toastu, protože `toBeHidden()` počká, jestli se neukáže.
        proc: |
          Ne. `toBeHidden()` nečeká, jestli se prvek objeví. Skončí, jakmile je skrytý, a
          před odpovědí serveru skrytý je.
      - text: Bude nestabilní, protože výsledek vždy závisí na rychlosti serveru.
        proc: |
          Ne. Aby test spadl, musela by aplikace zareagovat dřív než první kontrola. V našich
          opakovaných bězích prošel pokaždé, a to je horší než nestabilita.
  - otazka: |
      Košík má dopravu zdarma od 1 000 Kč včetně. Sada ověřuje „Celkem“ pro zboží za 299, 998 a
      1 095 Kč. Kterou chybu v kódu nezachytí?
    moznosti:
      - text: Hranice se porovnává s cenou zboží, ke které je už přičtená doprava.
        proc: |
          Tuhle zachytí. 998 + 99 je 1 097, takže nákup za 998 Kč dostane dopravu zdarma a
          „Celkem“ nesedí.
      - text: Podmínka pro dopravu zdarma není splněná nikdy a doprava se účtuje vždy.
        proc: |
          Tuhle zachytí zástupce nad hranicí: místo 1 095 Kč by „Celkem“ ukázalo 1 194 Kč.
      - text: Místo „od 1 000 Kč“ je naprogramované „nad 1 000 Kč“.
        spravne: true
        proc: |
          Ano. `>` a `>=` se liší jen při přesně 1 000 Kč a takový košík z ceníku neposkládáš.
          Ověřit to jde na úrovni, kde se dá cena zadat libovolně.
      - text: Doprava zdarma platí pro každý nákup bez ohledu na cenu zboží.
        proc: |
          Tuhle zachytí oba zástupci pod hranicí, chybělo by jim 99 Kč.
  - otazka: |
      UI test registrace zadá email `novak.example.com` a ověří hlášku „Zadejte platný email“.
      Co z toho víš o validaci emailu na serveru?
    moznosti:
      - text: Že funguje, protože bez souhlasu serveru by se hláška neukázala.
        proc: |
          Ne. Tuhle hlášku vypisuje skript stránky. Server má pro neplatný email jiný text.
      - text: Nic, formulář s tímto emailem se na server vůbec neodeslal.
        spravne: true
        proc: |
          Ano. Stránka odeslání zastaví sama. Server ověří až test, který ji obejde přes API
          (takový test napíšeš v [M10](#/lekce/m10-l01)).
      - text: Že funguje, protože stránka i server používají stejné pravidlo.
        proc: |
          Ne. I když je pravidlo dnes stejné, test ho na serveru nespustil. Kdyby ho odtamtud
          někdo smazal, zůstane zelený.
      - text: Že nefunguje, jinak by test ukázal hlášku serveru místo hlášky stránky.
        proc: |
          Ne. Chybějící serverovou hlášku nelze vyložit jako chybu serveru, požadavek k němu
          nedošel.
  - otazka: |
      Aserce na chybovou hlášku je v `try` a v `catch` je jen `console.log`. E-shop běží s
      bugem `login-bez-hlasky`, takže se hláška neukáže. Jak test dopadne?
    moznosti:
      - text: Selže, protože Playwright si nesplněnou aserci zapamatuje i uvnitř `try`.
        proc: |
          Ne. Takhle se chová `expect.soft`. Obyčejná aserce jen vyhodí chybu, a tu `catch`
          zachytí.
      - text: Skončí jako přeskočený, protože po chybě se zbytek testu neprovede.
        proc: |
          Ne. Po `catch` kód pokračuje dál. Chycená chyba test nepřeskočí, k tomu slouží
          `test.skip` nebo `test.fixme`.
      - text: Projde a o nesplněné aserci zbude jen řádek ve výpisu běhu.
        spravne: true
        proc: |
          Ano. Chyba se k testu nedostala, takže ho Playwright vyhodnotí jako úspěšný.
      - text: Bude označený jako flaky a Playwright ho podle nastavení zopakuje.
        proc: |
          Ne. Flaky je test, který nejdřív selhal a při opakování prošel. Tenhle neselhal.
  - otazka: |
      Po špatném heslu test ověří
      `await expect(page.locator('#login-error-message')).toHaveText('Neplatné přihlašovací údaje')`.
      Bug `login-bez-hlasky` text do prvku zapíše, ale rámeček s hláškou nezobrazí. Co se
      stane?
    moznosti:
      - text: Test spadne, protože web-first aserce pracuje jen s viditelnými prvky.
        proc: |
          Ne. `toHaveText` čte text prvku i tehdy, když je skrytý. Viditelnost je samostatná
          kontrola.
      - text: Test spadne na `strict mode violation`, text nese i skrytý rámeček.
        proc: |
          Ne. Lokátor přes `id` najde jediný prvek. Rámeček kolem má jiné `id`.
      - text: Test projde, ačkoli uživatel po kliknutí žádnou hlášku nevidí.
        spravne: true
        proc: |
          Ano. Test se ptá, co je v DOM, ne co je vidět. `getByRole('alert')` skrytý rámeček
          nenajde a test by spadl (z [M5](#/lekce/m05-l01/lokator-je-popis-ne-prvek) už víš proč).
      - text: Test počká do vypršení limitu a pak skončí jako přeskočený.
        proc: |
          Ne. Nesplněná aserce končí selháním, ne přeskočením. A tahle se navíc splní hned.
  - otazka: |
      V jednom ze souborů zůstalo `test.only`. Na svém počítači spustíš celou složku
      `cviceni/m07`. Co uvidíš?
    moznosti:
      - text: Všechny testy, jen ten s `.only` proběhne jako první.
        proc: |
          Ne. `.only` nemění pořadí, ale výběr.
      - text: Chybu `item focused with '.only' is not allowed`, běh nezačne.
        proc: |
          Tak to dopadne na CI, kde je zapnuté `forbidOnly` (config rozebírá [M11](#/lekce/m11-l01/soubeh-a-chovani-na-ci)). Lokálně
          ho config kurzu vypíná.
      - text: Jen testy z toho souboru, ostatní soubory se spustí celé.
        proc: |
          Ne. Výběr platí pro celý běh, ne pro jeden soubor.
      - text: Jen označený test a zelený souhrn, ostatní se nespustí.
        spravne: true
        proc: |
          Ano. Souhrn hlásí `1 passed` a nic neupozorní, že zbytek sady neběžel.
cviceni:
  - id: m07-c03
    nazev: Negativní testy přihlášení
    soubor: cviceni/m07/03-prihlaseni-negativni.spec.ts
    reseni: reseni/m07/03-prihlaseni-negativni.spec.ts
    bug: login-libovolne-heslo
  - id: m07-c04
    nazev: Hranice dopravy zdarma
    soubor: cviceni/m07/04-doprava-hranice.spec.ts
    reseni: reseni/m07/04-doprava-hranice.spec.ts
    bug: doprava-hranice
  - id: m07-c05
    nazev: Code review testů přihlášení (volitelné)
    soubor: cviceni/m07/05-code-review.spec.ts
    reseni: reseni/m07/05-code-review.spec.ts
    bug: login-bez-hlasky
---

{{grafika m07-l03-kresba | Špatný klíč nepasuje, zámek zůstane zavřený a test projde. U přihlášení nejdřív ověř chybovou hlášku, teprve pak nezměněnou adresu a to, že uživatel zůstal odhlášený.}}

Dosavadní testy hlavně ověřovaly, že aplikace udělá, co má. Tahle lekce přidává scénáře, ve
kterých má odmítnout, převádí hraniční hodnoty do testovacích dat a prochází chyby, kvůli
kterým bývá test zelený nad rozbitou aplikací.

:::proc
Test přihlášení se správným heslem neřekne nic o tom, jestli nefunguje i to špatné. Na to jsou
negativní scénáře. Bývají monotónní (stejný postup, pět neplatných vstupů), takže se při ruční
regresi snadno ošidí a automatizace se na ně hodí.

Navazuje to na [M6 · Web-first aserce](#/lekce/m06-l02), na [převod test casu](#/lekce/m07-l01)
a na [parametrizované testy](#/lekce/m07-l02/parametrizovane-testy). Katalog chyb ke konci poslouží jako seznam pro
review, ke kterému se vrátí [M12 · Testy v týmu](#/lekce/m12-l02/code-review-testu).
:::

:::tester
Třídy ekvivalence, hraniční hodnoty i negativní scénáře platí beze změny. Mění se dvě věci.
Další hodnota navíc je ručně pár sekund práce při každé regresi, v automatizaci jeden řádek
dat, který ale stojí čas při každém běhu. Zástupce tříd proto vybíráš dál. A test si nevšimne
ničeho, co nemá v aserci: když po špatném hesle něco divně problikne, člověk to zahlédne, test
ne.
:::

## Hodnoty z tabulky do kódu

Ekvivalence dělí data na **platné** a **neplatné** třídy a z každé stačí zástupce. Analýza
hraničních hodnot přidá okraje uspořádaných tříd, protože právě na nich se v implementaci
chybuje nejčastěji. Registrace v e-shopu chce jméno aspoň o 3 znacích (stránka před kontrolou
ořízne mezery na krajích) a heslo aspoň o 6:

| Hodnota | Třída | Očekávání |
|---|---|---|
| heslo o 5 znacích | neplatná, těsně pod hranicí | hláška u pole |
| heslo o 6 znacích | platná, na hranici | registrace projde |
| jméno `ab` | neplatná, těsně pod hranicí | hláška u pole |
| jméno `"  ab "` | v poli 5 znaků, po oříznutí 2 | hláška u pole |

Poslední řádek z pravidla „aspoň 3 znaky“ nevyčteš. Takové třídy se najdou explorací nebo
v kódu. Neplatné řádky mají stejný postup i druh očekávání, takže z nich je
[parametrizovaný test](#/lekce/m07-l02/parametrizovane-testy) z minulé lekce:

```ts
import { test, expect } from '@playwright/test';

const NEPLATNE = [
  { popis: 'jméno o 2 znacích', jmeno: 'ab', heslo: 'Heslo123',
    hlaska: 'Uživatelské jméno musí mít alespoň 3 znaky' },
  { popis: 'jméno o 2 znacích obalené mezerami', jmeno: '  ab ', heslo: 'Heslo123',
    hlaska: 'Uživatelské jméno musí mít alespoň 3 znaky' },
  { popis: 'heslo o 5 znacích', jmeno: 'novak', heslo: '12345',
    hlaska: 'Heslo musí mít alespoň 6 znaků' },
];

for (const p of NEPLATNE) {
  test(`registrace odmítne: ${p.popis}`, async ({ page }) => {
    await page.goto('/register.html');
    await page.getByLabel('Uživatelské jméno').fill(p.jmeno);
    await page.getByLabel('Email').fill('novak@example.com');
    await page.getByLabel('Heslo').fill(p.heslo);
    await page.getByLabel('Potvrzení hesla').fill(p.heslo);
    await page.getByLabel('Souhlasím s obchodními podmínkami').check();
    await page.getByRole('button', { name: 'Zaregistrovat se' }).click();

    await expect(page.getByText(p.hlaska)).toBeVisible();          // důkaz odmítnutí
    await expect(page.getByLabel('Uživatelské jméno')).toBeVisible(); // formulář zůstal
  });
}
```

Platná hranice (heslo o 6 znacích) patří do pozitivního testu se stejným postupem jako
[TC-REG-01](#/lekce/m07-l01/test-v-kodu) z první lekce modulu.

:::kapota Jméno přesně na hranici
Platné jméno o 3 znacích projde jen jednou, protože server si účet pamatuje. Dlouhé jedinečné
jméno zase hranici netestuje. Zbývá ověřit ji tam, kde jde data po testu smazat nebo
resetovat, přijmout riziko náhodné kolize a zapsat ho, nebo se na resetu domluvit s vývojáři.
Návrh testu tu naráží na **testovatelnost** aplikace.
:::

### Hranice, na kterou se daty nedostaneš

Doprava stojí 99 Kč a od 1 000 Kč včetně je zdarma. Učebnicově otestuješ 999 a 1 000 Kč.
Hodnota zboží ale není pole, do kterého se píše číslo, je to součet cen z ceníku a každá z nich
končí na 99. Dva kusy tak dávají součet končící na 98, tři na 97. Na celou tisícovku by bylo
potřeba sto kusů a to je cena úplně jinde. Kolem hranice jde poskládat třeba tohle:

| Zboží | Hodnota | „Celkem“ v košíku |
|---|---|---|
| Bug Mug | 299 Kč | 398 Kč |
| 2× QA T-Shirt | 998 Kč | 1 097 Kč |
| Bug Mug a 4× Selenium vs Playwright Poster | 1 095 Kč | 1 095 Kč |

Mezi 998 a 1 095 Kč se košík naplnit nedá. Z toho plyne:

- **Testuj nejbližší dosažitelné hodnoty**, tady 998 a 1 095 Kč. 998 Kč zachytí posun hranice
  dolů, třeba když se s ní porovnává cena i s dopravou: 998 + 99 = 1 097, a zákazník neplatí
  dopravu. Zástupce za 299 Kč by tuhle chybu nezachytil nikdy.
- **Pojmenuj, co test nehlídá.** `>` místo `>=` se projeví jen při přesně 1 000 Kč. Tu ověří
  unit test výpočtu nebo testovací data s jinou cenou. Do plánu testů to patří jako známé
  omezení.
- **Řiď se specifikací.** Domovská stránka slibuje dopravu zdarma „Nad 1000 Kč“, košík ji
  dává od 1 000 Kč včetně. Který text platí, test nerozhodne. Rozpor nahlas jako otázku.

### UI test vidí jen to, co propustí UI

Registraci kontroluje stránka i server, pro neplatný email dokonce různými texty („Zadejte
platný email“ a „Neplatný formát emailu“). S takovým emailem ale stránka formulář vůbec
neodešle, takže UI test ověří jen ji. Serverová kontrola, která chrání data i před tím, kdo
stránku obejde, zůstane neověřená. Jinak je to u duplicitního jména: to ví jen server, formulář
odejde a stránka ukáže „Uživatelské jméno již existuje“.

Kombinace vstupů proto testuj hlavně přes API (to se naučíš v [M10](#/lekce/m10-l01/co-v-api-testu-overovat)) a v UI nech pár
zástupců, kteří ověří, že se chyba uživateli opravdu ukáže.

### Co automatizovat a co nechat exploraci

Při exploraci testy současně navrhuješ, provádíš a vyhodnocuješ a přitom se aplikaci učíš.
Automatizace jen opakuje, co je předem napsané.

- **Automatizuj:** hranice a zástupce známých pravidel, negativní scénáře z akceptačních
  kritérií, bezpečnostní minimum (špatné heslo, přístup bez přihlášení) a regresní test na
  nalezenou chybu.
- **Nech exploraci:** to, co nikdo nezapsal. Neobvykle dlouhé texty, vložení z Wordu,
  diakritiku v emailu, krok Zpět uprostřed odesílání.

Explorace chybu najde, automatizovaný test potom hlídá, aby se nevrátila.

## Negativní test

**Negativní test** dobře navržený ověřuje tři věci:

1. **Důkaz odmítnutí:** něco, co se objeví, až aplikace zareaguje, typicky hláška.
2. **Nezměněný stav:** uživatel zůstal, kde byl.
3. **Žádný vedlejší účinek:** nevznikla session, nic se neuložilo.

Na pořadí záleží. Tenhle test vypadá rozumně:

```ts
// ŠPATNĚ: obě aserce platí ještě dřív, než server odpoví
test('špatné heslo nepřihlásí uživatele', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('spatneheslo');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();

  await expect(page).toHaveURL(/\/login\.html/);
  await expect(page.getByText('Přihlášení úspěšné!')).toBeHidden();
});
```

S bugem `login-libovolne-heslo`, kdy server pustí existujícího uživatele s jakýmkoli heslem,
**prošel** pětkrát z pěti. Je to past [negativní aserce](#/lekce/m06-l02/negace-not) z M6 ve dvojím provedení:
adresa se mění až asi sekundu po odpovědi a toast se ještě nevykreslil.

```mermaid
sequenceDiagram
  participant T as Test
  participant P as Prohlížeč
  participant S as Server s bugem
  T->>P: klik na Přihlásit se
  P->>S: POST /api/login
  T->>P: je adresa pořád login.html
  P-->>T: ano
  T->>P: je toast skrytý
  P-->>T: ano
  Note over T: test skončil zeleně
  S-->>P: přihlášení přijato
```

Oprava je dát dopředu aserci, která musí na aplikaci **počkat**:

```ts
await expect(page.getByRole('alert')).toHaveText('Neplatné přihlašovací údaje');
await expect(page).toHaveURL(/\/login\.html$/);
```

S bugem test spadne na prvním řádku s `element(s) not found`. Na zdravém e-shopu už hláška
dokazuje, že server odpověděl, a kontrola adresy má smysl.

Třetí bod ověřuj tam, kde se projeví. Přihlašovací stránka stav přihlášení neukazuje, domovská
ano: přejdi na `/`, počkej na odkaz „Přihlásit“ a teprve pak ověř, že tlačítko „Odhlásit“ je
skryté.

K odmítnutí může patřit i to, kam aplikace přesune kurzor: přihlášení po odeslání nevyplněného
formuláře zaměří první chybné pole. Že má prvek fokus, ověří web-first aserce `toBeFocused()`:

```ts
await page.getByLabel('Uživatelské jméno').fill('tester'); // heslo zůstane prázdné
await page.getByRole('button', { name: 'Přihlásit se' }).click();

await expect(page.getByText('Vyplňte heslo')).toBeVisible();
await expect(page.getByLabel('Heslo')).toBeFocused();
```

## Anti-patterny

**Anti-pattern** je zápis, který vypadá rozumně a má prokazatelně špatný důsledek. Velkou část
kurz už rozebral, tady stačí poznávací znamení:

| Anti-pattern | Příznak | Oprava | Výklad |
|---|---|---|---|
| Pevné čekání `waitForTimeout` | pomalé, a přesto nestabilní | web-first aserce na výsledek | [M6](#/lekce/m06-l03/waitfortimeout-hard-wait) |
| Závislé testy | test sám neprojde | stav si připraví každý test | [M7](#/lekce/m07-l02/zavisle-testy) |
| Sdílené proměnné mezi testy | `undefined` podle workeru | data uvnitř testu | [M4](#/lekce/m04-l03/kde-je-promenna-videt), [M7](#/lekce/m07-l02/testovaci-data) |
| Pevná data na serveru | projde jen poprvé, kolize | jedinečná data | [M7](#/lekce/m07-l02/pevna-a-jedinecna) |
| `forEach(async …)` | zelený bez ověření, nebo `Test ended.` | smyčka kolem `test(...)` | [M7](#/lekce/m07-l02/parametrizovane-testy) |
| XPath a CSS z DevTools | padá po změně struktury | user-facing lokátory | [M5](#/lekce/m05-l01/hierarchie-lokatoru) |

Ke zbytku je potřeba víc.

### Obří test

Proč má test ověřovat jedno chování, rozebírá [převod test casu](#/lekce/m07-l01/jeden-test-jedno-chovani). V kódu
poznáš obří test podle několika nezávislých asercí oddělených dalším klikáním:

```ts
// ŠPATNĚ: tři chování v jednom testu
test('nákup', async ({ page }) => {
  // 1) vyhledá „playwright“ a ověří dva nalezené produkty
  // 2) přihlásí se a ověří pozdrav
  // 3) vloží tři hrnky do košíku a ověří „Celkem“
});
```

S bugem `vyhledavani-velikost-pismen` spadl na prvním bodu a o košíku se běh nedozvěděl nic.
Rozdělení: hledání dostane vlastní test a přihlášení se stane přípravou testu košíku.

### Test bez asercí

```ts
// ŠPATNĚ: test nic netvrdí
test('přihlášení', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('spatne');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
});
```

Prošel, přestože heslo je špatné. [Akce](#/lekce/m06-l01/actionability-co-probehne-pred-akci), jak vysvětlila M6, hlídají jen to, že prvek existuje a
dá se s ním pracovat, o výsledku neříkají nic. U každého testu se proto ptej: **co by se muselo
pokazit, aby spadl?** Tady jen zmizet pole nebo tlačítko.

### Testování implementace

Test se má ptát na to, co uživatel vidí a dělá, ne na to, jak je to uvnitř udělané:

```ts
// ŠPATNĚ: text v prvku, o kterém neví, jestli je vidět
await expect(page.locator('#login-error-message')).toHaveText('Neplatné přihlašovací údaje');
// ŠPATNĚ: tlačítko podle CSS třídy
await page.locator('.btn-primary').click();
```

Selhávají oběma směry. S bugem `login-bez-hlasky` první řádek **prošel**: text se do prvku
zapsal, jen rámeček zůstal skrytý. Druhý s bugem `refaktor-css` čekal, dokud nevypršel čas
celého testu (`Test timeout of 30000ms exceeded.` a `Error: locator.click: Test timeout of
30000ms exceeded.`, hlášku rozebrala [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy)), ačkoli uživatel žádnou změnu
nevidí. Správně je `getByRole('alert')`, který skrytý prvek nenajde, a
`getByRole('button', { name: 'Přihlásit se' })`.

### Podmínka v testu

```ts
// ŠPATNĚ
if (await page.getByRole('alert').isVisible()) {
  await expect(page.getByRole('alert')).toHaveText('Neplatné přihlašovací údaje');
}
```

Test, který se podle stavu stránky rozhoduje, **co** ověří, nehlídá specifikaci. K tomu
`isVisible()` nečeká, odpoví podle toho, co na stránce je v tu chvíli. Těsně po kliknutí hláška
obvykle ještě není, aserce se přeskočí a test projde. Když se hláška neukáže nikdy, projde
taky. Oprava: aserce bez podmínky. Má-li aplikace dva správné stavy, jsou to dva testy s
různou přípravou.

:::zkus Kdy se podmínka splní
V pokusném souboru napiš přihlášení se špatným heslem a za ně ukázku nahoře, jen s očekávaným
textem `'Nesmysl, který tam nikdy nebude'`. Než ji spustíš, odhadni výsledek. Potom ji spusť s
`--repeat-each=5`, jednou s `--workers=1` a jednou s `--workers=4`. Soubor pak smaž.

:::odpoved
Výsledek závisí na načasování. U nás spadlo podle běhu 0 až 3 z 5 spuštění, a to s jedním
workerem i se čtyřmi: dotaz `isVisible()` se občas dostane na řadu, až když hláška na stránce
stojí. Když test projde, nic nezkontroloval. S bugem `login-bez-hlasky` prošel vždy.
:::
:::

### try/catch kolem aserce

`try { … } catch (e) { … }` je konstrukce JavaScriptu: když cokoli v bloku `try` vyhodí chybu,
běh přeskočí do `catch` a pokračuje. Nesplněná aserce je právě taková chyba.

```ts
// ŠPATNĚ: aserce, která nemůže test shodit
try {
  await expect(page.getByRole('alert')).toHaveText('Neplatné přihlašovací údaje');
} catch (e) {
  console.log('Hláška se nezobrazila, ale to nevadí.');
}
```

S bugem `login-bez-hlasky` test **prošel** a zbyl po něm jen řádek ve výpisu. Kolem aserce
`try/catch` smaž. Chceš-li po selhání pokračovat a vidět všechny odchylky naráz, použij
[`expect.soft`](#/lekce/m06-l02/soft-aserce) z M6: test doběhne, ale skončí jako neúspěšný.

### test.only v commitu

```ts
// ŠPATNĚ v commitu: poběží jen tenhle test
test.only('přihlášení', async ({ page }) => { /* … */ });
```

Při ladění je `test.only` užitečný. Jakmile v běhu nějaký takový je, Playwright spustí jen
označené testy, a to i kdyby ostatní ležely v jiných souborech. Souhrn pak hlásí `1 passed` a
vypadá zdravě. Config kurzu má pro CI pojistku `forbidOnly: !!process.env.CI`
(config rozebírá [M11](#/lekce/m11-l01/soubeh-a-chovani-na-ci)), lokálně ji zapneš přepínačem `--forbid-only`:

```text
Error: item focused with '.only' is not allowed due to the '--forbid-only' CLI flag: "cviceni\m07\pokus.spec.ts přihlášení"
```

Před commitem `.only` odstraň a při review ho hledej.

## Cvičení: negativní testy přihlášení

V kostře `kurzy/playwright/cviceni/m07/03-prihlaseni-negativni.spec.ts` napiš dva test casy:
TC-LOG-N01 (neplatné údaje, tři zástupci třídy jako parametrizovaný test) a TC-LOG-N02 (prázdný
formulář). Řádky s `throw` po doplnění smaž. Pořadí asercí je: hláška, adresa, stav na domovské
stránce. Než spustíš testy s bugem, odhadni, které spadnou a které ne.

```powershell
npx playwright test cviceni/m07/03-prihlaseni-negativni.spec.ts --repeat-each=3
$env:ESHOP_BUG="login-libovolne-heslo"; npx playwright test cviceni/m07/03-prihlaseni-negativni.spec.ts
Remove-Item Env:ESHOP_BUG
```

{{cviceni m07-c03}}

## Cvičení: hranice dopravy zdarma

Kostra `kurzy/playwright/cviceni/m07/04-doprava-hranice.spec.ts` má přihlášení a přidání do
košíku připravené jako funkce. Do komentáře napiš, které hodnoty zboží testuješ a proč, a
udělej z nich parametrizovaný test, který ověří „Celkem“. Aspoň tři zástupce: hluboko pod
hranicí, těsně pod a těsně nad. Odhadni, který zčervená s bugem `doprava-hranice`.

{{cviceni m07-c04}}

## Volitelné cvičení: code review

Soubor `kurzy/playwright/cviceni/m07/05-code-review.spec.ts` je na zdravém e-shopu zelený a s
bugem `login-bez-hlasky` také, a to je problém. Nad každý nález napiš komentář `// AP: …`
s názvem anti-patternu a důvodem a potom testy přepiš. Nálezů je přes deset. Commitnutý
`test.only` je v souboru jen jako komentář, aby nevypnul ostatní cvičení.

{{cviceni m07-c05}}

:::omyly
- **Stav přihlášení ověřovaný na `/login.html`.** Ta stránka tlačítko „Odhlásit“ nemá, takže
  `toBeHidden()` na něm projde i po úspěšném přihlášení. Ověřuj na `/`.
- **`getByRole('button', { name: 'Přihlásit' })` na domovské stránce** skončí na
  `element(s) not found`. „Přihlásit“ v hlavičce vypadá jako tlačítko, ale je to odkaz.
- **Jediný zástupce třídy.** Test jen s neexistujícím uživatelem projde i s bugem
  `login-libovolne-heslo`, protože ten pouští jen existující účty.
- **`pridejDoKosiku` s počtem jedné položky.** Funkce čeká na celkový počet kusů v hlavičce.
  Když po druhé položce předáš znovu `1`, aserce může platit hned (to číslo tam už je) a na
  přidání se nečeká.
:::

:::shrnuti
- Z tříd a hranic vznikají řádky dat; neplatné řádky se stejným postupem tvoří parametrizovaný
  test.
- Hranici, kterou daty netrefíš, obklop nejbližšími dosažitelnými hodnotami a zapiš, co tím
  ověřené není.
- UI test neověří serverovou kontrolu, na kterou stránka formulář nepustí.
- Negativní test: nejdřív důkaz odmítnutí, pak nezměněný stav, pak vedlejší účinky.
- Test musí umět spadnout: bez aserce, s `if`, s `try/catch` nebo s `.only` nemusí hlídat nic.
- Ptej se na to, co uživatel vidí, ne na CSS třídy a text ve skrytém prvku.
- Ostatní anti-patterny poznáš podle příznaku v tabulce a opravu najdeš v odkazované lekci.
:::

:::zdroje
- [ISTQB: Certified Tester Foundation Level Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
  – třídy ekvivalence (4.2.1), hraniční hodnoty (4.2.2) a explorativní testování (4.4.2)
  (stav k prosinci 2026).
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices) a
  [Locator.isVisible](https://playwright.dev/docs/api/class-locator#locator-is-visible) –
  chování viditelné uživateli a jednorázová odpověď `isVisible()` (stav k prosinci 2026).
- [Playwright: test.only](https://playwright.dev/docs/api/class-test#test-only) a
  [TestConfig.forbidOnly](https://playwright.dev/docs/api/class-testconfig#test-config-forbid-only)
  – vybrané testy a pojistka proti nim (stav k prosinci 2026).
- [Playwright: Soft assertions](https://playwright.dev/docs/test-assertions#soft-assertions) a
  [toBeFocused](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-focused) –
  pokračování po selhání, které test nezatají, a aserce na fokus (stav k prosinci 2026).
- [MDN: try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch)
  – kam se běh přesune po chybě (stav k prosinci 2026).
:::
