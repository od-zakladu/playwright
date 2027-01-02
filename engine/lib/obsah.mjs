/**
 * Načítání a vykreslování obsahu kurzu (moduly, lekce, slovníček).
 * Používá ho server učebnice (engine/server.mjs) i validátor (engine/validovat.mjs).
 * Vychází z PlaywrightCourse/kurz/lib/obsah.mjs – opravy enginu přenášej mezi repy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..', '..');
export const ENGINE_DIR = path.join(ROOT, 'engine');

// ---------------------------------------------------------------
// Typy bloků  :::typ [vlastní titulek]  ...  :::
// ---------------------------------------------------------------
/** Inline ikona ze spritu /ikony.svg (Lucide). */
export const ikona = (nazev, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="/ikony.svg#${nazev}"/></svg>`;

export const BLOKY = {
  proc:     { ikona: 'compass', titulek: 'Proč a jak to souvisí' },
  pribeh:   { ikona: 'map', titulek: 'Klikneš na Koupit' },
  historie: { ikona: 'history', titulek: 'Proč to tak je: kus historie' },
  tester:   { ikona: 'link', titulek: 'Z praxe testera' },
  pozor:    { ikona: 'triangle-alert', titulek: 'Pozor' },
  tip:      { ikona: 'lightbulb', titulek: 'Tip' },
  zkus:     { ikona: 'mouse-pointer-click', titulek: 'Vyzkoušej si' },
  omyly:    { ikona: 'bug', titulek: 'Časté omyly' },
  shrnuti:  { ikona: 'list-checks', titulek: 'Shrnutí' },
  kapota:   { ikona: 'microscope', titulek: 'Pod kapotou', sbalitelny: true },
  vic:      { ikona: 'plus', titulek: 'Chci vědět víc', sbalitelny: true },
  odpoved:  { ikona: 'circle-help', titulek: 'Ukázat odpověď', sbalitelny: true },
  zdroje:   { ikona: 'library', titulek: 'Zdroje a kam dál' },
};

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------
// Kotvy nadpisů: odkaz #/lekce/<id>/<kotva> míří na oddíl lekce
// ---------------------------------------------------------------
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };

/** Text nadpisu bez markdownu a HTML; obsah inline kódu zůstává tak, jak je napsaný. */
function nazevNadpisu(text) {
  return String(text).split(/(`+[^`]*`+)/).map((cast, i) => (i % 2 ? cast.replace(/`/g, '') : cast
    .replace(/!?\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&(amp|lt|gt|quot|nbsp);/g, (m, e) => ENTITY[e])
    .replace(/\\(?=[^\p{L}\p{N}\s])/gu, '')
    .replace(/[*~]/g, ''))).join('').trim();
}

export function kotvaNadpisu(text) {
  return nazevNadpisu(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// id, která už stránka lekce má (index.html, app.js): nadpis „Osnova“ nesmí převzít id postranního panelu
const ID_STRANKY = ['obsah', 'osnova', 'sidebar', 'toast', 'filmstrip', 'kviz', 'pojmy', 'poznamka', 'hledat', 'sekce-otazky'];

/** Obsazená id pro jednu stránku; sdílí se mezi částmi téže lekce. */
const noveKotvy = () => new Set(ID_STRANKY);

/** Kotva nadpisu s příponou -2, -3…, když už je obsazená. */
function volnaKotva(text, obsazene) {
  const zaklad = kotvaNadpisu(text);
  if (!zaklad) return '';
  let kotva = zaklad;
  for (let n = 2; obsazene.has(kotva); n++) kotva = `${zaklad}-${n}`;
  obsazene.add(kotva);
  return kotva;
}

// Nastavuje renderBody; vykreslení je synchronní, takže jedna proměnná stačí.
let kotvy = noveKotvy();

/**
 * highlight.js bere v PowerShellu pomlčku a číslo uvnitř cesty (`m05/01-prepis.spec.ts`) jako parametr a číslo.
 * Zvýraznění proto zůstane jen tam, kde token začíná slovo.
 */
function opravPowerShell(html) {
  return html
    .replace(/(?<=[\/\\])<span class="hljs-number">([^<]*)<\/span>/g, '$1')
    .replace(/(?<=[\p{L}\p{N}_.\/\\])<span class="hljs-literal">([^<]*)<\/span>/gu, '$1');
}

function createMarked() {
  const m = new Marked();
  m.use({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        const language = (lang || '').trim().split(/\s+/)[0];
        if (language === 'mermaid') {
          return `<div class="diagram"><pre class="mermaid">${escapeHtml(text)}</pre></div>`;
        }
        // Zvýrazňuje highlight.js na serveru (plný balík ze závislostí, bez sítě), takže stačí
        // doplnit čitelný popisek jazyka.
        const label = {
          ts: 'TypeScript', typescript: 'TypeScript', js: 'JavaScript', javascript: 'JavaScript',
          powershell: 'PowerShell', ps: 'PowerShell', bash: 'Terminál', sh: 'Terminál',
          html: 'HTML', css: 'CSS', xml: 'XML', json: 'JSON', yaml: 'YAML', http: 'HTTP', sql: 'SQL',
          python: 'Python', py: 'Python', java: 'Java', csharp: 'C#', cs: 'C#', dockerfile: 'Dockerfile',
          text: '', txt: '',
        }[language] ?? language;
        let highlighted;
        try {
          highlighted = language && hljs.getLanguage(language)
            ? hljs.highlight(text, { language }).value
            : escapeHtml(text);
        } catch {
          highlighted = escapeHtml(text);
        }
        if (label === 'PowerShell') highlighted = opravPowerShell(highlighted);
        return `<div class="code-block"><div class="code-top"><span class="code-lang">${escapeHtml(label || 'Kód')}</span><button class="copy-btn" type="button" title="Zkopírovat do schránky">${ikona('copy')}<span>Kopírovat</span></button></div><pre><code class="hljs language-${escapeHtml(language)}">${highlighted}</code></pre></div>`;
      },
      heading({ tokens, depth, text }) {
        const kotva = depth === 2 || depth === 3 ? volnaKotva(text, kotvy) : '';
        return `<h${depth}${kotva ? ` id="${kotva}"` : ''}>${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      // Snímek z obrazky/ kurzu: klik ho otevře v plné velikosti, v úzkém sloupci jsou popisky malé
      image({ href, title, text }) {
        const img = `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ''} loading="lazy">`;
        if (!href.startsWith('obrazky/')) return img;
        return `<a class="obrazek" href="${escapeHtml(href)}" target="_blank" rel="noopener">${img}</a>`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href) && !href.startsWith('http://localhost');
        return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ''}${external ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      },
    },
  });
  return m;
}
const marked = createMarked();

