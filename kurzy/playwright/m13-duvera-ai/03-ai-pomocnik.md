---
id: m13-l03
nazev: AI jako pomocník, ne autopilot
cas: 70
cil: |
  Po této lekci:
  - víš, co AI asistentovi svěřit a kde selhává (vymyšlené lokátory, zastaralé vzory, slabé aserce),
  - víš, co jsou Playwright MCP, test agenti a tlačítko Copy prompt a co o nich dokumentace tvrdí,
  - zkontroluješ test od AI třemi otázkami: existují lokátory, co aserce opravdu ověřuje a zčervená s bugem,
  - rozhodneš, jestli test přeskočený healerem skrývá bug v aplikaci, nebo chybu v testu,
  - víš, co do AI nástroje nepatří (hesla, firemní kód a data).
pojmy:
  - pojem: AI asistent pro kód
    anglicky: AI coding assistant
    vysvetleni: |
      Nástroj postavený na velkém jazykovém modelu (LLM), který z popisu a kontextu navrhuje
      nebo upravuje kód. Generuje **pravděpodobný** text podle toho, co viděl při tréninku
      a co mu dáš do kontextu. Aplikaci sám nevidí, pokud mu ji nezpřístupníš.
  - pojem: Halucinace (u AI)
    anglicky: hallucination
    vysvetleni: |
      Sebevědomě podaný, ale vymyšlený výstup AI: neexistující metoda, nesprávné jméno
      tlačítka, nepravdivé tvrzení o chování knihovny. Vypadá stejně věrohodně jako
      správná odpověď. Proto se ověřuje.
  - pojem: Prompt
    anglicky: prompt
    vysvetleni: |
      Zadání pro AI: role, kontext (HTML, existující kód, konvence), konkrétní úkol
      s očekávanými hodnotami a omezení. Kvalita výstupu hodně závisí na kontextu, který AI dostane.
  - pojem: Playwright MCP
    anglicky: Model Context Protocol server
    vysvetleni: |
      Server, přes který může AI agent ovládat prohlížeč a číst snapshot přístupnosti
      stránky (strukturovaný popis prvků, ne screenshot). Lokátory pak nemusí hádat.
      Výstup se ověřuje stejně jako jakýkoli jiný.
  - pojem: Healer
    anglicky: healer
    vysvetleni: |
      Jeden ze tří test agentů Playwrightu. Podle dokumentace skončí procházejícím
      testem, nebo přeskočeným testem, pokud usoudí, že je funkce rozbitá.
      O tom, jestli je chyba v testu, nebo v aplikaci, ale pořád rozhoduje člověk.
