/**
 * Hub v domácí síti (KURZ_HOST nebo --sit). Kdo je „místní“, rozhoduje jen adresa TCP spojení
 * (`req.socket.remoteAddress`), nikdy hlavičky typu X-Forwarded-For, ty si klient vymyslí.
 * Hlavičky Host a Origin jen zpřísňují: odmítnou cizí stránku otevřenou v prohlížeči na tomto počítači.
 */
import os from 'node:os';
import { isIP } from 'node:net';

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

/** Jména, pod kterými se hub otevírá kromě IP adresy. */
function jmenaHubu(env = process.env) {
  const pocitac = os.hostname().toLowerCase();
  return ['localhost', pocitac, `${pocitac}.local`, env.KURZ_HOST?.toLowerCase()].filter(Boolean);
}

/**
 * Zná hub jméno z hlavičky Host? Cizí doména nasměrovaná na 127.0.0.1 (DNS rebinding) by jinak pro
 * prohlížeč byla „stejná stránka“ a směla by z hubu i číst. IP adresa takhle podvrhnout nejde.
 */
export function jeZnamyHost(host, jmena = jmenaHubu()) {
  const jmeno = /^(\[[0-9a-f:.]+\]|[a-z0-9._-]+)(?::\d+)?$/i.exec(host || '')?.[1].toLowerCase();
  if (!jmeno) return false;
  return isIP(jmeno.replace(/^\[|\]$/g, '')) !== 0 || jmena.includes(jmeno);
}

/** Poslala požadavek jiná stránka než hub? Bez obou hlaviček (příkaz v terminálu) se bere jako vlastní. */
export function jeCiziPuvod({ host, origin, 'sec-fetch-site': misto }) {
  if (misto === 'cross-site' || misto === 'same-site') return true;
  if (origin === undefined) return false;
  try { return new URL(origin).host !== new URL(`http://${host}`).host; } catch { return true; }
}

/**
 * Middleware: odmítne neznámý Host a z cizí stránky zápis i celé /api. Do postupu totiž zapisuje i některé
 * čtení (zobrazené řešení). Odkaz na stránku hubu odjinud funguje.
 */
export function hlidacPuvodu(jmena = jmenaHubu()) {
  return (req, res, next) => {
    if (!jeZnamyHost(req.headers.host, jmena)) {
      return res.status(403).json({ chyba: 'Tuhle adresu hub nezná. Otevři ho přes localhost nebo IP adresu počítače.' });
    }
    const cteniStranky = (req.method === 'GET' || req.method === 'HEAD') && !/^\/api(\/|$)/i.test(req.path);
    if (!cteniStranky && jeCiziPuvod(req.headers)) {
      return res.status(403).json({ chyba: 'Tohle z jiné stránky nejde, jen přímo z hubu.' });
    }
    next();
  };
}

/** Middleware: označí `req.mistni` a klientovi ze sítě zakáže vše mimo čtení. */
export function hlidacSite(jeMistni = jeMistniPozadavek) {
  return (req, res, next) => {
    req.mistni = jeMistni(req) === true;
    if (req.mistni || smiVzdaleny(req.method, req.path)) return next();
    res.status(403).json({ chyba: 'Tohle ze sítě nejde, jen na počítači, kde hub běží.' });
  };
}
