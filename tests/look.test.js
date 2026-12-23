const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { DISCIPLINES, PLACES } = require('../build.js');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); }
const rel = f => path.relative(DIST, f);
const read = f => fs.readFileSync(f, 'utf-8');

test.before(() => execSync('node build.js', { cwd: ROOT, stdio: 'pipe' }));

test('fonts come from this site, and every file a stylesheet asks for exists', () => {
  const bad = [];
  for (const f of walk(DIST).filter(x => /\.(html|css)$/.test(x))) {
    if (/fonts\.(googleapis|gstatic)\.com/.test(read(f))) bad.push(`${rel(f)} asks an outside font server`);
    if (!f.endsWith('.css')) continue;
    for (const m of read(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      if (/^data:/.test(m[1])) continue;
      if (!fs.existsSync(path.resolve(path.dirname(f), m[1]))) bad.push(`${rel(f)} -> ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('the email address is not in any published file', () => {
  const bad = walk(DIST).filter(f => /\.(html|json|txt|xml|js|css|svg|md)$/.test(f)).filter(f => /sunil(@|%40|&#64;)/i.test(read(f)));
  assert.deepEqual(bad.map(rel), []);
});

test('each discipline has a place on the aqueduct, with its own picture, description and caption', () => {
  const seen = new Set();
  for (const d of DISCIPLINES) {
    const place = PLACES[d.key];
    assert.ok(place && place.alt && place.caption, `${d.key} has no place`);
    const picture = path.join(DIST, 'static', 'aqueduct', `${d.key}.webp`);
    assert.ok(fs.existsSync(picture), `${d.key} has no picture`);
    seen.add(fs.readFileSync(picture).toString('base64'));
    const hub = read(path.join(DIST, d.key, 'index.html'));
    const cover = read(path.join(DIST, 'index.html'));
    for (const [name, page] of [['its hub', hub], ['the cover', cover]]) {
      assert.ok(page.includes(`static/aqueduct/${d.key}.webp`), `${d.key}: picture missing on ${name}`);
      assert.ok(page.includes(place.caption), `${d.key}: caption missing on ${name}`);
      assert.ok(page.includes(`alt="${place.alt}"`), `${d.key}: description missing on ${name}`);
    }
  }
  assert.equal(seen.size, 7, 'two disciplines share a picture');
});

test('the old paper colours and fonts are gone from everything that is published', () => {
  const old = /#(fbf9f4|16130e|7a5c1e|6a6357|7d766a|ece6d8|f5f1e8|d9d2c3|c8b48c|0b0a08|f0ece4)\b|Fraunces|IBM ?Plex/i;
  const files = walk(DIST).filter(f => /\.(html|css|js|svg)$/.test(f) && !f.includes(`${path.sep}vendor${path.sep}`))
    .filter(f => !/logo(-gold|-light)?\.svg$/.test(f)); // the author's logo files, not used by any page
  assert.deepEqual(files.filter(f => old.test(read(f))).map(rel), []);
  assert.ok(!old.test(read(path.join(ROOT, 'scripts', 'prerender-mermaid.js'))), 'new diagrams would come out in the old colours');
});

test('the layers of the capability stack are a list without holes', () => {
  // a stray comma leaves an empty entry, and the chart then fails before it is drawn
  const src = read(path.join(ROOT, 'js', 'pages', 'capability-stack.js'));
  const list = src.match(/const LAYERS = (\[[\s\S]*?\n\s*\]);/);
  assert.ok(list, 'layers list not found');
  const layers = new Function(`return ${list[1]}`)();
  assert.ok(layers.length >= 6);
  for (let i = 0; i < layers.length; i++) assert.ok(layers[i] && layers[i].num, `layer ${i} is empty`);
});

test('every page has a sharing picture of the right size, and it is not the plain fallback', async () => {
  const sharp = require('sharp');
  const fallback = fs.readFileSync(path.join(DIST, 'og', 'default.png'));
  const pages = walk(DIST).filter(f => f.endsWith('index.html') && !read(f).includes('http-equiv="refresh"'));
  assert.ok(pages.length > 50);
  for (const f of pages) {
    const m = read(f).match(/property="og:image" content="https:\/\/sunilprakash\.com\/enterprise-ai\/(og\/[^"]+)"/);
    assert.ok(m, `no sharing picture named on ${rel(f)}`);
    const file = path.join(DIST, m[1]);
    const { width, height } = await sharp(file).metadata();
    assert.deepEqual([width, height], [1200, 630], m[1]);
    assert.ok(fs.statSync(file).size < 400000, `${m[1]} is heavier than 400 KB`);
    if (rel(f) !== 'index.html') assert.ok(!fs.readFileSync(file).equals(fallback), `${m[1]} is the fallback`);
  }
});

test('the numbers told about the aqueduct are listed with their sources', () => {
  const sources = read(path.join(DIST, 'sources', 'index.html'));
  for (const needle of ['pontdugard.fr', 'wikipedia.org/wiki/Pont_du_Gard', 'Castellum_divisorium']) assert.ok(sources.includes(needle), needle);
});

test('every diagram is sized by its letters: readable on a phone, never oversized', () => {
  let seen = 0;
  for (const page of walk(DIST).filter(f => f.endsWith('.html'))) {
    for (const [, tag] of read(page).matchAll(/<figure class="diagram"[^>]*>\s*(<svg[^>]*>)/g)) {
      const wide = +tag.match(/viewBox="\S+ \S+ (\S+)/)[1], letter = +(tag.match(/data-letter="([\d.]+)"/) || [])[1];
      const min = +(tag.match(/min-width:(\d+)px/) || [])[1], max = +(tag.match(/max-width:(\d+)px/) || [])[1];
      const at = rel(page);
      assert.ok(letter > 0, `${at}: a diagram has no recorded letter size`);
      assert.ok(letter * min / wide >= 12, `${at}: letters can shrink to ${(letter * min / wide).toFixed(1)}px`);
      assert.ok(letter * max / wide <= 18, `${at}: letters can grow to ${(letter * max / wide).toFixed(1)}px`);
      seen++;
    }
  }
  assert.ok(seen >= 30, `only ${seen} diagrams found`);
});

test('no colour of the old looks is left in the code that draws', () => {
  const old = /43, ?91, ?169|#2b5ba9|139, ?90, ?43|#9b4a3f/i;
  for (const f of walk(DIST).filter(f => /\.(js|css|html|svg)$/.test(f) && !/vendor|\.min\./.test(f))) assert.ok(!old.test(read(f)), rel(f));
});

test('no timeline carries a "today" line, which would only be right on the day it was drawn', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'static', 'diagrams'))) {
    const svg = read(path.join(ROOT, 'static', 'diagrams', f));
    if (/class="today"/.test(svg)) assert.match(svg, /\.today\{display:none/, f);
  }
});

test('no page uses an id twice, and every arrow finds its arrowhead', () => {
  let arrows = 0;
  for (const f of walk(DIST).filter(x => x.endsWith('.html'))) {
    const h = read(f), ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual([...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))], [], rel(f));
    for (const [, id] of h.matchAll(/marker-(?:end|start)="url\(#([^)"']+)\)/g)) { arrows++; assert.ok(new RegExp(`<marker[^>]*\\sid="${id}"`).test(h), `${rel(f)}: no arrowhead called ${id}`); }
  }
  assert.ok(arrows > 150, `only ${arrows} arrows found`);
});
