/**
 * Písma webu (balíčky @fontsource-variable, licence SIL OFL 1.1). Názvy složek odpovídají adresám
 * v engine/public/vzhled.css: /vendor/fonts/<pismo>/<soubor>.woff2. Používá server i statické sestavení.
 */
import path from 'node:path';

// Hodnota je osa písma. Martian Mono potřebuje osu šířky: vzhled.css ho drží na 75 %, kde má znak 0,6 em,
// se kterými počítají grafiky kurzů. Bez ní by měl 0,75 em a texty v grafikách by přetekly.
const PISMA = { 'bricolage-grotesque': 'wght', onest: 'wght', 'martian-mono': 'wdth' };

/** Soubory písem k vydání: adresa pod /vendor/fonts a cesta na disku. Licence jde s nimi, vyžaduje to OFL. */
export function souboryPisem(nodeModules) {
  return Object.entries(PISMA).flatMap(([pismo, osa]) => {
    const balicek = path.join(nodeModules, '@fontsource-variable', pismo);
    return [
      ...['latin', 'latin-ext'].map((sada) => `${pismo}-${sada}-${osa}-normal.woff2`)
        .map((soubor) => ({ url: `${pismo}/${soubor}`, soubor: path.join(balicek, 'files', soubor) })),
      { url: `${pismo}/LICENSE`, soubor: path.join(balicek, 'LICENSE') },
    ];
  });
}