/**
 * Řádkový průchod Markdownem: vrací funkci, která pro každý další řádek řekne, jestli patří do bloku
 * kódu (včetně obou značek). Pravidlo CommonMark: značka má aspoň 3 znaky ` nebo ~ a odsazení nejvýš
 * 3 mezery; blok končí jen stejným znakem, aspoň stejně dlouhou značkou a bez dalšího textu za ní.
 * Odsazení se počítá od začátku řádku, ne od položky seznamu. `otevreny()` řekne, že blok neskončil.
 */
export function sledujKod() {
  let znacka = null; // značka, kterou blok začal, nebo null mimo blok
  const jeKod = (line) => {
    const [, nova, zbytek] = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/) || [];
    if (znacka) {
      if (nova && nova[0] === znacka[0] && nova.length >= znacka.length && !zbytek.trim()) znacka = null;
      return true;
    }
    // ```kód``` na jednom řádku je kód v textu, ne začátek bloku
    if (!nova || (nova[0] === '`' && zbytek.includes('`'))) return false;
    znacka = nova;
    return true;
  };
  jeKod.otevreny = () => znacka !== null;
  return jeKod;
}

/** Tělo lekce jako strom bloků :::typ ... ::: (podporuje vnoření); listy jsou kusy Markdownu. */
function stromBloku(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const root = { typ: null, children: [] };
  const stack = [root];
  let buffer = [];
  const jeKod = sledujKod();

  const flush = () => {
    if (buffer.length) {
      stack[stack.length - 1].children.push(buffer.join('\n'));
      buffer = [];
    }
  };

  for (const line of lines) {
    if (!jeKod(line)) {
      const open = line.match(/^:::\s*([a-zěščřžýáíéúů]+)\s*(.*)$/i);
      if (open && open[1]) {
        flush();
        const node = { typ: open[1].toLowerCase(), titulek: open[2].trim(), children: [] };
        stack[stack.length - 1].children.push(node);
        stack.push(node);
        continue;
      }
      if (/^:::\s*$/.test(line) && stack.length > 1) {
        flush();
        stack.pop();
        continue;
      }
    }
    buffer.push(line);
  }
  flush();
  return root;
}

