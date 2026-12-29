# Vzorové review k m12-c02

Otevři až po vlastním review. Důležité je zdůvodnění pořadí, ne shoda slovo od slova. Čísla řádků platí pro
původní `cviceni/m12/02-review.spec.ts`, tvoje komentáře je posunou.

## Souhrn

**Verdikt:** Request changes.

**Tři nejdůležitější problémy podle rizika:**

1. **Test 2 nikdy nic neověří (ř. 66-69).** Každý test má nový context, nové přihlášení a prázdný košík, takže podmínka
   test vždy ukončí dřív, než dojde na cenu. Jakákoli chyba v součtu košíku projde. Návrh: zboží přidat přímo v tomto
   testu a podmínku smazat.
2. **Řazení spolkne vlastní aserci (ř. 93-98).** `try/catch` změní selhání na výpis do konzole, takže test projde
   i s rozbitým řazením. Návrh: `try/catch` smazat a ověřit pořadí všech cen.
3. **Slabé aserce (ř. 52, 72, 81, 109).** „Víc než nula“ a „obsahuje Kč“ platí i pro špatnou hodnotu a nadpis `h1` je
   vidět už před odesláním formuláře. Návrh: ověřit přesný počet, přesnou částku a hlášku „Zpráva odeslána!“.

**Co by bez bug módu nejspíš zůstalo bez povšimnutí:** první dva problémy. Oba testy jsou zelené a vypadají jako
kontrola košíku a řazení. Prozradí je jen řádky v konzoli, nebo běh se zapnutým bugem.

**Co je dobře:** rozumně zvolené oblasti, krátké testy, `getByTestId('cart-total')`, řazení přes `selectOption`.

**Bug, který sada propustí:** `kosik-soucet`. Test 2 se k ceně nedostane, a i kdyby ano, `toContain('Kč')` projde
s každou částkou.

## Další blokující nálezy

| Řádky | Oblast | Nález a důsledek |
|---|---|---|
| 35, 37, 51, 56 | Izolace | `mode: 'serial'`, sdílená `pocetVKosiku` a „pokračuje po testu 1“. Po prvním selhání se zbytek nespustí. |
| 44, 47, 49, 61, 64, 78, 91 | Čekání | `waitForTimeout` zdržuje, a když je server pomalejší, stejně nestačí. S `pomale-produkty` padá vyhledávání. |
| 51, 66, 71, 80, 94 | Čekání | `textContent()`, `isVisible()` a `count()` čtou jednou, patří sem web-first aserce. |
| 41-43, 48, 51, 58-60, 77, 80, 90, 94, 103-108 | Lokátory | CSS třídy a `#id`. `refaktor-css` testy shodí, i když aplikace funguje. |
| 48 | Lokátory, data | `nth(5)` závisí na pořadí produktů a není poznat, co se kupuje. |

## Doporučení

| Řádky | Oblast | Nález |
|---|---|---|
| 39, 55, 75 | Název a účel | „test 1“, „test 2“ ani „vyhledávání“ neříkají, jaké chování test hlídá. |
| 40, 46, 57, 63, 76, 89, 102, 113 | CI, struktura | Absolutní adresy místo `baseURL`. |
| 40-43, 57-60 | Struktura | Zopakované přihlášení přes UI patří do fixture nebo přes API. |
| 83-85 | Údržba | Zakomentovaný kód. Právě varianta s malými písmeny by chytila `vyhledavani-velikost-pismen`. |
| 67, 97 | Údržba | `console.log` místo aserce. |
| 112-115 | Údržba | `test.skip` bez důvodu a ticketu, bez aserce a bez přihlášení. |

**Dotaz (ř. 101-110):** má být i negativní případ s krátkou zprávou? `kontakt-kratka-zprava` sada nechytí.

## Jak nálezy doložit

Na zdravém e-shopu pět testů projde a jeden se přeskočí. Se zapnutým `kosik-soucet` i `razeni-ceny` dopadne běh stejně,
u řazení navíc konzole vypíše „cena nesedí“. Zelená tedy o košíku ani řazení nic neříká.
