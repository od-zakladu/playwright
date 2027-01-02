/**
 * Kontrola zápisu úlohy (kurzy/<slug>/ulohy/<id>.yaml). Kód úlohy se tu nespouští, to dělají testy kurzu.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const POVINNE = ['id', 'nazev', 'zadani', 'priklady', 'rozklad', 'postup', 'otazky'];
const POVINNE_PYTHON = ['funkce', 'vychozi', 'reseni', 'pripravene_chyby'];
const POVINNE_OD_AI = ['chyba', 'otazka', 'vstupy'];
/** Kroky, které lekce smí vybrat pro kartu (`kroky` u cvičení s úlohou); `kod` je editor i kontrola. */
const KROKY = ['problem', 'priklady', 'rozklad', 'postup', 'kod'];
const SEZNAMY = new Set(['priklady', 'otazky', 'pripravene_chyby', 'vstupy']);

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

/** Úloha jako kontrola cizího řešení (`od_ai`): čtenář zadává celá čísla a dokazuje jednu z připravených chyb. */
function zkontrolujOdAi(od, priklady, python, pridej) {
  if (!jeObjekt(od)) return pridej('od_ai musí být objekt');
  if (jeObjekt(python?.chyby) && Object.keys(python.chyby).length > 1) pridej('od_ai: formulář nabízí jen jednu výjimku, python.chyby jich má víc');
  for (const k of POVINNE_OD_AI) pridej(vada(k, od[k], `od_ai.${k}`));
  if (Array.isArray(od.vstupy) && od.vstupy.length) {
    const popisuje = (p) => !Array.isArray(p.vstup) || p.vstup.length === od.vstupy.length;
    if (!od.vstupy.every(jeText) || !priklady.every(popisuje)) pridej('od_ai.vstupy musí popsat každý vstup příkladů');
  }
  for (const p of priklady) {
    const hodnoty = [...(Array.isArray(p.vstup) ? p.vstup : []), ...(maHodnotu(p.vysledek) ? [p.vysledek] : [])];
    if (!hodnoty.every(Number.isSafeInteger)) pridej(`příklad ${p.id}: ke kontrole cizího řešení jen celá čísla`);
  }
  if (!jeText(od.chyba)) return undefined;
  const chyba = seznam(python?.pripravene_chyby).find((c) => c.id === od.chyba);
  if (!chyba) return pridej(`od_ai.chyba „${od.chyba}“ není id připravené chyby`);
  const odhali = priklady.find((p) => p.id === chyba.odhali);
  if (odhali && odhali.skryty !== true) pridej(`od_ai.chyba: příklad „${odhali.id}“, který chybu odhalí, musí být skrytý`);
  return undefined;
}

/** Úloha jako seřazení promíchaných řádků (`razeni`). Že výchozí pořadí nefunguje, dokazuje test úloh spuštěním. */
function vadaRazeni(razeni, { od_ai: odAi, python }) {
  if (odAi !== undefined) return 'razeni nejde dohromady s od_ai, úloha smí mít jen jednu vlastní kartu';
  if (!Array.isArray(razeni) || !razeni.length || !razeni.every(jeText)) return 'razeni musí být seznam řádků kódu v uvozovkách, bez prázdných';
  if (!jeText(python?.reseni)) return null; // chybějící řešení už je nahlášené
  const reseni = python.reseni.trimEnd().split('\n');
  const serazene = (radky) => JSON.stringify([...radky].sort());
  if (serazene(razeni) !== serazene(reseni)) return 'razeni musí mít přesně řádky z python.reseni, jen v jiném pořadí';
  return razeni.join('\n') === reseni.join('\n') ? 'razeni je ve správném pořadí, řádky promíchej' : null;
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
  if (uloha.od_ai !== undefined) zkontrolujOdAi(uloha.od_ai, priklady, python, pridej);
  if (uloha.razeni !== undefined) pridej(vadaRazeni(uloha.razeni, uloha));
  return chyby;
}

/** Důvod, proč výběr kroků karty nevyhovuje, jinak null. */
function vadaKroku(kroky, uloha) {
  if (uloha?.od_ai !== undefined) return 'kroky nejdou dohromady s od_ai, kontrola cizího řešení má vlastní kartu';
  if (uloha?.razeni !== undefined) return 'kroky nejdou dohromady s razeni, řazení řádků má vlastní kartu';
  if (!Array.isArray(kroky) || !kroky.length) return `kroky musí být neprázdný seznam z hodnot ${KROKY.join(', ')}`;
  const nezname = kroky.filter((k) => !KROKY.includes(k));
  if (nezname.length) return `kroky: ${nezname.map((k) => `„${jeObjekt(k) ? JSON.stringify(k) : k}“`).join(', ')} není krok (${KROKY.join(', ')})`;
  return new Set(kroky).size < kroky.length ? 'kroky se nesmí opakovat' : null;
}