/** Obrázky v Markdownu (mimo kód): [{ src, alt }]. */
export function obrazkyVTele(md) {
  const obrazky = [];
  marked.walkTokens(marked.lexer(String(md || '')), (t) => {
    if (t.type === 'image') obrazky.push({ src: t.href, alt: String(t.text || '').trim() });
  });
  return obrazky;
}

/** Oddíly (h2 a h3) těla lekce v pořadí dokumentu, se stejnými kotvami jako v HTML. */
export function oddilyLekce(md) {
  const oddily = [];
  const obsazene = noveKotvy();
  const projdi = (node) => {
    for (const child of node.children) {
      if (typeof child !== 'string') { projdi(child); continue; }
      marked.walkTokens(marked.lexer(child), (t) => {
        if (t.type !== 'heading' || (t.depth !== 2 && t.depth !== 3)) return;
        const kotva = volnaKotva(t.text, obsazene);
        if (kotva) oddily.push({ kotva, nazev: nazevNadpisu(t.text) });
      });
    }
  };
  projdi(stromBloku(String(md || '')));
  return oddily;
}

/**
 * Rozdělí tělo lekce na bloky a vykreslí je do HTML. `obsazene` sdílí kotvy nadpisů mezi více
 * voláními pro tutéž stránku.
 */
export function renderBody(md, titulky = {}, obsazene = noveKotvy()) {
  const root = stromBloku(md);

  const renderNode = (node) => node.children.map((child) => {
    if (typeof child === 'string') {
      kotvy = obsazene;
      return renderInlineDirectives(marked.parse(child));
    }
    const def = BLOKY[child.typ] || { ikona: '', titulek: child.typ };
    const titulek = child.titulek || titulky[child.typ] || def.titulek;
    const inner = renderNode(child);
    if (def.sbalitelny) {
      return `<details class="blok blok-${child.typ}"><summary><span class="blok-ikona">${def.ikona ? ikona(def.ikona) : ''}</span>${escapeHtml(titulek)}</summary><div class="blok-obsah">${inner}</div></details>`;
    }
    // Titulek je tučný začátek prvního odstavce („Pozor. Text…“). Když blok nezačíná
    // odstavcem (seznam, kód, tabulka), zůstane titulek na samostatném řádku.
    const ik = `<span class="blok-ikona">${def.ikona ? ikona(def.ikona) : ''}</span>`;
    const tecka = /[.:?!…]$/.test(titulek) ? '' : '.';
    const telo = inner.trimStart();
    if (telo.startsWith('<p>')) {
      return `<section class="blok blok-${child.typ}"><div class="blok-obsah"><p><span class="blok-titulek v-radku">${ik}${escapeHtml(titulek)}${tecka}</span> ${telo.slice(3)}</div></section>`;
    }
    return `<section class="blok blok-${child.typ}"><div class="blok-titulek">${ik}${escapeHtml(titulek)}</div><div class="blok-obsah">${inner}</div></section>`;
  }).join('\n');

  return renderNode(root);
}

const OTEVRENI_BLOKU = /^:::\s*([a-zěščřžýáíéúů]+)\s*(.*)$/i;
const UZAVRENI_BLOKU = /^:::\s*$/;

/**
 * Vyjme z Markdownu bloky nejvyšší úrovně daných typů (i s vnořenými) a zachová jejich pořadí.
 * Stejný řádkový průchod jako renderBody: `:::` uvnitř bloků kódu se ignoruje.
 */
