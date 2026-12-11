// Makes template/app.html, the saved copy of Hands Up that ships inside the template Sheet.
// It is ../app.html with its three fonts built in and nothing loaded from Google Fonts or cdnjs.
// Run from this folder after updating ../app.html:
//   npm i --no-save @fontsource/atkinson-hyperlegible @fontsource/orbitron @fontsource/righteous
//   node build.js
// The fonts are under the SIL Open Font License 1.1.
const fs = require('fs'), path = require('path'), vm = require('vm');
const here = __dirname, mods = path.join(here, 'node_modules', '@fontsource');

const FONTS = [ // [family, package, weight, subsets]
  ['Atkinson Hyperlegible', 'atkinson-hyperlegible', 400, ['latin', 'latin-ext']],
  ['Atkinson Hyperlegible', 'atkinson-hyperlegible', 700, ['latin', 'latin-ext']],
  ['Orbitron', 'orbitron', 500, ['latin']],
  ['Orbitron', 'orbitron', 700, ['latin']],
  ['Righteous', 'righteous', 400, ['latin', 'latin-ext']]
];

function range(pkg, sub, w) { // the unicode-range from fontsource's own CSS for that subset
  const css = fs.readFileSync(path.join(mods, pkg, `${sub}-${w}.css`), 'utf8');
  const m = /unicode-range:\s*([^;]+);/.exec(css); return m ? m[1].trim() : '';
}

let faces = '';
for (const [fam, pkg, w, subs] of FONTS) for (const sub of subs) {
  const file = path.join(mods, pkg, 'files', `${pkg}-${sub}-${w}-normal.woff2`);
  const b64 = fs.readFileSync(file).toString('base64'), ur = range(pkg, sub, w);
  faces += `@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64}) format("woff2")${ur ? ';unicode-range:' + ur : ''}}\n`;
}
const fontBlock = `<style id="hu-fonts">\n/* Atkinson Hyperlegible, Orbitron and Righteous, SIL Open Font License 1.1, built in so nothing loads from Google Fonts */\n${faces}</style>`;

// Use the same clean-up the script uses on newer versions from claytone.ca.
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(here, 'Code.gs'), 'utf8'), ctx);
const src = fs.readFileSync(path.join(here, '..', 'app.html'), 'utf8');
const out = ctx.clean_(src, fontBlock);

if (/fonts\.googleapis|fonts\.gstatic|cdnjs\.cloudflare/.test(out)) throw new Error('An outside address is still in the saved copy');
if (!out.includes('id="hu-fonts"')) throw new Error('Fonts were not built in');
fs.writeFileSync(path.join(here, 'app.html'), out);
console.log('template/app.html: version', ctx.versionOf_(out), '-', Math.round(out.length / 1024), 'KB (fonts', Math.round(fontBlock.length / 1024), 'KB)');
