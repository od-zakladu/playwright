/**
 * Runner vzorových řešení kurzu Playwright (npm run test:reseni).
 *
 *   npm run test:reseni                 – každé řešení cvičení projde na zdravém e-shopu
 *                                         a (má-li cvičení bug) s bugem selže
 *   npm run test:reseni -- m06          – jen cvičení jednoho modulu (nebo `m06-c01`, nebo id lekce)
 *   npm run test:reseni -- --hon        – místo toho referenční řešení Honu na bugy
 *                                         (reseni/hon/hon-N.spec.ts), volitelně s filtrem `hon-3`
 *
 * Exit kód 1, pokud některé řešení selže. E-shop na :3000 spustí Playwright sám
 * (webServer v playwright.config.ts), nebo použije ten, který už běží.
 *
 * Port z PlaywrightCourse (kurz/validovat.mjs, přepínače --reseni a --hon).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { vytvorOvereni, nactiVsechnaCviceni, nactiEshop, kontrolaStartuOdAi } from './overeni.mjs';

const kurzDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(kurzDir, '..', '..');

const args = process.argv.slice(2);
const jenHon = args.includes('--hon');
const neznamy = args.filter((a) => a.startsWith('--') && a !== '--hon');
if (neznamy.length) {
  console.error(`Neznámý přepínač: ${neznamy.join(', ')}. Použití: npm run test:reseni -- [m06 | m06-c01] [--hon [hon-3]]`);
  process.exit(2);
}
const filtr = args.find((a) => !a.startsWith('--')) || null;

const overeni = vytvorOvereni({ kurzDir, root });
const chyby = [];
let celkem = 0;
let nenalezeno = false; // filtr nenašel žádné cvičení: to je také chyba (překlep ve filtru)

const vypisKroky = (kroky) => {
  for (const k of kroky) {
    console.log(`      ${k.ok ? '✓' : '✗'} ${k.nazev}: ${k.vysvetleni}`);
    if (!k.ok && k.vysledek) {
      for (const t of k.vysledek.testy) {
        console.log(`         ${t.status} ${t.nazev}${t.chyba ? '\n            ' + t.chyba.split('\n').slice(0, 6).join('\n            ') : ''}`);
      }
      if (k.vysledek.chybaBehu) console.log('         ' + k.vysledek.chybaBehu.split('\n').slice(0, 10).join('\n         '));
    }
  }
};

if (!jenHon) {
  console.log('\n Spouštím vzorová řešení…');
  const vsechna = Object.values(await nactiVsechnaCviceni({ kurzDir, root }));
  const vybrana = vsechna.filter((c) => !filtr || c.modul === filtr || c.id === filtr || c.lekce === filtr);
  for (const c of vybrana.filter((x) => x.soubor && x.reseni)) {
    celkem++;
    const r = await overeni.overReseni(c);
    const popis = `${c.id} ${c.reseni}${c.bug ? ` (bug: ${c.bug})` : ''}`;
    if (r.splneno) console.log(`   [OK] ${popis}`);
    else {
      chyby.push(`řešení ${c.id}`);
      console.log(`   [CHYBA] ${popis}`);
      vypisKroky(r.kroky);
    }
  }
  // Cvičení od AI: startovní soubor (výstup AI) musí ověřením neprojít
  for (const c of vybrana.filter((x) => x.soubor && x.od_ai)) {
    const k = await kontrolaStartuOdAi(c, overeni);
    if (k.ok) console.log(`   [OK] ${k.radek}`);
    else {
      chyby.push(`start ${c.id}`);
      console.log(`   [CHYBA] ${k.radek}`);
    }
  }
  if (!celkem) {
    console.log(`   Žádné cvičení s řešením${filtr ? ` pro filtr „${filtr}“` : ''}.`);
    nenalezeno = !!filtr;
  }
} else {
  console.log('\n Hon na bugy: referenční řešení musí projít zdravě a chytit svou chybu…');
  const { HON } = nactiEshop(kurzDir);
  for (const id of Object.keys(HON).filter((x) => !filtr || x === filtr)) {
    celkem++;
    const soubor = `reseni/hon/${id}.spec.ts`;
    if (!fs.existsSync(path.join(kurzDir, soubor))) {
      chyby.push(`hon ${id}`);
      console.log(`   [CHYBA] ${id}: chybí ${soubor}`);
      continue;
    }
    const zdravy = await overeni.spustTest(soubor);
    const sBugem = await overeni.spustTest(soubor, { bug: id });
    const ok = zdravy.ok && zdravy.testy.length > 0 && sBugem.testy.some((x) => x.status === 'failed' || x.status === 'timedOut');
    if (ok) console.log(`   [OK] ${id} ${soubor}`);
    else {
      chyby.push(`hon ${id}`);
      const chyba = (zdravy.testy.find((x) => x.chyba) || {}).chyba || zdravy.chybaBehu || 'zdravý běh prošel, ale s chybou test nezčervenal';
      console.log(`   [CHYBA] ${id} ${soubor}\n      ${String(chyba).split('\n').slice(0, 6).join('\n      ')}`);
    }
  }
  if (!celkem) {
    console.log(`   Žádná chyba Honu pro filtr „${filtr}“.`);
    nenalezeno = true;
  }
}

console.log(`\n Souhrn: ${celkem - chyby.length} z ${celkem} v pořádku${chyby.length ? `, selhání: ${chyby.join(', ')}` : ''}.`);
process.exit(chyby.length || nenalezeno ? 1 : 0);
