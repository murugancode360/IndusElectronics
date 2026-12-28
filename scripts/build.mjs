import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import CleanCSS from 'clean-css';
import { transformSync } from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function copyDirFiltered(src, dest, excludeExt = new Set()) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const sPath = path.join(src, entry.name);
    const dPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirFiltered(sPath, dPath, excludeExt);
    } else if (!excludeExt.has(path.extname(entry.name).toLowerCase())) {
      fs.copyFileSync(sPath, dPath);
    }
  }
}

function scrubCatalogueData(rawJs) {
  const eqIdx = rawJs.indexOf('=');
  if (eqIdx === -1) throw new Error('Could not parse catalogue-data.js');
  const jsonText = rawJs.slice(eqIdx + 1).trim().replace(/;\s*$/, '');
  const parsed = JSON.parse(jsonText);
  const minimalProducts = (parsed.products || []).map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    permalink: p.permalink || '',
    sku: p.sku || '',
    short_description: p.short_description || '',
    description: p.description || '',
    categories: (p.categories || []).map(c => ({ name: c.name })),
    localImages: (p.localImages || []).map(im => ({ file: im.file, alt: im.alt || '' }))
  }));
  return { rawJson: JSON.stringify({ products: minimalProducts }), minimalProducts };
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

function htmlToCompactText(html) {
  let s = String(html || '').replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_, rowHtml) => {
    const cells = [...rowHtml.matchAll(/<(?:th|td)[^>]*>([\s\S]*?)<\/(?:th|td)>/gi)]
      .map(m => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    return cells.length ? `\n- ${cells.join(': ')}` : '';
  });
  s = s
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/(p|div|h[1-6]|tr|table|ul|ol)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(s)
    .split('\n')
    .map(ln => ln.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function inferModelCode(p) {
  const cleanName = htmlToCompactText(p.name);
  const paren = cleanName.match(/\(([^)]+)\)/);
  if (paren) return paren[1].trim();
  const m = cleanName.match(/\b([A-Za-z0-9]+-[A-Za-z0-9]+)\b/);
  if (m) return m[1];
  const ver = htmlToCompactText(p.description).match(/(?:Model|Version)\s*:\s*([^\n]+)/i);
  return ver ? ver[1].trim() : (p.sku || '');
}

function writeServerCatalogModule(products) {
  const apiDir = path.join(ROOT, 'api');
  fs.mkdirSync(apiDir, { recursive: true });
  const payload = {
    company: {
      name: 'Indus Electronics India (P) Ltd.',
      since: '1982',
      address: 'Plot No: 3, Electronics Industrial Estate, Civil Aerodrome Post, Coimbatore – 641 014, Tamilnadu, India',
      emails: ['info@induselect.com', 'sales@induselect.com'],
      phones: ['+91-422-2628351, 2626020', '+91-9488 594053'],
      website: 'https://induselect.com',
      about: 'Pioneers since 1982 in Production Monitoring, Energy Monitoring & Industrial Automation systems for Spinning Mills, Engineering, and Foundries with in-house Design, R&D, and PCB Assembly.',
      quality: 'ISO Certified company committed to total customer satisfaction via world-class quality products & timely delivery.'
    },
    products: products.map(p => ({
      id: p.id,
      name: htmlToCompactText(p.name).replace(/\s+/g, ' ').trim(),
      slug: p.slug,
      sku: p.sku || '',
      model: inferModelCode(p),
      category: p.categories?.[0]?.name || 'Industrial Instrument',
      short: htmlToCompactText(p.short_description),
      details: htmlToCompactText(p.description)
    }))
  };
  fs.writeFileSync(
    path.join(apiDir, '_catalog.js'),
    `export default ${JSON.stringify(payload, null, 2)};\n`,
    'utf8'
  );

  const backendDataDir = path.join(ROOT, 'backend', 'app', 'data');
  fs.mkdirSync(backendDataDir, { recursive: true });
  fs.writeFileSync(
    path.join(backendDataDir, 'catalog.json'),
    JSON.stringify(payload, null, 2) + '\n',
    'utf8'
  );
}

function shortHash(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
}

console.log('Cleaning dist/ ...');
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'd'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'm'), { recursive: true });

