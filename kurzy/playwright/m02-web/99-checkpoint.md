---
id: m02-cp
typ: checkpoint
nazev: "Checkpoint: Web pod kapotou"
cas: 45
cil: |
  Ověřit, že rozumíš třem věcem, na kterých stojí testy webové stránky: stromu prvků (DOM),
  tomu, jak se z něj pozná role a jméno prvku, a výměně dat se serverem přes HTTP. A že je umíš
  prozkoumat v DevTools.
otazky:
  - Vysvětli vlastními slovy rozdíl mezi zdrojem stránky a DOM. Proč na `/products.html` ve zdroji nenajdeš jedinou kartu produktu? Co by se stalo s testem, který by karty spočítal hned po otevření stránky a na nic nečekal?
  - Prvek může být v DOM, a přesto ho uživatel nevidí. Který příklad najdeš v e-shopu a proč nestačí, aby test ověřil jen existenci prvku?
  - Test používá selektor zkopírovaný z DevTools, `#products-grid > article:nth-child(6) > div.product-actions > button`. Co ten selektor říká a co by se stalo po seřazení produktů od nejlevnějšího?
  - K čemu slouží `class`, `id` a `data-testid` a proč na nich postavený test nevydrží stejně dlouho? Proč test s `data-testid` přežije bug „Vývojáři přejmenovali CSS třídy“ a co takový test neohlídá?
  - Co je accessibility tree, jak vzniká z DOM a proč Playwright doporučuje popisovat prvky rolí a jménem? Čím se liší prvek skrytý přes `display:none` od prvku skrytého jen pro oči?
  - Proč se odkaz na košík v hlavičce jmenuje „Košík“, i když v něm svítí počet kusů? Co by se stalo s jeho jménem, kdyby mu chyběl `aria-label`?
  - „Prohlédnout produkty“ je v HTML odkaz `<a href>`, v accessibility tree ale tlačítko. Proč? Co by se stalo s testem, který by hledal odkaz s tímto jménem?
  - Projdi přihlášení do e-shopu od kliknutí na „Přihlásit se“ po pozdrav „Ahoj, Test Analytik!“. Co je uložené v prohlížeči, co na serveru a co by se stalo po restartu e-shopu?
  - Nepřihlášený návštěvník dostane na domovské stránce dvě odpovědi se stavem 401. Proč to není bug? Za jakých okolností by stejná 401 bugem byla?
  - Po špatném heslu stránka neukáže žádnou hlášku. Jak v panelu Network poznáš, jestli je chyba ve frontendu, nebo v backendu?
  - Proč Playwright dává každému testu nový browser context bez cookies? Co by se stalo, kdyby jeden test nechal uživatele přihlášeného a další s tím počítal?
  - Jak se e-shop dozví, který bug předvést, když spustíš test s `$env:ESHOP_BUG`? Proč se ten bug neprojeví, když si e-shop vedle otevřeš ve svém prohlížeči?