export function vyjmiBloky(md, typy) {
  const zbytek = [];
  const vyjmute = [];
  let hloubka = 0;
  let bere = false;
  const jeKod = sledujKod();
  for (const line of md.replace(/\r\n/g, '\n').split('\n')) {
    if (!jeKod(line)) {
      const open = line.match(OTEVRENI_BLOKU);
      if (open && open[1]) {
        if (hloubka === 0 && typy.includes(open[1].toLowerCase())) {
          bere = true;
          if (vyjmute.length) vyjmute.push('');
        }
        hloubka++;
        (bere ? vyjmute : zbytek).push(line);
        continue;
      }
      if (UZAVRENI_BLOKU.test(line) && hloubka > 0) {
        (bere ? vyjmute : zbytek).push(line);
        hloubka--;
        if (hloubka === 0) bere = false;
        continue;
      }
    }
    (bere ? vyjmute : zbytek).push(line);
  }
  return { zbytek: zbytek.join('\n'), vyjmute: vyjmute.join('\n') };
}

/** Typy bloků, které se nepočítají do jádra lekce (strop slov hlídá validátor). */
const MIMO_JADRO = ['proc', 'pribeh', 'vic', 'kapota', 'odpoved', 'zdroje'];

/** Počet slov jádra lekce: mimo sbalené bloky, bloky kódu a řádky začínající `{{`. */
export function slovaJadra(body) {
  let slova = 0;
  const zasobnik = [];
  const jeKod = sledujKod();
  for (const line of String(body).replace(/\r\n/g, '\n').split('\n')) {
    if (jeKod(line)) continue;
    const open = line.match(OTEVRENI_BLOKU);
    if (open && open[1]) { zasobnik.push(open[1].toLowerCase()); continue; }
    if (UZAVRENI_BLOKU.test(line) && zasobnik.length) { zasobnik.pop(); continue; }
    if (zasobnik.some((t) => MIMO_JADRO.includes(t)) || /^\s*\{\{/.test(line)) continue;
    slova += line.split(/\s+/).filter((t) => /[\p{L}\d]/u.test(t)).length;
  }
  return slova;
}

/**
 * Doplní do míst pro grafiku (<div class="grafika-platno">) obsah SVG, který vrátí `nactiSvg(nazev)`;
 * chybějící soubor (null) dá upozornění. SVG je z repa (bezpečnost hlídá validátor). Mimo <pre> a <code>.
 */
export function vlozGrafiky(html, nactiSvg) {
  return html.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/).map((part, i) => (i % 2 ? part
    : part.replace(/(<figure class="grafika" data-grafika="([\w-]+)">)<div class="grafika-platno"><\/div>/g, (m, figure, nazev) => {
      const svg = nactiSvg(nazev);
      return svg == null
        ? `${figure}<p class="grafika-chybi">Chybí grafika ${nazev}</p>`
        : `${figure}<div class="grafika-platno">${svg.trim()}</div>`;
    }))).join('');
}

const PNG_PODPIS = Buffer.from('89504e470d0a1a0a', 'hex');

/** Šířka a výška z hlavičky PNG; jiný nebo chybějící soubor → null (chybějící hlásí validátor). */
function rozmeryPng(file) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  const hlavicka = Buffer.alloc(24);
  const fd = fs.openSync(file, 'r');
  try {
    if (fs.readSync(fd, hlavicka, 0, 24, 0) < 24 || !hlavicka.subarray(0, 8).equals(PNG_PODPIS)) return null;
  } finally {
    fs.closeSync(fd);
  }
  return { sirka: hlavicka.readUInt32BE(16), vyska: hlavicka.readUInt32BE(20) };
}

/**
 * Obrázkům z obrazky/ doplní width a height. Načítají se až při dorolování a bez rozměrů by stránka
 * pod čtenářem poskočila a skok na oddíl by skončil jinde. Cesta mimo obrazky/ kurzu se nečte.
 */
function doplnRozmery(html, dir) {
  const koren = path.resolve(dir, 'obrazky') + path.sep;
  return html.replace(/<img src="(obrazky\/[\w./-]+)"/g, (img, src) => {
    const file = path.resolve(dir, src);
    const r = file.startsWith(koren) ? rozmeryPng(file) : null;
    return r ? `${img} width="${r.sirka}" height="${r.vyska}"` : img;
  });
}

