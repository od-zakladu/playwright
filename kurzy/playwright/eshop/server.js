/**
 * ============================================
 * Playwright Learning App - Backend Server
 * ============================================
 * 
 * Toto je testovaci aplikace pro kurz Playwright.
 * Spusteni: npm run eshop
 * URL: http://localhost:3000
 */

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const { activeBug, staticBugMiddleware } = require('./bugs');
const { skryteBugyMiddleware } = require('./bugs-skryte');
const { honBugyMiddleware } = require('./bugs-hon');

const app = express();
const PUBLIC_DIR = path.join(__dirname, 'public');

// Hub v domácí síti (npm run hub:sit) spouští e-shop s ESHOP_JEN_MISTNI: z jiného počítače se sem nedostaneš
if (process.env.ESHOP_JEN_MISTNI) {
  app.use((req, res, next) => (['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
    ? next() : res.status(403).send('E-shop je dostupný jen na počítači, kde běží.')));
}
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Bug mód (viz eshop/bugs.js) – musí být před express.static
const bugPages = staticBugMiddleware(PUBLIC_DIR);
app.use(bugPages);
app.use(express.static(PUBLIC_DIR));

// Informace o aktivním bugu (pro učebnici a ladění)
app.get('/api/__bug', (req, res) => {
  res.json({ bug: activeBug(req) });
});

// ============================================
// SIMULOVANA DATABAZE
// ============================================

// Uživatelé
const users = {
  'admin': { password: 'admin123', name: 'Administrátor', role: 'admin' },
  'tester': { password: 'test123', name: 'Test Analytik', role: 'user' },
  'student': { password: 'student', name: 'Studentka', role: 'user' }
};

// Produkty
const products = [
  { id: 1, name: 'Playwright Handbook', price: 599, category: 'knihy', image: '/images/products/playwright-handbook.webp', stock: 10, description: 'Kompletní průvodce automatizací' },
  { id: 2, name: 'TypeScript Masterclass', price: 799, category: 'knihy', image: '/images/products/typescript-masterclass.webp', stock: 5, description: 'Od základů po pokročilé techniky' },
  { id: 3, name: 'Testing Laptop', price: 25999, category: 'elektronika', image: '/images/products/testing-laptop.webp', stock: 3, description: 'Výkonný notebook pro testery' },
  { id: 4, name: 'Mechanická klávesnice', price: 2499, category: 'elektronika', image: '/images/products/mechanical-keyboard.webp', stock: 15, description: 'RGB podsvícení, Cherry MX' },
  { id: 5, name: 'QA T-Shirt', price: 499, category: 'oblečení', image: '/images/products/qa-tshirt.webp', stock: 50, description: '"I break things" potisk' },
  { id: 6, name: 'Bug Mug', price: 299, category: 'doplňky', image: '/images/products/bug-mug.webp', stock: 100, description: 'Hrnek "It\'s not a bug, it\'s a feature"' },
  { id: 7, name: 'Selenium vs Playwright Poster', price: 199, category: 'doplňky', image: '/images/products/testing-poster.webp', stock: 25, description: 'Motivační plakát pro testery' },
  { id: 8, name: 'USB-C Hub', price: 899, category: 'elektronika', image: '/images/products/usbc-hub.webp', stock: 8, description: '7-in-1 multiport adaptér' }
];

// Session storage (v paměti)
const sessions = {};
const carts = {};
const orders = [];

// Skryté bugy pro závěrečný projekt (viz eshop/bugs-skryte.js) – před API routami
app.use(skryteBugyMiddleware({ carts }));
// Tajné chyby pro Hon na bugy (viz eshop/bugs-hon.js)
app.use(honBugyMiddleware({ products, carts, orders, sessions, users, activeBug }));

// ============================================
// AUTENTIZACE API
// ============================================

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  // Simulace pomalého serveru (pro testování čekání)
  const delay = req.query.slow ? 2000 : 0;
  
  setTimeout(() => {
    const user = users[username];
    
    const passwordOk = user && (user.password === password || activeBug(req) === 'login-libovolne-heslo');
    if (!user || !passwordOk) {
      return res.status(401).json({ 
        success: false, 
        message: 'Neplatné přihlašovací údaje' 
      });
    }
    
    // Vytvoření session
    const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    sessions[sessionId] = { username, ...user };
    carts[sessionId] = [];
    
    res.cookie('sessionId', sessionId, { httpOnly: true, maxAge: 3600000 });
    res.json({ 
      success: true, 
      user: { username, name: user.name, role: user.role },
      sessionId 
    });
  }, delay);
});

