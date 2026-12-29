---
id: m09-l02
nazev: Page Object v praxi
cas: 75
cil: |
  Po této lekci:
  - složíš Page Object: lokátory jako `readonly` vlastnosti z konstruktoru, navigaci a metody pojmenované podle akcí uživatele,
  - rozhodneš, kam patří čekání, kam aserce a co do Page Objectu nepatří,
  - posoudíš hotový Page Object a najdeš v něm slabá místa,
  - napíšeš `LoginPage`, `ProductPage` a `CartPage` a test nákupu, který chytí chybu ve výpočtu košíku.
pojmy:
  - pojem: Page Object Model
    anglicky: POM
    vysvetleni: |
      Způsob uspořádání testů UI: každá stránka aplikace (nebo její větší část) má v kódu svou
      třídu, která zná její lokátory a umí na ní provádět akce. Testy mluví s těmito třídami.
  - pojem: Page Object
    vysvetleni: |
      Jedna taková třída, například `LoginPage`. Drží `page`, lokátory stránky a metody
      pojmenované podle akcí uživatele (`prihlas`, `pridejDoKosiku`).
  - pojem: Zapouzdření
    anglicky: encapsulation
    vysvetleni: |
      Data a funkce jsou zabalené v jednom celku a okolí používá jen to, co celek nabízí
      navenek. Test volá `prihlas()` a nepotřebuje vědět, které lokátory a jaké čekání za
      tím jsou.
