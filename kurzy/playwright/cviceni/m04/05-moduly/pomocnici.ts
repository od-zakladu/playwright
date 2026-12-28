/**
 * Pomocné funkce pro cvičení m04-c05.
 *
 * TODO A: přesuň sem z 05-moduly.spec.ts funkce cenaSDopravou, formatujCenu
 *         a prihlas a každou exportuj (export před function nebo const).
 *         Funkce prihlas potřebuje typ Page. Importuj ho z balíčku
 *         '@playwright/test'.
 *
 * Pozor: funkce soucetCen obsahuje jednu záměrnou chybu.
 */
import { type Produkt } from './data';

export function soucetCen(polozky: Produkt[]): number {
  let soucet = 0;
  for (const p of polozky) {
    soucet = soucet + p.prize;
  }
  return soucet;
}