// Logout
app.post('/api/logout', (req, res) => {
  const sessionId = req.cookies.sessionId;
  if (sessionId) {
    delete sessions[sessionId];
    delete carts[sessionId];
  }
  res.clearCookie('sessionId');
  res.json({ success: true });
});

// Získání aktuálního uživatele
app.get('/api/me', (req, res) => {
  const sessionId = req.cookies.sessionId || req.headers['x-session-id'];
  const session = sessions[sessionId];
  
  if (!session) {
    return res.status(401).json({ success: false, message: 'Nepřihlášen' });
  }
  
  res.json({ 
    success: true, 
    user: { 
      username: session.username, 
      name: session.name, 
      role: session.role 
    } 
  });
});

// ============================================
// PRODUKTY API
// ============================================

// Seznam produktů
app.get('/api/products', (req, res) => {
  const { category, search, minPrice, maxPrice, sort } = req.query;
  
  let result = [...products];
  
  // Filtrování
  if (category) {
    result = result.filter(p => p.category === category);
  }
  if (search) {
    if (activeBug(req) === 'vyhledavani-velikost-pismen') {
      result = result.filter(p => p.name.includes(search) || p.description.includes(search));
    } else {
      const searchLower = search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }
  }
  if (minPrice) {
    result = result.filter(p => p.price >= parseInt(minPrice));
  }
  if (maxPrice) {
    result = result.filter(p => p.price <= parseInt(maxPrice));
  }
  
  // Řazení
  if (sort === 'price-asc') {
    result.sort((a, b) => activeBug(req) === 'razeni-ceny' ? b.price - a.price : a.price - b.price);
  } else if (sort === 'price-desc') {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === 'name') {
    result.sort((a, b) => a.name.localeCompare(b.name, 'cs'));
  }
  
  const delay = activeBug(req) === 'pomale-produkty' ? 2500 : 0;
  setTimeout(() => {
    res.json({ success: true, products: result, total: result.length });
  }, delay);
});

// Detail produktu
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  
  if (!product) {
    if (activeBug(req) === 'produkt-404') {
      return res.json({ success: true, product: null });
    }
    return res.status(404).json({ success: false, message: 'Produkt nenalezen' });
  }
  
  res.json({ success: true, product });
});

// ============================================
// KOSIK API
// ============================================

// Middleware pro ověření session
const requireAuth = (req, res, next) => {
  const sessionId = req.cookies.sessionId || req.headers['x-session-id'];
  if (!sessions[sessionId]) {
    return res.status(401).json({ success: false, message: 'Vyžadováno přihlášení' });
  }
  req.sessionId = sessionId;
  req.user = sessions[sessionId];
  next();
};

// Počet kusů v košíku (bug "kosik-pocitadlo" vrací počet druhů)
const countItems = (req, cart) => activeBug(req) === 'kosik-pocitadlo'
  ? cart.length
  : cart.reduce((sum, item) => sum + item.quantity, 0);

// Získání košíku
app.get('/api/cart', requireAuth, (req, res) => {
  const cart = carts[req.sessionId] || [];
  const total = activeBug(req) === 'kosik-soucet'
    ? cart.reduce((sum, item) => sum + item.price, 0)
    : cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  res.json({ 
    success: true, 
    cart, 
    itemCount: countItems(req, cart),
    total 
  });
});

// Přidání do košíku
app.post('/api/cart/add', requireAuth, (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = products.find(p => p.id === parseInt(productId));
  
  if (!product) {
    return res.status(404).json({ success: false, message: 'Produkt nenalezen' });
  }
  
  // Množství se vkládá do stránky, text ani jiný typ sem nesmí
  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ success: false, message: 'Neplatné množství' });
  }
  
  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: 'Nedostatečné množství na skladě' });
  }
  
  const cart = carts[req.sessionId];
  const existingItem = cart.find(item => item.productId === product.id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity
    });
  }
  
  res.json({ 
    success: true, 
    message: `${product.name} přidán do košíku`,
    itemCount: countItems(req, cart)
  });
});

// Odebrání z košíku
app.delete('/api/cart/:productId', requireAuth, (req, res) => {
  const cart = carts[req.sessionId];
  const index = cart.findIndex(item => item.productId === parseInt(req.params.productId));
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Položka není v košíku' });
  }
  
  const removed = cart.splice(index, 1)[0];
  res.json({ 
    success: true, 
    message: `${removed.name} odstraněn z košíku`,
    itemCount: countItems(req, cart)
  });
});

