/**
 * Seznam kurzů v hubu: adresáře kurzy/<slug>/, pořadí a karty z hub.yaml.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { ROOT, loadKurz, loadModuly } from './obsah.mjs';

export const KURZY_DIR = path.join(ROOT, 'kurzy');
export const HUB_FILE = path.join(ROOT, 'hub.yaml');
export const SLUG_RE = /^[a-z0-9-]+$/;

/** Slugy, které zabírá server (kolize s adresou kurzu). */
export const REZERVOVANE_SLUGY = ['api', 'kurzy', 'uvod', 'podporit', 'o-mne'];

export function nactiHubYaml(hubFile) {
  return fs.existsSync(hubFile) ? yaml.load(fs.readFileSync(hubFile, 'utf8')) || {} : {};
}

/**
 * Volitelná úvodní stránka (klíč `uvodni_stranka` v hub.yaml, cesta relativní ke složce s hub.yaml).
 * Vrací `{ nazev, dir, stranky }` (název složky z hub.yaml, absolutní cesta, abecedně názvy podsložek s index.html bez `uvod`),
 * nebo null bez klíče. Chybí-li `<dir>/index.html`, vyhodí chybu.
 */
export function nactiUvodniStranku(hubFile = HUB_FILE) {
  const hodnota = nactiHubYaml(hubFile).uvodni_stranka;
  if (hodnota === undefined || hodnota === null || hodnota === '') return null;
  if (typeof hodnota !== 'string' || !SLUG_RE.test(hodnota)) {
    throw new Error(`hub.yaml: uvodni_stranka „${hodnota}“: musí být název složky (a-z, 0-9, -) vedle hub.yaml`);
  }
  const dir = path.resolve(path.dirname(hubFile), hodnota);
  if (!fs.existsSync(path.join(dir, 'index.html'))) {
    throw new Error(`hub.yaml: uvodni_stranka „${hodnota}“: chybí ${hodnota}/index.html`);
  }
  const stranky = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'uvod' && fs.existsSync(path.join(dir, d.name, 'index.html')))
    .map((d) => d.name)
    .sort();
  return { nazev: hodnota, dir, stranky };
}

/**
 * Stránky úvodu, které by zakryly kurz na `/<slug>/`. Velikost písmen nerozhoduje: na Windows a macOS
 * je `web/Alfa/` a `dist/alfa/` tatáž složka. Vrací seznam chyb (prázdný = v pořádku).
 */
export function kolizeStranek(uvod, slugy) {
  return uvod.stranky.flatMap((stranka) => {
    const slug = stranka.toLowerCase();
    return slugy.includes(slug) ? [`hub.yaml: stránka ${uvod.nazev}/${stranka}/ se srazí s kurzem „${slug}“`] : [];
  });
}

/** Cesty (relativní, s lomítky) souborů .html ve složce úvodní stránky, které nemají `</head>`. */
export function htmlBezHlavicky(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.html'))
    .map((d) => path.relative(dir, path.join(d.parentPath ?? d.path, d.name)).split(path.sep).join('/'))
    .filter((rel) => !fs.readFileSync(path.join(dir, rel), 'utf8').includes('</head>'))
    .sort();
}

/** Slugy kurzů (podsložky s kurz.yaml): nejdřív podle `poradi` v hub.yaml, zbytek abecedně. */
export function seznamKurzu(kurzyDir = KURZY_DIR, hubFile = HUB_FILE) {
  if (!fs.existsSync(kurzyDir)) return [];
  const slugy = fs.readdirSync(kurzyDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && SLUG_RE.test(d.name) && fs.existsSync(path.join(kurzyDir, d.name, 'kurz.yaml')))
    .map((d) => d.name);
  const poradi = Array.isArray(nactiHubYaml(hubFile).poradi) ? nactiHubYaml(hubFile).poradi : [];
  const prvni = poradi.filter((s) => slugy.includes(s));
  return [...new Set(prvni), ...slugy.filter((s) => !prvni.includes(s)).sort()];
}

/** Adresář kurzu, nebo null (neplatný slug, neexistující kurz). */
export function adresarKurzu(slug, kurzyDir = KURZY_DIR) {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) return null;
  const dir = path.join(kurzyDir, slug);
  return fs.existsSync(path.join(dir, 'kurz.yaml')) ? dir : null;
}

