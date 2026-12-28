/**
 * Generovani SVG produktovych obrazku
 * Spusteni: node eshop/generate-images.js
 */
const fs = require('fs');
const path = require('path');

const outputDir = path.join(__dirname, 'public', 'images', 'products');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const products = [
  {
    filename: 'playwright-handbook.jpg',
    title: 'Playwright',
    subtitle: 'Handbook',
    icon: 'M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm1 2v16h11V4H7zm2 2h7v2H9V6zm0 4h7v2H9v-2zm0 4h4v2H9v-2z',
    bg: '#1a5276',
    accent: '#2ecc71'
  },
  {
    filename: 'typescript-masterclass.jpg',
    title: 'TypeScript',
    subtitle: 'Masterclass',
    icon: 'M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm1 2v16h11V4H7zm2 2h7v2H9V6zm0 4h7v2H9v-2zm0 4h4v2H9v-2z',
    bg: '#2c3e50',
    accent: '#3498db'
  },
  {
    filename: 'testing-laptop.jpg',
    title: 'Testing',
    subtitle: 'Laptop',
    icon: 'M3 6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V6zm2 0v8h14V6H5zm-1 12h16v2H4v-2z',
    bg: '#34495e',
    accent: '#e74c3c'
  },
  {
    filename: 'mechanical-keyboard.jpg',
    title: 'Mechanicka',
    subtitle: 'Klavesnice',
    icon: 'M2 7a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7zm3 1v2h2V8H5zm4 0v2h2V8H9zm4 0v2h2V8h-2zm4 0v2h2V8h-2zM5 12v2h2v-2H5zm4 0v2h6v-2H9zm8 0v2h2v-2h-2z',
    bg: '#1a1a2e',
    accent: '#e94560'
  },
  {
    filename: 'qa-tshirt.jpg',
    title: 'QA',
    subtitle: 'T-Shirt',
    icon: 'M12 2L8 6H4v4l-2 2 2 2v4h4l4 4 4-4h4v-4l2-2-2-2V6h-4l-4-4zm0 4a6 6 0 110 12 6 6 0 010-12z',
    bg: '#16a085',
    accent: '#f1c40f'
  },
  {
    filename: 'bug-mug.jpg',
    title: 'Bug',
    subtitle: 'Mug',
    icon: 'M5 8h14v6a4 4 0 01-4 4H9a4 4 0 01-4-4V8zm16 1v4a2 2 0 01-2 2h-1v-6h1a2 2 0 012 0zM8 4h8v4H8V4z',
    bg: '#8e44ad',
    accent: '#f39c12'
  },
  {
    filename: 'testing-poster.jpg',
    title: 'Testing',
    subtitle: 'Poster',
    icon: 'M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1zm1 2v14h14V5H5zm2 2h10v3H7V7zm0 5h10v2H7v-2zm0 4h6v2H7v-2z',
    bg: '#c0392b',
    accent: '#ecf0f1'
  },
  {
    filename: 'usbc-hub.jpg',
    title: 'USB-C',
    subtitle: 'Hub',
    icon: 'M4 7h16a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2zm2 3a1 1 0 100 2 1 1 0 000-2zm4 0a1 1 0 100 2 1 1 0 000-2zm4 0a1 1 0 100 2 1 1 0 000-2zm4 0a1 1 0 100 2 1 1 0 000-2z',
    bg: '#2d3436',
    accent: '#00cec9'
  }
];

products.forEach(product => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${product.bg};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${darken(product.bg)};stop-opacity:1" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:${product.accent};stop-opacity:0.3" />
      <stop offset="100%" style="stop-color:${product.accent};stop-opacity:0" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg)" rx="8"/>
  <rect x="0" y="0" width="400" height="300" fill="url(#accent)" rx="8"/>
  <circle cx="320" cy="80" r="120" fill="${product.accent}" opacity="0.08"/>
  <circle cx="80" cy="250" r="80" fill="${product.accent}" opacity="0.05"/>
  <g transform="translate(175, 70) scale(2.5)" fill="${product.accent}" opacity="0.9">
    <path d="${product.icon}"/>
  </g>
  <text x="200" y="210" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${product.title}</text>
  <text x="200" y="245" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="400" fill="${product.accent}">${product.subtitle}</text>
  <rect x="150" y="268" width="100" height="3" rx="1.5" fill="${product.accent}" opacity="0.5"/>
</svg>`;

  // Ukladame jako SVG, ale s .jpg priponou server bude servovat
  // Pro jednoduchost: ulozime jako SVG soubor
  const svgFilename = product.filename.replace('.jpg', '.svg');
  fs.writeFileSync(path.join(outputDir, svgFilename), svg);
  console.log(`Vygenerovan: ${svgFilename}`);
});

function darken(hex) {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - 30);
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - 30);
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - 30);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

console.log('\nVsechny produktove obrazky vygenerovany!');
