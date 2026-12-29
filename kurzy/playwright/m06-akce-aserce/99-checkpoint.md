---
id: m06-cp
typ: checkpoint
nazev: "Checkpoint: Akce, aserce a čekání"
cas: 45
cil: |
  Ověřit, že rozumíš, co Playwright dělá před akcí, čím se web-first aserce liší od obyčejné,
  který limit kdy vyprší a proč má test čekat na stav, ne na čas. A že umíš najít příčinu
  flaky testu a opravit ji.
otazky:
  - "Klik na „Odeslat zprávu“ skončil po 30 s a v call logu se opakuje `<div>…</div> intercepts pointer events`. Co se na stránce děje, co s tím v testu udělat a kdy je to bug aplikace? Co by se stalo, kdyby do kliknutí někdo přidal `{ force: true }`?"
  - "Proč `click()` kontroluje víc vlastností prvku než `fill()` a proč `press()` nekontroluje žádnou? Co by ukázal test, který na zakázaném tlačítku stiskne `Enter` a nic dalšího neověří?"
  - "Kdy je místo `fill` potřeba `pressSequentially`? Co by se stalo ve vyhledávání v katalogu, kdyby se text psal s pauzou 500 ms mezi znaky, a co bude v poli množství s hodnotou `1` po `fill('2')` a po `pressSequentially('2')`?"
  - "Lokátor tlačítka „Do košíku“ najde v katalogu osm prvků. Proč tady čekání na actionability nepomůže a čím se to liší od lokátoru, který zatím nenajde nic?"
  - "Řádek s `count()` a `toBe(8)` na tvém počítači prochází a se zpožděným serverem spadne. Proč? Podle čeho ve výpisu poznáš, že se nic neopakovalo, a jak řádek přepíšeš?"
  - "`expect(await lokátor.textContent()).toBe('996 Kč')` selže, přestože `Expected` a `Received` vypadají stejně. Proč? Co by udělal `toHaveText` s řetězcem a co s regulárním výrazem `/996 Kč/`?"
  - "Negativní test po odeslání krátké zprávy ověří jen `toBeHidden()` na potvrzení. Proč zůstane zelený i s bugem, který zprávu přijme? Co patří před negativní aserci a proč test ve cvičení `m06-c01` ověřuje i tlačítko?"
  - "V testu košíku jsou kroky, které jen synchronizují, a očekávaný výsledek. Který je který a co by se mohlo stát bez čekání na počítadlo v hlavičce? Odkud se bere 996 Kč a co by znamenalo opsat částku z obrazovky?"
  - "Kdy dává `expect.soft` smysl a kdy ne? Ve cvičení s košíkem s bugem `kosik-soucet`: které aserce projdou, které selžou a co z toho plyne o místě chyby?"
  - "`goto` na katalog skončí, ale karty produktů ještě vidět nejsou. Proč? Proč tady pomůže aserce `toHaveCount`, ale `waitForLoadState` ne? A jak dopadne test s `waitForTimeout(1000)` s bugem `pomale-produkty`?"
  - "Jeden test spadl na `Test timeout of 30000ms exceeded.` u `click`, druhý na `Timeout: 5000ms` u aserce. Které limity to jsou, proč se liší a proč delší limit v prvním případě většinou nepomůže? Jak dopadne `waitForResponse` zavolaný až po tom, co odpověď přišla?"
  - "Test prošel na druhý pokus a report ho označil jako flaky. Jak postupuješ, proč retries nejsou oprava a jak může flaky výsledek ukazovat na slabinu aplikace?"
