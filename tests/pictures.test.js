const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { foldParts, expandPictures, readPicturePage, wordsOnShow, imageSize } = require('../lib/pictures.js');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PICTURES = path.join(ROOT, 'pictures');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const told = () => walk(PICTURES).filter(f => f.endsWith('.html')).map(f => path.relative(PICTURES, f).replace(/\.html$/, ''));
const page = at => fs.readFileSync(path.join(DIST, at, 'index.html'), 'utf-8');
const plain = html => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

test.before(() => execSync('node build.js', { cwd: ROOT, stdio: 'pipe' }));

const SAMPLE = '<p>Opening words.</p>\n<hr>\n<h2 id="one">One</h2>\n<p>First.</p>\n<hr>\n<h2 id="two">Two</h2>\n<p>Second.</p>\n';

test('the full text is cut at its headings and nothing in it is lost', () => {
  const out = foldParts(SAMPLE, { introduction: 'Why it matters.', one: 'The first.', two: 'The second.' }, 'x');
  assert.equal((out.match(/<details class="part">/g) || []).length, 3);
  for (const s of ['Opening words.', '<h2 id="one">One</h2>', 'First.', '<h2 id="two">Two</h2>', 'Second.', 'The second.']) assert.ok(out.includes(s), s);
});

test('a part without its one line, or a line without a part, stops the build', () => {
  assert.throws(() => foldParts(SAMPLE, { introduction: 'a', one: 'b' }, 'some/page'), /some\/page.*two/s);
  assert.throws(() => foldParts(SAMPLE, { introduction: 'a', one: 'b', two: 'c', three: 'd' }, 'some/page'), /some\/page.*three/s);
  assert.throws(() => foldParts(SAMPLE, { one: 'b', two: 'c' }, 'some/page'), /introduction/);
  assert.throws(() => foldParts('<p>Before.</p><h2 id="introduction">Introduction</h2><p>x</p>', { introduction: 'a' }, 'some/page'), /Introduction/);
});

test('a picture without a description or without a file stops the build', () => {
  const dir = path.join(ROOT, 'static', 'aqueduct');
  assert.match(expandPictures('[[pic hero | A bridge.]]', { dir, url: '/x' }), /<img src="\/x\/hero\.webp" alt="A bridge\." width="\d+" height="\d+" loading="lazy">/);
  assert.doesNotMatch(expandPictures('[[pic hero | A bridge. | first]]', { dir, url: '/x' }), /lazy/);
  assert.throws(() => expandPictures('[[pic hero | ]]', { dir, url: '/x' }), /description/);
  assert.throws(() => expandPictures('[[pic nothing-here | A bridge.]]', { dir, url: '/x' }), /nothing-here/);
  assert.throws(() => expandPictures('[[picture hero | A bridge.]]', { dir, url: '/x' }), /picture hero/);
});

test('dots and streams draw exactly the number they are given', () => {
  const dots = expandPictures('[[dots 39 | 39 of 100 dots filled]]', { dir: '', url: '' });
  assert.equal((dots.match(/<circle/g) || []).length, 100);
  assert.equal((dots.match(/class="off"/g) || []).length, 61);
  assert.ok(dots.includes('aria-label="39 of 100 dots filled"'));
  const streams = expandPictures('[[streams 40 3 | 3 of 40 lines arrive]]', { dir: '', url: '' });
  assert.equal((streams.match(/<path class="s/g) || []).length, 40);
  assert.equal((streams.match(/<path class="s through"/g) || []).length, 3);
  for (const [all, through] of [[1, 1], [3, 3], [43, 3], [7, 5]]) assert.equal((expandPictures(`[[streams ${all} ${through} | x]]`, { dir: '', url: '' }).match(/through/g) || []).length, through, `${through} of ${all}`);
  for (const bad of ['[[dots 101 | x]]', '[[dots 5 | ]]', '[[streams 3 40 | x]]']) assert.throws(() => expandPictures(bad, { dir: '', url: '' }), undefined, bad);
});

test('every page told in pictures belongs to a real page, and says it in few words', () => {
  assert.ok(told().length >= 4, 'no pages told in pictures');
  for (const at of told()) {
    assert.ok(fs.existsSync(path.join(ROOT, 'content', `${at}.md`)), `${at} has no text`);
    const { html, lede } = readPicturePage(at), words = wordsOnShow(`${lede} ${html}`);
    assert.ok(words >= 120 && words <= 330, `${at} shows ${words} words before the full text`);
    assert.doesNotMatch(readPicturePage(at).source, /\u2014|\u2013|&[mn]dash;/, `${at} has a long dash`);
  }
});

test('the whole text of the page is still on it', () => {
  for (const at of told()) {
    const tight = t => t.replace(/\s+/g, ''), h = page(at), folded = h.slice(h.indexOf('<details class="part">'), h.lastIndexOf('</details>')), seen = tight(plain(folded)), raw = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8').replace(/^---[\s\S]*?\n---\n/, '').replace(/^#\s.*$/m, ''), md = raw.replace(/```mermaid[\s\S]*?```/g, '').replace(/^```\w*$/gm, '');
    assert.equal((folded.match(/<figure class="diagram"/g) || []).length, (raw.match(/^```mermaid/gm) || []).length, `${at}: a diagram is missing`);
    let n = 0;
    for (const line of md.split('\n')) {
      if (/^\s*(:::|---|\|[-:| ]+\|\s*$)/.test(line) || !line.trim()) continue;
      for (const piece of line.replace(/^\s*(#+|[-*]|\d+\.)\s+/, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|__|`/g, '').replace(/(^|\W)\*([^*]+)\*/g, '$1$2').split('|')) {
        const t = piece.replace(/\s+/g, ' ').trim(); if (!t) continue; n++;
        assert.ok(seen.includes(tight(t)), `${at} lost: ${t.slice(0, 90)}`);
      }
    }
    assert.ok(n > 20, at);
  }
});

test('a page told in pictures keeps its summary, reading time, sharing, printing and place in search', () => {
  for (const at of told()) {
    const h = page(at);
    for (const s of ['class="summary-box"', 'class="share-btn"', 'class="print-btn"', 'class="breadcrumb"', 'class="prevnext"', 'min read', 'content="index,follow', 'js/core/folds.js', 'css/pictures.css']) assert.ok(h.includes(s), `${at}: ${s}`);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, `${at}: one title`);
    assert.doesNotMatch(h, /\[\[|\]\]/, `${at}: a drawing was not made`);
    const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], `${at}: an id is used twice`);
    for (const [, to] of h.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(to), `${at}: nothing called ${to}`);
  }
  assert.ok(!page('glossary').includes('css/pictures.css'), 'other pages do not load the picture styles');
});

