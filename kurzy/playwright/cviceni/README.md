# Cvičení – tvoje pracovní složka

Tady budeš během kurzu pracovat. Ke každému cvičení s automatickým ověřením je tu
připravená **kostra**: soubor s testem, který podle zadání doplníš nebo opravíš.

## Jak je složka uspořádaná

```text
kurzy/playwright/cviceni/
├── m01/                          jedna složka na modul (m01 = modul 1, m03 = modul 3, …)
│   └── 04-prvni-zeleny.spec.ts   kostra cvičení m01-c04 („04“ = číslo cvičení v modulu)
├── m03/
│   └── …
├── hon/                          Hon na bugy
└── README.md                     tenhle soubor
```

- Číslo na začátku názvu souboru odpovídá cvičení v učebnici: `m06/02-…` je cvičení
  `m06-c02`.
- Některá cvičení potřebují i pomocné soubory (data, moduly). Ty leží ve složce modulu
  nebo v její podsložce.
- Soubory končící `.spec.ts` Playwright pozná jako testy.

## Jak s cvičením pracovat

1. Otevři lekci v učebnici a přečti si zadání. Na kartě cvičení klikni na
   **Otevřít v editoru**.
2. Na začátku každé kostry je **hlavičkový komentář**: zadání jako mini test case
   (předpoklady, kroky, očekávaný výsledek), nápověda a příkaz ke spuštění.
3. Doplň nebo oprav kód podle zadání. Místa k doplnění značí `// TODO:`.
4. Spusť test v terminálu VS Code, **v kořeni projektu** a s cestou psanou přes `/`.
   Argument je filtr, takže stačí konec cesty:

   ```powershell
   npx playwright test cviceni/m01/04-prvni-zeleny.spec.ts
   ```

5. Až bude zelený, klikni v učebnici na **Ověřit**. Učebnice test spustí znovu a
   u většiny cvičení ještě jednou se zapnutým bugem, aby ověřila, že test chybu opravdu
   chytí.
6. Hotovou práci ulož commitem a odešli na GitHub
   (commit a push ukázala lekce [M1 · Git a GitHub v kostce](http://localhost:4000/playwright/#/lekce/m01-l03)):

   ```powershell
   git status
   git add kurzy/playwright/cviceni/m01/04-prvni-zeleny.spec.ts
   git commit -m "M1: první zelený test"
   git push
   ```

## Pravidla

- **Kostry jsou tvoje.** Upravuj je, jak potřebuješ. Když se v souboru ztratíš, vrátí ho
  do naposledy uložené podoby v Gitu příkaz
  `git restore kurzy/playwright/cviceni/m01/04-prvni-zeleny.spec.ts` (s cestou k tomu
  souboru). Úpravy, které nejsou ve stagingu, tím zahodíš.
- **Vzorová řešení** jsou v `kurzy/playwright/reseni/` se stejnými názvy. Otevírej je
  v učebnici tlačítkem **Řešení**, až když se opravdu zasekneš. Přečti, zavři a napiš
  test znovu z hlavy.
- **Neupravuj aplikaci** (`kurzy/playwright/eshop/`), aby test prošel. Test má aplikaci
  ověřovat, ne ji přizpůsobovat.
- **Commituj často**, ideálně po každém hotovém kroku.
- **Postup a poznámky z učebnice** (`kurzy/playwright/postup.json`) se neverzují. Na jiný
  počítač ten soubor zkopíruj.

## Moje poznámky

<!-- Sem si piš, co chceš. V M1 sem přidáš svůj první řádek a commitneš ho. -->