/** {{widget nazev}} → místo pro interaktivní widget (doplní ho klient, viz public/widgety.js). */
function renderInlineDirectives(html) {
  const out = html
    .replace(/<p>\s*\{\{\s*widget\s+([\w-]+)\s*\}\}\s*<\/p>/g, '<div class="widget" data-widget="$1"></div>')
    .replace(/\{\{\s*widget\s+([\w-]+)\s*\}\}/g, '<div class="widget" data-widget="$1"></div>')
    // {{cviceni m06-c01}} → místo pro cvičení (vykreslí ho doplněk kurzu, nebo statická karta); jiné id zůstane textem
    .replace(/<p>\s*\{\{\s*cviceni\s+(m\d{2}-c\d{2})\s*\}\}\s*<\/p>/g, '<div class="cviceni" data-cviceni="$1"></div>')
    .replace(/\{\{\s*cviceni\s+(m\d{2}-c\d{2})\s*\}\}/g, '<div class="cviceni" data-cviceni="$1"></div>')
    // {{grafika nazev | popisek}} → místo pro SVG (vloží ho vlozGrafiky) s popiskem
    .replace(/<p>\s*\{\{\s*grafika\s+([\w-]+)\s*(?:\|([\s\S]*?))?\}\}\s*<\/p>/g, (m, nazev, popisek) => {
      const cap = popisek && popisek.trim() ? `<figcaption>${popisek.trim()}</figcaption>` : '';
      return `<figure class="grafika" data-grafika="${nazev}"><div class="grafika-platno"></div>${cap}</figure>`;
    });
  // [[tvar|pojem]] nebo [[pojem]] → ručně označený termín s tooltipem (mimo <pre> a <code>)
  return out.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/).map((part, i) => (i % 2 ? part
    : part.replace(/\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g, (m, tvar, pojem) =>
      `<span class="termin" data-pojem="${escapeHtml((pojem || tvar).trim())}">${tvar}</span>`))).join('');
}

/** Markdown → HTML; `titulky` přepisují výchozí titulky bloků (kurz.yaml: bloky.titulky). */
export function renderMarkdown(md, titulky = {}, obsazene = undefined) {
  return renderBody(md || '', titulky, obsazene);
}