test('pictures are light, each used, and carry their true size', () => {
  const used = new Set(), dir = path.join(ROOT, 'static', 'pictures');
  for (const at of told()) for (const [, name, w, h] of page(at).matchAll(/static\/pictures\/([\w-]+)\.webp" alt="[^"]{20,}" width="(\d+)" height="(\d+)"/g)) {
    used.add(name); assert.deepEqual([+w, +h], imageSize(path.join(dir, `${name}.webp`)), name);
  }
  for (const f of fs.readdirSync(dir)) {
    assert.ok(used.has(f.replace(/\.webp$/, '')), `${f} is not used by any page, or has no real description`);
    assert.ok(fs.statSync(path.join(dir, f)).size < 260000, `${f} is heavier than 260 KB`);
  }
});

test('every number and every old story on show has its source', () => {
  const sources = page('sources');
  for (const at of told()) {
    const { html, source } = readPicturePage(at), md = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8');
    const [text, list] = md.split(/^## Sources$/m);
    // who said it, in which year, and how many were asked: all three have to be in the page's own source list or text
    const credits = [...html.matchAll(/<small>([^<]*)<\/small>/g)].map(m => m[1].replace(/&amp;/g, '&'));
    for (const credit of credits) {
      const [, who, year, count] = credit.match(/^(?:[^:]+: )?([A-Z][\w& ]+), (20\d\d)(?:, (?:survey|study) of (?:more than )?([\d,]+) .+)?$/) || assert.fail(`${at}: "${credit}" does not say who and when`);
      const line = list.split('\n').find(l => (l.includes(who) || (who === 'BCG' && l.includes('Boston Consulting Group'))) && l.includes(year) && (!count || l.includes(count) || text.includes(count)));
      assert.ok(line, `${at}: "${credit}" is not in the sources of the page`);
    }
    for (const [stat] of html.matchAll(/<section class="in stat[\s\S]*?<\/section>/g)) assert.match(stat, /<small>/, `${at}: a number without its source`);
    if (/\$[\d.]+ (?:trillion|billion)/.test(html)) assert.match(html.match(/<section class="in opening"[\s\S]*?<\/section>/)[0], /<small>/, `${at}: a sum without its source`);
    // the figures themselves come from the text
    const shown = html.replace(/<(svg|small)[\s\S]*?<\/\1>/g, ' ').replace(/<figcaption>[\s\S]*?<\/figcaption>/g, ' ').replace(/<[^>]+>/g, ' ');
    for (const [n] of shown.matchAll(/\$?\d[\d.,]*\d|\d/g)) if (n !== '100') assert.ok(new RegExp(`(^|[^\\d.])${n.replace(/[$.]/g, '\\$&')}(?![\\d]|\\.\\d)`).test(text), `${at}: ${n} is not in the text`);
    for (const [, n] of source.matchAll(/\[\[dots (\d+)/g)) assert.ok(html.includes(`<b>${n} in 100</b>`), `${at}: ${n} dots, but another number beside them`);
    for (const who of ['Frontinus', 'Pliny', 'Vitruvius', 'Nicomedia']) if (html.includes(who)) assert.ok(sources.includes(who), `${at}: ${who} is not on the sources page`);
  }
});