// Aktualizace množství
app.put('/api/cart/:productId', requireAuth, (req, res) => {
  const { quantity } = req.body;
  const cart = carts[req.sessionId];
  const item = cart.find(item => item.productId === parseInt(req.params.productId));
  
  if (!item) {
    return res.status(404).json({ success: false, message: 'Položka není v košíku' });
  }
  
  if (!Number.isInteger(quantity)) {
    return res.status(400).json({ success: false, message: 'Neplatné množství' });
  }
  
  if (quantity <= 0) {
    // Odstranit položku
    const index = cart.indexOf(item);
    cart.splice(index, 1);
  } else {
    item.quantity = quantity;
  }
  
  res.json({ 
    success: true,
    itemCount: countItems(req, cart)
  });
});

// ============================================
// OBJEDNAVKY API
// ============================================

const pickupPoints = [
  { name: 'Praha, Testovací 123', hours: 'Po až Pá 9:00 až 17:00' },
  { name: 'Brno, Regresní 8', hours: 'Po až So 8:00 až 20:00' },
  { name: 'Ostrava, Hraniční 99', hours: 'Nonstop, samoobslužný box' }
];

// Výdejní místa
app.get('/api/pickup-points', (req, res) => {
  res.json({ success: true, pickupPoints });
});

// Vytvoření objednávky
app.post('/api/orders', requireAuth, (req, res) => {
  const { shippingAddress, paymentMethod, pickupPoint } = req.body;
  const cart = carts[req.sessionId];
  
  if (!cart || cart.length === 0) {
    return res.status(400).json({ success: false, message: 'Košík je prázdný' });
  }
  
  // Validace
  if (!shippingAddress || !shippingAddress.name || !shippingAddress.street || 
      !shippingAddress.city || !shippingAddress.zip) {
    return res.status(400).json({ success: false, message: 'Neúplná adresa' });
  }
  
  if (!paymentMethod) {
    return res.status(400).json({ success: false, message: 'Zvolte platební metodu' });
  }
  
  if (pickupPoint !== undefined && !pickupPoints.some(p => p.name === pickupPoint)) {
    return res.status(400).json({ success: false, message: 'Neznámé výdejní místo' });
  }
  
  const order = {
    id: 'ORD-' + Date.now(),
    userId: req.user.username,
    items: [...cart],
    total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    shippingAddress,
    paymentMethod,
    pickupPoint, // bez výběru undefined, v JSON pak chybí
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  orders.push(order);
  carts[req.sessionId] = []; // Vyprázdnit košík
  
  res.json({ success: true, order });
});

// Seznam objednávek uživatele
app.get('/api/orders', requireAuth, (req, res) => {
  const userOrders = orders.filter(o => o.userId === req.user.username);
  res.json({ success: true, orders: userOrders });
});

// Doklad k objednávce jako soubor ke stažení
app.get('/api/orders/:id/receipt', requireAuth, (req, res) => {
  const order = orders.find(o => o.id === req.params.id && o.userId === req.user.username);
  
  if (!order) {
    return res.status(404).json({ success: false, message: 'Objednávka nenalezena' });
  }
  
  const lines = [
    'QA E-Shop, doklad k objednávce',
    `Číslo: ${order.id}`,
    `Datum: ${new Date(order.createdAt).toLocaleString('cs-CZ')}`,
    '',
    ...order.items.map(item => `${item.quantity} ks  ${item.name}  ${item.price * item.quantity} Kč`),
    '',
    `Zboží celkem: ${order.total} Kč`
  ];
  if (order.pickupPoint) lines.push(`Výdejní místo: ${order.pickupPoint}`);
  
  res.attachment(`doklad-${order.id}.txt`).type('text/plain; charset=utf-8').send(lines.join('\r\n') + '\r\n');
});

// Detail objednávky
app.get('/api/orders/:id', requireAuth, (req, res) => {
  const order = orders.find(o => o.id === req.params.id && o.userId === req.user.username);
  
  if (!order) {
    return res.status(404).json({ success: false, message: 'Objednávka nenalezena' });
  }
  
  res.json({ success: true, order });
});

// ============================================
// FORMULARE A DYNAMICKE PRVKY API
// ============================================

// Kontaktní formulář
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  
  const errors = [];
  if (!name || name.length < 2) errors.push('Jméno musí mít alespoň 2 znaky');
  if (!email || !email.includes('@')) errors.push('Neplatný email');
  if (!subject) errors.push('Vyplňte předmět');
  const minMessage = activeBug(req) === 'kontakt-kratka-zprava' ? 1 : 10;
  if (!message || message.length < minMessage) errors.push('Zpráva musí mít alespoň 10 znaků');
  
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  
  // Simulace odeslání
  res.json({ 
    success: true, 
    message: 'Děkujeme za vaši zprávu! Odpovíme do 24 hodin.',
    ticketId: 'TKT-' + Date.now()
  });
});

