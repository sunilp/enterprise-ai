/**
 * pictures.js - pages told in pictures first, with the full text folded underneath.
 *
 * A page is told this way when pictures/<its path>.html exists. The markdown in
 * content/ stays the whole text and is not touched. The file has two parts:
 *
 *   lede:   one or two sentences under the title
 *   folds:  one line for each second-level heading of the text, by its id
 *           ("introduction" for what comes before the first heading)
 *
 * and below that the HTML of the pictures, where these are drawn by the build:
 *
 *   [[pic name | description]]            static/pictures/name.webp ("| first" when it opens the page)
 *   [[dots 39 | description]]             100 dots, 39 of them filled
 *   [[streams 40 3 | description]]        40 lines, 3 of them arrive
 */

const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const ROOT = path.join(__dirname, '..');
const PAGES = path.join(ROOT, 'pictures');
const IMAGES = path.join(ROOT, 'static', 'pictures');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function imageSize(file) {
  const b = fs.readFileSync(file);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${file}: not a webp picture this build can read`);
}

function pic([name], [alt, first], { dir, url }) {
  const file = path.join(dir, `${name}.webp`);
  if (!fs.existsSync(file)) throw new Error(`Picture "${name}" not found at ${file}`);
  const [w, h] = imageSize(file);
  return `<img src="${url}/${name}.webp" alt="${esc(alt)}" width="${w}" height="${h}"${first === 'first' ? '' : ' loading="lazy"'}>`;
}

function dots([n], [alt]) {
  if (!(n >= 0 && n <= 100)) throw new Error(`dots: ${n} is not between 0 and 100`);
  const all = Array.from({ length: 100 }, (_, i) => `<circle cx="${10 + Math.floor(i / 4) * 20}" cy="${12.5 + (i % 4) * 25}" r="7.5"${i < n ? '' : ' class="off"'}/>`);
  return `<svg class="dots" viewBox="0 0 500 100" role="img" aria-label="${esc(alt)}">${all.join('')}</svg>`;
}

function streams([total, through], [alt]) {
  total = +total; through = +through;
  if (!(total > 0 && through >= 0 && through <= total)) throw new Error(`streams: ${through} of ${total} cannot arrive`);
  const arrives = new Set(Array.from({ length: through }, (_, k) => Math.floor((k + 0.5) * total / through)));
  const lines = Array.from({ length: total }, (_, i) => {
    const y = 6 + i * 9;
    if (arrives.has(i)) return `<path class="s through" d="M0 ${y}H1000"/>`;
    const stop = 150 + (i * 197 + 61) % 430;
    return `<path class="s" d="M0 ${y}H${stop}"/>`;
  });
  return `<svg class="streams" viewBox="0 0 1000 ${total * 9 + 3}" preserveAspectRatio="none" role="img" aria-label="${esc(alt)}">${lines.join('')}</svg>`;
}

const DRAW = { pic, dots, streams };

function expandPictures(html, where) {
  return html.replace(/\[\[([\s\S]*?)\]\]/g, (all, inside) => {
    const [call, ...rest] = inside.split('|').map(s => s.trim());
    const [kind, ...args] = call.split(/\s+/);
    if (!DRAW[kind]) throw new Error(`Unknown drawing "${call}" (expected ${Object.keys(DRAW).join(', ')})`);
    if (!rest[0]) throw new Error(`"${call}" has no description for people who cannot see it`);
    return DRAW[kind](args, rest, where);
  });
}

// Cut the rendered text at its second-level headings. Each part is folded under its
// heading and one line that says what is in it.
function foldParts(html, folds, at) {
  const cuts = html.split(/(?=<h2 id=")/);
  const parts = [];
  const intro = /^<h2 id="/.test(cuts[0]) ? '' : cuts.shift();
  const clean = s => s.replace(/<hr>\s*$/, '').trim();
  if (clean(intro)) parts.push({ id: 'introduction', heading: '<h2 id="introduction">Introduction</h2>', body: clean(intro) });
  for (const cut of cuts) {
    const [heading, id] = cut.match(/^<h2 id="([^"]+)">[\s\S]*?<\/h2>/);
    parts.push({ id, heading, body: clean(cut.slice(heading.length)) });
  }
  const ids = parts.map(p => p.id);
  if (new Set(ids).size !== ids.length) throw new Error(`${at}: "Introduction" is the name of what comes before the first heading, so no heading can have it too`);
  const missing = ids.filter(id => !folds[id]);
  const extra = Object.keys(folds).filter(id => !ids.includes(id));
  if (missing.length || extra.length) throw new Error(`${at}: folds without a line: ${missing.join(', ') || 'none'}; lines without a part: ${extra.join(', ') || 'none'}`);
  return parts.map(p => `<details class="part"><summary>${p.heading}<span>${esc(folds[p.id])}</span></summary><div>${p.body}</div></details>`).join('\n');
}

function wordsOnShow(html) {
  const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ');
  return (text.match(/[A-Za-z0-9$][\w'’.,%-]*/g) || []).length;
}

// The pictures of one page, or null when the page is told in text.
function readPicturePage(outputPath, basePath = '') {
  const file = path.join(PAGES, `${outputPath}.html`);
  if (!outputPath || !fs.existsSync(file)) return null;
  const source = fs.readFileSync(file, 'utf-8');
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const meta = m && YAML.parse(m[1]);
  if (!meta || !meta.lede || !meta.folds) throw new Error(`pictures/${outputPath}.html needs a lede and folds at the top`);
  const html = expandPictures(m[2].trim(), { dir: IMAGES, url: `${basePath}/static/pictures` });
  return { source, lede: meta.lede, folds: meta.folds, html };
}

module.exports = { foldParts, expandPictures, readPicturePage, wordsOnShow, imageSize };