/** Načte a zkontroluje úlohu kurzu podle id a výběr kroků, který k ní má lekce; vrátí seznam důvodů, proč neprošla. */
export function chybyUlohy(kurzDir, id, kroky) {
  if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) return ['id úlohy musí odpovídat ^[a-z0-9-]+$'];
  const soubor = path.join(kurzDir, 'ulohy', `${id}.yaml`);
  if (!fs.existsSync(soubor)) return [`neexistuje (chybí ulohy/${id}.yaml)`];
  let uloha;
  try {
    uloha = yaml.load(fs.readFileSync(soubor, 'utf8'));
  } catch (e) {
    return [`nejde načíst (${e.message.split('\n')[0]})`];
  }
  const vadaVyberu = kroky === undefined ? null : vadaKroku(kroky, uloha);
  return [...zkontrolujUlohu(uloha, id), ...(vadaVyberu ? [vadaVyberu] : [])];
}

/** Id všech úloh kurzu podle souborů ve složce ulohy/. */
export function idUloh(kurzDir) {
  const dir = path.join(kurzDir, 'ulohy');
  if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort().map((f) => f.slice(0, -'.yaml'.length));
}

/** Složky se cvičeními: v první čtenář píše testy, ve druhé kód. Id je pro obě společné. */
const SLOZKY_OVERENI = ['overeni', 'overeni-kodu'];
/** Cvičení, ve kterém čtenář pracuje s celou složkou. Výchozí stav je v podsložce `start/`, řešení ve `vzor/`. */
const SLOZKA_SLOZEK = 'overeni-slozky';
const maCviceni = (kurzDir, slozka, id) => fs.existsSync(path.join(kurzDir, slozka, id, 'cviceni.json'));

function idVeSlozce(kurzDir, slozka) {
  const dir = path.join(kurzDir, slozka);
  if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return [];
  return fs.readdirSync(dir).filter((id) => maCviceni(kurzDir, slozka, id));
}

/** Id cvičení se souborem: složky `overeni/<id>/` a `overeni-kodu/<id>/` s `cviceni.json`. */
export const idOvereni = (kurzDir) => SLOZKY_OVERENI.flatMap((slozka) => idVeSlozce(kurzDir, slozka)).sort();

/** Id cvičení se složkou: `overeni-slozky/<id>/` s `cviceni.json`. */
export const idSlozek = (kurzDir) => idVeSlozce(kurzDir, SLOZKA_SLOZEK).sort();

/** Složka s daty cvičení relativně ke kurzu, třeba `overeni-kodu/typy-evidence`. */
export const slozkaOvereni = (kurzDir, id) => `${[...SLOZKY_OVERENI, SLOZKA_SLOZEK].find((slozka) => maCviceni(kurzDir, slozka, id)) ?? SLOZKY_OVERENI[0]}/${id}`;

/**
 * Soubory, se kterými čtenář ve cvičení pracuje, relativně ke složce kurzu, hlavní první: u testů testy, u kódu kód.
 * U opravy (`overeni-kodu/` bez `nastroj`) píše čtenář i testy. U cvičení se složkou je to jen složka s lomítkem na konci.
 * Vadný cviceni.json vyhodí chybu.
 */
export function souboryOvereni(kurzDir, id) {
  const slozka = slozkaOvereni(kurzDir, id);
  const data = JSON.parse(fs.readFileSync(path.join(kurzDir, slozka, 'cviceni.json'), 'utf8')) ?? {};
  const jeSlozka = slozka.startsWith(`${SLOZKA_SLOZEK}/`);
  const klice = jeSlozka ? ['vstup'] : !slozka.startsWith('overeni-kodu/') ? ['testy'] : data.nastroj ? ['kod'] : ['kod', 'testy'];
  for (const klic of ['slozka', ...klice]) {
    if (typeof data[klic] !== 'string' || !data[klic].trim()) throw new Error(`chybí ${klic}`);
  }
  const koren = path.resolve(kurzDir);
  const uvnitr = (...cesta) => path.resolve(koren, data.slozka, ...cesta).startsWith(koren + path.sep);
  if (jeSlozka && !uvnitr()) throw new Error('složka leží mimo složku kurzu');
  const soubory = klice.map((klic) => {
    if (!uvnitr(data[klic])) throw new Error('soubor leží mimo složku kurzu');
    return `${data.slozka}/${data[klic]}`;
  });
  if (data.min_testu !== undefined && !(Number.isInteger(data.min_testu) && data.min_testu > 0 && data.testy)) throw new Error('min_testu musí být kladné celé číslo a patří k němu testy');
  return jeSlozka ? [`${data.slozka}/`] : soubory;
}

/** Soubory cvičení se složkou z podsložky `start` nebo `vzor` podle jména u čtenáře: { 'pult.py': obsah }. V datech mají na konci `.txt`. */
export function souborySlozky(kurzDir, id, podslozka) {
  const dir = path.join(kurzDir, SLOZKA_SLOZEK, id, podslozka);
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir).filter((s) => s.endsWith('.txt')).sort()
    .map((s) => [s.slice(0, -'.txt'.length), fs.readFileSync(path.join(dir, s), 'utf8')]));
}
