/**
 * ============================================
 * SKRYTÉ BUGY – dvě skupiny
 * ============================================
 *
 * Tenhle soubor prozrazuje, co se v e-shopu rozbíjí. Pokud skryté chyby
 * teprve hledáš, nečti ho.
 *
 * Skryté chyby ověřují, jestli tvoje sada hlídá chování podle zadání,
 * a ne jen seznam bugů, které už znáš z cvičení. Učebnice neřekne, co se
 * rozbilo. Když je sada nechytí, prozradí jen oblast (jako hlášení
 * z produkce „něco je špatně s …“). Co přesně to bylo, ukáže až po chycení.
 *
 * Skupiny (pole skupina = id modulu, ve kterém se bug smí použít):
 *   - m13: dva bugy pro modul Důvěra v testy a AI (skryta-m13-1, skryta-m13-2),
 *   - m14: tři bugy pro závěrečný projekt (skryta-1 až skryta-3).
 * Validátor hlídá, že cvičení modulu použije jen skrytý bug své skupiny.
 *
 * Technicky: id, typ a veřejný název jsou v BUGS (eshop/bugs.js). Popis,
 * oblast a implementace jsou tady, aby je učebnice neposílala do prohlížeče.
 * Všechny chyby jsou na serveru, takže nemění soubory v eshop/public.
 */

const SKRYTE = {
  'skryta-m13-1': {
    nazev: 'Skrytá chyba M13-1',
    skupina: 'm13',
    oblast: 'Košík – změna množství',
    odhaleni: 'Změna množství v košíku vrátila úspěch, ale server množství vůbec nezměnil. Po načtení košíku měla položka pořád původní množství.',
  },
  'skryta-m13-2': {
    nazev: 'Skrytá chyba M13-2',
    skupina: 'm13',
    oblast: 'API objednávek – seznam',
    odhaleni: 'Seznam objednávek vynechal nejnovější objednávku. Zákazník právě odeslanou objednávku v seznamu nenašel.',
  },
  'skryta-1': {
    nazev: 'Skrytá chyba 1',
    skupina: 'm14',
    oblast: 'Produkty – filtry',
    odhaleni: 'Filtr „Cena do“ vynechal produkt, jehož cena je přesně rovna zadané hranici (Cena do 599 nenašla Playwright Handbook za 599 Kč). Hraniční hodnota, stejný princip jako u dopravy zdarma v M7.',
  },
  'skryta-2': {
    nazev: 'Skrytá chyba 2',
    skupina: 'm14',
    oblast: 'Přihlášení a odhlášení',
    odhaleni: 'Tlačítko „Odhlásit“ ukázalo hlášku o odhlášení, ale server session nezrušil. Po návratu na domovskou stránku byl uživatel pořád přihlášený.',
  },
  'skryta-3': {
    nazev: 'Skrytá chyba 3',
    skupina: 'm14',
    oblast: 'Objednávka',
    odhaleni: 'Po dokončení objednávky zůstalo zboží v košíku. Zákazník by ho při dalším nákupu objednal znovu.',
  },
};

/** Id skryté chyby z hlavičky požadavku (globální přepínač skryté chyby nezapíná). */
function skrytyBug(req) {
  const id = req.headers['x-eshop-bug'];
  return SKRYTE[id] ? id : null;
}

/**
 * Express middleware se skrytými chybami. Musí být zaregistrovaný po
 * cookieParser a před API routami.
 * @param {{ carts: Record<string, any[]> }} stav – sdílený stav serveru
 */
function skryteBugyMiddleware({ carts }) {
  return (req, res, next) => {
    const bug = skrytyBug(req);
    if (!bug) return next();

    if (bug === 'skryta-1' && req.method === 'GET' && req.path === '/api/products' && req.query.maxPrice) {
      const max = parseInt(req.query.maxPrice, 10);
      if (!Number.isNaN(max)) req.query.maxPrice = String(max - 1);
      return next();
    }

    if (bug === 'skryta-2' && req.method === 'POST' && req.path === '/api/logout') {
      return res.json({ success: true });
    }

    if (bug === 'skryta-3' && req.method === 'POST' && req.path === '/api/orders') {
      const sessionId = req.cookies.sessionId || req.headers['x-session-id'];
      const zaloha = (carts[sessionId] || []).map((polozka) => ({ ...polozka }));
      const json = res.json.bind(res);
      res.json = (body) => {
        if (body && body.success && zaloha.length) carts[sessionId] = zaloha;
        return json(body);
      };
      return next();
    }

    if (bug === 'skryta-m13-1' && req.method === 'PUT' && /^\/api\/cart\/\d+$/.test(req.path)) {
      const sessionId = req.cookies.sessionId || req.headers['x-session-id'];
      const kosik = carts[sessionId];
      const id = parseInt(req.path.split('/').pop(), 10);
      const quantity = req.body && req.body.quantity;
      const polozka = kosik && kosik.find((p) => p.productId === id);
      // jen běžná změna množství; neexistující položka a odebrání (quantity <= 0) jedou původní cestou
      if (!polozka || !(quantity > 0)) return next();
      const itemCount = kosik.reduce((soucet, p) => soucet + (p === polozka ? quantity : p.quantity), 0);
      return res.json({ success: true, itemCount });
    }

    if (bug === 'skryta-m13-2' && req.method === 'GET' && req.path === '/api/orders') {
      const json = res.json.bind(res);
      res.json = (body) => {
        if (body && Array.isArray(body.orders)) body = { ...body, orders: body.orders.slice(0, -1) };
        return json(body);
      };
      return next();
    }

    return next();
  };
}

module.exports = { SKRYTE, skryteBugyMiddleware };
