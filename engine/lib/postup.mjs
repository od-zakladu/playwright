/**
 * Postup (ukládá se do kurzy/<kurz>/postup.json). Soubor je v .gitignore a neverzuje se,
 * protože obsahuje osobní poznámky čtenáře.
 * Neznámé klíče (např. cviceni, hon u kurzu Playwright) se zachovávají beze změny.
 */
import fs from 'node:fs';

const jeObjekt = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Stejná normalizace jako Lhub.nactiPostup v prohlížeči: cokoli nečekaného = prázdný postup. */
export function normalizujPostup(data) {
  if (!jeObjekt(data)) return { lekce: {}, kvizy: {}, poznamky: {} };
  const p = { ...data };
  for (const k of ['lekce', 'kvizy', 'poznamky']) if (!jeObjekt(p[k])) p[k] = {};
  return p;
}
export function nactiPostup(file) {
  try {
    return normalizujPostup(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch {
    return normalizujPostup(null);
  }
}
/** Soubor, který existuje, ale nejde přečíst jako JSON, odložíme, ať ho přepsání nezničí. */
function odlozPoskozeny(file) {
  try {
    JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return;
    try { fs.copyFileSync(file, file + '.poskozeny'); } catch { /* odložení je best effort */ }
  }
}
function prejmenuj(tmp, file) {
  try {
    fs.renameSync(tmp, file);
  } catch (e) {
    if (e.code !== 'EPERM') throw e;
    fs.renameSync(tmp, file); // Windows: soubor chvíli drží antivir nebo indexer, zkusíme ještě jednou
  }
}
export function ulozPostup(file, postup) {
  postup.aktualizovano = new Date().toISOString();
  odlozPoskozeny(file);
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(postup, null, 2) + '\n');
  prejmenuj(tmp, file);
}
export function upravPostup(file, fn) {
  const p = nactiPostup(file);
  fn(p);
  ulozPostup(file, p);
  return p;
}

/** Obal handleru: async i synchronní chyba skončí jako JSON se stavem 500, ne jako HTML Expressu. */
export const wrap = (fn) => (req, res) => {
  Promise.resolve().then(() => fn(req, res)).catch((e) => {
    console.error(e);
    res.status(500).json({ chyba: e.message });
  });
};
