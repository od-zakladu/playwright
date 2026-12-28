/**
 * ============================================
 * BUG MÓD – záměrně zanesené chyby do e-shopu
 * ============================================
 *
 * K čemu to je:
 *   Test, který nikdy neselže, nic nehlídá. Abys ověřila, že tvůj test
 *   opravdu chytí chybu, můžeš do e-shopu "zanést" konkrétní bug a sledovat,
 *   jestli test zčervená.
 *
 * Jak se bug zapíná (dvě cesty):
 *   1) Pro jeden běh testů (izolovaně, doporučeno):
 *        PowerShell:  $env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m06
 *      playwright.config.ts pak ke každému požadavku přidá hlavičku
 *      "x-eshop-bug", podle které server pozná, který bug má předvést.
 *   2) Globálně pro ruční proklikávání v prohlížeči:
 *        přepínač v učebnici (stránka "Bug mód") – zapíše soubor .bugmode.json.
 *
 * Typy bugů:
 *   - "chyba"     → dobrý test MUSÍ zčervenat (chytil regresi)
 *   - "stabilita" → dobrý test MUSÍ zůstat zelený (změna, která by
 *                   neměla rozbít dobře napsaný test)
 *
 * Skryté bugy mají dvě skupiny: skryta-m13-1 a skryta-m13-2 pro modul M13,
 * skryta-1 až skryta-3 pro závěrečný projekt (M14). Žijí v eshop/bugs-skryte.js. V přepínači učebnice nejsou a globálně nejdou zapnout.
 */

const fs = require('fs');
const path = require('path');

const { SKRYTE } = require('./bugs-skryte');
const { HON, ZMENY_HON, honTransformStatic } = require('./bugs-hon');

const BUGMODE_FILE = path.join(__dirname, '..', '.bugmode.json');

const BUGS = {
  'nadpis-preklep': {
    typ: 'chyba',
    nazev: 'Překlep v hlavním nadpisu',
    popis: 'Na domovské stránce je v nadpisu „Vítejte v QA E-Shpou“ místo „Vítejte v QA E-Shopu“.',
    oblast: 'Domovská stránka',
  },
  'login-libovolne-heslo': {
    typ: 'chyba',
    nazev: 'Přihlášení s libovolným heslem',
    popis: 'Server pustí existujícího uživatele dovnitř s jakýmkoli heslem. Bezpečnostní díra.',
    oblast: 'Přihlášení (API)',
  },
  'login-bez-hlasky': {
    typ: 'chyba',
    nazev: 'Chybí chybová hláška při špatném přihlášení',
    popis: 'Při špatném hesle se uživateli nezobrazí žádná hláška – formulář jen „nic neudělá“.',
    oblast: 'Přihlášení (UI)',
  },
  'kosik-soucet': {
    typ: 'chyba',
    nazev: 'Košík špatně sčítá cenu',
    popis: 'Celková cena v košíku ignoruje množství – 3 ks hrnku stojí jako 1 ks.',
    oblast: 'Košík',
  },
  'kosik-pocitadlo': {
    typ: 'chyba',
    nazev: 'Počítadlo košíku počítá druhy, ne kusy',
    popis: 'Ikonka košíku v hlavičce ukazuje počet různých produktů místo celkového počtu kusů.',
    oblast: 'Košík',
  },
  'vyhledavani-velikost-pismen': {
    typ: 'chyba',
    nazev: 'Vyhledávání rozlišuje velká a malá písmena',
    popis: 'Hledání „playwright“ nenajde „Playwright Handbook“.',
    oblast: 'Produkty – vyhledávání',
  },
  'razeni-ceny': {
    typ: 'chyba',
    nazev: 'Řazení podle ceny je obráceně',
    popis: 'Volba „Cena: nejnižší“ seřadí produkty od nejdražšího.',
    oblast: 'Produkty – řazení',
  },
  'doprava-hranice': {
    typ: 'chyba',
    nazev: 'Doprava zdarma už pod hranicí 1 000 Kč',
    popis: 'Hranice dopravy zdarma se porovnává s cenou včetně dopravy, takže zdarma je už od 901 Kč. Nákup za 998 Kč dostane dopravu zdarma.',
    oblast: 'Košík a pokladna',
  },
  'kontakt-kratka-zprava': {
    typ: 'chyba',
    nazev: 'Kontaktní formulář přijme příliš krátkou zprávu',
    popis: 'Validace minimální délky zprávy (10 znaků) nefunguje ani ve formuláři, ani na serveru.',
    oblast: 'Kontakt',
  },
  'produkt-404': {
    typ: 'chyba',
    nazev: 'API vrací 200 pro neexistující produkt',
    popis: 'GET /api/products/999 vrátí status 200 a product: null místo 404.',
    oblast: 'API produktů',
  },
  'pomale-produkty': {
    typ: 'stabilita',
    nazev: 'Pomalé načítání produktů',
    popis: 'Seznam produktů se načítá 2,5 s. Funkčně je vše v pořádku – dobře napsaný test (bez pevného čekání) musí projít.',
    oblast: 'Produkty',
  },
  'refaktor-css': {
    typ: 'stabilita',
    nazev: 'Vývojáři přejmenovali CSS třídy',
    popis: 'Frontend prošel refaktoringem: CSS třídy mají nové názvy, ale uživatel nevidí žádný rozdíl. Testy postavené na rolích a textech musí projít; testy na CSS třídách spadnou.',
    oblast: 'Celý web',
  },
};

