/**
 * ============================================
 * HON NA BUGY – tajné regrese pro trénink
 * ============================================
 *
 * Tenhle soubor NEČTI, dokud nemáš Hon hotový. Je to jako koukat do řešení křížovky.
 *
 * Hon na bugy (stránka „Hon na bugy“ v učebnici) zapne jednu z chyb níže
 * a neřekne, kterou. Úkolem je ji najít (ručně, jako manuální testerka),
 * sepsat bug report a napsat test, který ji chytí. Chyby jsou nové, v kurzu
 * se o nich nikde nemluví, a nepřekrývají se se skrytými chybami
 * závěrečného projektu (eshop/bugs-skryte.js).
 *
 * Úrovně se odemykají podle postupu:
 *   m06 – chyby viditelné v UI (po modulu Akce a aserce)
 *   m07 – validace a hraniční hodnoty (po modulu Návrh testů)
 *   m10 – chyby v API (po modulu API testy)
 *
 * Zkouška odolnosti používá „změny“ (typ stabilita): uživateli nic nerozbijí,
 * dobře napsaná sada musí zůstat zelená. Patří k nim i dvě změny z bug módu
 * (pomale-produkty, refaktor-css), ty jsou definované v eshop/bugs.js.
 *
 * Technicky: všechny chyby se zapínají hlavičkou x-eshop-bug (běh testů)
 * nebo globálně souborem .bugmode.json (ruční průzkum v prohlížeči).
 */

const HON = {
  'hon-1': {
    uroven: 'm06',
    oblast: 'Produkty – kategorie',
    napoveda: 'Projdi katalog tak, jak by ho procházel zákazník: všechny cesty, ne jen tu první.',
    odhaleni: 'Kategorie s diakritikou (Oblečení, Doplňky) vracely prázdný seznam. Server špatně dekódoval znaky s háčky a čárkami. Typická chyba kódování: kdo testuje jen „Knihy“ a „Elektroniku“, nic nepozná.',
  },
  'hon-2': {
    uroven: 'm06',
    oblast: 'Detail produktu',
    napoveda: 'Porovnej, co vidíš v katalogu, s tím, co vidíš o jedno kliknutí dál.',
    odhaleni: 'Detail produktu ukazoval cenu sousedního produktu (posun indexu o jedna). V katalogu byla cena správně, na detailu ne. Zákazník by v košíku viděl jinou cenu, než na kterou klikl.',
  },
  'hon-3': {
    uroven: 'm06',
    oblast: 'Košík – odebrání položky',
    napoveda: 'S jedinou položkou v košíku se chyba neprojeví.',
    odhaleni: 'Tlačítko „Odebrat“ smazalo vždycky první položku v košíku, ne tu, u které se kliklo. S jednou položkou to vypadá v pořádku, se dvěma už ne.',
  },
  'hon-4': {
    uroven: 'm06',
    oblast: 'Košík – přidání zboží',
    napoveda: 'Nakupuj jako zákazník, kterému jeden kus nestačí, a přidávej postupně.',
    odhaleni: 'Když zboží už v košíku bylo, další přidání ohlásilo úspěch, ale množství se nezvýšilo. Hláška „přidán do košíku“ lhala.',
  },
  'hon-5': {
    uroven: 'm07',
    oblast: 'Registrace',
    napoveda: 'Pravidla pro pole formuláře jsou napsaná přímo na stránce. Platí opravdu přesně?',
    odhaleni: 'Registrace přijala heslo s 5 znaky, přestože pravidlo na stránce říká „alespoň 6 znaků“. Hraniční hodnota: kontrola byla posunutá o jedna (v prohlížeči i na serveru).',
  },
  'hon-6': {
    uroven: 'm07',
    oblast: 'Registrace',
    napoveda: 'Zkus registraci, která by projít neměla. Jaká data už v e-shopu existují?',
    odhaleni: 'Registrace s uživatelským jménem, které už existuje (například tester), ohlásila „Registrace úspěšná!“ místo chyby „Uživatelské jméno již existuje“. Negativní scénář, který šťastná cesta nikdy neodhalí.',
  },
  'hon-7': {
    uroven: 'm07',
    oblast: 'Pokladna – dodací adresa',
    napoveda: 'Formát každého pole má svoje pravidlo. Co když zadáš o kousek méně?',
    odhaleni: 'Pokladna přijala PSČ se 4 číslicemi a objednávka prošla. Správně má hlásit „PSČ musí mít 5 číslic“. Hraniční hodnota u formátu pole.',
  },
  'hon-8': {
    uroven: 'm10',
    oblast: 'API objednávek',
    napoveda: 'Formulář v pokladně hlídá povinná pole. Hlídá je i server, když formulář obejdeš?',
    odhaleni: 'POST /api/orders přijal adresu bez PSČ a objednávku vytvořil. Správně má vrátit 400 „Neúplná adresa“. Z UI na to nenarazíš, protože formulář PSČ kontroluje sám. Jiný klient (mobilní aplikace, integrace) ale formulář nemá.',
  },
  'hon-9': {
    uroven: 'm10',
    oblast: 'API objednávek',
    napoveda: 'Komu patří data, která API vrací? Zkus to za dva různé uživatele.',
    odhaleni: 'GET /api/orders/:id vrátil objednávku i uživateli, kterému nepatří (stačilo znát id). Bezpečnostní chyba typu IDOR: cizí jméno, adresa i obsah objednávky. Správně má vrátit 404.',
  },
  'hon-10': {
    uroven: 'm10',
    oblast: 'API košíku – sklad',
    napoveda: 'Kolik kusů jde koupit? Zkus přesně hranici, ne jen „hodně“.',
    odhaleni: 'Nešlo přidat přesně tolik kusů, kolik je skladem (Testing Laptop: 3 ks skladem, přidání 3 ks vrátilo 400). Kontrola skladu používala >= místo >. Poslední kusy by nikdo nekoupil.',
  },
};