// ---------------------------------------------------------------
// Načítání souborů
// ---------------------------------------------------------------
export function parseFrontmatter(raw, file) {
  const text = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: chybí frontmatter (--- ... ---)`);
  let meta;
  try {
    meta = yaml.load(m[1]) || {};
  } catch (e) {
    throw new Error(`${file}: chyba ve frontmatter YAML: ${e.message}`);
  }
  return { meta, body: m[2] };
}

/**
 * Metadata a nastavení kurzu z <kurz>/kurz.yaml. Výchozí hodnoty odpovídají kurzu,
 * který nic nepřenastavuje (všechny bloky, výchozí titulky, žádné odkazy nad osnovou).
 */
export function loadKurz(dir) {
  const file = path.join(dir, 'kurz.yaml');
  const kurz = fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8')) || {} : {};
  const bloky = kurz.bloky || {};
  return {
    nazev: 'Kurz', podtitul: '', osloveni: '', uvod: '', pro_koho: '', ikona: 'book-open', stav: 'hotovo',
    ...kurz,
    bloky: { povolene: Array.isArray(bloky.povolene) ? bloky.povolene : null, titulky: bloky.titulky || {} },
    odkazy: Array.isArray(kurz.odkazy) ? kurz.odkazy : [],
    doplnky: kurz.doplnky || {},
  };
}

export function loadModuly(dir) {
  const file = path.join(dir, 'moduly.yaml');
  const moduly = yaml.load(fs.readFileSync(file, 'utf8'));
  return moduly.map((modul) => {
    const slozka = path.join(dir, modul.slozka);
    const soubory = fs.existsSync(slozka)
      ? fs.readdirSync(slozka).filter((f) => f.endsWith('.md')).sort()
      : [];
    const lekce = soubory.map((f) => {
      const full = path.join(slozka, f);
      let meta;
      try {
        ({ meta } = parseFrontmatter(fs.readFileSync(full, 'utf8'), full));
      } catch (e) {
        // Rozbitý soubor nesmí shodit celou učebnici – zobrazí se jako chybná položka
        return {
          id: `${modul.id}-chyba-${f.replace(/\.md$/, '')}`,
          nazev: `Chyba v souboru ${f}`,
          typ: 'chyba',
          cas: null,
          soubor: path.relative(ROOT, full).split(path.sep).join('/'),
          modul: modul.id,
          chyba: e.message,
        };
      }
      return {
        id: meta.id,
        nazev: meta.nazev,
        typ: meta.typ || 'lekce',
        cas: meta.cas || null,
        soubor: path.relative(ROOT, full).replace(/\\/g, '/'),
        modul: modul.id,
      };
    });
    return { ...modul, nepovinny: !!modul.nepovinny, lekce };
  });
}

/** Moduly pro osnovu klienta: lekce s nadpisy navíc nesou `oddily` (bublina u odkazu s kotvou). */
export function modulyProOsnovu(dir) {
  return loadModuly(dir).map((modul) => ({
    ...modul,
    lekce: modul.lekce.map((l) => {
      if (l.typ === 'chyba') return l;
      const full = path.join(ROOT, l.soubor);
      const { meta, body } = parseFrontmatter(fs.readFileSync(full, 'utf8'), full);
      const oddily = oddilyLekce(body);
      const cviceni = (Array.isArray(meta.cviceni) ? meta.cviceni : []).map((c) => c && c.id).filter(Boolean);
      return { ...l, ...(oddily.length ? { oddily } : {}), ...(cviceni.length ? { cviceni } : {}) };
    }),
  }));
}

export function findLekceFile(dir, id) {
  for (const modul of loadModuly(dir)) {
    const l = modul.lekce.find((x) => x.id === id);
    if (l) return { modul, lekce: l, full: path.join(ROOT, l.soubor) };
  }
  return null;
}

export function loadLekce(dir, id) {
  const found = findLekceFile(dir, id);
  if (!found) return null;
  if (found.lekce.typ === 'chyba') throw new Error(`Soubor ${found.lekce.soubor} má chybu: ${found.lekce.chyba}`);
  const { meta, body } = parseFrontmatter(fs.readFileSync(found.full, 'utf8'), found.full);
  const kurz = loadKurz(dir);
  const { titulky } = kurz.bloky;
  const md = (x) => renderMarkdown(String(x || ''), titulky);
  // Souvislosti a jádro jsou jedna stránka, kotvy nadpisů proto sdílejí
  const obsazene = noveKotvy();
  const mdTela = (x) => renderMarkdown(x, titulky, obsazene);
  // Vizuální vzhled: souvislosti (proc, pribeh) jdou stranou, do html zůstává jádro lekce
  const vizualni = kurz.vzhled === 'vizualni' && (meta.typ || 'lekce') !== 'checkpoint';
  const { zbytek, vyjmute } = vizualni ? vyjmiBloky(body, ['proc', 'pribeh']) : { zbytek: body, vyjmute: '' };
  const nactiSvg = (nazev) => {
    const file = path.join(dir, 'grafika', nazev + '.svg');
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  };
  return {
    meta: {
      ...meta,
      typ: meta.typ || 'lekce',
      cil: meta.cil ? md(String(meta.cil)) : '',
      pojmy: (meta.pojmy || []).map((p) => ({ ...p, vysvetleniHtml: md(String(p.vysvetleni || '')) })),
      kviz: (meta.kviz || []).map((q) => ({
        otazka: md(String(q.otazka || '')),
        vice: !!q.vice,
        ...(q.oddil ? { oddil: String(q.oddil) } : {}),
        moznosti: (q.moznosti || []).map((o) => ({
          text: md(String(o.text || '')),
          spravne: !!o.spravne,
          proc: md(String(o.proc || '')),
        })),
      })),
      otazky: (meta.otazky || []).map((q) => md(String(q))),
      // Vzorové odpovědi k otázkám checkpointu; klíč se nepřidává, když ve frontmatter není.
      ...(Array.isArray(meta.vzory) ? { vzory: meta.vzory.map((v) => md(String(v || ''))) } : {}),
      souvislostiHtml: vizualni ? doplnRozmery(mdTela(vyjmute), dir) : '',
      uvodniOtazka: vizualni ? String(meta.uvodni_otazka || '') : '',
    },
    html: doplnRozmery(vlozGrafiky(mdTela(zbytek), nactiSvg), dir),
    modul: { id: found.modul.id, cislo: found.modul.cislo, nazev: found.modul.nazev },
  };
}

/**
 * Veřejná podoba lekce pro prohlížeč: kopie, ve které cvičení nemají klíč `reseni`
 * (řešení se nikdy neposílají klientovi). Vstup se nemění.
 */
export function verejnaLekce(lekce) {
  const bezReseni = (cviceni) => (Array.isArray(cviceni)
    ? cviceni.map((c) => {
      if (c === null || typeof c !== 'object') return c;
      const { reseni, ...zbytek } = c; // eslint-disable-line no-unused-vars
      return zbytek;
    })
    : cviceni);
  const kopie = { ...lekce };
  if (lekce.meta && typeof lekce.meta === 'object' && 'cviceni' in lekce.meta) {
    kopie.meta = { ...lekce.meta, cviceni: bezReseni(lekce.meta.cviceni) };
  }
  if ('cviceni' in lekce) kopie.cviceni = bezReseni(lekce.cviceni);
  return kopie;
}

function metaOrNull(l) {
  if (l.typ === 'chyba') return null;
  try {
    const full = path.join(ROOT, l.soubor);
    return parseFrontmatter(fs.readFileSync(full, 'utf8'), full).meta;
  } catch {
    return null;
  }
}

export function loadSlovnicek(dir) {
  const { titulky } = loadKurz(dir).bloky;
  const pojmy = [];
  for (const modul of loadModuly(dir)) {
    for (const l of modul.lekce) {
      const meta = metaOrNull(l);
      if (!meta) continue;
      for (const p of meta.pojmy || []) {
        pojmy.push({
          pojem: p.pojem,
          anglicky: p.anglicky || null,
          vysvetleni: renderMarkdown(String(p.vysvetleni || ''), titulky),
          lekce: l.id,
          lekceNazev: l.nazev,
          modul: modul.cislo,
        });
      }
    }
  }
  return pojmy.sort((a, b) => a.pojem.localeCompare(b.pojem, 'cs'));
}

// ---------------------------------------------------------------
// Termíny pro tooltipy: obecný IT slovník (terminy.yaml) + pojmy z lekcí
// ---------------------------------------------------------------
const SAMOHLASKY = /[aeiouyáéíóúůýě]+$/i;
// Slova tak běžná, že by je automatické označování podtrhávalo všude (pojem pak potřebuje explicitní `tvary`)
const PRILIS_OBECNE = new Set(['test', 'testy', 'soubor', 'stránka', 'prvek', 'hodnota', 'data', 'kód', 'funkce', 'akce', 'chyba', 'krok', 'projekt', 'prompt', 'počítač', 'program', 'síť', 'systém']);

/** Z pojmu odvodí regex tvary (zjednodušené skloňování: kmen + až 3 písmena). */
export function odvodTvary(text) {
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const slova = String(text).trim().split(/\s+/).filter((w) => w && w !== '/' && w !== '–');
  return slova.map((w) => {
    const ciste = w.replace(/[()]/g, '');
    if (/^\p{Lu}{2,}$/u.test(ciste)) return `${esc(ciste)}\\p{Ll}{0,2}`; // zkratky: DOM → DOMu
    if (ciste.length < 4 || /[^\p{L}-]/u.test(ciste)) return esc(ciste);
    const kmen = ciste.replace(SAMOHLASKY, '');
    return kmen.length >= 3 ? `${esc(kmen)}\\p{L}{0,3}` : esc(ciste);
  }).join('\\s+');
}

export function loadTerminy(dir) {
  const { titulky } = loadKurz(dir).bloky;
  const mapa = new Map();
  const klic = (x) => String(x).trim().toLowerCase();
  const pridat = (t) => {
    const k = klic(t.pojem);
    const prev = mapa.get(k);
    if (prev) {
      // Pojem z lekce má přednost (vysvětlení, odkaz). Pokud slovník uvádí explicitní
      // `tvary`, nahradí automaticky odvozené (tvary: [] = pojem automaticky neoznačovat).
      const tvary = prev.explicitni ? prev.tvary : [...new Set([...(prev.tvary || []), ...(t.tvary || [])])];
      mapa.set(k, { ...prev, ...t, vysvetleni: t.vysvetleni || prev.vysvetleni, tvary });
    } else mapa.set(k, t);
  };

  const file = path.join(dir, 'terminy.yaml');
  if (fs.existsSync(file)) {
    for (const t of yaml.load(fs.readFileSync(file, 'utf8')) || []) {
      if (!t || !t.pojem) continue;
      const explicitni = Array.isArray(t.tvary);
      const tvary = explicitni ? [...t.tvary] : [odvodTvary(t.pojem)];
      if (t.anglicky && !explicitni) tvary.push(odvodTvary(t.anglicky));
      pridat({
        pojem: t.pojem,
        anglicky: t.anglicky || null,
        vysvetleni: renderMarkdown(String(t.vysvetleni || ''), titulky),
        lekce: t.lekce || null,
        tvary,
        explicitni,
        zdroj: 'slovnik',
      });
    }
  }

  for (const modul of loadModuly(dir)) {
    for (const l of modul.lekce) {
      const meta = metaOrNull(l);
      if (!meta) continue;
      for (const p of meta.pojmy || []) {
        if (!p.pojem) continue;
        const tvary = p.tvary && p.tvary.length ? [...p.tvary] : [];
        if (!tvary.length) {
          const zaklad = p.pojem.replace(/\s*\(.*?\)\s*/g, ' ').trim();
          for (const varianta of zaklad.split(/\s+[\/–]\s+/)) {
            if (!PRILIS_OBECNE.has(varianta.toLowerCase())) tvary.push(odvodTvary(varianta));
          }
          for (const en of String(p.anglicky || '').split(/\s*[\/,–]\s*/)) {
            if (en.length >= 3 && !PRILIS_OBECNE.has(en.toLowerCase())) tvary.push(odvodTvary(en));
          }
        }
        pridat({
          pojem: p.pojem,
          anglicky: p.anglicky || null,
          vysvetleni: renderMarkdown(String(p.vysvetleni || ''), titulky),
          lekce: l.id,
          lekceNazev: l.nazev,
          modul: modul.cislo,
          tvary,
          zdroj: 'lekce',
        });
      }
    }
  }
  // Záznamy ze slovníku s `lekce` doplníme o název lekce a číslo modulu (pro odkaz v tooltipu)
  const info = new Map();
  for (const modul of loadModuly(dir)) for (const l of modul.lekce) info.set(l.id, { nazev: l.nazev, modul: modul.cislo });
  return [...mapa.values()].map((t) => {
    if (!t.lekce) return t;
    const i = info.get(t.lekce);
    if (!i) return { ...t, lekce: null };
    return { ...t, lekceNazev: t.lekceNazev || i.nazev, modul: t.modul ?? i.modul };
  });
}

/** Stránka z <kurz>/stranky/<nazev>.md (např. tahák); neplatný nebo neexistující název → null. */
export function loadStranka(dir, nazev) {
  const ciste = String(nazev ?? '');
  if (!ciste || /[^\w-]/.test(ciste)) return null;
  const full = path.join(dir, 'stranky', `${ciste}.md`);
  if (!fs.existsSync(full)) return null;
  const { meta, body } = parseFrontmatter(fs.readFileSync(full, 'utf8'), full);
  return { nazev: meta.nazev || ciste, html: doplnRozmery(renderMarkdown(body, loadKurz(dir).bloky.titulky), dir) };
}

/**
 * Osnova bez lokální výbavy: pro statický web a pro klienta ze sítě.
 * `doplnky` (cesty k serveru, port e-shopu) a `web` jsou jen pro lokální verzi. Jediné, co z `doplnky` projde,
 * je seznam tras (`doplnky.trasy`) jako `lokalniTrasy`: klient doplňku se nenačítá, engine u těchto tras ukáže
 * hlášku, že jsou jen v lokální verzi. Kurz bez `doplnky.trasy` klíč `lokalniTrasy` nemá.
 * Klienta kurzu s `doplnky.web` přidá do osnovy až sestavit-web.mjs.
 * `osloveni` patří konkrétnímu čtenáři lokální verze, jinému se neukáže.
 */
export function osnovaBezDoplnku(dir) {
  const { doplnky, web, osloveni, ...kurz } = loadKurz(dir); // eslint-disable-line no-unused-vars
  const lokalniTrasy = Array.isArray(doplnky && doplnky.trasy) ? doplnky.trasy.filter((t) => typeof t === 'string') : [];
  return {
    kurz, moduly: modulyProOsnovu(dir), postup: { lekce: {}, kvizy: {}, poznamky: {} },
    ...(lokalniTrasy.length ? { lokalniTrasy } : {}),
  };
}