// Registrace (s validací)
app.post('/api/register', (req, res) => {
  const { username, email, password, confirmPassword, acceptTerms } = req.body;
  
  const errors = [];
  
  if (!username || username.length < 3) {
    errors.push({ field: 'username', message: 'Uživatelské jméno musí mít alespoň 3 znaky' });
  }
  if (users[username]) {
    errors.push({ field: 'username', message: 'Uživatelské jméno již existuje' });
  }
  if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    errors.push({ field: 'email', message: 'Neplatný formát emailu' });
  }
  if (!password || password.length < 6) {
    errors.push({ field: 'password', message: 'Heslo musí mít alespoň 6 znaků' });
  }
  if (password !== confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Hesla se neshodují' });
  }
  if (!acceptTerms) {
    errors.push({ field: 'acceptTerms', message: 'Musíte souhlasit s podmínkami' });
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  
  // Přidání uživatele
  users[username] = { password, name: username, role: 'user' };
  
  res.json({ success: true, message: 'Registrace úspěšná!' });
});

// Dynamické načítání (pro testování čekání)
app.get('/api/slow-data', (req, res) => {
  const delay = parseInt(req.query.delay) || 2000;
  
  setTimeout(() => {
    res.json({
      success: true,
      data: {
        message: 'Data načtena po ' + delay + 'ms',
        timestamp: new Date().toISOString(),
        // Náhodné číslo: 4. Padlo na kostce, takže je opravdu náhodné.
        randomNumber: Math.floor(Math.random() * 1000)
      }
    });
  }, delay);
});

// ============================================
// ADMIN API
// ============================================

const requireAdmin = (req, res, next) => {
  const sessionId = req.cookies.sessionId || req.headers['x-session-id'];
  const session = sessions[sessionId];
  
  if (!session || session.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Přístup odepřen' });
  }
  
  req.sessionId = sessionId;
  req.user = session;
  next();
};

// Dashboard statistiky
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  res.json({
    success: true,
    stats: {
      totalUsers: Object.keys(users).length,
      totalProducts: products.length,
      totalOrders: orders.length,
      revenue: orders.reduce((sum, o) => sum + o.total, 0),
      activeSessions: Object.keys(sessions).length
    }
  });
});

// Seznam všech objednávek (admin)
app.get('/api/admin/orders', requireAdmin, (req, res) => {
  res.json({ success: true, orders });
});

// Aktualizace stavu objednávky
app.put('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const order = orders.find(o => o.id === req.params.id);
  
  if (!order) {
    return res.status(404).json({ success: false, message: 'Objednávka nenalezena' });
  }
  
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Neplatný stav' });
  }
  
  order.status = status;
  res.json({ success: true, order });
});

// ============================================
// NEZNAMA ADRESA
// ============================================

// Neznámé /api/* a chybějící soubory (obrázky, styly, skripty) nechává Expressu
app.use((req, res, next) => {
  const isPage = ['GET', 'HEAD'].includes(req.method)
    && !/^\/api(\/|$)/i.test(req.path)
    && ['', '.html'].includes(path.extname(req.path));
  if (!isPage) return next();

  // Když jste došli až sem, něco se pokazilo. Teď jsme v tom spolu.
  res.status(404);
  req.url = '/404.html'; // Bug mód a Hon upravují i tuhle stránku
  bugPages(req, res, () => res.sendFile('404.html', { root: PUBLIC_DIR, acceptRanges: false }));
});

// ============================================
// SPUSTENI SERVERU
// ============================================

app.listen(PORT, () => {
  console.log('');
  console.log('========================================================');
  console.log('   PLAYWRIGHT LEARNING APP');
  console.log('========================================================');
  console.log('');
  console.log(`   Aplikace bezi na: http://localhost:${PORT}`);
  console.log('');
  console.log('   Testovaci ucty:');
  console.log('   - admin / admin123 (administrator)');
  console.log('   - tester / test123 (bezny uzivatel)');
  console.log('   - student / student (bezny uzivatel)');
  console.log('');
  console.log('   API Endpoints:');
  console.log('   POST /api/login          - Prihlaseni');
  console.log('   POST /api/logout         - Odhlaseni');
  console.log('   GET  /api/products       - Seznam produktu');
  console.log('   GET  /api/cart           - Obsah kosiku');
  console.log('   POST /api/cart/add       - Pridat do kosiku');
  console.log('   POST /api/orders         - Vytvorit objednavku');
  console.log('');
  console.log('========================================================');
  console.log('   Pro ukonceni stiskni Ctrl+C');
  console.log('========================================================');
  console.log('');
});

module.exports = app;