vzory:
  - |
    Zdroj stránky je HTML tak, jak ho poslal server; DOM je strom v paměti prohlížeče, který mění JavaScript. Na `/products.html` je ve zdroji jen spinner a karty vloží skript až po odpovědi z `/api/products`. Test, který karty hned jednorázově spočítá, může dostat nulu; akce a web-first aserce Playwrightu by počkaly.
  - |
    Příkladem je `login-alert`, skrytý přes `display: none` až do chyby přihlášení, nebo `cart-count` s `data-count="0"`. Test, který ověří jen existenci prvku v DOM, projde i tehdy, když uživatel nic nevidí. Ověřovat je potřeba viditelnost.
  - |
    Selektor popisuje polohu: šestý potomek mřížky, v něm blok s tlačítky a v něm tlačítko. O produktu neříká nic. Po seřazení od nejlevnějšího je šestý jiný produkt (USB-C Hub), klik se povede a test si záměny nemusí všimnout.
  - |
    `class` slouží vzhledu a mění se s redesignem, `id` je jedinečné, ale interní věc vývojářů, `data-testid` je dohoda pro testy, kterou přejmenování tříd nechává být. Proto test s ním bug `refaktor-css` přežije. Uživatel ho ale nevidí, takže test postavený jen na něm nepozná špatný popisek nebo roli, a když ho vývojář smaže, spadne.
  - |
    Accessibility tree je strom odvozený z DOM pro asistivní technologie, s rolí, jménem a stavem prvků. Popis rolí a jménem odpovídá tomu, co vnímá uživatel, a přežije změnu tříd a obalů. Prvek s `display: none` ve stromu není, prvek skrytý jen pro oči (`visually-hidden`) v něm zůstává.
  - |
    Odkaz má `aria-label="Košík"`, který má při výpočtu jména přednost před obsahem. Bez něj by se jméno bralo z obsahu: u prázdného košíku by odkaz neměl jméno žádné, protože skryté počítadlo se nepočítá, a se dvěma kusy by se jmenoval „2“.
  - |
    `role="button"` přepisuje implicitní roli odkazu, takže v accessibility tree je prvek tlačítko. Chování tlačítka tím nevznikne, pořád jde o odkaz s adresou. Test hledající `getByRole('link', …)` s tímto jménem ho nenajde.
  - |
    Prohlížeč pošle `POST /api/login`, server ověří heslo, založí session ve své paměti a odpoví `200` s cookie `sessionId` (`HttpOnly`). Po přesměrování zavolá skript `GET /api/me`, cookie se přiloží sama a stránka vypíše pozdrav. V prohlížeči je jen ID, uživatel a košík jsou na serveru. Po restartu e-shopu session zmizí a stejná cookie dostane `401`.
  - |
    `GET /api/me` a `GET /api/cart` se jen ptají, kdo je přihlášený; nepřihlášený dostane `401` a stránka se podle toho rozhodne, co ukázat. Bugem by byla `401` po úspěšném přihlášení. Stejně chybné by bylo, kdyby bez cookie přišla `200` s daty uživatele.
  - |
    V panelu Network najdi `POST /api/login` a podívej se, co odešlo a co se vrátilo. Když přijde `401` se zprávou v poli `message`, backend udělal svou práci a chyba je ve frontendu, který ji neukázal. `200` nebo chybějící zpráva ukazují na backend; když požadavek vůbec neodešel, zastavilo ho něco ve stránce.
  - |
    Nový context je jako nové anonymní okno, takže testy na sobě nezávisí a jde je spouštět jednotlivě i v libovolném pořadí. Test, který by počítal s přihlášením z předchozího, cookie nedostane a selže. Závislé testy by navíc po selhání prvního padaly jeden za druhým.
  - |
    `playwright.config.ts` přečte `process.env.ESHOP_BUG` a přidá k požadavkům testů hlavičku `x-eshop-bug`; server ji čte u každého požadavku. Tvůj prohlížeč tu hlavičku neposílá, takže vidí zdravý e-shop. Výjimkou je zapnutý globální Bug mód, který funguje jinou cestou.
---

M2 odpovídá na otázku, s čím test na webové stránce pracuje. Od M3 vznikají testy, které prvky
hledají, ovládají je a čekají na výsledky. Když se přitom něco pokazí, pomůže vědět, ve které
vrstvě hledat: ve stromu prvků, v rolích a jménech, nebo v komunikaci se serverem.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  S["Server e-shopu<br/>HTML, JSON, cookies<br/>(HTTP, lekce 3)"]
  D["DOM<br/>strom prvků v prohlížeči<br/>(lekce 1)"]
  A["Accessibility tree<br/>role, jméno, stav<br/>(lekce 2)"]
  C["Čtečka obrazovky"]
  P["Test v Playwrightu"]
  S -->|"odpovědi"| D
  D -->|"odvodí prohlížeč"| A
  A --> C
  D -->|"data-testid, CSS, role a jméno"| P
```

Test hledá prvky v DOM. Když je popisuje rolí a jménem, Playwright si je z DOM počítá sám,
podle stejných specifikací, podle kterých prohlížeč staví accessibility tree.

- **[HTML, DOM a DevTools](#/lekce/m02-l01):** stránka je strom elementů. DOM je jeho podoba
  v paměti prohlížeče, kterou mění JavaScript. Prvek v něm nemusí být hned a může v něm být
  skrytý.
- **[Jak stránku vidí čtečka a Playwright](#/lekce/m02-l02):** každý prvek má roli, přístupné
  jméno a stav. Jméno se může lišit od textu na obrazovce. Popis podle role a jména přežije
  změnu tříd, ale ne změnu textu nebo druhu prvku.
- **[HTTP, API a cookies](#/lekce/m02-l03):** data do stránky přicházejí ze serveru. Cookie nese
  jen ID, session leží na serveru. Panel Network ukazuje hranici mezi frontendem a backendem.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit rozdíl mezi zdrojem stránky a DOM a proč test pracuje s DOM.
- [ ] Umím v Elements vybrat prvek, přečíst jeho atributy a spočítat shody přes `Ctrl+F`.
- [ ] Vím, proč zkopírovaný selektor není hotový lokátor a k čemu je `data-testid`.
- [ ] Umím v záložce **Accessibility** zjistit roli, přístupné jméno, jeho zdroj a stav prvku.
- [ ] Znám pořadí zdrojů přístupného jména a vím, proč se jméno může lišit od viditelného textu.
- [ ] Umím popsat, z čeho se skládá požadavek a odpověď, a přiřadit status kód k situaci.
- [ ] Umím popsat přihlášení v e-shopu: `/api/login`, cookie `sessionId`, `/api/me`.
- [ ] Umím v panelu Network najít požadavek, přečíst Headers, Payload a Preview a rozhodnout,
  na které straně je chyba.
- [ ] Vím, proč každý test začíná nepřihlášený.
