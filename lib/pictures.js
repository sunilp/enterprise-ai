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
 *   [[dots 39]]                           100 dots, 39 of them filled
 *   [[streams 40 3 | description]]        40 lines, 3 of them arrive
 *   [[bars % | Data = 20 | Risk = 5]]     one bar for each line, to one scale. "bars % 50" sets the scale,
 *                                         "= 6-12" draws a range, and long ones are said in years
 *   [[piers | Data = 40 | Talent = 20]]   piers that should reach the channel at 100
 *   [[score | 4-8 = Not ready: Fix it]]   the bands of a score, as wide as they are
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

function dots([n]) {
  if (!/^\d+$/.test(n) || +n > 100) throw new Error(`dots: ${n} is not a whole number up to 100`);
  const all = Array.from({ length: 100 }, (_, i) => `<circle cx="${10 + Math.floor(i / 4) * 20}" cy="${12.5 + (i % 4) * 25}" r="7.5"${i < n ? '' : ' class="off"'}/>`);
  return `<svg class="dots" viewBox="0 0 500 100" role="img" aria-label="100 dots, ${n} of them filled">${all.join('')}</svg>`;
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

// "Label = value" for each part. These three are lists with real text, so they need no description.
function lines(kind, rest, read) {
  if (!rest.length || rest.some(r => !r)) throw new Error(`${kind}: nothing to draw`);
  return rest.map(r => {
    const m = r.split(' = '), value = m.length === 2 && read(m[0], m[1]);
    if (!value) throw new Error(`${kind}: cannot read "${r}"`);
    return value;
  });
}

function bars([unit = '%', top, ...more], rest) {
  if (more.length || (top !== undefined && !(+top > 0))) throw new Error(`bars: cannot read "${[unit, top, ...more].join(' ')}"`);
  const list = lines('bars', rest, (label, v) => {
    const m = v.match(/^(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?$/), years = m && unit === 'months' && m[2] && +m[1] >= 24 && m[1] % 12 === 0 && m[2] % 12 === 0;
    if (!m) return null;
    const range = m[2] ? `${m[1]} to ${m[2]}` : m[1];
    return { label, from: +m[1], to: +(m[2] || m[1]), say: unit === '%' ? `${range}%` : years ? `${m[1] / 12} to ${m[2] / 12} years` : `${range} ${unit}` };
  });
  const max = +top || Math.max(...list.map(x => x.to)), at = n => +(n * 100 / max).toFixed(2);
  if (!(max > 0) || list.some(x => x.to > max || x.from > x.to)) throw new Error(`bars: a value does not fit a scale of ${max}`);
  return `<ul class="bars">${list.map(x => `<li><span>${esc(x.label)}</span><i style="--from:${at(x.from)};--to:${at(x.to)}"></i><b>${esc(x.say)}</b></li>`).join('')}</ul>`;
}

function piers(args, rest) {
  if (args.length) throw new Error(`piers: cannot read "${args.join(' ')}"`);
  const list = lines('piers', rest, (label, v) => (/^[1-9]\d*$/.test(v) && +v <= 100 ? { label, v } : null));
  return `<ol class="piers">${list.map(x => `<li style="--h:${x.v}"><b>${x.v}%</b><i></i><span>${esc(x.label)}</span></li>`).join('')}</ol>`;
}

function score(args, rest) {
  if (args.length) throw new Error(`score: cannot read "${args.join(' ')}"`);
  const list = lines('score', rest, (band, v) => {
    const b = band.match(/^(\d+)-(\d+)$/), [, name, say] = v.match(/^([^:]+): (.+)$/) || [];
    return b && say && +b[2] > +b[1] ? { from: +b[1], to: +b[2], name, say } : null;
  });
  if (list.some((x, i) => i && x.from !== list[i - 1].to + 1)) throw new Error('score: each band starts where the one before it ends');
  return `<ol class="score" style="grid-template-columns:${list.map(x => `${x.to - x.from + 1}fr`).join(' ')}">${list.map(x => `<li><b>${x.from} to ${x.to}</b><strong>${esc(x.name)}</strong><span>${esc(x.say)}</span></li>`).join('')}</ol>`;
}

const DRAW = { pic, streams }, LISTS = { dots, bars, piers, score }; // the second kind needs no description: it is text, or writes its own

function expandPictures(html, where) {
  return html.replace(/\[\[([\s\S]*?)\]\]/g, (all, inside) => {
    const [call, ...rest] = inside.split('|').map(s => s.trim());
    const [kind, ...args] = call.split(/\s+/);
    if (Object.hasOwn(LISTS, kind)) return LISTS[kind](args, rest);
    if (!Object.hasOwn(DRAW, kind)) throw new Error(`Unknown drawing "${call}" (expected ${Object.keys({ ...DRAW, ...LISTS }).join(', ')})`);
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
  // a link to another page of the site is written from its root, like href="/proof/decision-artifacts/"
  const html = expandPictures(m[2].trim(), { dir: IMAGES, url: `${basePath}/static/pictures` }).replace(/href="\/(?!\/)/g, `href="${basePath}/`);
  return { source, lede: meta.lede, folds: meta.folds, html };
}

module.exports = { foldParts, expandPictures, readPicturePage, wordsOnShow, imageSize };