kviz:
  - otazka: |
      V košíku jsou dva hrnky. Kolega přidal do `CartPage` metodu:
      ```ts
      async ziskejCelkem() {
        return await this.celkem.textContent();
      }
      ```
      Test klikne na „Zvýšit množství“ a hned zkontroluje
      `expect(await cartPage.ziskejCelkem()).toBe('996 Kč')`. Co se může stát?
    moznosti:
      - text: Test porovná starou cenu a selže, protože text přečte dřív, než se košík překreslí.
        spravne: true
        proc: |
          Ano. `textContent()` přečte to, co v prvku zrovna je, a `toBe` nic neopakuje
          (rozdíl vysvětlila [M6 · Web-first aserce](#/lekce/m06-l02/anti-pattern-precist-a-porovnat)). Na e-shopu kurzu takový test přečetl
          starou cenu 697 Kč ve čtyřech bězích z pěti.
      - text: Test počká na novou cenu, protože `await` před metodou čeká, dokud se košík nepřepočítá.
        proc: |
          `await` čeká jen na dokončení jednoho čtení. O tom, že se má cena změnit, nic neví.
      - text: Test projde vždy, protože Playwright před každým čtením textu počká na odpověď serveru.
        proc: |
          Čtení počká, až prvek bude existovat. Starý prvek s cenou na stránce je, takže
          není na co čekat.
  - otazka: |
      Test po `loginPage.vyplnAOdesli('tester', 'test123')` rovnou otevře košík. Na tvém
      počítači prochází, na pomalejším testovacím prostředí padá a košík ukazuje „Pro zobrazení
      košíku se prosím přihlaste.“ Jaká je nejlepší oprava?
    moznosti:
      - text: Vložit za přihlášení `await page.waitForTimeout(3000)`, aby měl server víc času.
        proc: |
          Pevná pauza z [M6 · Čekání a flaky testy](#/lekce/m06-l03/waitfortimeout-hard-wait) zpomalí každý běh a
          při větším zdržení stejně nestačí.
      - text: |
          Nastavit v configu `retries: 2`, aby se neúspěšný test spustil znovu.
        proc: |
          Opakování jen schová příznak. Test bude dál přecházet jinam dřív, než je
          přihlášení hotové.
      - text: Volat metodu, která po kliknutí počká, až e-shop odejde z přihlašovací stránky.
        spravne: true
        proc: |
          Ano, tohle dělá `prihlas`. Cookie přijde až s odpovědí na `POST /api/login`, takže
          dřív se přejít jinam nesmí. Čekání na jednom místě opraví všechny testy, které
          metodu volají.
  - otazka: |
      Negativní test volá `await loginPage.prihlas('tester', 'spatne-heslo')` a potom ověřuje
      text v `loginPage.chybovaHlaska`. Metoda `prihlas` po kliknutí čeká přes `waitForURL` na
      odchod z `/login.html`. Co se stane?
    moznosti:
      - text: Test projde, protože se chybová hláška zobrazí a aserce ji na stránce najde.
        proc: |
          Hláška se opravdu zobrazí, jenže k aserci test nedojde. Stojí na předchozím řádku.
      - text: Test spadne už v `prihlas`, protože e-shop po špatném hesle nikam nepřesměruje.
        spravne: true
        proc: |
          Ano. Skončí chybou `page.waitForURL: Test timeout of 30000ms exceeded.`
          Negativní test má volat `vyplnAOdesli`, která na výsledek nečeká.
      - text: Metoda to po pěti sekundách vzdá sama a test potom pokračuje k aserci.
        proc: |
          Pět sekund je výchozí limit aserce `expect`. `waitForURL` se jím neřídí a po
          vypršení času by test nepokračoval, ale selhal.
  - otazka: |
      V košíku jsou „Playwright Handbook“ a „Selenium vs Playwright Poster“. `CartPage` má
      `polozka(nazev)` napsanou jako `page.locator('.cart-item').filter({ hasText: nazev })`.
      Co udělá aserce na pole Množství v `polozka('Playwright')`?
    moznosti:
      - text: Ověří pole v prvním řádku, protože Playwright vezme první nalezenou shodu.
        proc: |
          Lokátor, který má ukázat na jeden prvek, si mezi více shodami nevybírá.
      - text: Nenajde nic, protože `hasText` porovnává celý text řádku a ten je delší.
        proc: |
          Obráceně: `hasText` hledá text kdekoli uvnitř prvku
          (jak ukázala [M5 · Filtrování a řetězení](#/lekce/m05-l03/filtry-karta-ve-ktere-je)).
      - text: Skončí chybou strict mode violation, protože filtru vyhoví oba řádky.
        spravne: true
        proc: |
          Ano, hlášení je `resolved to 2 elements`. Page Object chybu nespraví, jen ji
          schová o vrstvu níž. Spolehlivější je filtr `has` s nadpisem a `exact: true`.
  - otazka: |
      Počítadlo kusů u ikonky košíku je v hlavičce na každé stránce e-shopu a testy ho
      potřebují na detailu produktu, v katalogu i v košíku. Kam jeho lokátor patří?
    moznosti:
      - text: Do třídy pro hlavičku, kterou si jednotlivé Page Objecty drží ve vlastnosti.
        spravne: true
        proc: |
          Ano, je to Page Object pro část stránky, často se mu říká komponentový objekt.
          Lokátor je zapsaný jednou a dostupný všude, kde hlavička je.
      - text: Do každého Page Objectu zvlášť, protože počítadlo je vidět na každé stránce.
        proc: |
          Stejný lokátor by byl na několika místech, tedy přesně duplikace, kterou Page
          Objecty odstraňují.
      - text: Přímo do testů, protože prvek nepatří žádné konkrétní stránce aplikace.
        proc: |
          Pak se lokátor opakuje v testech. Třída nemusí odpovídat celé stránce, stačí
          souvislá část UI.
cviceni:
  - id: m09-c02
    nazev: Nákup přes Page Objecty
    soubor: cviceni/m09/02-page-objects/nakup.spec.ts
    reseni: reseni/m09/02-page-objects/nakup.spec.ts
    bug: kosik-soucet
    bez_preskocenych: true
---

{{grafika m09-l02-kresba | Page Object ti v testu slouží jako ovládací panel. Zavoláš `pridejDoKosiku(3)` a metoda vyplní množství, klikne na tlačítko a počká na odpověď serveru.}}

V [minulé lekci](#/lekce/m09-l01/trida-se-strankou-prvni-page-object) vznikla třída `LoginPage`, která drží stránku a tři lokátory.
Teď z ní bude hotový Page Object: přibude metoda `prihlas` a s ní pravidla, co do takové třídy
patří. Na konci napíšeš tři vlastní a postavíš na nich test, který hlídá cenu v košíku.

:::proc
Třída sama nic nezaručí. Do Page Objectu jde schovat i jednorázové čtení textu, chybějící
čekání nebo křehký lokátor. V testu takovou chybu vidíš, o vrstvu níž ji hledáš déle a dopadne
na každý test, který metodu volá. Proto se v lekci Page Objecty nejen píšou, ale i posuzují.

Rozhodnutí z dřívějších modulů se nemění, jen dostanou stálé místo: lokátory z
[M5](#/lekce/m05-l01/hierarchie-lokatoru), web-first aserce a čekání z [M6](#/lekce/m06-l02/jak-funguje-auto-retry) a nezávislé testy z
[M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili). Na hotové třídy naváže [lekce o fixtures](#/lekce/m09-l03) a potom
závěrečný projekt.
:::

:::tester Z manuálního testování už znáš
U sdíleného kroku „přihlas se“ nepokračuješ dalším krokem, dokud nevidíš, že přihlášení
proběhlo. V psaném postupu to často nestojí, protože to tester udělá automaticky. Testovací
kód žádné „automaticky“ nemá: čekání na dokončení kroku v něm musí někdo napsat.

Sdílený krok také neobsahuje očekávaný výsledek konkrétního test casu. Ten patří test casu,
který krok používá. Page Object dělí odpovědnost stejně.
:::

## Page Object a Page Object Model

**Page Object** je třída, která zastupuje jednu část aplikace, nejčastěji stránku.
**Page Object Model** (POM) je uspořádání sady, ve kterém testy se stránkami mluví přes tyhle
třídy. Dokumentace Playwrightu od něj čeká dvě věci: pohodlnější psaní testů, protože vznikne
rozhraní na míru aplikaci, a snazší údržbu, protože lokátory jsou na jednom místě.

Žádné zvláštní API k tomu Playwright nepotřebuje. Je to obyčejná třída z
[minulé lekce](#/lekce/m09-l01/tridy-od-nuly), která pracuje s `page`.

## Anatomie: celá LoginPage

```ts
import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly jmeno: Locator;
  readonly heslo: Locator;
  readonly tlacitkoPrihlasit: Locator;
  readonly chybovaHlaska: Locator;

  constructor(page: Page) {
    this.page = page;
    this.jmeno = page.getByLabel('Uživatelské jméno');
    this.heslo = page.getByLabel('Heslo');
    this.tlacitkoPrihlasit = page.getByRole('button', { name: 'Přihlásit se' });
    this.chybovaHlaska = page.getByRole('alert');
  }

  // navigace
  async otevri() {
    await this.page.goto('/login.html');
  }

  // akce bez čekání na výsledek, použitelná i pro špatné heslo
  async vyplnAOdesli(jmeno: string, heslo: string) {
    await this.jmeno.fill(jmeno);
    await this.heslo.fill(heslo);
    await this.tlacitkoPrihlasit.click();
  }

  // akce včetně čekání na úspěšné přihlášení
  async prihlas(jmeno: string, heslo: string) {
    await this.vyplnAOdesli(jmeno, heslo);
    await this.page.waitForURL((url) => url.pathname !== '/login.html');
  }
}
```

Třída má čtyři části a v tomhle pořadí je najdeš ve většině Page Objectů:

1. **Stránka.** `page` přijde zvenku v konstruktoru. Page Object si nevytváří prohlížeč ani
   kartu, pracuje s tou, kterou mu dá test. `readonly` hlídá, aby ji nikdo nepřepsal.
2. **Lokátory** jako `readonly` vlastnosti, přiřazené v konstruktoru. Jsou pohromadě nahoře,
   takže po změně UI je jasné, kam sáhnout. Jsou veřejné, protože na nich testy dělají aserce.
3. **Navigace** `otevri()`. Adresu stránky zná jen Page Object. Stačí relativní cesta, protože
   `baseURL` je v configu.
4. **Akce uživatele.** Metody popisují, co dělá člověk u obrazovky, a skládají se z menších:
   `prihlas` volá `vyplnAOdesli` a přidá čekání.

### Jména podle domény

Vlastnosti a metody pojmenuj slovy, kterými o aplikaci mluví tým, ne podle HTML:

| Spíš ne | Lépe | Proč |
|---|---|---|
| `spanCartTotal` | `celkem` | značka `span` se může změnit, význam zůstane |
| `clickButton2` | `pridejDoKosiku` | z testu je poznat krok, ne pořadí tlačítek |
| `fillInputs` | `prihlas` | uživatel se přihlašuje, nevyplňuje „inputy“ |

Test se pak čte jako kroky test casu. Třídy v kurzu drží anglickou příponu `…Page`, na kterou
narazíš v cizích sadách, metody a vlastnosti jsou česky. V týmu platí konvence týmu.

## Zapouzdření: co test ví a co ne

Test zná jen to, co třída nabízí navenek: jména metod, jejich parametry a lokátory pro
aserce. **Zapouzdření** znamená, že to ostatní zůstává uvnitř. Test neví, že `prihlas`
vyplní dvě pole, klikne a počká na adresu. Když se přidá třeba zaškrtávací políčko se
souhlasem, upraví se metoda a testy se nemění.

Hranici může hlídat i TypeScript. Kdyby bylo `tlacitkoPrihlasit` zapsané jako
`private readonly`, test by na něj nemohl sáhnout a `tsc` by ohlásil `error TS2341: Property
'tlacitkoPrihlasit' is private and only accessible within class 'LoginPage'.` Běh testu to
nezastaví, jak ukázala [minulá lekce](#/lekce/m09-l01/readonly-a-private-co-hlidaji). Kurz nechává lokátory veřejné a drží
se dohody: test na nich ověřuje, ale neskládá z nich vlastní postup.

## Čekání na dokončení kroku patří do Page Objectu

Proč `prihlas` po kliknutí čeká? Takhle přihlášení v e-shopu probíhá:

```mermaid
sequenceDiagram
  participant T as Test
  participant S as Stránka
  participant E as Server
  T->>S: klik na Přihlásit se
  S->>E: POST /api/login
  E-->>S: odpověď a cookie
  S->>S: o 1 s později přesměrování
  S-->>T: waitForURL se splní
```

Klik skončí dřív, než server odpoví. Když test hned zavolá `page.goto`, prohlížeč ze stránky
odejde, rozdělaný požadavek zahodí a cookie z odpovědi se neuloží. Ověření na e-shopu kurzu,
vždy 20 přihlášení s přechodem do košíku:

| Po kliknutí | Odpověď serveru | Výsledek |
|---|---|---|
| hned `page.goto` | okamžitá, lokální e-shop | 20 z 20 přihlášených |
| hned `page.goto` | uměle zdržená o 500 ms | 0 z 20 přihlášených |
| `waitForURL` | uměle zdržená o 500 ms | 20 z 20 přihlášených |

První řádek je nejzrádnější: na tvém počítači test bez čekání prochází a spadne až tam, kde je
server pomalejší. Pro kliknutí, které může spustit víc navigací, dokumentace Playwrightu
doporučuje počkat na cílovou adresu přes `waitForURL`, které popsala
[M6 · Čekání](#/lekce/m06-l03/waitforurl). Stejný nástroj se hodí i tady, kde přesměrování přijde až se
zpožděním.

Podmínka `url.pathname !== '/login.html'` říká „už nejsme na přihlášení“. E-shop totiž
přesměruje na `/`, nebo na adresu z parametru `redirect`. Metoda nečeká ani na pozdrav jednoho
účtu, takže poslouží pro `tester` i `admin` / `admin123`. Funkce `prihlas` z M6, která čeká na
„Ahoj, Test Analytik!“, s adminem selže.

Stejnou úvahu potřebuje `pridejDoKosiku` v cvičení. Kliknutí odešle `POST /api/cart/add`, takže
si Promise z `waitForResponse` ulož **před** kliknutím a počkej na ni po něm, jako v
[M6 · Čekání](#/lekce/m06-l03/waitforresponse). Test si pak nemusí pamatovat, že přidání je síťový požadavek.

## Aserce: v testu, nebo v Page Objectu?

V tomhle se týmy liší. Ani dokumentace Playwrightu neukazuje jen jednu cestu: v jejím příkladu
metoda `getStarted()` po kliknutí sama ověří, že je vidět nadpis další stránky, a testy vedle
toho dělají aserce na lokátor, který třída vystavuje.

| Aserce v testu | Aserce v Page Objectu (`overCelkem(…)`) |
|---|---|
| Z testu je vidět, **co** ověřuje, včetně očekávané hodnoty. | Opakovaná kontrola je na jednom místě. |
| Jiný test ověří na téže stránce něco jiného. | Testy jsou kratší. |
| Hlášení o chybě ukazuje na řádek testu. | Hrozí metody typu `overVsechno()`, ze kterých není poznat, co hlídají. |

Kurz se drží tohoto pravidla: **očekávaný výsledek testu patří do testu** a Page Object k němu
vystavuje lokátor. Čekání, které dokazuje, že krok skončil, smí být v Page Objectu, ať už je to
`waitForURL`, nebo aserce jako v příkladu z dokumentace. V testu se tedy píše:

```ts
await expect(cartPage.celkem).toHaveText('996 Kč');
```

Jedné věci se vyhni v obou přístupech: metodám, které přečtou text a vrátí ho k porovnání
(`textContent()`, `innerText()`, `count()`). Hodnota se přečte jednou a porovnání už nic
neopakuje. Je to chyba z [M6 · Web-first aserce](#/lekce/m06-l02/anti-pattern-precist-a-porovnat) schovaná ve třídě. Vystav
lokátor a nech čekat `expect`.

## Žádná logika testu

Page Object ví, jak se stránka ovládá. Nerozhoduje, co se testuje. Nepatří do něj:

- **větvení podle scénáře**, třeba `if (ocekavamChybu) … else …`. Jsou to dva testy a dvě
  metody, jako `vyplnAOdesli` a `prihlas`;
- **data natvrdo**: `prihlas()` bez parametrů, která vždy použije `tester`, nejde použít pro
  jiný účet a z testu není vidět, kdo se přihlašuje;
- **obří metody** jako `kupProduktDokonciObjednavkuAOverEmail()`, u nichž po selhání nevíš,
  který krok neprošel.

Zkouška je jednoduchá: když metodu nejde použít v druhém, odlišném testu, nese v sobě nejspíš
kus toho prvního.

## Vracení dalšího Page Objectu

Když akce vede na jinou stránku, může metoda rovnou vrátit její Page Object:

```ts
// v ProductPage, s importem CartPage
async otevriKosik(): Promise<CartPage> {
  await this.page.getByRole('link', { name: 'Košík' }).click();
  return new CartPage(this.page);
}

// v testu
const cartPage = await productPage.otevriKosik();
```

Test tak kopíruje cestu uživatele a VS Code po tečce nabídne metody další stránky. Cenou je, že
třídy na sebe začnou odkazovat, a u akce s různými cíli (přihlášení s `redirect`) není jasné,
co vrátit. V kurzu vytváříme Page Objecty v testu a od příští lekce ve fixtures. Obojí je v
pořádku, důležité je nemíchat to v jedné sadě bez důvodu.

## Page Object i pro část stránky

Hlavička s počítadlem košíku a tlačítkem „Odhlásit“ se opakuje na více stránkách. Třída nemusí
zastupovat celou stránku, může popisovat i takovou část, často se jí říká komponentový objekt:

```ts
export class Hlavicka {
  readonly pocitadloKosiku: Locator;
  readonly odhlasit: Locator;

  constructor(page: Page) {
    this.pocitadloKosiku = page.getByTestId('cart-count');
    this.odhlasit = page.getByRole('button', { name: 'Odhlásit' });
  }
}
```

Page Object stránky ji pak drží ve vlastnosti (`this.hlavicka = new Hlavicka(page)`) a test píše
`cartPage.hlavicka.pocitadloKosiku`. Se třemi stránkami ve cvičení to ještě potřeba není.

## Kde Page Objecty leží

```text
cviceni/m09/02-page-objects/
├─ pages/
│  ├─ LoginPage.ts
│  ├─ ProductPage.ts
│  └─ CartPage.ts
└─ nakup.spec.ts
```

Každá třída má svůj soubor. Jména nekončí na `.spec.ts`, takže je Playwright nepovažuje za
testy. Test ve cvičení importuje z `./pages/LoginPage`. V projektu, kde jsou `tests/` a `pages/`
vedle sebe, to bude `../pages/LoginPage` (cesty v importu vysvětlila [M4 · Moduly](#/lekce/m04-l05/cesta-k-vlastnimu-souboru)).

## Cvičení: nákup přes Page Objecty

{{cviceni m09-c02}}

Doplníš tři Page Objecty a dva testy. Oba testy v kostře končí řádkem `throw`, aby neprošly
prázdné. Až test dopíšeš, řádek smaž.

1. **`LoginPage`** je celá v anatomii výše. Napiš ji po částech vlastní rukou a u každé si
   řekni, k čemu je.
2. **`ProductPage`**: nadpis, cena, pole Množství a tlačítko. Na pole Množství nestačí
   `getByLabel('Množství')`, sedí na tři prvky. Číselné pole má roli `spinbutton`.
3. **`CartPage`**: `celkem` a `pocitadlo` mají `data-testid`. Řádek košíku nemá roli ani test
   id, takže `polozka(nazev)` začne CSS třídou `.cart-item`, poslední možností z
   [hierarchie lokátorů](#/lekce/m05-l01/hierarchie-lokatoru) z M5, a vybere řádek podle nadpisu.
4. **Testy**: v nich žádné `page.getBy…`, jen metody a vlastnosti Page Objectů a aserce.

Ověření v učebnici spustí testy i s bugem `kosik-soucet`: cena pak ignoruje množství a u tří
hrnků ukáže `Celkem` 398 Kč místo 996 Kč. Druhý test záměrně opakuje přípravu z prvního. Všímej
si, kolik řádků je stejných, to vyřeší [fixtures](#/lekce/m09-l03/fixtures-pro-page-objecty-a-prihlaseneho-uzivatele) v další lekci.

## Po cvičení: vzorové Page Objecty pod lupou

Až cvičení projde, otevři `kurzy/playwright/reseni/m09/02-page-objects/pages/` a porovnej.
Drží kostru z anatomie, mají lokátory podle rolí, popisků a test id, čekají uvnitř akcí a
žádná metoda nevrací přečtený text. Ani vzorové řešení ale není jediná správná podoba:

| Kde | Jak to je | Slabé místo | Co by šlo jinak |
|---|---|---|---|
| `CartPage.polozka` | CSS `.cart-item` a filtr `has` s přesným nadpisem | Přejmenování třídy lokátor rozbije. | Domluvit s vývojáři `data-testid` na řádku. |
| `CartPage.pocitadlo` | lokátor hlavičky v Page Objectu košíku | Další stránka by ho musela zkopírovat. | Třída `Hlavicka`. |
| `ProductPage.pridejDoKosiku` | čeká na odpověď, stav nekontroluje | Bez přihlášení server vrátí 401 a metoda skončí bez chyby. Test spadne až v košíku. | Zkontrolovat `ok()` odpovědi a vyhodit chybu. |
| `nazev`, `cena`, `chybovaHlaska` | vlastnosti, které testy c02 nepoužívají | Špatný lokátor nikdo nepozná. | Použít je v testu, nebo je přidat, až budou potřeba. |
| `tlacitkoPridat`, `tlacitkoPrihlasit` | veřejné | Test může obejít metodu a kliknout po svém. | `private readonly`. |

Proč filtr `has` a ne kratší `filter({ hasText: nazev })`: `hasText` hledá podřetězec a slovo
„Playwright“ je v názvech dvou produktů. S oběma v košíku skončí práce s polem Množství hlášením
`strict mode violation … resolved to 2 elements`.

Kontrola stavu v `pridejDoKosiku` by vypadala takhle:

```ts
const odpoved = await potvrzeni;
if (!odpoved.ok()) throw new Error(`Přidání do košíku selhalo: HTTP ${odpoved.status()}`);
```

Bez přihlášení pak test spadne hned u přidání s hlášením `Přidání do košíku selhalo: HTTP 401`.
Test, který takové odmítnutí záměrně zkouší, by potřeboval metodu bez kontroly, stejně jako
`vyplnAOdesli` vedle `prihlas`.

Pro srovnání: ukázkový `kurzy/playwright/ukazky/pages/LoginPage.ts` hledá heslo přes
`getByPlaceholder`, jméno přes `getByLabel` a chybovou hlášku přes `#login-alert`. To je
nekonzistentní. Pole má popisek, takže `getByLabel` (popsala ho [M5](#/lekce/m05-l02/getbylabel-pole-formulare)), a hláška má
`role="alert"`.

:::zkus Lokátor, který nikdo nepoužívá
Ve své `ProductPage` změň test id ceny na `neexistuje` a spusť:

```powershell
npx playwright test cviceni/m09/02-page-objects
```

Napřed odhadni výsledek. Potom do prvního testu za `productPage.otevri(6)` přidej
`await expect(productPage.cena).toHaveText('299 Kč');` a spusť znovu.

:::odpoved
Napoprvé projdou oba testy, protože na `cena` se nikdo neptá. S přidanou asercí první test
spadne na `element(s) not found`. Vrať správné test id `product-detail-price`; aserce může
zůstat. Page Object je ověřený jen v tom rozsahu, v jakém ho testy používají.
:::
:::

:::omyly
- **`strict mode violation: getByLabel('Množství') resolved to 3 elements`**: popisek se hledá
  jako podřetězec, takže sedí i tlačítka „Snížit množství“ a „Zvýšit množství“. Použij
  `getByRole('spinbutton', { name: 'Množství' })`.
- **`ReferenceError: page is not defined`** v metodě, `tsc` hlásí *Did you mean the instance
  member 'this.page'?*: uvnitř třídy se píše `this.page`.
- **Chybí `await` před `loginPage.prihlas(…)`**: test běží dál souběžně s přihlášením. Aserce
  na stránce košíku pak prvky nenajdou (`element(s) not found`) a vedle toho se objeví
  `locator.fill: Test ended.`
- **`page.waitForURL: Test timeout of 30000ms exceeded.`** v `prihlas`: přihlášení neproběhlo.
  Zkontroluj jméno a heslo, pro negativní test volej `vyplnAOdesli`.
- **Košík je občas prázdný**: `pridejDoKosiku` nečeká na odpověď, nebo chybí `await` před
  uloženou Promise.
- **Test projde i s bugem**: ověřuje jen množství. Bug je ve výpočtu ceny, množství sedí.
:::

:::shrnuti
- Page Object dostane `page`, drží `readonly` lokátory a nabízí `otevri()` a akce uživatele.
- Jména vycházejí z domény (`prihlas`, `celkem`), ne z HTML.
- **Čekání na dokončení kroku** patří do metody. Bez něj test lokálně projde a jinde padá.
- **Očekávaný výsledek patří do testu.** Vystav lokátor, nevracej přečtený text.
- Do třídy nepatří větvení podle scénáře, data natvrdo ani obří metody.
- Opakovaná část UI si zaslouží vlastní třídu.
- Co žádný test nepoužívá, to není ověřené.
:::

:::zdroje
- Playwright: [Page object models](https://playwright.dev/docs/pom) – co Page Object
  zastupuje, k čemu je a příklad s aserci uvnitř metody i v testu (stav k prosinci 2026).
- Playwright: [Best Practices](https://playwright.dev/docs/best-practices),
  [Navigations](https://playwright.dev/docs/navigations) a
  [Page: waitForResponse](https://playwright.dev/docs/api/class-page#page-wait-for-response)
  – web-first aserce, `waitForURL` po kliknutí a čekání na odpověď před akcí (stav k prosinci
  2026).
- MDN: [Encapsulation](https://developer.mozilla.org/en-US/docs/Glossary/Encapsulation)
  – okolí třídy zná rozhraní, ne implementaci (stav k prosinci 2026).
- TypeScript Handbook: [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html)
  – `private` a kontrola jen při typové kontrole (stav k prosinci 2026).
:::