kviz:
  - otazka: |
      Test od AI na zdravém e-shopu prošel. S bugem `kosik-soucet` selhal na
      `Expected: "996 Kč", Received: "398 Kč"`. Kolega vloží hlášku do AI s prosbou „oprav
      test“ a AI změní očekávanou hodnotu na `'398 Kč'`. Co se stalo?
    moznosti:
      - text: AI test opravila. Teď prochází, takže je v pořádku.
        proc: |
          Prochází proto, že teď ověřuje **chybné** chování. AI neví, že byl zapnutý bug a že
          398 Kč je špatně. Vidí jen rozpor mezi očekáváním a realitou a „vyrovná“ ho.
      - text: AI udělala z detektoru chyby test, který chybu schvaluje. Očekávaná hodnota je specifikace (3 × 299 + 99 = 996), a tu AI bez kontextu nezná.
        spravne: true
        proc: |
          Přesně. „Oprav test, ať prochází“ je nebezpečné zadání. U selhání musí nejdřív
          rozhodnout člověk, jestli je chyba v testu, nebo v aplikaci (rozlišovat to učila [M8](#/lekce/m08-l01/diagnosticky-postup)).
          Zkontroluj, jestli oprava nezměkčila aserci.
      - text: AI má pravdu, 398 Kč je správná cena, protože doprava je zdarma.
        proc: |
          Doprava je zdarma od 1 000 Kč a 897 Kč je pod hranicí. 398 Kč je 1 × 299 + 99, tedy
          přesně bug „košík ignoruje množství“.
      - text: Chyba je v bug módu, ne v testu.
        proc: Bug mód předvedl chybu správně. Test měl zčervenat, a zčervenal. To je úspěch, ne problém.
  - otazka: |
      AI napsala `await page.getByRole('button', { name: 'Dokončit objednávku' }).click();`.
      Test končí timeoutem. Jak nejrychleji a nejspolehlivěji zjistíš správné jméno tlačítka?
    moznosti:
      - text: Zeptám se AI znovu, jak se tlačítko jmenuje.
        proc: |
          AI tvoje HTML nevidí, jen hádá podle běžných e-shopů. Dostaneš další věrohodný
          tip, ne fakt.
      - text: Locator pickerem (UI Mode nebo VS Code) nebo v DevTools v accessibility tree se podívám na skutečnou roli a přístupné jméno.
        spravne: true
        proc: |
          Ano. Zdroj pravdy je aplikace, ne model. Tohle umíš od
          [M2](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere) a [M3](#/lekce/m03-l02/pick-locator-nad-snapshotem): tlačítko se jmenuje „Objednat
          a zaplatit“.
      - text: |
          Přidám `force: true`, aby kliknutí prošlo.
        proc: |
          `force` vypíná kontroly actionability (popsala je [M6](#/lekce/m06-l01/actionability-co-probehne-pred-akci)). Prvek, který
          neexistuje, ale nenajde. Problém je v lokátoru, ne v klikatelnosti.
      - text: Zvýším timeout na 60 sekund.
        proc: Tlačítko s tímhle jménem neexistuje. Delší čekání jen prodlouží cestu k témuž selhání.
  - otazka: Které rysy AI kódu jsou varovné signály? (vyber všechny)
    vice: true
    moznosti:
      - text: "`await page.waitForTimeout(2000)` po přihlášení"
        spravne: true
        proc: Hard wait, pomalý a křehký (proč, ukázala [M6](#/lekce/m06-l03/waitfortimeout-hard-wait)). AI ho přebírá ze starších návodů.
      - text: "`const btn = await page.$('.add-to-cart-btn'); await btn?.click();`"
        spravne: true
        proc: |
          Dvojitý problém: `page.$` vrací jednorázový `ElementHandle` místo lokátoru a `?.`
          kliknutí **tiše přeskočí**, když prvek není. Test pokračuje, jako by se nic nestalo.
      - text: Jediná aserce na konci je `await expect(page).toHaveURL(/order-success/)`.
        spravne: true
        proc: |
          Ověřuje, že se něco stalo, ne že se stalo správně. Částku, množství ani číslo
          objednávky test nekontroluje, takže bug `kosik-soucet` propustí.
      - text: "`await expect(page.getByTestId('cart-total')).toHaveText('996 Kč')`"
        proc: |
          Tohle je v pořádku: web-first aserce s přesnou hodnotou spočítanou podle pravidel
          e-shopu.
      - text: "`await page.fill('#email', 'tester@example.com')` na přihlašovací stránce"
        spravne: true
        proc: |
          Halucinace (e-shop přihlašuje uživatelským jménem a pole `#email` nemá) plus starší
          API `page.fill(selektor)` místo lokátoru (`getByLabel('Uživatelské jméno').fill()`).
  - otazka: Který prompt dá nejpravděpodobněji použitelný test?
    moznosti:
      - text: "„Napiš Playwright test na objednávku v e-shopu.“"
        proc: |
          Bez kontextu AI doplní nejběžnější e-shop na světě: přihlášení e-mailem,
          tlačítko „Checkout“, CSS selektory. Nic z toho u nás neplatí.
      - text: "„Napiš co nejvíc testů pro celý e-shop, ať máme vysoké pokrytí.“"
        proc: |
          Kvantita místo rizika. Vznikne hromada povrchních testů, které se špatně reviewují
          a ověřují málo.
      - text: Role, verze Playwrightu, přiložené HTML stránek, scénář krok za krokem s konkrétními očekávanými hodnotami (996 Kč), konvence (user-facing lokátory, web-first aserce, žádný `waitForTimeout`, relativní URL) a jazyk komentářů.
        spravne: true
        proc: |
          Ano. Každý kus kontextu odstraní jeden druh hádání. Očekávané hodnoty jsou
          specifikace, kterou AI sama vymyslet nemůže.
      - text: "„Jsi nejlepší tester na světě, napiš perfektní test bez chyb.“"
        proc: |
          Role pomůže s tónem a stylem, ale bez faktů o aplikaci model dál hádá. „Bez chyb“
          nic nezaručí.
  - otazka: |
      Propojení s M4: AI vygenerovala smyčku `for (let i = 0; i < 3; i++) { await addButton?.click(); }`,
      kde `addButton` je výsledek `await page.$('…')` se špatným selektorem. Co se stane?
    moznosti:
      - text: Test spadne na timeoutu, protože tlačítko nenajde.
        proc: |
          Tak by se choval **lokátor**, který čeká a pak selže. `page.$` nečeká: když prvek
          hned nenajde, vrátí `null`.
      - text: "`page.$` vrátí `null`, `addButton?.click()` se díky volitelnému řetězení (`?.`) tiše nevykoná a test pokračuje s prázdným košíkem. Selže až později, a s matoucí hláškou."
        spravne: true
        proc: |
          Ano. `?.` znamená „když je vlevo `null` nebo `undefined`, nedělej nic“. U akcí
          v testu je to past: chyba se neprojeví tam, kde vznikla. Lokátor
          (`page.getByRole(…)`) by naopak počkal a selhal přesně na tomhle řádku.
      - text: TypeScript soubor nepřeloží, protože `addButton` může být `null`.
        proc: |
          Právě kvůli `?.` je to pro TypeScript v pořádku: s možností `null` operátor počítá.
          Typová kontrola tu nepomůže, chyba je běhová (tenhle rozdíl ukázala [M4](#/lekce/m04-l05/tri-druhy-chyb)).
      - text: Klikne třikrát na první tlačítko na stránce.
        proc: Bez nalezeného prvku není na co klikat. `page.$` nic „náhradního“ nehledá.
  - otazka: |
      Healer opravoval test řazení podle ceny, nepodařilo se mu ho zprovoznit a skončil
      s `test.fixme` a komentářem „funkce je asi rozbitá“. Běh je zelený. Co uděláš?
    moznosti:
      - text: Nic, healer je nástroj a přeskočení značí, že funkce opravdu nefunguje.
        proc: |
          Healer odhaduje. Podle dokumentace skončí přeskočeným testem, když **usoudí**, že
          je funkce rozbitá. Že to tak je, nedokázal.
      - text: Zjistím, proč test nedošel k aserci. Pokud funkce funguje a vinu nese zastaralý lokátor, opravím lokátor a `test.fixme` smažu. Pokud je funkce opravdu rozbitá, založím hlášení o chybě.
        spravne: true
        proc: |
          Přesně. Přeskočený test nic nehlídá, ať je důvod jakýkoli. Rozhodnutí „test, nebo
          aplikace“ je tvoje a stojí na ručním ověření a diagnostice.
      - text: Smažu celý test, když ho healer nedokázal opravit, je asi zbytečný.
        proc: |
          Tím zmizí i hlídání řazení. Test se maže, až když přestal být potřeba, ne proto,
          že ho nástroj nezvládl.
      - text: Přepíšu `test.fixme` na `test.skip`, ať je v reportu jasné, že je test přeskočený.
        proc: |
          `test.skip` i `test.fixme` test nespustí. Změna anotace nic nehlídá, jen přejmenuje
          problém.
cviceni:
  - id: m13-c03
    nazev: Test od AI ke kontrole
    soubor: cviceni/m13/03-ai-test.spec.ts
    reseni: reseni/m13/03-ai-test.spec.ts
    bug: kosik-soucet
    od_ai: true
  - id: m13-c04
    nazev: Přeskočený test od healeru
    soubor: cviceni/m13/04-preskoceny-healerem.spec.ts
    reseni: reseni/m13/04-preskoceny-healerem.spec.ts
    bug: razeni-ceny
    od_ai: true
    bez_preskocenych: true
---

{{grafika m13-l03-kresba | AI ti může navrhnout cestu, ale volant držíš ty. U každého testu ověř, co hlídá a jestli s chybou zčervená.}}

AI asistent napíše Playwright test za pár sekund a výsledek vypadá přesvědčivě. Právě v tom
je riziko. V téhle lekci ho použiješ tak, jak ho má smysl používat: jako rychlého pomocníka
na rutinu, jehož práci kontroluješ stejně přísně jako kód kolegy. Navazuje na lekce
[Kdy test lže](#/lekce/m13-l01) a [Ověř, že test hlídá](#/lekce/m13-l02): test od AI padá
do stejných pastí a ověřuješ ho stejným způsobem.

:::proc
AI schopnost posoudit test nenahrazuje, naopak ji vyžaduje. Kdo neumí poznat slabou aserci
nebo vymyšlený lokátor, s AI jen rychleji vyrábí testy, které procházejí a nic neověřují.
Přeskočený test navíc nic nehlídá, takže ani u něj zelený běh nic nedokazuje.
Na pohovoru se tě mohou zeptat, jak s AI pracuješ. Dobrá odpověď je přesně ta, kterou si tu
vyzkoušíš: „používám ji, ale ověřuji takhle…“.
:::

:::tester Z manuálního testování už znáš
Představ si, že ti test case napíše nový kolega, který **aplikaci nikdy neviděl**, jen
slyšel, že „je to e-shop“. Napíše ho rychle, gramaticky perfektně a s naprostou jistotou.
Polovina kroků ale odkazuje na tlačítka, která neexistují, a očekávané výsledky jsou
„stránka se zobrazí“. Takový test case bys nepustila do sady bez review. S výstupem AI
je to stejné, jen ho dostaneš rychleji a ve větším množství.
:::

## Co AI svěřit

AI asistent generuje **pravděpodobný** kód. Nevidí tvoji aplikaci, pokud mu ji nezpřístupníš,
takže jméno tlačítka si domyslí podle „průměrného e-shopu“. Sebevědomě podaný, ale vymyšlený
výstup se nazývá **halucinace** a vypadá stejně věrohodně jako správná odpověď.

Proto jí svěřuj úkoly, jejichž výsledek umíš rychle ověřit:

| Úkol | Na co si dát pozor |
|---|---|
| **Kostra testu** ze scénáře (importy, struktura, kroky) | lokátory a aserce vždy proti skutečné aplikaci |
| **Vysvětlení chybové hlášky** nebo výpisu chyby | přidej k hlášce kód. Rozhodnutí „test, nebo aplikace“ je tvoje |
| **Refaktoring** (duplicitní kroky do Page Objectu nebo fixture) | spusť testy před úpravou i po ní, chování se nesmí změnit |
| **Testovací data** (hraniční hodnoty, varianty vstupů) | správnost hodnot ověř proti specifikaci |
| **Regulární výrazy**, převody formátů | otestuj na pár příkladech |

Co AI **nesvěřuj**: rozhodnutí, jaké je správné chování aplikace. Očekávaná hodnota je
specifikace (3 × 299 + 99 = 996 Kč) a tu model bez tebe nezná.

## Kde AI selhává

Všechno v tabulce je z výstupu AI, který najdeš v cvičení
`cviceni/m13/03-ai-test.spec.ts`:

| AI napsala | Problém | Správně |
|---|---|---|
| `page.fill('#email', 'tester@example.com')` | halucinace: e-shop přihlašuje jménem, pole `#email` neexistuje | `page.getByLabel('Uživatelské jméno').fill('tester')` |
| `getByRole('button', { name: 'Dokončit objednávku' })` | vymyšlené jméno tlačítka | „Objednat a zaplatit“, ověřit Locator pickerem |
| `await page.waitForTimeout(2000)` | pevné čekání (rozebrala ho [M6](#/lekce/m06-l03/waitfortimeout-hard-wait)) | web-first aserce na výsledek |
| `const b = await page.$(…); await b?.click()` | `page.$` nečeká a `?.` chybu tiše spolkne | lokátor: počká a selže na správném řádku |
| `page.goto('http://localhost:3000/…')` | ignoruje `baseURL` | `page.goto('/…')` |
| `.product-card:has-text("Bug Mug") .add-to-cart-btn` | CSS lokátor, s bugem `refaktor-css` selže | `getByTestId('product-card').filter({ hasText: 'Bug Mug' })` a v něm tlačítko podle role |
| jediná aserce `toHaveURL(/order-success/)` a `locator('h1').toBeVisible()` | skoro nic neověřuje, částku ani číslo objednávky nekontroluje | přesné aserce na částku v košíku a v pokladně a na formát čísla objednávky |

Poslední řádek je nejnebezpečnější, protože nic nespadne. Po opravě lokátorů test zezelená
a vypadá hotový, ale bug `kosik-soucet` propustí.

## Jak zadat prompt s kontextem

Každý kus kontextu odstraní jeden druh hádání:

| Část promptu | Příklad | Co odstraní |
|---|---|---|
| Role a technologie | „Jsi QA automatizér. Playwright Test, TypeScript.“ | jiný framework |
| **Skutečné HTML nebo kód** | přiložit `product.html`, `cart.html`, `checkout.html`, existující Page Objecty | vymyšlené lokátory a jména |
| Scénář s **očekávanými hodnotami** | „3 × 299 Kč + 99 Kč doprava = 996 Kč v `cart-total`“ | slabé aserce („stránka se zobrazí“) |
| Konvence | „user-facing lokátory, web-first aserce, žádný `waitForTimeout`, relativní URL“ | styl, který neprojde review |
| Omezení a výstup | „jen jeden soubor“ nebo „nejdřív navrhni seznam testů, kód až potom“ | zbytečné množství kódu |

Pak iteruj: chybu vrať AI i s tím, co už víš („tlačítko se jmenuje Objednat a zaplatit, viz
HTML“). Když vysvětlení od AI nesedí s dokumentací, věř dokumentaci.

## Co k tomu nabízí Playwright

Playwright má několik věcí, které s AI pracují. U každé platí totéž: pomůže s mechanikou,
ale **co je správné chování**, rozhodujeme dál my.

**Playwright MCP.** MCP server pracuje se snapshoty přístupnosti, ne se screenshoty. To je
stejný strom rolí a jmen, který popsala [M2](#/lekce/m02-l02/od-dom-k-accessibility-tree), takže AI nemusí jména
tlačítek tolik hádat. Programovacím agentům README radí zvážit místo MCP
příkazový nástroj `playwright-cli`, protože modelu posílá méně textu.

:::pozor Playwright MCP není bezpečnostní hranice
README projektu to říká výslovně: „Playwright MCP is not a security boundary.“ Navíc u
nástroje `browser_run_code_unsafe` uvádí, že spouští libovolný JavaScript v procesu
Playwright serveru a je ekvivalentem vzdáleného spuštění kódu. Nepouštěj ho proti
prostředí, kterému nevěříš, a pročti si bezpečnostní doporučení, na která README odkazuje.
:::

**Test agenti.** Příkaz `init-agents` přidá do projektu definice agentů. Jsou tři a vedou
LLM procesem tvorby testu: *planner*, *generator* a *healer*. O healerovi dokumentace říká,
že skončí buď procházejícím testem, nebo **přeskočeným** testem, pokud usoudí, že je funkce
rozbitá. Slovo „usoudí“ je důležité: je to odhad, ne důkaz. Plné využití ukazuje cvičení m13-c04.

**Copy prompt.** V HTML reportu, trace vieweru a UI módu je u chyb tlačítko Copy prompt.
Před vložením do AI si přečti, co se zkopírovalo, a odstraň z toho hesla a firemní data.

**Ladění přes agenta.** Coding agenti mohou ladit testy příkazem
`npx playwright test --debug=cli`. I jeho výstup ověřuj stejně jako výstup z chatu.

Žádný z těchto nástrojů tě nezbavuje kontroly. Ani nástroj, který vidí stránku, neví,
jestli je 996 Kč správně.

## Jak zkontrolovat test od AI

Každý test od AI (i opravený healerem) projdi třemi otázkami, v tomto pořadí.

1. **Existuje všechno, co test používá?** Lokátor, který AI vymyslela, tě zastaví hned
   timeoutem. Zjisti skutečnou roli a jméno Locator pickerem, v DevTools nebo v HTML. Volání,
   která neznáš, najdi v dokumentaci. `npx tsc --noEmit` (kontrolu zavedla [M4](#/lekce/m04-l05/vystup-typove-kontroly)) odhalí
   neexistující metody.
2. **Co aserce opravdu ověřuje?** Pro každou ji položíš otázku z [M13 · Ověř, že test hlídá](#/lekce/m13-l02/otazka-kterou-si-klast-u-kazde-aserce):
   „co by se muselo rozbít, aby zčervenala?“ Odpověď „musel by zmizet prvek“ nebo „nevím“
   znamená slabou aserci. Očekávaná hodnota musí pocházet ze specifikace, ne z toho, co
   aplikace právě vrací.
3. **Zčervená s bugem?** Zapni odpovídající bug a spusť test. Test, který nikdy nezčervená,
   nic nehlídá. Zčervenat musí aserce o chybě, ne lokátor.

K tomu pár kontrol, které se dělají rychle: žádné `waitForTimeout`, `page.$`, `?.` před
akcí, `force: true` ani `try/catch` kolem asercí, relativní URL, test nezávisí na jiném
testu. A pokud test opravovala AI nebo healer: **nezměkčila aserci?** Neposunula očekávanou
hodnotu na tu, kterou aplikace zrovna vrací?

Shrnuto do jednoho pravidla: **necommituj test, kterému nerozumíš.** Pod commitem je tvoje
jméno, ne jméno modelu.

### Když selže test od AI

Nejdřív diagnostika, až potom oprava. Přečti hlášení a call log, otevři
[trace viewer](#/lekce/m08-l02/prohlidka-padleho-testu) (probrala ho M8), případně Console. Teprve když víš, jestli je chyba
v testu, nebo v aplikaci, opravuj. „Oprav test, ať prochází“ je nebezpečné zadání: když se
očekávaná hodnota změní na tu, kterou aplikace vrací (z `996 Kč` na `398 Kč`), z detektoru chyby
je test, který chybu schvaluje. Zkontroluj, jestli oprava nezměkčila aserci.

## Přeskočený test od healeru

Běh s přeskočeným testem nezčervená, ale přeskočený test nehlídá nic (to ukázala lekce [M13 · Kdy test lže](#/lekce/m13-l01/test-ktery-se-nespusti)). Když ho
přeskočil healer, potřebuješ rozhodnout, jestli je skutečně rozbitá funkce:

1. **Ověř funkci ručně** v aplikaci (nebo na zdravém e-shopu). Funguje?
2. **Odstraň `test.fixme` a spusť test.** Přečti, na čem padá. Často je to lokátor, který
   po změně stránky přestal sedět.
3. Funkce funguje a vinu nese test: **oprav test** a vrať ho do hry.
4. Funkce nefunguje: **založ hlášení o chybě** a test nech přeskočený jen s odkazem na ně.

V cvičení m13-c04 uvidíš případ, kdy funkce funguje a vinu nese zastaralý lokátor. Po opravě
musí test s bugem `razeni-ceny` zčervenat, jinak by stejný problém zůstal skrytý.

:::zkus Zeptej se AI na test objednávky
Máš-li po ruce vlastní AI nástroj, zadej mu prompt s popisem scénáře ze cvičení m13-c03
a přilož HTML stránek e-shopu. Porovnej jeho test s tím, který v cvičení dostaneš: jsou jeho
lokátory správně a ověřuje aserce 996 Kč? Pravidlo platí vždy: **nikdy neposílej do AI
hesla ani firemní data.** Cvičení se bez AI nástroje obejde.
:::

:::pozor Co do AI nástroje nepatří
Žádná hesla, tokeny ani jiné tajné údaje, žádná osobní data zákazníků a žádný firemní kód
ani data, dokud to firma výslovně nepovolí. Pravidla pro AI nástroje si zjisti dřív, než
cokoli vložíš. Přihlašovací údaje e-shopu z kurzu jsou veřejné, ale zvyk si vytvoř už teď.
:::

## Cvičení

První cvičení dává test, který AI napsala bez znalosti e-shopu. Druhé dává test, který
healer přeskočil.

{{cviceni m13-c03}}

Otevři `cviceni/m13/03-ai-test.spec.ts`. Soubor je výstup AI. Postup:

1. Projdi test třemi otázkami z lekce a nálezy zapiš jako komentáře `// AI-REVIEW: …`.
2. Spusť ho. Nejdřív zjisti **proč** padá (postup dala [M8](#/lekce/m08-l02/prohlidka-padleho-testu)), teprve potom opravuj.
3. Oprav ho tak, aby ověřoval scénář: v košíku i v pokladně **996 Kč** a objednávku s číslem
   `ORD-…`. Přihlášení můžeš provést přes API (to znáš z [M10](#/lekce/m10-l02/page-request-api-se-stejnymi-cookies-jako-stranka)).
4. Klikni na „Ověřit cvičení“. Test musí projít na zdravém e-shopu a zčervenat s bugem
   „Košík špatně sčítá cenu“.

:::pozor Dvě místa, kde se AI i lidé často spletou
- **Checkbox souhlasu s podmínkami** má v labelu odkaz na obchodní podmínky. Klik na label
  může trefit odkaz místo zaškrtnutí. Zaškrtni checkbox podle role:
  `page.getByRole('checkbox', { name: /Souhlasím/ }).check()`.
- **Pořadí kroků po přidání do košíku.** Přidání je asynchronní požadavek. Když hned přejdeš
  na `/cart.html`, můžeš předběhnout odpověď serveru. Počkej na viditelný výsledek
  (počítadlo v hlavičce = 3), ne na pevný čas.
:::

{{cviceni m13-c04}}

Otevři `cviceni/m13/04-preskoceny-healerem.spec.ts`. Postup:

1. Spusť soubor a všimni si, že test je přeskočený.
2. Ručně zkus v e-shopu na stránce Produkty volbu „Cena: nejnižší“. Funguje?
3. Odstraň `test.fixme`, spusť test a přečti, na čem padá.
4. Oprav příčinu a ověř pořadí **všech osmi cen** podle ceníku.
5. Klikni na „Ověřit cvičení“. Test musí být zelený, nesmí být přeskočený a musí zčervenat
   s bugem „Řazení podle ceny je obráceně“.

:::omyly
- **Test od AI prošel i s bugem `kosik-soucet`**: chybí přesná aserce na částku, nebo je příliš
  volná (`toContain('Kč')`). Spočítej očekávanou hodnotu podle pravidel e-shopu.
- **`waiting for locator('#email')`**: halucinace pole. Ověř formulář v HTML nebo pickerem.
- **Opravený test prochází s bugem**: oprava změnila očekávanou hodnotu podle aktuálního
  chování. Vrať se ke specifikaci.
- **Klik na label souhlasu otevře podmínky**: label obsahuje odkaz. Použij
  `getByRole('checkbox', { name: /Souhlasím/ }).check()`.
- **Test c04 je zelený, ale „Ověřit cvičení“ ho nepřijme**: pravděpodobně v něm zůstal
  `test.fixme`. Přeskočený test není zelený důkaz.
- **Řazení c04 ověřeno jen podle první ceny**: s bugem je první karta nejdražší, ale jen
  jedna hodnota nepozná jiné chybné pořadí. Ověř všech osm cen.
:::

:::shrnuti
- AI generuje **pravděpodobný** kód. Bez kontextu nevidí tvoji aplikaci a **halucinace**
  vypadají stejně věrohodně jako fakta. Svěřuj jí rutinu, kterou umíš ověřit.
- Typická selhání: vymyšlené lokátory a pole, `page.$` a `?.`, `waitForTimeout`, absolutní
  URL, CSS lokátory a hlavně **slabé aserce**, se kterými test projde vždy.
- Playwright MCP čte snapshoty přístupnosti a **není bezpečnostní hranice**. Healer může
  skončit přeskočeným testem, když usoudí, že je funkce rozbitá. Je to odhad.
- Test od AI zkontroluj třemi otázkami: existuje všechno, co používá, co aserce opravdu
  ověřuje a zčervená s bugem?
- Přeskočený test rozhodne člověk: ověř funkci ručně, odstraň `test.fixme`, oprav test nebo
  založ hlášení o chybě.
- **Necommituj test, kterému nerozumíš.** Do AI nikdy neposílej hesla ani firemní data.
:::

:::zdroje
- [Playwright: Test agents](https://playwright.dev/docs/test-agents) – příkaz `init-agents` a výsledek healeru: procházející nebo přeskočený test (stav k prosinci 2026)
- [Playwright: Release notes](https://playwright.dev/docs/release-notes) – definice test agentů, tlačítko Copy prompt a ladění přes `--debug=cli` (stav k prosinci 2026)
- [Playwright MCP (GitHub)](https://github.com/microsoft/playwright-mcp) – snapshoty přístupnosti, upozornění „not a security boundary“, `browser_run_code_unsafe` a doporučení `playwright-cli` pro programovací agenty (stav k lednu 2027)
- [Playwright: Trace Viewer](https://playwright.dev/docs/trace-viewer-intro) – grafický nástroj pro procházení trace (stav k prosinci 2026)
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations) – `test.skip` a `test.fixme` test nespouštějí (stav k prosinci 2026)
:::