copyDirFiltered(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
copyDirFiltered(path.join(ROOT, 'Images'), path.join(DIST, 'Images'), new Set(['.json']));

// Build minified CSS
const rawCss = fs.readFileSync(path.join(ROOT, 'catalogue.css'), 'utf8');
const minCssResult = new CleanCSS({ level: 1, returnPromise: false }).minify(rawCss);
if (minCssResult.errors?.length) {
  throw new Error(`CSS minify errors: ${minCssResult.errors.join('; ')}`);
}
const cssHash = shortHash(minCssResult.styles);
const cssOutName = `core.${cssHash}.css`;
fs.writeFileSync(path.join(DIST, 'assets', cssOutName), minCssResult.styles, 'utf8');

// Build single scoped, obfuscated JS bundle
const jqRaw = fs.readFileSync(path.join(ROOT, 'vendor', 'jquery.min.js'), 'utf8');
const turnRaw = fs.readFileSync(path.join(ROOT, 'vendor', 'turn.min.js'), 'utf8')
  .replace(/if\s*\(\s*typeof\s+window\s*!==\s*['"]undefined['"]\s*\)\s*\{\s*window\._turnJsVersion\s*=\s*4\s*;\s*\}/g, '')
  .replace(/\}\)\s*\(\s*jQuery\s*\)\s*;?\s*$/, '})(q);');

const { rawJson: scrubbedJson, minimalProducts } = scrubCatalogueData(fs.readFileSync(path.join(ROOT, 'catalogue-data.js'), 'utf8'));
writeServerCatalogModule(minimalProducts);

const appRaw = fs.readFileSync(path.join(ROOT, 'catalogue.js'), 'utf8')
  .replace(/const\s+\$\s*=\s*window\.jQuery\s*;/, 'const $ = _jq;')
  .replace(/window\.jQuery\.fn\.turn/g, '_jq.fn.turn')
  .replace(/window\.jQuery/g, '_jq')
  .replace(/window\.INDUS_CATALOGUE/g, '_data')
  .replace(/aria-label="FlipiBook Turn\.js product catalogue"/g, 'aria-label="Indus Electronics Product Catalogue"')
  .replace(/FlipiBook Turn\.js 4\.1\.0/g, 'Interactive Page Engine')
  .replace(/FlipiBook Smooth Curl/g, 'Smooth Curl')
  .replace(/Turn\.js/g, 'Reader')
  .replace(/FlipiBook/g, 'Indus');

const demoGuard = `
document.addEventListener('contextmenu', e => {
  if (!e.target || !e.target.closest || !e.target.closest('a[href],input,textarea')) e.preventDefault();
});
document.addEventListener('dragstart', e => {
  if (e.target && e.target.tagName === 'IMG') e.preventDefault();
});
document.addEventListener('keydown', e => {
  const k = String(e.key || '').toUpperCase();
  if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C', 'K'].includes(k)) || ((e.ctrlKey || e.metaKey) && ['U', 'S'].includes(k))) {
    e.preventDefault();
  }
});
`;

const fullWrapped = `(() => {
  ${jqRaw}
  const _jq = window.jQuery.noConflict(true);
  try { delete window.jQuery; delete window.$; } catch (_) {}
  ${turnRaw.replace(/\}\)\(\s*q\s*\)\s*;?\s*$/, '})(_jq);')}
  ${demoGuard}
  const _data = ${scrubbedJson};
  ${appRaw}
})();`;

const fullMin = transformSync(fullWrapped, {
  minify: true,
  legalComments: 'none',
  charset: 'utf8',
  target: 'es2020'
}).code;

const combinedBundle = JavaScriptObfuscator.obfuscate(fullMin, {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: true,
  identifierNamesGenerator: 'hexadecimal',
  log: false,
  numbersToExpressions: false,
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayCallsTransformThreshold: 0.85,
  stringArrayEncoding: ['rc4'],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayWrappersCount: 2,
  stringArrayWrappersChainedCalls: true,
  stringArrayThreshold: 1,
  unicodeEscapeSequence: false
}).getObfuscatedCode();
const jsHash = shortHash(combinedBundle);
const jsOutName = `core.${jsHash}.js`;
fs.writeFileSync(path.join(DIST, 'assets', jsOutName), combinedBundle, 'utf8');

// Minified entry HTMLs
const inlineGuardMin = transformSync(demoGuard, { minify: true, legalComments: 'none', target: 'es2020' }).code.trim();

const rootScript = transformSync(`
(() => {
  ${demoGuard}
  const host = document.getElementById('catalogue-host');
  let mode = '';
  function loadCatalogue() {
    const nextMode = window.innerWidth < 1100 ? 'mobile' : 'desktop';
    if (nextMode === mode) return;
    mode = nextMode;
    const frame = document.createElement('iframe');
    frame.title = 'Indus Electronics product catalogue';
    frame.src = (mode === 'mobile' ? 'm/' : 'd/') + window.location.search + window.location.hash;
    host.replaceChildren(frame);
  }
  loadCatalogue();
  window.addEventListener('resize', loadCatalogue);
})();
`, { minify: true, legalComments: 'none', target: 'es2020' }).code.trim();

const rootHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#173b59"><title>Product Catalogue | Indus Electronics India (P) Ltd.</title><link rel="icon" type="image/png" href="assets/indus-icon.png"><style>html,body,#catalogue-host{width:100%;height:100%;margin:0}body{overflow:hidden}iframe{display:block;width:100%;height:100%;border:0}</style></head><body><div id="catalogue-host"></div><script>${rootScript}</script></body></html>`;

const makeViewerHtml = bodyCls => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#173b59"><meta name="description" content="Product catalogue of Indus Electronics India (P) Ltd."><title>Product Catalogue | Indus Electronics India (P) Ltd.</title><link rel="icon" type="image/png" href="../assets/indus-icon.png"><link rel="stylesheet" href="../assets/${cssOutName}"></head><body${bodyCls ? ` class="${bodyCls}"` : ''}><main class="catalogue" id="catalogue" aria-live="polite"><div class="loading">Loading product catalogue…</div></main><script>${inlineGuardMin}</script><script src="../assets/${jsOutName}"></script></body></html>`;

fs.writeFileSync(path.join(DIST, 'index.html'), rootHtml, 'utf8');
fs.writeFileSync(path.join(DIST, 'd', 'index.html'), makeViewerHtml(''), 'utf8');
fs.writeFileSync(path.join(DIST, 'm', 'index.html'), makeViewerHtml('mobile-catalogue'), 'utf8');

console.log(`Built dist/ cleanly:\n  CSS: assets/${cssOutName} (${(minCssResult.styles.length / 1024).toFixed(1)} KB)\n  JS:  assets/${jsOutName} (${(combinedBundle.length / 1024).toFixed(1)} KB)`);
