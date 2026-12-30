/**
 * Ikony Lucide (licence ISC) – sprite jen s ikonami, které učebnice používá.
 * Sdílí ho server (engine/server.mjs) i statické sestavení (engine/sestavit-web.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';

export const IKONY = ['compass', 'link', 'triangle-alert', 'lightbulb', 'mouse-pointer-click', 'bug', 'list-checks',
  'microscope', 'users', 'house', 'book-open', 'keyboard', 'sun', 'moon', 'target', 'library', 'history',
  'circle-help', 'notebook-pen', 'check', 'clock', 'copy', 'search',
  'arrow-right', 'arrow-left', 'menu', 'x', 'circle-check', 'circle-x', 'flag', 'graduation-cap', 'circle',
  'circle-dot', 'diamond', 'rotate-ccw', 'external-link', 'info',
  'zoom-in', 'zoom-out', 'maximize-2', 'scan', 'cpu', 'memory-stick', 'hard-drive', 'network', 'globe',
  'server', 'database', 'cloud', 'shield-check', 'lock', 'terminal', 'git-branch', 'brain-circuit', 'map', 'play',
  'sparkles', 'flask-conical', 'layout-grid', 'plus', 'pause', 'square',
  'ruler', 'sliders-horizontal', 'tag', 'map-pin',
  'file-code', 'shield-alert',
  'key-round', 'trophy', 'lock-open', 'eye', 'crosshair', 'folder-open', 'message-square-warning', 'party-popper',
  // Portfolio (web/)
  'layers', 'arrow-up', 'arrow-down', 'chevron-down',
  // Přehled kurzu a stránka modulu
  'chevron-right',
  // Řazení řádků kódu (kurz Programování)
  'grip-vertical'];

export function sestavSprite(dir, ikony = IKONY) {
  const symboly = ikony.map((n) => {
    const svg = fs.readFileSync(path.join(dir, `${n}.svg`), 'utf8');
    const vnitrek = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
    return `<symbol id="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${vnitrek}</symbol>`;
  });
  // Licence musí jít s ikonami (ISC i MIT). V komentáři být nemůže, obsahuje „---“.
  const licence = fs.readFileSync(path.join(dir, '..', 'LICENSE'), 'utf8').trim();
  return `<svg xmlns="http://www.w3.org/2000/svg"><!-- Lucide icons, ISC License, https://lucide.dev --><metadata><![CDATA[${licence}]]></metadata>${symboly.join('')}</svg>`;
}