vzory:
  - |
    Nad tlačítkem leží jiný prvek (lišta, dialog, překryv) a klik by dostal on, takže Playwright čeká. V testu udělej to, co uživatel, tedy překryv zavři; když zavřít nejde, je to bug aplikace. S `{ force: true }` klik projde, ale dostane ho překryv, nic se neodešle a test bez ověření zůstane zelený.
  - |
    `click` pracuje myší v konkrétním bodě, proto potřebuje viditelný, nehybný, povolený a nepřekrytý prvek. `fill` myš nepoužívá a kontroluje hlavně viditelnost, povolení a editovatelnost. `press` potřebuje jen právě jeden prvek. Test, který na zakázaném tlačítku stiskne `Enter` a nic neověří, je zelený, přestože se nic nestalo.
  - |
    `pressSequentially` je potřeba, když stránka reaguje na jednotlivé stisky (našeptávač, maska, zkratky); jinak stačí `fill`. S pauzou 500 ms by vyhledávání poslalo dotaz po každém znaku, protože debounce je 300 ms. Po `fill('2')` bude v poli `2`, po `pressSequentially('2')` `21`, protože nic nemaže a píše tam, kde stojí kurzor.
  - |
    Osm shod je okamžitá `strict mode violation`: k čekání na actionability vůbec nedojde a počet se sám nespraví, takže je potřeba lokátor zúžit. U lokátoru, který nic nenajde, akce naopak čeká, až se prvek objeví, nejdéle do limitu testu.
  - |
    `count()` přečte počet karet jednou, a to hned, ale karty se vykreslí až po odpovědi serveru. Rychlý server odpověď stihne, se zpožděným dostane `toBe(8)` nulu. Ve výpisu to poznáš podle hlavičky `expect(received)` místo `expect(locator)` a podle toho, že chybí řádek `Timeout` i call log. Oprava je dát do `expect` lokátor: `await expect(page.getByRole('article')).toHaveCount(8)` se opakuje, dokud počet nesedí nebo nevyprší limit.
  - |
    V ceně je nezlomitelná mezera a `toBe` porovnává text znak po znaku. `toHaveText` s řetězcem bílé znaky sjednotí a projde. Regulární výraz se porovnává s textem tak, jak je, takže `/996 Kč/` selže a `/^996\sKč$/` projde.
  - |
    Potvrzení je ve stránce od začátku, jen skryté, takže `toBeHidden()` projde hned po kliknutí, ještě před odpovědí serveru. Před negativní aserci patří synchronizační bod: pozitivní aserce na to, co se po zpracování musí objevit, tady hláška „Zpráva musí mít alespoň 10 znaků“. S bugem se hláška neukáže a test spadne na ní. Tlačítko s původním textem „Odeslat zprávu“ dokládá, že se formulář neodesílá, protože během odesílání se text mění na „Odesílání...“. Porovnej to s částí „Jak začít“ v oddílu [Cvičení: kontaktní formulář](#/lekce/m06-l01/cviceni-kontaktni-formular).
  - |
    Synchronizují aserce na pozdrav po přihlášení a na počítadlo v hlavičce, očekávaný výsledek je celková cena v košíku. Bez čekání na počítadlo by se košík mohl načíst dřív, než server zboží přidá. Částka plyne ze zadání: 3 × 299 Kč je 897 Kč, to je pod hranicí 1 000 Kč pro dopravu zdarma, takže se přičte 99 Kč a vyjde 996 Kč. Hodnota opsaná z obrazovky by test naučila souhlasit i s chybným výpočtem. Zadání s výpočtem je v oddílu [Cvičení: košík počítá správně](#/lekce/m06-l02/cviceni-kosik-pocita-spravne).
  - |
    `expect.soft` se hodí na nezávislé údaje na jedné obrazovce: selhání se zapíše, test pokračuje a uvidíš všechny odchylky najednou. Nehodí se na předpoklad dalších kroků, třeba přihlášení, ani jako způsob, jak nechat červený test doběhnout. U cvičení spusť test s bugem a ke každé aserci si zapiš, jak dopadla a kde se ta hodnota počítá. Z toho odvoď, ve které části aplikace chybu hledat. Závěr porovnej s komentářem u soft asercí ve vzorovém řešení `kurzy/playwright/reseni/m06/02-kosik-soucet.spec.ts`.
  - |
    `goto` čeká na událost `load`, produkty si ale stránka stahuje skriptem až potom. `toHaveCount` opakuje kontrolu, dokud karty nedorazí nebo nevyprší limit 5 s. `waitForLoadState` čeká na `load` aktuálního dokumentu, který už nastal, takže skončí okamžitě. S bugem `pomale-produkty` přijde odpověď až za 2,5 s: po pauze 1 s přečte test nula karet a spadne.
  - |
    30 s je limit celého testu, 5 s limit aserce; akce vlastní limit v configu nemá, ukončí ji až limit testu. Delší limit prvek se špatným popisem nepřivolá, a na co se čekalo, řekne call log. `waitForResponse` zavolaný až po příchodu odpovědi čeká na odpověď, která už byla, a skončí na limitu testu; Promise proto ulož před akcí.
  - |
    Otevři trace prvního pokusu a zkus chybu vyvolat za podobných podmínek: celá složka, víc workerů, pomalý server. Pak hledej příčinu (časování, data, pořadí, sdílený stav). Retries flaky test jen odhalí, neopraví. Příčina může být i v aplikaci, například klik dřív, než stránka navěsí obsluhu, a pak patří do bug reportu; když oprava nejde hned, test patří do karantény s ticketem.
---

V modulu 6 přibyly k [lokátorům](#/lekce/m05-l01) z M5 tři věci: s prvkem něco udělat, ověřit
výsledek a počkat na správný okamžik. Všechny tři stojí na stejném principu. Playwright stav
stránky kontroluje opakovaně, dokud podmínka neplatí nebo nevyprší limit. Na co má čekat, mu
ale říká test.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  M5["M5 · Lokátory"]
  L1["Akce<br/>kontroly před provedením"]
  L2["Web-first aserce<br/>opakované ověření výsledku"]
  L3["Čekání a flaky testy<br/>limity a explicitní čekání"]
  M7["M7 · Návrh testů<br/>co a jak testovat"]
  M5 -->|"který prvek"| L1
  L1 -->|"co se po akci stalo"| L2
  L2 -->|"kdy to ověřit"| L3
  L3 -->|"stabilní test"| M7
```

- **[Akce](#/lekce/m06-l01):** akce potřebuje právě jeden prvek a podle svého druhu ho před
  provedením zkontroluje. Call log řekne, která kontrola neprošla. `force` nepodstatné
  kontroly přeskočí, příčinu neodstraní.
- **[Web-first aserce](#/lekce/m06-l02):** dostává lokátor nebo `page` a dívá se opakovaně.
  Obyčejná aserce dostává hotovou hodnotu a porovná ji jednou. Před negativní ověření patří
  synchronizační bod.
- **[Čekání a flaky testy](#/lekce/m06-l03):** limit testu a limit aserce jsou dvě různé věci,
  akce a navigace vlastní limit nemají. Na data stažená skriptem se čeká asercí, pevná pauza
  do testu nepatří. Flaky test se opravuje, ne opakuje.

Čtení chybových výpisů a Trace Viewer rozvede [M8](#/lekce/m08-l01). Co do testu vůbec patří,
řeší [M7](#/lekce/m07-l01).

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vybrat akci a vím, kdy použít `fill` a kdy `pressSequentially`, kdy `check` a kdy
  `click`.
- [ ] Umím z call logu poznat, která kontrola akci zastavila.
- [ ] Vím, co `force: true` vypne, co ne, a proč zelený test s ním nemusí nic znamenat.
- [ ] Poznám web-first aserci od obyčejné podle toho, co stojí v závorce za `expect`.
- [ ] Umím přepsat čtení uvnitř `expect` na aserci nad lokátorem.
- [ ] Vím, proč negativní aserce potřebuje synchronizační bod.
- [ ] Umím použít `expect.soft` a vlastní zprávu aserce.
- [ ] Znám limity testu, aserce, akce a navigace a z hlášky poznám, který vypršel.
- [ ] Umím použít `waitForResponse` s Promise uloženou před akcí.
- [ ] Vím, proč do testu nepatří `waitForTimeout` ani `networkidle`.
- [ ] Umím vyjmenovat příčiny flaky testů a zkusit je vyvolat přes `--repeat-each` a pomalý
  server.

:::tip Odemkne se ti Hon na bugy
Až checkpoint označíš jako hotový, odemkne se první úroveň [Honu na bugy](#/hon). V e-shopu
bude tajná regrese viditelná v UI a nikdo ti neřekne kde. Najdeš ji ručně, sepíšeš bug report
a napíšeš test, který ji chytí. Je to nejbližší simulace testování po nasazení nové verze,
jakou kurz má. Počítej s 30 až 60 minutami na kolo.
:::