/** Změny pro zkoušku odolnosti (dobře napsaná sada musí zůstat zelená). */
const ZMENY_HON = {
  'hon-st-banner': {
    nazev: 'Marketing přidal proužek s novinkou',
    popis: 'Na všech stránkách přibyl nahoře proužek „Novinka: dárkové poukazy“ s odkazem. Testy, které hledají prvky podle pořadí (první odkaz, n-tý nadpis), mohou spadnout.',
  },
  'hon-st-pomaly-kosik': {
    nazev: 'Pomalejší API košíku',
    popis: 'Všechny požadavky na /api/cart odpovídají o 1,2 s později. Funkčně se nic nemění. Testy s pevným čekáním nebo s kontrolou hned po kliknutí mohou spadnout.',
  },
};

const BANNER = '<aside class="promo-pruh" aria-label="Novinka" style="background:#1f2937;color:#f9fafb;text-align:center;height:40px;line-height:40px;padding:0 16px;box-sizing:border-box;overflow:hidden;font-size:14px">'
  + '<strong>Novinka:</strong> dárkové poukazy od 500 Kč. <a href="/about.html" style="color:#fde68a">Více o poukazech</a></aside>';

/** Úpravy statických souborů (HTML, JS) podle aktivní chyby. */
function honTransformStatic(bugId, relPath, content) {
  if (bugId === 'hon-5' && relPath === 'register.html') {
    return content
      .replace('minlength="6"', 'minlength="5"')
      .replace('formData.password.length < 6', 'formData.password.length < 5');
  }
  if (bugId === 'hon-7' && relPath === 'checkout.html') {
    return content
      .replace('pattern="[0-9]{5}"', 'pattern="[0-9]{4,5}"')
      .replace('/^\\d{5}$/.test(zip)', '/^\\d{4,5}$/.test(zip)');
  }
  if (bugId === 'hon-st-banner' && relPath.endsWith('.html')) {
    return content.replace(/<main\b/, `${BANNER}\n    <main`);
  }
  return content;
}

/**
 * Express middleware s chybami Honu na bugy. Registruje se po cookieParser
 * a před API routami. Dostane sdílený stav serveru (jen ho čte, nic trvale nemění).
 */
