/**
 * Hub v domácí síti (KURZ_HOST nebo --sit). Kdo je „místní“, rozhoduje jen adresa TCP spojení
 * (`req.socket.remoteAddress`), nikdy hlavičky typu X-Forwarded-For, ty si klient vymyslí.
 */
import os from 'node:os';

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

export function jeMistniAdresa(adresa) {
  return LOOPBACK.has(adresa);
}

export const jeMistniPozadavek = (req) => jeMistniAdresa(req.socket.remoteAddress);

/** Adresa, na které má server naslouchat. Výchozí je jen tento počítač. */
export function hostZArgv(argv, env) {
  return env.KURZ_HOST || (argv.includes('--sit') ? '0.0.0.0' : '127.0.0.1');
}

export function jeSitovyHost(host) {
  return host !== 'localhost' && !jeMistniAdresa(host);
}

/** IPv4 adresy počítače v síti (bez interních). */
export function adresyVSiti(rozhrani = os.networkInterfaces()) {
  return Object.values(rozhrani).flat()
    .filter((r) => r && !r.internal && (r.family === 'IPv4' || r.family === 4))
    .map((r) => r.address);
}

/** Jediné, co smí klient ze sítě z API číst. Cokoli jiného pod /api je zakázané. */
const CTECI_API = [
  /^\/api\/(kurzy|verze)$/,
  /^\/api\/[a-z0-9-]+\/(osnova|slovnicek|terminy)$/,
  /^\/api\/[a-z0-9-]+\/(lekce|stranka)\/[A-Za-z0-9_-]+$/,
];

/** Mimo /api smí GET statické soubory a stránky; Express trasy nerozlišuje velikost písmen, proto /i. */
function smiVzdaleny(metoda, cesta) {
  if (metoda !== 'GET' && metoda !== 'HEAD') return false;
  if (!/^\/api(\/|$)/i.test(cesta)) return true;
  return CTECI_API.some((re) => re.test(cesta));
}

/** Middleware: označí `req.mistni` a klientovi ze sítě zakáže vše mimo čtení. */
export function hlidacSite(jeMistni = jeMistniPozadavek) {
  return (req, res, next) => {
    req.mistni = jeMistni(req) === true;
    if (req.mistni || smiVzdaleny(req.method, req.path)) return next();
    res.status(403).json({ chyba: 'Tohle ze sítě nejde, jen na počítači, kde hub běží.' });
  };
}
