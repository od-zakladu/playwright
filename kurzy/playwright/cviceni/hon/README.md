# Hon na bugy – tvoje lovecká složka

Sem patří testy z [Honu na bugy](http://localhost:4000/#/hon). Učebnice v každém kole
tajně zapne jednu chybu v e-shopu a neřekne ti, kterou. Tvoje práce je stejná jako
v týmu po nasazení nové verze:

1. **Najdi ji ručně.** V učebnici zapni „Průzkum v prohlížeči“ a projdi e-shop na
   [localhost:3000](http://localhost:3000) jako manuální testerka.
2. **Sepiš bug report** přímo v učebnici: název, kroky, očekávaný a skutečný výsledek.
3. **Napiš test**, který chybu chytí. Ulož ho sem, do `cviceni/hon/`, třeba jako
   `kosik-odebrani.spec.ts`. Pojmenuj soubor podle chování, ne podle čísla kola.
4. **Ověř** v učebnici. Testy v téhle složce musí projít na zdravém e-shopu
   a aspoň jeden musí zčervenat s tajnou chybou.

Testy z dřívějších kol tu nech. Postupně z nich vznikne tvoje regresní sada a každé
další kolo ji prověří znovu.

## Spuštění

```powershell
npx playwright test cviceni/hon
```

Když máš v učebnici zapnutý průzkum, běží proti e-shopu s tajnou chybou i testy
spuštěné z VS Code. Po skončení kola se průzkum vypne sám.

## Pravidla hry

- Soubor `eshop/bugs-hon.js` nečti. Je to jako koukat do řešení křížovky.
- Nápovědy jsou v pořádku. Počet použitých nápověd se jen poznamená ke sbírce.
- Když to vzdáš, učebnice chybu ukáže. Test pak dopiš i tak: chybu, kterou znáš,
  hlídá jen test, který ji opravdu chytí.