function honBugyMiddleware({ products, carts, orders, sessions, users, activeBug }) {
  const sessionOf = (req) => req.cookies.sessionId || req.headers['x-session-id'];
  return (req, res, next) => {
    const bug = activeBug(req);
    if (!bug || !(HON[bug] || ZMENY_HON[bug])) return next();
    const p = req.path;

    if (bug === 'hon-1' && req.method === 'GET' && p === '/api/products' && req.query.category && /[^\x00-\x7F]/.test(req.query.category)) {
      // „rozbité kódování“: znaky s diakritikou se změní na otazníky
      req.query.category = req.query.category.replace(/[^\x00-\x7F]/g, '?');
      return next();
    }

    if (bug === 'hon-2' && req.method === 'GET' && /^\/api\/products\/\d+$/.test(p)) {
      const id = parseInt(p.split('/').pop(), 10);
      const idx = products.findIndex((x) => x.id === id);
      if (idx < 0) return next();
      const soused = products[(idx + 1) % products.length];
      return res.json({ success: true, product: { ...products[idx], price: soused.price } });
    }

    if (bug === 'hon-3' && req.method === 'DELETE' && /^\/api\/cart\/\d+$/.test(p)) {
      const cart = carts[sessionOf(req)];
      if (cart && cart.length > 1) req.url = `/api/cart/${cart[0].productId}`;
      return next();
    }

    if (bug === 'hon-4' && req.method === 'POST' && p === '/api/cart/add') {
      const cart = carts[sessionOf(req)];
      const polozka = cart && cart.find((i) => i.productId === parseInt(req.body.productId, 10));
      if (polozka) {
        return res.json({
          success: true,
          message: `${polozka.name} přidán do košíku`,
          itemCount: cart.reduce((s, i) => s + i.quantity, 0),
        });
      }
      return next();
    }

    if (bug === 'hon-5' && req.method === 'POST' && p === '/api/register') {
      const { password, confirmPassword } = req.body || {};
      if (typeof password === 'string' && password.length === 5 && password === confirmPassword) {
        // kontrola na serveru je posunutá o jedna: pět znaků projde
        req.body.password = password + ' ';
        req.body.confirmPassword = password + ' ';
        // po uložení vrátit heslo tak, jak ho uživatelka zadala (aby šlo přihlásit)
        const json = res.json.bind(res);
        res.json = (body) => {
          if (body && body.success && users[req.body.username]) users[req.body.username].password = password;
          return json(body);
        };
      }
      return next();
    }

    if (bug === 'hon-6' && req.method === 'POST' && p === '/api/register') {
      const { username, email, password, confirmPassword, acceptTerms } = req.body || {};
      const existuje = ['admin', 'tester', 'student'].includes(username);
      const zbytekOk = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && password && password.length >= 6
        && password === confirmPassword && acceptTerms;
      // tváří se, že registrace prošla (nic neuloží, ať se nerozbije účet pro ostatní testy)
      if (existuje && zbytekOk) return res.json({ success: true, message: 'Registrace úspěšná!' });
      return next();
    }

    if (bug === 'hon-8' && req.method === 'POST' && p === '/api/orders') {
      const adresa = req.body && req.body.shippingAddress;
      // server zapomněl zkontrolovat PSČ: chybějící doplní prázdným místem a pustí dál
      if (adresa && typeof adresa === 'object' && !adresa.zip) adresa.zip = ' ';
      return next();
    }

    if (bug === 'hon-9' && req.method === 'GET' && /^\/api\/orders\/[^/]+$/.test(p)) {
      if (!sessions[sessionOf(req)]) return next();
      const order = orders.find((o) => o.id === decodeURIComponent(p.split('/').pop()));
      if (order) return res.json({ success: true, order });
      return next();
    }

    if (bug === 'hon-10' && req.method === 'POST' && p === '/api/cart/add') {
      const produkt = products.find((x) => x.id === parseInt(req.body && req.body.productId, 10));
      const q = Number((req.body && req.body.quantity) ?? 1);
      if (produkt && sessions[sessionOf(req)] && q >= produkt.stock) {
        return res.status(400).json({ success: false, message: 'Nedostatečné množství na skladě' });
      }
      return next();
    }

    if (bug === 'hon-st-pomaly-kosik' && p.startsWith('/api/cart')) {
      return setTimeout(next, 1200);
    }

    return next();
  };
}

module.exports = { HON, ZMENY_HON, honTransformStatic, honBugyMiddleware };
