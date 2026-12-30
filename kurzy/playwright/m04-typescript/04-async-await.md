---
id: m04-l04
nazev: Async/await do hloubky
cas: 75
cil: |
  Po této lekci:
  - vysvětlíš, proč ovládání prohlížeče nemůže být synchronní, a popíšeš, co se děje mezi testem, Playwrightem a prohlížečem,
  - víš, co je Promise, jaké má stavy a co dělají `async` a `await`,
  - rozpoznáš chybějící `await` podle hlášky a víš, kdy test spadne, kdy projde náhodou a kdy aserce nic neověří,
  - víš, před co `await` patří a před co ne,
  - víš, k čemu je `Promise.all` a proč ho nepoužívat na akce na jedné stránce.
pojmy:
  - pojem: Asynchronní operace
    anglicky: asynchronous operation
    vysvetleni: |
      Operace, jejíž výsledek není k dispozici hned. Program ji spustí a mezitím může dělat
      něco jiného. Akce v prohlížeči je asynchronní, protože závisí na jiném procesu, síti a
      vykreslení.
  - pojem: Promise
    anglicky: promise
    vysvetleni: |
      Objekt, který zastupuje výsledek, jenž teprve bude. Má tři stavy: **pending** (čeká se),
      **fulfilled** (splněno, nese hodnotu) a **rejected** (zamítnuto, nese chybu).
  - pojem: async / await
    vysvetleni: |
      `await` pozastaví asynchronní funkci, dokud se Promise nevyřeší, a vrátí jeho hodnotu,
      nebo vyhodí jeho chybu. Funkce s `async` vždy vrací Promise.
  - pojem: Floating promise
    anglicky: floating promise
    vysvetleni: |
      „Plovoucí“ Promise, na který nikdo nečeká, typicky kvůli chybějícímu `await`. Operace
      běží, ale test pokračuje bez jejího výsledku.
