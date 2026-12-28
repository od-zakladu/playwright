/**
 * Kontrola zápisu úlohy (kurzy/<slug>/ulohy/<id>.yaml). Kód úlohy se tu nespouští, to dělají testy kurzu.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const POVINNE = ['id', 'nazev', 'zadani', 'priklady', 'rozklad', 'postup', 'otazky'];
const POVINNE_PYTHON = ['funkce', 'vychozi', 'reseni', 'pripravene_chyby'];
const SEZNAMY = new Set(['priklady', 'otazky', 'pripravene_chyby']);

const jeObjekt = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
/** Prázdný klíč v YAML je null, takže null znamená „nevyplněno“. */
const maHodnotu = (x) => x !== undefined && x !== null;
const jeText = (x) => typeof x === 'string' && x.trim() !== '';

/** Důvod, proč povinný klíč nevyhovuje (chybí, nebo má špatný typ), jinak null. */
function vadaKlice(klic, x) {
  if (SEZNAMY.has(klic)) return Array.isArray(x) && x.length ? null : 'chybí';
  if (!maHodnotu(x) || (typeof x === 'string' && !x.trim())) return 'chybí';
  return jeText(x) ? null : 'musí být text';
}
const vada = (klic, x, jmeno = klic) => {
  const v = vadaKlice(klic, x);
  return v && (v === 'chybí' ? `chybí ${jmeno}` : `${jmeno} ${v}`);
};

/** Hodnoty příkladů jdou do Pythonu jako JSON: NaN a nekonečno by se cestou změnily. */
function jeJson(x) {
  if (x === null || typeof x === 'string' || typeof x === 'boolean') return true;
  if (typeof x === 'number') return Number.isFinite(x);
  if (Array.isArray(x)) return x.every(jeJson);
  return Object.prototype.toString.call(x) === '[object Object]' && Object.values(x).every(jeJson);
}
const seznam = (x) => (Array.isArray(x) ? x.map((p) => (jeObjekt(p) ? p : {})) : []);

/** Projde položky s id: nahlásí chybějící a duplicitní id, zbytek nechá na `zkontroluj(polozka, chyba)`. */
function projdiPolozky(polozky, druh, chyby, zkontroluj) {
  const ids = new Set();
  polozky.forEach((p, i) => {
    const chyba = (m) => m && chyby.push(`${druh} ${jeText(p.id) ? p.id : i + 1}: ${m}`);
    chyba(vada('id', p.id));
    if (ids.has(p.id)) chyba('duplicitní id');
    if (jeText(p.id)) ids.add(p.id);
    zkontroluj(p, chyba);
  });
}

function zkontrolujPriklad(p, python, chyba) {
  chyba(vada('popis', p.popis));
  if (!Array.isArray(p.vstup)) chyba('vstup musí být seznam hodnot pro funkci');
  else if (!jeJson(p.vstup)) chyba('vstup smí obsahovat jen hodnoty JSON');
  const maVysledek = maHodnotu(p.vysledek);
  const maChybu = maHodnotu(p.chyba);
  if (!maVysledek && !maChybu) chyba('chybí vysledek nebo chyba');
  if (maVysledek && maChybu) chyba('má vysledek i chyba, smí mít jen jedno');
  if (maVysledek && !jeJson(p.vysledek)) chyba('vysledek smí obsahovat jen hodnoty JSON');
  if (maChybu && !jeText(p.chyba)) chyba('chyba musí být text');
  else if (maChybu && python) {
    const typy = jeObjekt(python.chyby) ? python.chyby : {};
    if (!Object.hasOwn(typy, p.chyba) || !jeText(typy[p.chyba])) chyba(`chyba „${p.chyba}“ nemá typ v python.chyby`);
  }
  if (p.skryty !== undefined && typeof p.skryty !== 'boolean') chyba('skryty musí být true nebo false');
}

/** Vrátí seznam důvodů, proč úloha není úplná (prázdný = v pořádku). */
function zkontrolujUlohu(uloha, id) {
  if (!jeObjekt(uloha)) return ['soubor neobsahuje úlohu'];
  const chyby = [];
  const pridej = (m) => m && chyby.push(m);
  for (const k of POVINNE) pridej(vada(k, uloha[k]));
  if (jeText(uloha.id) && uloha.id !== id) pridej(`id „${uloha.id}“ neodpovídá názvu souboru`);
  if (Array.isArray(uloha.otazky)) uloha.otazky.forEach((o, i) => { if (!jeText(o)) pridej(`otázka ${i + 1} musí být text (s dvojtečkou patří do uvozovek)`); });

  const python = jeObjekt(uloha.python) ? uloha.python : null;
  if (!python) pridej('chybí python');
  else for (const k of POVINNE_PYTHON) pridej(vada(k, python[k], `python.${k}`));
  if (jeText(python?.funkce) && !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(python.funkce)) pridej(`python.funkce „${python.funkce}“ není jméno funkce`);

  const priklady = seznam(uloha.priklady);
  projdiPolozky(priklady, 'příklad', chyby, (p, chyba) => zkontrolujPriklad(p, python, chyba));
  projdiPolozky(seznam(python?.pripravene_chyby), 'připravená chyba', chyby, (p, chyba) => {
    for (const k of ['kod', 'vysvetleni', 'odhali']) chyba(vada(k, p[k]));
    if (jeText(p.odhali) && !priklady.some((x) => x.id === p.odhali)) chyba(`odhali „${p.odhali}“ není id příkladu`);
  });
  return chyby;
}

/** Načte a zkontroluje úlohu kurzu podle id; vrátí seznam důvodů, proč neprošla. */
export function chybyUlohy(kurzDir, id) {
  if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) return ['id úlohy musí odpovídat ^[a-z0-9-]+$'];
  const soubor = path.join(kurzDir, 'ulohy', `${id}.yaml`);
  if (!fs.existsSync(soubor)) return [`neexistuje (chybí ulohy/${id}.yaml)`];
  let uloha;
  try {
    uloha = yaml.load(fs.readFileSync(soubor, 'utf8'));
  } catch (e) {
    return [`nejde načíst (${e.message.split('\n')[0]})`];
  }
  return zkontrolujUlohu(uloha, id);
}

/** Id všech úloh kurzu podle souborů ve složce ulohy/. */
export function idUloh(kurzDir) {
  const dir = path.join(kurzDir, 'ulohy');
  if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort().map((f) => f.slice(0, -'.yaml'.length));
}