// Skryté bugy: v BUGS je jen id, typ, neutrální název a skupina (podrobnosti viz eshop/bugs-skryte.js)
for (const [id, b] of Object.entries(SKRYTE)) {
  BUGS[id] = { typ: 'chyba', nazev: b.nazev, skryty: true, skupina: b.skupina };
}
// Hon na bugy: tajné chyby a změny pro zkoušku odolnosti (viz eshop/bugs-hon.js).
// V bug módu nejsou, učebnice je zapíná jen přes stránku Hon na bugy.
for (const id of Object.keys(HON)) BUGS[id] = { typ: 'chyba', nazev: 'Tajný bug', skryty: true, hon: true };
for (const [id, z] of Object.entries(ZMENY_HON)) BUGS[id] = { typ: 'stabilita', nazev: z.nazev, popis: z.popis, oblast: 'Celý web', skryty: true, hon: true };

/** Přejmenování CSS tříd pro bug "refaktor-css" (aplikuje se na HTML, CSS i JS). */
const CSS_RENAMES = [
  ['product-card', 'tile-item'],
  ['product-name', 'tile-title'],
  ['product-price', 'tile-amount'],
  ['btn-primary', 'button-main'],
  ['btn-secondary', 'button-alt'],
  ['nav-link', 'menu-item'],
  ['cart-link', 'basket-link'],
  ['category-card', 'segment-card'],
];

function readGlobalBug() {
  try {
    const data = JSON.parse(fs.readFileSync(BUGMODE_FILE, 'utf8'));
    if (!data || !BUGS[data.bug]) return null;
    // skryté chyby projektu globálně nejdou, tajné chyby Honu ano (ruční průzkum)
    return !BUGS[data.bug].skryty || BUGS[data.bug].hon ? data.bug : null;
  } catch {
    return null;
  }
}

/** Vrátí id aktivního bugu pro daný požadavek (hlavička má přednost před globálním souborem). */
function activeBug(req) {
  // Hlavička má přednost; "zadny" (nebo neznámé id) = zdravý e-shop i při globálním bugu
  const header = req.headers['x-eshop-bug'];
  if (header) return BUGS[header] ? header : null;
  return readGlobalBug();
}

function setGlobalBug(bugId, opts = {}) {
  if (!bugId) {
    try { fs.unlinkSync(BUGMODE_FILE); } catch { /* soubor neexistuje */ }
    return null;
  }
  if (!BUGS[bugId] || (BUGS[bugId].skryty && !(opts.hon && BUGS[bugId].hon))) throw new Error(`Neznámý bug: ${bugId}`);
  fs.writeFileSync(BUGMODE_FILE, JSON.stringify({ bug: bugId, od: new Date().toISOString() }, null, 2));
  return bugId;
}

/** Úpravy statických souborů podle aktivního bugu. */
function transformStatic(bugId, relPath, content) {
  if (bugId === 'nadpis-preklep' && relPath === 'index.html') {
    return content.replace('<h1>Vítejte v QA E-Shopu</h1>', '<h1>Vítejte v QA E-Shpou</h1>');
  }
  if (bugId === 'login-bez-hlasky' && relPath === 'login.html') {
    return content.replace("alert.style.display = 'flex';", "/* alert se nezobrazí */");
  }
  if (bugId === 'doprava-hranice' && (relPath === 'cart.html' || relPath === 'checkout.html')) {
    // Vývojář porovnává s hranicí cenu VČETNĚ dopravy: zdarma je pak už od 901 Kč
    return content
      .split('data.total >= 1000').join('data.total + 99 >= 1000')
      .split('data.total < 1000').join('data.total + 99 < 1000');
  }
  if (bugId === 'kontakt-kratka-zprava' && relPath === 'contact.html') {
    return content.replace('formData.message.length < 10', 'formData.message.length < 1');
  }
  if (bugId === 'refaktor-css') {
    let out = content;
    for (const [from, to] of CSS_RENAMES) out = out.split(from).join(to);
    // data-testid jsou "smlouva" s testery – ty refaktoring nemění
    for (const [from, to] of CSS_RENAMES) out = out.split(`data-testid="${to}`).join(`data-testid="${from}`);
    return out;
  }
  return honTransformStatic(bugId, relPath, content);
}

/**
 * Express middleware: obslouží .html/.css/.js soubory s aplikací bugu.
 * Bez aktivního bugu nic nedělá a soubory obslouží express.static.
 */
function staticBugMiddleware(publicDir) {
  return (req, res, next) => {
    const bugId = activeBug(req);
    if (!bugId || req.method !== 'GET') return next();

    let relPath = decodeURIComponent(req.path).replace(/^\/+/, '');
    if (relPath === '' ) relPath = 'index.html';
    if (!/\.(html|css|js)$/.test(relPath)) return next();

    const filePath = path.join(publicDir, relPath);
    if (!filePath.startsWith(publicDir) || !fs.existsSync(filePath)) return next();

    const original = fs.readFileSync(filePath, 'utf8');
    const transformed = transformStatic(bugId, relPath.replace(/\\/g, '/'), original);
    if (transformed === original) return next();

    const types = { html: 'text/html', css: 'text/css', js: 'application/javascript' };
    res.type(types[relPath.split('.').pop()] + '; charset=utf-8');
    res.set('Cache-Control', 'no-store');
    res.send(transformed);
  };
}

module.exports = { BUGS, activeBug, setGlobalBug, readGlobalBug, staticBugMiddleware };