/**
 * Je kurz ve statické verzi skrytý? (`web: false` v kurz.yaml, bez přepínače --vcetne-rozpracovanych.)
 * Lokální server `web` ignoruje.
 */
export function jeSkryty(kurz, { staticky = false, vcetneRozpracovanych = false } = {}) {
  return staticky && !vcetneRozpracovanych && kurz.web === false;
}

/** Barvy víček kláves (`klavesa` v kurz.yaml), první je výchozí. */
export const BARVY_KLAVES = ['modra', 'ledova', 'broskev'];

/** Klávesa kurzu v seznamu kurzů: zkratka na víčku a jeho barva. Bez zkratky první dvě písmena názvu. */
function klavesaKurzu({ zkratka, klavesa, nazev }) {
  return {
    zkratka: zkratka ? String(zkratka) : String(nazev || '').slice(0, 2).toLocaleUpperCase('cs'),
    klavesa: klavesa || BARVY_KLAVES[0],
  };
}

/** Odkaz karty na stránku `lokalne` (jak kurz rozjet u sebe), nebo null, když ji kurz nemá v `odkazy`. */
function navodKurzu(slug, kurz) {
  const stranka = kurz.odkazy.find((o) => o && o.stranka === 'lokalne');
  return stranka ? { nazev: stranka.nazev, adresa: `/${slug}/#/lokalne` } : null;
}

/**
 * Data pro rozcestník: údaje hubu a karty kurzů (počítají se jen povinné moduly a lekce bez chyby).
 * Ve statickém režimu je kurz s `web: false` karta „Připravujeme“ (bez slugu a odkazu).
 */
export function nactiHub(kurzyDir = KURZY_DIR, hubFile = HUB_FILE, { staticky = false, vcetneRozpracovanych = false } = {}) {
  const h = nactiHubYaml(hubFile);
  const hub = {
    nazev: h.nazev || 'Hub kurzů',
    podtitul: h.podtitul || '',
    uvod: h.uvod || '',
    vychozi_kurz: h.vychozi_kurz || null,
    rozcestnik: nactiUvodniStranku(hubFile)?.stranky.includes('kurzy') ? '/kurzy/' : '/',
  };
  const kurzy = seznamKurzu(kurzyDir, hubFile).map((slug) => {
    const dir = path.join(kurzyDir, slug);
    const k = loadKurz(dir);
    if (jeSkryty(k, { staticky, vcetneRozpracovanych })) {
      return {
        slug: null, nazev: k.nazev, podtitul: k.podtitul, pro_koho: k.pro_koho, ikona: k.ikona, ...klavesaKurzu(k),
        stav: 'pripravujeme', odkaz: null, navod: null, modulu: 0, lekci: 0, minut: 0, lekciNavic: 0, lekceIds: [],
      };
    }
    const moduly = loadModuly(dir);
    const platne = (m) => m.lekce.filter((l) => l.typ !== 'chyba');
    const povinne = moduly.filter((m) => !m.nepovinny).flatMap(platne);
    const navic = moduly.filter((m) => m.nepovinny).flatMap(platne);
    return {
      slug, nazev: k.nazev, podtitul: k.podtitul, pro_koho: k.pro_koho, ikona: k.ikona, stav: k.stav,
      ...klavesaKurzu(k),
      navod: navodKurzu(slug, k),
      modulu: moduly.length,
      lekci: povinne.length,
      minut: povinne.reduce((s, l) => s + (Number(l.cas) || 0), 0),
      lekciNavic: navic.length,
      lekceIds: povinne.map((l) => l.id),
    };
  });
  for (const e of Array.isArray(h.externi) ? h.externi : []) {
    kurzy.push({
      slug: null, nazev: e.nazev, podtitul: e.podtitul || '', pro_koho: e.pro_koho || '',
      ikona: e.ikona || 'book-open', ...klavesaKurzu(e), stav: 'pripravujeme', odkaz: e.odkaz || null, navod: null,
      modulu: 0, lekci: 0, minut: 0, lekciNavic: 0, lekceIds: [],
    });
  }
  return { hub, kurzy };
}