kviz:
  - otazka: |
      Test obsahuje `expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' }).isVisible()).toBeTruthy();`.
      Je zelený na zdravém e-shopu i s bugem `nadpis-preklep`. Proč?
    moznosti:
      - text: Protože `isVisible()` čeká, dokud se nadpis s tímto textem na stránce neobjeví.
        proc: |
          `isVisible()` nečeká, podívá se jednou. A tady se na jeho výsledek ani nepočká.
      - text: Protože `toBeTruthy()` dostal Promise, tedy objekt, a ten je vždy pravdivý.
        spravne: true
        proc: |
          Ano. Aserce neposuzuje viditelnost, ale objekt Promise, a každý objekt je *truthy*.
          Zelená je proto vždy, i kdyby nadpis neexistoval.
      - text: Protože `getByRole` s `name` porovnává jen začátek textu, a ten překlep nemění.
        proc: |
          S doplněným `await` tahle aserce bug chytí a spadne s `Received: false`.
      - text: Protože aserci bez `await` Playwright přeskočí a test skončí bez ověření.
        proc: |
          Nepřeskočí ji. `toBeTruthy()` se provede hned, jen s hodnotou, která nic neříká.
  - otazka: Před které výrazy patří `await`? (vyber všechny)
    vice: true
    moznosti:
      - text: "`page.goto('/login.html')`"
        spravne: true
        proc: Navigace mluví s prohlížečem a vrací Promise.
      - text: "`page.getByRole('button', { name: 'Přihlásit se' })`"
        proc: |
          Ne. Vytvoření lokátoru je jen popis, jak prvek najít. Vrací `Locator` hned a s
          prohlížečem nemluví.
      - text: "`expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible()`"
        spravne: true
        proc: Web-first aserce se ptá prohlížeče opakovaně a vrací Promise.
      - text: "`expect(celkem).toBe(897)`"
        proc: Obyčejná aserce nad hodnotou v paměti proběhne hned.
      - text: "`prihlas(page, 'tester', 'test123')` (vlastní `async` funkce)"
        spravne: true
        proc: Každá `async` funkce vrací Promise. Bez `await` test pokračuje, než přihlášení doběhne.
      - text: "`page.title()`"
        spravne: true
        proc: |
          Čte údaj z prohlížeče a vrací `Promise<string>`. Bez `await` porovnáš Promise a
          hláška ukáže `Received: Promise {}`.
  - otazka: |
      V [M1](#/lekce/m01-l04/cerveny-test-jak-ho-cist) stál v hlášce řádek `Timeout: 5000ms`: Playwright na text čekal
      do konce limitu. Dnes hláška od `toBeVisible` tenhle řádek nemá a Call log končí
      `- Test ended.`. Co se asi stalo?
    moznosti:
      - text: Aserce čekala celých 5 sekund a prvek se na stránce po celou dobu neukázal.
        proc: |
          Pak by hláška obsahovala `Timeout: 5000ms`. Tady aserce svůj čas vůbec
          nevyčerpala.
      - text: Test překročil celkový limit 30 sekund, a proto Playwright aserci ukončil.
        proc: |
          To hlásí `Test timeout of 30000ms exceeded`. Test skončil dřív, ne později.
      - text: Funkce testu doběhla, zatímco aserce ještě běžela, protože na ni nečekala.
        spravne: true
        proc: |
          Ano. Playwright čeká jen na Promise testovací funkce. Ten se vyřešil po posledním
          řádku a rozběhnutou aserci ukončil úklid po testu.
      - text: Prohlížeč během aserce spadl a Playwright ho kvůli tomu znovu spustil.
        proc: |
          Prohlížeč běží dál. `Test ended.` popisuje řízené ukončení po testu.
  - otazka: |
      Test otevře `/about.html`, kde počítadlo ukazuje 0. Potom
      `expect(page.getByTestId('counter')).toHaveText('1');` bez `await` a za ním
      `await page.getByTestId('increment-btn').click();`. Jak dopadne?
    moznosti:
      - text: Spadne s `Received 0`, protože aserce stojí před kliknutím na tlačítko.
        proc: |
          Takhle dopadne verze s `await`. Bez něj aserce neskončí dřív, než test klikne.
      - text: Spadne s `Test ended.`, protože test nečekal na aserci bez `await`.
        proc: |
          `Test ended.` vznikne, když aserce při konci testu ještě není splněná. Tady se po
          kliknutí splní.
      - text: Projde, protože aserce opakuje dotaz a po kliknutí uvidí hodnotu 1.
        spravne: true
        proc: |
          Ano, v našich bězích pokaždé. Test tvrdí „na začátku je 1“, ověřil ale stav po
          kliknutí. Prošel náhodou a o původním požadavku nic neříká.
      - text: Nespustí se, protože TypeScript chybějící `await` ohlásí jako chybu.
        proc: |
          TypeScript tady mlčí a Playwright typy stejně nekontroluje.
  - otazka: |
      Na CI (`workers: 1`) padá test, ve kterém nikde není klik, s hláškou
      `locator.click: Target page, context or browser has been closed`. Kam se podívat?
    moznosti:
      - text: V e-shopu, protože zavírá stránku uprostřed testu kvůli pomalé odpovědi.
        proc: |
          Stránku zavírá Playwright po skončení testu. Hláška jen říká, že klik přišel pozdě.
      - text: V padajícím testu samotném, protože Playwright k chybě vždy připojí její test.
        proc: |
          Playwright ji připíše testu, který v tu chvíli běží. Operace bez `await` může
          pocházet odjinud.
      - text: V některém dřívějším testu, ze kterého běží klik, na který nikdo nečekal.
        spravne: true
        proc: |
          Ano. Stejný worker spouští testy po sobě, takže operace z dřívějšího testu může
          selhat až během dalšího. Lokálně s více workery se nemusí projevit.
      - text: V konfiguraci, protože jeden worker neumí otevřít pro každý test novou stránku.
        proc: |
          Novou stránku dostává každý test i s jedním workerem.
  - otazka: |
      Kolega zrychluje test a píše
      `await Promise.all([page.getByLabel('Uživatelské jméno').fill('tester'), page.getByLabel('Heslo').fill('test123')]);`.
      Co lze čekat?
    moznosti:
      - text: Formulář se vyplní rychleji a test bude stabilnější než se dvěma řádky.
        proc: |
          Obě akce sdílejí jednu stránku a fokus. Souběh stabilitu nepřidá.
      - text: Playwright souběžné akce na jedné stránce zakazuje a test hned skončí chybou.
        proc: |
          Nezakazuje, proto je ta past nebezpečná.
      - text: Chová se to stejně jako dva řádky s `await` pod sebou, jen je to kratší.
        proc: |
          Dva řádky s `await` zaručí pořadí. `Promise.all` obě akce spustí hned.
      - text: Texty se mohou smíchat v jednom poli, protože obě akce běží najednou.
        spravne: true
        proc: |
          Ano. Při stejném souběhu ze dvou `fill` bez `await` skončilo v našem běhu v poli
          Heslo `testertest123`. `Promise.all` patří na nezávislé operace.
cviceni:
  - id: m04-c04
    nazev: Chybějící await
    soubor: cviceni/m04/04-chybejici-await.spec.ts
    reseni: reseni/m04/04-chybejici-await.spec.ts
    bug: nadpis-preklep
---

{{grafika m04-l04-kresba | Pořadový lístek dostaneš hned, na výsledek si počkáš. S `await` se pozastaví jen tvoje funkce a ostatní práce běží dál.}}

Od [M3](#/lekce/m03-l01/precti-co-vzniklo) stojí `await` na začátku skoro každého řádku testu. Dnes přijde
důvod, co se při tom děje a hlavně co se stane, když `await` chybí. Hlášky a výsledky v lekci
pocházejí z běhů na Playwrightu 1.65 proti e-shopu kurzu.

:::proc
Chybějící `await` je záludná chyba, protože se neprojevuje jednotně. Někdy test spadne
s hláškou, která ukazuje o kus jinam. Někdy projde náhodou. A někdy je zelený, i když jeho
aserce neověřuje vůbec nic. Bez mechanismu to vypadá jako rozmar, s ním se dá dopředu
odhadnout, co se stane.

Navazuješ na architekturu z [M0](#/lekce/m00-l03/cesta-od-testu-k-prohlizeci) (test a prohlížeč jsou oddělené procesy) a
na [lekci 03](#/lekce/m04-l03/funkce-je-hodnota) (Playwright volá tvůj callback). Stojí na tom
[M5](#/lekce/m05-l01/lokator-je-popis-ne-prvek) (proč se lokátor vytváří bez `await`), [M6](#/lekce/m06-l03) (čekání a
timeouty) i [M8](#/lekce/m08-l01) (čtení chyb).
:::

:::tester
**Spuštění pipeline v CI.** Po kliknutí na „Deploy na test“ dostaneš hned číslo běhu, ale
nasazená verze ještě neexistuje. Máš jen příslib výsledku. Běh je nejdřív **rozpracovaný**,
pak skončí **zeleně** s nasazenou verzí, nebo **červeně** s chybou. Testovat má smysl až po
zeleném výsledku. Kdo začne hned po kliknutí, zkouší starou verzi a jeho závěry neplatí.

To je celé `await`: počkej na výsledek, teprve potom pokračuj.
:::

## Synchronní a asynchronní

**Synchronní** operace má výsledek hned. `299 * 3` spočítá tvůj program sám a na dalším řádku
je hotovo.

**Asynchronní** operace výsledek hned nemá, protože závisí na něčem mimo program: na síti, na
disku nebo na jiném procesu. Ovládání prohlížeče je takové z principu. Test běží v jednom
procesu, prohlížeč v jiném a domlouvají se zprávami přes protokol, to popsala lekce
[M0](#/lekce/m00-l03/cesta-od-testu-k-prohlizeci). Jedna akce znamená poslat zprávu, počkat, až prohlížeč práci udělá
(stáhne stránku, spustí její skripty, vykreslí ji, najde prvek, klikne), a přijmout odpověď.
Jak dlouho to potrvá, předem nikdo neví.

```mermaid
sequenceDiagram
  participant T as Tvůj test
  participant P as Playwright
  participant B as Prohlížeč
  participant S as E-shop
  T->>P: page.goto('/login.html')
  P-->>T: Promise (pending)
  Note over T: await pozastaví funkci testu
  P->>B: otevři /login.html
  B->>S: GET /login.html
  S-->>B: HTML stránky
  B-->>P: stránka je načtená
  P-->>T: Promise je fulfilled
  Note over T: pokračuje další řádek
  T->>P: fill do pole Heslo
  P->>B: najdi pole, ověř ho a vlož text
  B-->>P: hotovo
  P-->>T: Promise je fulfilled
```

Proč prostě nezastavit celý program, dokud prohlížeč neodpoví? JavaScript vykonává v jednu
chvíli jedinou instrukci. Kdyby čekání zablokovalo všechno, nemohla by se zpracovat ani odpověď
prohlížeče, ani vypršení časového limitu. Proto se pozastaví jen ta funkce, která čeká, a
ostatní práce běží dál.

## Promise: příslib budoucí hodnoty

**Promise** je objekt, který zastupuje výsledek, jenž ještě nedorazil. Asynchronní metody
Playwrightu (`goto`, `click`, `fill`, `title`, web-first `expect`) ho vracejí **okamžitě** a
výsledek do něj dodají později. Operace se přitom rozběhne už samotným voláním metody.
`await` ji nespouští, jen na ni čeká.

```mermaid
flowchart LR
  P["pending<br/>čeká se"] -->|"povedlo se"| F["fulfilled<br/>nese hodnotu"]
  P -->|"selhalo"| R["rejected<br/>nese chybu"]
```

Z *pending* přejde Promise jednou do jednoho ze dvou koncových stavů. Představ si pípátko
v kavárně: objednáš (zavoláš metodu), dostaneš pípátko (Promise), a když zapípá, čeká na tebe
káva (hodnota), nebo zpráva, že došlo mléko (chyba). Mechanismus je stejný: držíš příslib, ne
kávu. V hřišti z lekce 01 (`node kurzy/playwright/cviceni/m04/hriste.ts`, sekce *Lekce 04*)
to uvidíš:

```ts
const slib = pockej(300, 'stránka načtena');
console.log('Bez await:', slib);     // Bez await: Promise { <pending> }
const hodnota = await slib;
console.log('S await:', hodnota);    // S await: stránka načtena
```

## `await` a `async`

**`await výraz`** pozastaví funkci, ve které stojí, dokud se Promise nevyřeší:

- po **fulfilled** vrátí hodnotu a funkce pokračuje,
- po **rejected** **vyhodí chybu na tomto řádku**. Proto selhaná akce ukáže v hlášce přesně
  na řádek, kde se na ni čekalo.

**`async`** před funkcí dovolí uvnitř používat `await` a zajistí, že funkce **vždy vrací
Promise**. I `async function f() { return 5; }` vrací `Promise<number>`, ne `5`.

Tím zapadá poslední díl z lekce 03. Testovací funkce je `async`, takže vrací Promise, a
Playwright **čeká právě na něj**. Ten se vyřeší, když funkce doběhne na konec. O operacích, na
které funkce nečekala, se Playwright z něj nedozví.

Stejný řetěz platí pro pomocné funkce:

```ts
await prihlas(page, 'tester', 'test123');   // test čeká na prihlas
// a uvnitř prihlas musí stát: await page.goto(...), await ...fill(...), await ...click()
```

Stačí jeden chybějící článek a zbytek testu předběhne prohlížeč. Naopak `expect(celkem).toBe(897)`
z [lekce 01](#/lekce/m04-l01/testy-bez-prohlizece) `await` nepotřebuje: `celkem` už je hodnota v paměti.

:::kapota Pořadí úloh: proč synchronní kód vždycky předběhne
JavaScript má frontu úloh. Vezme úlohu, **provede ji celou** a teprve potom sáhne po další.
Pokračování za vyřešeným Promise se řadí přednostně, před časovače. V hřišti to ověříš:

```ts
console.log('A – synchronní');
setTimeout(() => console.log('D – setTimeout 0 ms'), 0);
Promise.resolve().then(() => console.log('C – Promise.then'));
console.log('B – synchronní');
// výpis: A, B, C, D
```

Důsledek pro testy: synchronní řádek za chybějícím `await` proběhne dřív, než se k tvému
programu dostane jakákoli odpověď prohlížeče.
:::

## Co se stane, když `await` chybí

Promise, na který nikdo nečeká, se jmenuje **floating promise**. Operace běží a test jde
dál. Playwright v našich bězích nevypsal žádné varování. O výsledku rozhodne to, co následuje,
a často i načasování. Počty běhů níže jsou z jednoho počítače.

### Další řádek předběhne prohlížeč

```ts
page.goto('/login.html');                       // chybí await
expect(page.url()).toContain('/login.html');    // page.url() vrací adresu právě teď
```

```text
Error: expect(received).toContain(expected) // indexOf

Expected substring: "/login.html"
Received string:    "about:blank"
```

`about:blank` je prázdná stránka, se kterou test začíná. Selhalo 15 z 15 běhů, protože
synchronní řádek navigaci vždy předběhne. S `await expect(page).toHaveURL(/login/)` by stejný
test **prošel** 15 z 15, protože web-first aserce opakuje dotaz, dokud se adresa nezmění.
Chyba v kódu zůstala, jen ji zakrylo čekání aserce.

Podobně klik a hned jednorázové čtení:

```ts
await page.goto('/about.html');
page.getByTestId('increment-btn').click();      // chybí await
expect(await page.getByTestId('counter').textContent()).toBe('1');
```

Selže s `Expected: "1"`, `Received: "0"`: text se přečetl dřív, než se klik provedl.

U vlastní funkce se hláška objeví ještě jinde:

```ts
prihlas(page, 'tester', 'test123');   // chybí await
await page.goto('/cart.html');
```

```text
Error: page.goto: net::ERR_ABORTED at http://localhost:3000/login.html
```

Hláška ukazuje na `goto` **uvnitř** `prihlas`. Druhá navigace přerušila první a chyba se
ohlásila u té přerušené. Kdyby místo `goto('/cart.html')` stálo jen
`await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible()`, test by prošel, protože
aserce na přihlášení počká.

### Test skončí dřív než operace

```ts
await page.getByRole('button', { name: 'Přihlásit se' }).click();
expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();   // chybí await, poslední řádek
```

```text
Error: expect(locator).toBeVisible() failed

Locator: getByText('Ahoj, Test Analytik!')
Expected: visible
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Ahoj, Test Analytik!') with timeout 5000ms
  - waiting for getByText('Ahoj, Test Analytik!')
  - Test ended.
```

Funkce testu doběhla, pozdrav se ale ukazuje až po přesměrování. Po testu Playwright uklízí a
rozběhnutou aserci ukončí. Poznáš to podle **`- Test ended.`** v Call logu (záznamu, co
Playwright dělal) a podle toho, že chybí řádek `Timeout: 5000ms`. Akce na konci testu vypadá
obdobně: `Error: locator.click: Test ended.`

Stejná chyba ale nemusí test shodit. Když operace stihne doběhnout dřív, než ji úklid
přeruší, test je zelený:

- klik na existující tlačítko na posledním řádku prošel 15 z 15,
- `goto` na posledním řádku prošel 15 z 15,
- `prihlas(...)` na posledním řádku 13× prošel a 2× spadl s `locator.click: Test ended.`

Zelený výsledek tu neříká, že se krok provedl. Poslední případ je *flaky* test,
pojem z [M0](#/lekce/m00-l02/flaky-testy-cena-planych-poplachu), způsobený jedním chybějícím slovem.

### Aserce ověří jiný okamžik

```ts
await page.goto('/about.html');
expect(page.getByTestId('counter')).toHaveText('1');   // chybí await, počítadlo začíná na 0
await page.getByTestId('increment-btn').click();
```

Test tvrdí „na začátku je 1“. S `await` spadne (`Expected: "1"`, `Received: "0"`). Bez něj
aserce jen odstartuje a opakuje dotaz na pozadí, test klikne, počítadlo ukáže 1 a **test
projde** (15 z 15).

Opačně to vypadá, když taková aserce opravdu selže: `Received` může ukazovat stav z pozdějšího
kroku. S bugem `nadpis-preklep`, aserce nadpisu bez `await` a přechod na Produkty skončí
hláškou `Received: "Produkty"`, i když chyba je na domovské stránce.

### Aserce, která nic neověří

```ts
expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' }).isVisible()).toBeTruthy();
```

`isVisible()` vrátí Promise. Promise je objekt a každý objekt je *truthy*, v podmínce platí
jako pravda. Aserce projde na zdravém e-shopu, s bugem `nadpis-preklep` i pro prvek, který na
stránce vůbec není (15 z 15). Žádná hláška nevznikne, takový test odhalí jen bug mód nebo
pozorné čtení kódu.

### Porovnává se Promise místo hodnoty

```ts
const titulek = page.title();                             // chybí await
expect(titulek).toBe('QA E-Shop | Playwright Learning');
```

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "QA E-Shop | Playwright Learning"
Received: Promise {}
```

**`Received: Promise {}`** ukazuje na chybějící `await` přímo. S `toContain` je hláška méně
čitelná: `TypeError: received is not iterable`.

### Chyba se nahlásí u jiného testu

Následující kód je záměrně špatný. První test nechá běžet funkci, na kterou nečeká:

```ts
test('první', async ({ page }) => {
  await page.goto('/about.html');
  const pozdeji = async () => {
    await new Promise((hotovo) => setTimeout(hotovo, 1500));
    await page.getByTestId('increment-btn').click();
  };
  pozdeji();                              // chybí await
});

test('druhý, s chybou nemá nic společného', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3000);        // jen kvůli ukázce, v testech nepoužívej
});
```

Při spuštění s `--workers=1` první test **projde** a druhý spadne s
`locator.click: Target page, context or browser has been closed`: klik z prvního testu přišel,
když jeho stránka už byla zavřená. Pod tím druhý test vypíše ještě
`page.waitForTimeout: Test ended.`; rozhoduje první chyba ve výpisu. Se dvěma workery prošly oba.
Config kurzu má na CI jeden worker, takže se taková chyba může ukázat jen tam.

### Přehled

| Co následuje za chybějícím `await` | Jak to dopadne |
|---|---|
| synchronní nebo jednorázové čtení | spadne: `about:blank`, stará hodnota |
| další navigace | spadne: `net::ERR_ABORTED` |
| web-first aserce, která počká | projde náhodou |
| konec testu | `Test ended.`, nebo náhodně zelený |
| další kroky, které stav změní | aserce ověří jiný okamžik |
| `toBeTruthy()` nad Promise | vždy zelený, nic neověří |
| `toBe()` nad Promise | spadne: `Received: Promise {}` |
| další test ve stejném workeru | chyba může skončit u něj |

:::zkus Souběžné akce
Vytvoř soubor `kurzy/playwright/cviceni/m04/pokus-fill.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('fill bez await', async ({ page }) => {
  await page.goto('/login.html');
  page.getByLabel('Uživatelské jméno').fill('tester');   // chybí await
  page.getByLabel('Heslo').fill('test123');              // chybí await
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});
```

Spusť ho desetkrát a otevři report:

```powershell
npx playwright test cviceni/m04/pokus-fill.spec.ts --repeat-each=10
npx playwright show-report
```

Na který řádek hláška ukazuje a co je vidět na screenshotu? Potom soubor smaž.

:::odpoved
V našem běhu selhalo všech deset. Protože jde o souběh, jinde může některý běh projít.
Hláška ukazuje na **poslední řádek**, tedy pod skutečnou chybou. Na screenshotu je jméno
prázdné s hláškou „Vyplňte uživatelské jméno“ a v poli Heslo je 13 teček: `testertest123`.

`fill` pole zaměří a vloží text. Obě akce běžely najednou, fokus se přesunul na Heslo dřív,
než první z nich text vložila, a oba texty skončily v jednom poli.
:::
:::

## Kam `await` patří

**Před všechno, co mluví s prohlížečem:**

- navigace: `page.goto()`, `page.reload()`, `page.goBack()`,
- akce: `click`, `fill`, `check`, `selectOption`, `press`,
- web-first aserce: `expect(locator).toBeVisible()`, `expect(page).toHaveURL()`,
- čtení ze stránky: `textContent()`, `isVisible()`, `title()`, `count()`, `inputValue()`,
- vlastní `async` funkce: `await prihlas(page, ...)`.

**Ne** před vytvoření lokátoru: `page.getByRole(...)` je jen popis, jak prvek najít, vrací
`Locator` hned (proč, vysvětlí [M5](#/lekce/m05-l01/lokator-je-popis-ne-prvek)). Ne ani před `page.url()` a obyčejné
`expect(hodnota)`.

V nejistotě pomůže najetí myší, popsané v [lekci 01](#/lekce/m04-l01/anotace-typu-a-inference). Když typ začíná
`Promise<...>` (`const titulek: Promise<string>`), chybí před voláním `await`.

:::pozor TypeScript hlídá jen část případů
Holý řádek `page.goto(...)` nebo `expect(...).toBeVisible()` bez `await` kontrolou typů
projde. Ozve se jen tam, kde se Promise nehodí:

- `const titulek: string = page.title();` dá *Type 'Promise<string>' is not assignable to type 'string'.*
- `if (locator.isVisible())` dá *This condition will always return true since this 'Promise<boolean>' is always defined.*

Playwright proto doporučuje nástroj ESLint s pravidlem
`@typescript-eslint/no-floating-promises`, které zapomenuté `await` hledá. Projekt kurzu ho
nemá, o lintu je řeč v [M12](#/lekce/m12-l02/lint-chybejici-await).
:::

## `Promise.all`: na víc věcí najednou

`Promise.all` dostane pole Promise a vrátí jeden, který se splní, až se splní všechny, a
zamítne se, jakmile selže kterýkoli:

```ts
const [a, b] = await Promise.all([pockej(200, 'první'), pockej(200, 'druhá')]);
// trvá asi 200 ms, ne 400, obě čekání běží současně
```

V [M6](#/lekce/m06-l03/waitforresponse) poslouží k jedné typické věci: začít čekat na odpověď serveru a
zároveň kliknout na tlačítko, které požadavek vyvolá. Na **akce na jedné stránce** (dvě
`fill`, `fill` a `click`) nepatří, protože sdílejí fokus a stav stránky.

{{cviceni m04-c04}}

Kostra má pět testů a v každém chybí `await`. Spusť ji a u každého červeného testu **nejdřív
přečti hlášku** a urči, o který případ jde. Když test vypíše víc chyb, rozhoduje první, další
bývají jen její následky. Potom oprav. Jeden test je zelený už teď, a právě ten potřebuje opravu
také.

```powershell
npx playwright test cviceni/m04/04-chybejici-await.spec.ts
```

Nakonec klikni na kartě cvičení na **Ověřit**. Učebnice spustí testy ještě s bugem
`nadpis-preklep` a aspoň jeden musí zčervenat.

:::omyly
- **`await` na špatném místě.** `await expect(page.title()).toBe(...)` pořád hlásí
  `Received: Promise {}`: čeká se na aserci, ne na titulek. Správně je
  `expect(await page.title()).toBe(...)`, ještě lépe web-first `await expect(page).toHaveTitle(...)`.
- **`await` ve funkci bez `async`.** Playwright soubor nenačte:
  `SyntaxError: ... Unexpected reserved word 'await'.` a `Error: No tests found.` VS Code hlásí
  *'await' expressions are only allowed within async functions and at the top levels of modules.*
- **`forEach` s `async` callbackem.** `forEach` na Promise nečeká. Pole plněné uvnitř je hned
  po něm prázdné (hláška od `toEqual` ukáže `+ Array []`). Na kroky po sobě použij `for...of` s `await` uvnitř, víc
  ukáže [M7](#/lekce/m07-l02/proc-ne-smycka-uvnitr-jednoho-testu).
- **`await` před lokátorem.** Nic nerozbije, VS Code jen napoví *'await' has no effect on the
  type of this expression.* Prozrazuje ale, že se lokátor bere jako akce.
:::

:::shrnuti
- Prohlížeč je jiný proces, proto je vše, co s ním mluví, **asynchronní** a vrací **Promise**.
- Promise: **pending**, pak **fulfilled** s hodnotou, nebo **rejected** s chybou. Je to
  příslib, ne hodnota.
- **`await`** pozastaví funkci a vrátí hodnotu, nebo vyhodí chybu. **`async`** funkce vždy
  vrací Promise.
- Playwright čeká na Promise testovací funkce. Na co ona nečeká, na to nečeká nikdo.
- Bez `await` může test **spadnout**, **projít náhodou**, nebo **nic neověřit**.
- Typické stopy: `Received: Promise {}`, `Test ended.`, `about:blank`, `ERR_ABORTED`,
  `has been closed` u nesouvisejícího testu.
- `await` patří před navigaci, akce, web-first aserce, čtení ze stránky a vlastní `async`
  funkce. Ne před vytvoření lokátoru.
- `Promise.all` je pro nezávislé operace, ne pro kroky na jedné stránce.
:::

:::zdroje
- MDN: [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise),
  [async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function),
  [await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await),
  [forEach](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach),
  [Truthy](https://developer.mozilla.org/en-US/docs/Glossary/Truthy) a
  [Execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model):
  stavy Promise, `Promise.all`, chování `await` a fronta úloh (stav k prosinci 2026).
- Playwright: [Assertions](https://playwright.dev/docs/test-assertions),
  [Actionability](https://playwright.dev/docs/actionability),
  [Best Practices](https://playwright.dev/docs/best-practices) a
  [Parallelism](https://playwright.dev/docs/test-parallel): web-first aserce, čekání před
  akcí, lint pravidlo a workery (stav k prosinci 2026).
- typescript-eslint: [no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/):
  co je floating promise (stav k prosinci 2026).
:::
