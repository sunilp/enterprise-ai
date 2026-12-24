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
  const dots = expandPictures('[[dots 39]]', { dir: '', url: '' });
  assert.equal((dots.match(/<circle/g) || []).length, 100);
  assert.equal((dots.match(/class="off"/g) || []).length, 61);
  assert.ok(dots.includes('aria-label="100 dots, 39 of them filled"'));
  const streams = expandPictures('[[streams 40 3 | 3 of 40 lines arrive]]', { dir: '', url: '' });
  assert.equal((streams.match(/<path class="s/g) || []).length, 40);
  assert.equal((streams.match(/<path class="s through"/g) || []).length, 3);
  for (const [all, through] of [[1, 1], [3, 3], [43, 3], [7, 5]]) assert.equal((expandPictures(`[[streams ${all} ${through} | x]]`, { dir: '', url: '' }).match(/through/g) || []).length, through, `${through} of ${all}`);
  for (const bad of ['[[dots 101]]', '[[dots ]]', '[[streams 40 3 | ]]', '[[streams 3 40 | x]]']) assert.throws(() => expandPictures(bad, { dir: '', url: '' }), undefined, bad);
});

test('bars, piers and scales are drawn to the numbers written on them, and stay real text', () => {
  const draw = x => expandPictures(x, { dir: '', url: '' });
  const bars = draw('[[bars months | The project you planned = 3 | The repair it became = 6-12 ]]');
  assert.match(bars, /<ul class="bars"><li><span>The project you planned<\/span><i style="--from:25;--to:25"><\/i><b>3 months<\/b><\/li>/);
  assert.match(bars, /<i style="--from:50;--to:100"><\/i><b>6 to 12 months<\/b>/);
  assert.match(draw('[[bars % 50 | Data = 20 ]]'), /--to:40"><\/i><b>20%<\/b>/, 'a scale can be given, so that two lists compare');
  assert.match(draw('[[bars months | Normal = 7-12 | AI = 24-48 ]]'), /--from:50;--to:100"><\/i><b>2 to 4 years<\/b>/);
  const piers = draw('[[piers | Strategy = 42 | Talent = 20 ]]');
  assert.match(piers, /<ol class="piers"><li style="--h:42"><b>42%<\/b><i><\/i><span>Strategy<\/span><\/li><li style="--h:20">/);
  const scale = draw('[[score | 4-8 = Not ready: Fix the foundations | 9-11 = Ready: Run a portfolio ]]');
  assert.match(scale, /<ol class="score" style="grid-template-columns:5fr 3fr"><li><b>4 to 8<\/b><strong>Not ready<\/strong><span>Fix the foundations<\/span><\/li>/);
  for (const bad of ['[[piers Strategy = 42 | Data = 40 ]]', '[[score 4-8 = Low: Wait | 9-20 = High: Go ]]', '[[bars % | Data = 20 Risk = 5 ]]', '[[bars % 15% | IT = 13 ]]', '[[bars % | A = 0 ]]', '[[constructor <em>oops]]', '[[score | 4-8 = Low: Wait | 8-20 = High: Go ]]', '[[score | 4-8 = Low: Wait | 10-20 = High: Go ]]', '[[bars months | AI = 24-48 (2 to 5 years) ]]', '[[bars % | Data ]]', '[[bars % 10 | Data = 20 ]]', '[[bars % ]]', '[[piers | Strategy = 142 ]]', '[[score | Ready = 18 ]]', '[[score | 8-4 = x: y ]]']) assert.throws(() => draw(bad), undefined, bad);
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
    const tight = t => t.replace(/\s+/g, ''), h = page(at), folded = h.slice(h.indexOf('<details class="part">'), h.lastIndexOf('</details>')), seen = tight(plain(folded)), raw = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8').replace(/^---[\s\S]*?\n---\n/, '').replace(/^#\s.*$/m, ''), md = raw.replace(/```mermaid[\s\S]*?```/g, '').replace(/^```\w*$/gm, '').replace(/<\/?(?:div|span)\b[^>]*>/g, '\n').replace(/&amp;/g, '&');
    assert.equal((folded.match(/<figure class="diagram"/g) || []).length, (raw.match(/^```mermaid/gm) || []).length, `${at}: a diagram is missing`);
    let n = 0;
    for (const line of md.split('\n')) {
      if (/^\s*(:::|---|\|[-:| ]+\|\s*$)/.test(line) || !line.trim()) continue;
      for (const piece of line.replace(/^\s*(#+|[-*]|\d+\.)\s+(\[[ x]\]\s+)?/, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|__|`/g, '').replace(/(^|\W)\*([^*]+)\*/g, '$1$2').split('|')) {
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

// "Fifty-seven percent" -> 57%, "six-to-twelve-month" -> 6-to-12-month
const digits = t => {
  const ones = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], tens = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  return t.replace(new RegExp(`\\b(${tens.join('|')})(?:-(${ones.slice(0, 9).join('|')}))?\\b`, 'gi'), (_, a, b) => (tens.indexOf(a.toLowerCase()) + 2) * 10 + (b ? ones.indexOf(b.toLowerCase()) + 1 : 0))
    .replace(new RegExp(`\\b(${ones.slice(1).join('|')})\\b`, 'gi'), w => ones.indexOf(w.toLowerCase()) + 1).replace(/(\d) percent\b/g, '$1%');
};

// What the text of a page says, and who it gives as the source: the sentence that ends with "(McKinsey, 2025)" and
// the ones just before it, back to the last source or to a sentence about somebody else; a sentence like "BCG's 2025
// study puts 70%"; and the rows of a table with "Source: BCG, ..., 2025" under it.
function claimsOf(text) {
  const CREDIT = /\(([A-Z][^(),]+), (?:[A-Z][a-z]+ )?(20\d\d)\)/, claims = [];
  const whos = [...new Set([...text.matchAll(new RegExp(CREDIT, 'g'))].map(m => m[1]))];
  let table = '';
  for (const paragraph of text.split('\n')) {
    if (paragraph.startsWith('|')) { table += ` ${paragraph}`; continue; }
    const under = paragraph.match(/^Source: ([A-Z]\w+), .*?\b(20\d\d)\b/);
    if (under && table) claims.push({ said: table, by: `${under[1]}, ${under[2]}` });
    if (paragraph.trim()) table = '';
    let said = '';
    for (const sentence of paragraph.split(/(?<=[.)]) (?=[A-Z0-9])/)) {
      const credit = sentence.match(CREDIT), named = whos.filter(w => sentence.includes(w));
      if (named.some(w => w !== credit?.[1])) said = '';
      said += ` ${sentence}`;
      if (credit) { claims.push({ said, by: `${credit[1]}, ${credit[2]}` }); said = ''; continue; }
      for (const w of named) for (const [year] of sentence.matchAll(/\b20\d\d\b/g)) claims.push({ said: sentence, by: `${w}, ${year}` });
      if (named.length) said = '';
    }
  }
  return claims;
}
const figure = (f, text) => new RegExp(`(^|[^\\d.])${f.replace(/[$.]/g, '\\$&')}(?!\\d|\\.\\d)`).test(text);

test('dots take whole numbers only and describe themselves', () => {
  const draw = x => expandPictures(x, { dir: '', url: '' });
  assert.match(draw('[[dots 57]]'), /aria-label="100 dots, 57 of them filled"/);
  assert.throws(() => draw('[[dots 57.5]]'));
  assert.throws(() => draw('[[piers | Strategy = 0 ]]'), undefined, 'a pier of nothing would still show its edge');
});

test('the picture pages do not borrow a style name from the rest of the site by accident', () => {
  const styled = new Set([...fs.readFileSync(path.join(ROOT, 'css', 'site.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-z][a-z-]*)(?=[ ,.:{>)[])/g)].map(m => m[1]));
  for (const at of told()) for (const [, names] of readPicturePage(at).html.matchAll(/class="([^"]+)"/g))
    // "in" is the page width, on purpose; "two" is only styled together with another name in site.css
    for (const n of names.split(' ')) assert.ok(!styled.has(n) || ['in', 'two'].includes(n), `${at}: "${n}" is styled in site.css as well`);
});

test('the reader of sources knows who said what', () => {
  const claims = claimsOf(digits('Fifty-seven percent are not ready (Gartner, 2025). Others say 12% (Wipro, 2025), against 79% who do. BCG said 9%. We think 30% (Gartner, February 2025).\n\n| R&D | 15% |\n| IT | 13% |\n\nSource: BCG, "A title," September 2025, Exhibit 3.\n\nBCG\'s 2025 study puts 70% there. It is (BCG, 2025).'));
  const by = (f, who) => claims.some(c => c.by === who && figure(f, c.said));
  assert.ok(by('57%', 'Gartner, 2025') && by('12%', 'Wipro, 2025') && by('15%', 'BCG, 2025') && by('70%', 'BCG, 2025') && by('30%', 'Gartner, 2025'));
  assert.ok(!by('57%', 'Wipro, 2025') && !by('9%', 'Gartner, 2025') && !by('13%', 'Gartner, 2025') && !by('5%', 'BCG, 2025'));
});

// Names that are said in plainer words in the pictures than in the text
const SAME = { 'What it earns or saves': 'Revenue or cost impact', 'How often the decision is made': 'Decision frequency', 'Whether the data is there': 'Data availability', 'How steady the process is': 'Process maturity', 'How soon it pays': 'Time to value', 'How low the risk is': 'Risk level (inverse)',
  'Not yet': 'maximum 6 additional weeks', 'The AI project you planned': 'AI project', 'The data repair it turns into': 'data remediation', 'What leaders expect from other technology': 'expect from a standard technology investment', 'Core functions': '**Total core**', 'Support functions': '**Total support**', 'What most report for a typical AI use case': 'typical AI use case' };
const ranges = t => digits(t).replace(/(\d)(?:-to-| to |-)(\d)/g, '$1-$2').replace(/(\d)-(month|week|year)/g, '$1 $2');
// a row of a table, a box of a diagram, a line like "**Duration:** 2-4 weeks" with the heading above it, or the part of a sentence between two commas
const pieces = text => { let head = ''; return ranges(text).split('\n').flatMap(l => {
  if (l.startsWith('#')) head = l;
  if (/^\*\*\w+:\*\* /.test(l)) return [`${head} ${l}`];
  if (l.startsWith('|')) return [l];
  if (l.includes('["')) return [...l.matchAll(/\["([^"]*)"\]/g)].map(m => m[1].replace(/\\n/g, ' '));
  return l.split(/[,:;()]|\. /);
}); };
const together = (name, values, text) => pieces(text).some(x => new RegExp(`(^|(?<!\\bnot)\\W)${(SAME[name] || name).replace(/[()+*]/g, '\\$&')}(?!\\w)`, name.length < 3 ? '' : 'i').test(x) && values.every(v => figure(v, x)));

test('a number in a chart or a list stands beside its own name in the text', () => {
  const text = '42% on strategy, 40% on data (Deloitte, 2026).\n| HR | Support | 3% |\nA["Pilot\\n8-16 weeks"] --> B["Scale\\n2-4 weeks"]\na six-to-twelve-month data remediation';
  assert.ok(together('Data', ['40%'], text) && together('HR', ['3%'], text) && together('Pilot', ['8-16'], text) && together('Discovery', ['3-5'], `${text}\n### Stage 1: Discovery\n\n**Duration:** 3-5 weeks`) && together('The data repair it turns into', ['6-12'], text));
  assert.ok(!together('Ready', ['4-8'], '| 4-8 | Not Ready |') && together('Not ready', ['4-8'], '| 4-8 | Not Ready |'));
  assert.ok(!together('Data', ['42%'], text) && !together('HR', ['40%'], text) && !together('Pilot', ['2-4'], text));
  for (const at of told()) {
    const { html, source } = readPicturePage(at), md = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8').replace(/^---[\s\S]*?\n---\n/, '');
    for (const [, kind, unit, list] of source.matchAll(/\[\[(bars|piers|score)([^|\]]*)\|([^\]]+)\]\]/g)) for (const line of list.split('|')) {
      const [left, right] = line.split(' = ').map(x => x.trim()), [name, value] = kind === 'score' ? [right.split(':')[0], left] : [left, unit.includes('months') ? `${right} month` : `${right}%`], years = value.match(/^(\d+)-(\d+) month$/);
      const shown = kind === 'bars' && years && years[1] >= 24 ? [`${years[1] / 12}-${years[2] / 12} years`] : [value];
      assert.ok(together(name, shown, md), `${at}: the text does not say ${shown} for "${name}"`);
    }
    for (const [, name, value] of html.matchAll(/<h3>([^<,]+), (\d+%)<\/h3>/g)) assert.ok(together(name, [value], md), `${at}: the text does not say ${value} for "${name}"`);
    for (const [part] of source.matchAll(/<section[\s\S]*?<\/section>/g)) assert.ok(new Set([...part.matchAll(/\[\[bars (\S+) ?([\d.]*)\s*\|([^\]]*)/g)].map(m => +m[2] || Math.max(...m[3].match(/= [\d.-]+/g).map(v => +v.slice(2).split('-').pop())))).size <= 1, `${at}: bars side by side need one scale`);
    const limits = t => ranges(t).toLowerCase().replace(/\b(\d+) in 100\b/g, '$1%').replace(/\b(above|over|more than)\b/g, '>').replace(/\b(below|under|fewer than|less than)\b/g, '<');
    const say = limits(html.replace(/<(figcaption|cite|small)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '));
    for (const [limit] of say.matchAll(/(?:[<>]|grew by) \d[\d.]*%?/g)) assert.ok(new RegExp(`${limit.replace('.', '\\.')}(?![\\d%]|\\.\\d)`).test(limits(md)), `${at}: the text does not say "${limit}"`);
    for (const [, name, say] of (at === MILES ? html.replace(/<ol class="miles">[\s\S]*?<\/ol>/, '') : html).matchAll(/<li><b>([^<]+)<\/b><span>([^<]*\d[^<]*)<\/span>/g)) {
      const values = ranges(say).match(/\d+(?:-\d+)?%?/g);
      assert.ok(together(name, values, md), `${at}: the text does not say ${values} for "${name}"`);
    }
  }
});

const MILES = 'governance/regulatory-readiness';
test('a milestone stands at the date the timeline gives it', () => {
  const at = MILES, md = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8'), when = {};
  let date = '';
  for (const l of md.match(/```mermaid\ntimeline([\s\S]*?)```/)[1].split('\n')) { const m = l.match(/^\s*(?:([A-Z][a-z]{2} 20\d\d) )?: (.+)$/); if (m) { date = m[1] || date; when[date] = `${when[date] || ''} ${m[2]}`.toLowerCase(); } }
  const stones = readPicturePage(at).html.match(/<ol class="miles">([\s\S]*?)<\/ol>/)[1].match(/<li\b[\s\S]*?<\/li>/g).map(li => li.match(/^<li><b>([^<]+)<\/b><span>([^<]+)<\/span><\/li>$/) || assert.fail(`a stone without a date or a text: ${li}`));
  // what the stone says, and the words of the timeline it stands for
  const SAYS = { 'Feb 2025': [/^prohibited practices$/, 'prohibited ai practices'], 'Aug 2025': [/^duties for providers of general-purpose models$/, 'gpai provider obligations'], 'Aug 2026': [/^transparency duties under article 50$/, 'article 50 transparency'], 'Dec 2026': [/^one more prohibition$/, 'new prohibition on ai'], 'Dec 2027': [/^high-risk systems, such as in hiring and credit$/, 'annex iii'], 'Aug 2028': [/^high-risk ai in regulated products$/, 'annex i regulated products'] };
  assert.deepEqual(stones.map(s => s[1]), Object.keys(SAYS), 'every date once, in the order of time');
  for (const [, d, say] of stones) assert.ok(SAYS[d][0].test(digits(say).toLowerCase()) && (when[d] || '').includes(SAYS[d][1]), `${d}: the timeline says "${when[d]}", not "${say}"`);
});

test('each layer of the governance architecture leads a leader to one file and the team to one step', () => {
  const { html } = readPicturePage('governance/architecture'), names = part => [...part.matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]);
  const build = html.match(/<section class="in idea build">[\s\S]*?<\/section>/)?.[0] || assert.fail('no section "build"');
  assert.deepEqual(names(build), names(html.match(/<section class="in opening">[\s\S]*?<\/section>/)[0]), 'the same three layers in the same order');
  for (const li of build.match(/<li\b[\s\S]*?<\/li>/g)) {
    const L = 'https://agenticlab.sunilprakash.com/governance/', F = 'https://github.com/sunilp/ai-governance-framework/';
    assert.deepEqual([...li.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m => [m[1], m[2]]), {
      Policy: [[`${F}blob/main/templates/ai-policy.md`, 'AI policy template'], [`${L}02-mandate-and-one-page-policy/`, 'For your team: step 2']],
      Process: [[`${F}blob/main/framework/operating-model/roles-responsibilities.md#approvals-by-tier`, 'Who approves what'], [`${L}09-gates-between-idea-and-production/`, 'For your team: step 9']],
      Technical: [[`${F}blob/main/templates/board-ai-risk-report.md`, 'Quarterly report for the board'], [`${L}10-evidence-that-blocks-releases/`, 'For your team: step 10']],
    }[names(li)[0]]);
  }
});

test('a link that leaves the site from the pictures is in the text too', () => {
  for (const at of told()) {
    const md = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8');
    for (const [, to] of readPicturePage(at).html.matchAll(/href="(https?:[^"]+)"/g)) assert.ok(md.includes(`](${to})`) && page(at).split('<details class="part">').filter((p, i) => i === 0 || p.split('</details>')[0].includes(`href="${to}"`)).length > 1 && page(at).split('<details class="part">')[0].includes(`href="${to}"`), `${at}: ${to}`); // above and inside the full text, unchanged
  }
});

test('a count in the line on a folded part is right', () => {
  // small counts are often a way of speaking ("the two apart"), so this starts at six
  const MORE = { thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
  const count = t => digits(t.replace(new RegExp(`\\b(${Object.keys(MORE).join('|')})\\b`, 'gi'), w => MORE[w.toLowerCase()]));
  for (const at of told()) {
    const { folds } = readPicturePage(at), parts = page(at).split('<details class="part">').slice(1);
    for (const part of parts) {
      const id = part.match(/<h2 id="([^"]+)"/)[1], text = digits(plain(part.slice(part.indexOf('</summary>')))), n = re => (part.match(re) || []).length;
      // things a reader can count: points of a list, rows of a table (totals are bold), headings, bold openings, points on a map
      const map = n(/class="data-point"/g);
      // a bold row is a total, unless every row of its table opens in bold
      const rows = (part.match(/<table[\s\S]*?<\/table>/g) || []).reduce((sum, t) => { const all = (t.match(/<tr>\s*<td>/g) || []).length, thin = (t.match(/<tr>\s*<td>(?!<strong>)/g) || []).length; return sum + (thin || all); }, 0);
      const counted = [n(/<li\b/g), n(/<h3/g), n(/<h4/g), n(/<p><strong>/g), rows, n(/<p\b/g), map];
      for (const [x] of count(folds[id]).matchAll(/\b\d+\b/g)) if (+x > 5) assert.ok(counted.includes(+x) || figure(x, text), `${at}: "${folds[id]}" but the part has ${counted}`);
    }
  }
});

// Names that belong to the old stories. Whoever tells one names the passage beside it
const OLD = /\bAD \d|\b(Frontinus|Pliny|Vitruvius|Rome|Romans?|Senate|Nicomedia|Archimedes|Hiero|Ephesus|Alexander|Alexandria|Dinocrates|Aristophanes|Callias|Rhodes|Augustus|Agrippa|Saldae|Nonius|emperor|old handbook)\b/;

test('every number and every old story on show has its source', () => {
  const all = fs.readFileSync(path.join(ROOT, 'content', 'sources.md'), 'utf-8').split('\n'), books = all.filter(l => /^\d+\. /.test(l));
  for (const at of told()) {
    const { html, source } = readPicturePage(at), md = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8');
    const [body, list] = md.replace(/^---[\s\S]*?\n---\n/, '').split(/^## Sources$/m), text = digits(body.replace(/#[0-9a-f]{6}\b/gi, ' ')), claims = claimsOf(text); // colours of a diagram are not numbers
    const named = (line, who) => line.includes(who) || (who === 'BCG' && line.includes('Boston Consulting Group'));
    for (const [part] of html.matchAll(/<section[\s\S]*?<\/section>/g)) {
      const plainPart = part.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/&amp;/g, '&'), seen = plainPart.replace(/<[^>]+>/g, ' ');
      const figures = [...seen.matchAll(/\b(\d+) in 100\b/g)].map(m => `${m[1]}%`).concat(seen.match(/\$[\d.]+ (?:trillion|billion)|\b\d+(?:\.\d+)?%/g) || []);
      const credit = plainPart.replace(/<li><small>Months \d+ to \d+<\/small>/g, '<li>').match(/<small>([^<]*)<\/small>/)?.[1]; // the months of a step are no credit
      if (figures.length) assert.ok(credit, `${at}: ${figures} without a source`);
      if (!credit || /^This playbook's /.test(credit)) continue; // its own numbers only have to be in the text, see below
      const law = credit.match(/^Regulation \(EU\) \d+\/\d+/)?.[0];
      if (law) {
        assert.ok(new RegExp(`${law.replace(/[()]/g, '\\$&')}(?!\\d)`).test(list), `${at}: ${law} is not in the source list of the page`);
        // one paragraph on the law gives the whole penalty, the sum with its unit
        const sums = (seen.match(/€[\d.,]*\d(?: (?:thousand|million|billion))?/g) || []).concat(figures);
        assert.ok(sums.length && body.split(/\n\n/).some(p => /penalt/i.test(p) && !/```/.test(p) && sums.every(s => new RegExp(`(?<![\\d.])${s.replace('.', '\\.')}(?![\\d%]|[.,]\\d| (?:thousand|million|billion))`).test(p))), `${at}: no paragraph on penalties says ${sums}`);
        continue;
      }
      const [, who, year, count] = credit.match(/^(?:[^:]+: )?([A-Z][\w& ]+), (20\d\d)(?:, (?:survey|study) of (?:more than )?([\d,]+) .+)?$/) || assert.fail(`${at}: "${credit}" does not say who and when`);
      assert.ok(list.split('\n').some(l => named(l, who) && l.includes(year) && (!count || (figure(count, l) && [l, ...all.filter(x => named(x, who) && figure(count, x))].some(x => credit.split(count)[1].split(/\W+/).filter(w => w.length > 4).every(w => x.toLowerCase().includes(w.toLowerCase())))))), `${at}: "${credit}" is not in the source list of the page`);
      // a year named beside the number stands beside it in the text too
      for (const y of seen.replace(credit, '').match(/\b20\d\d\b/g) || []) for (const f of figures) assert.ok(text.split('\n').some(l => figure(f, l) && l.replace(/\([^()]*, 20\d\d\)/g, '').includes(y)), `${at}: the text does not say ${y} beside ${f}`); // the year in a credit does not count
      for (const f of figures) assert.ok(claims.some(c => c.by === `${who}, ${year}` && figure(f, c.said)), `${at}: the text does not give ${f} to ${who}, ${year}`);
    }
    // any other figure on show is in the text too
    const shown = html.replace(/<section[\s\S]*?<\/section>/g, part => /<cite>/.test(part) ? part.replace(/<li\b[\s\S]*?<\/li>/g, li => OLD.test(li.replace(/<img[^>]*>/g, ' ')) ? ' ' : li) : part).replace(/<(svg|small)[\s\S]*?<\/\1>/g, ' ').replace(/<(figcaption|p)\b[^>]*>(?:(?!<\/\1>)[\s\S])*<cite>[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
    for (const [n] of digits(shown).matchAll(/\$?\d[\d.,]*\d|\d/g)) if (n !== '100') assert.ok(figure(n, text), `${at}: ${n} is not in the text`);
    // a length of time or way on show stands in the text with its unit
    for (const [, n, unit] of digits(shown).matchAll(/\b(\d[\d,]*) (hours|days|weeks|months|years|feet|miles)\b/g)) assert.ok(new RegExp(`(?<![\\d.,])${n}[- ]${unit.slice(0, -1)}`).test(text), `${at}: the text does not say ${n} ${unit}`);
    // both ends of a range
    for (const [, a, z, unit] of digits(shown).matchAll(/\b(\d+) to (\d+) (hours|days|weeks|months|years|feet|miles)\b/g)) assert.ok(new RegExp(`(?<![\\d.,])${a}(?:[- ]to[- ]|[-–])${z}[- ]${unit.slice(0, -1)}`).test(text), `${at}: the text does not say ${a} to ${z} ${unit}`);
    assert.deepEqual([...source.matchAll(/\[\[dots (\d+)/g)].map(m => m[1]), [...source.matchAll(/<b>(?:Over )?(\d+) in 100<\/b>/g)].map(m => m[1]), `${at}: the dots and the numbers beside them, in order`);
    // an old story names the passage, and the sources page lists that passage
    // one told in a list is told by the whole list, with the passage below it
    const lists = [...html.matchAll(/<section[\s\S]*?<\/section>/g)].map(([part]) => [part, [...part.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1].replace(/<img[^>]*>/g, ' ')).join(' ')]).filter(([, l]) => OLD.test(l)).map(([part, l]) => `${l} ${part.match(/<(figcaption|p)\b[^>]*>(?:(?!<\/\1>)[\s\S])*<cite>[\s\S]*?<\/\1>/)?.[0] || ''}`);
    for (const story of [...html.replace(/<li\b[\s\S]*?<\/li>/g, ' ').matchAll(/<(figcaption|p)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => m[2]).concat(lists)) {
      if (!OLD.test(story)) continue;
      const stone = story.match(/<cite>([A-Z]\w+ [A-Z]\w+), inscription from ([A-Z]\w+), (ILS \d+)<\/cite>/);
      if (stone) { assert.ok(books.some(l => stone.slice(1).every(x => l.includes(x))), `${at}: the inscription ${stone[3]} is not on the sources page`); continue; }
      const intro = story.match(/<cite>(Vitruvius), ([^,<]+), book (\d+), introduction<\/cite>/);
      if (intro) { assert.ok(books.some(l => l.includes(intro[1]) && l.includes(intro[2]) && new RegExp(`introductions? to [^.]*\\bBook ${intro[3]}\\b`).test(l)), `${at}: the introduction of book ${intro[3]} is not on the sources page`); }
      const [, author, work, book, kind, n] = intro ? [0, intro[1], intro[2], intro[3], 'introduction', ''] : story.match(/<cite>(\w+), ([^,<]+), (?:book (\d+), )?(section|letter|chapter)s? (\d+(?:(?:, | and )\d+)*)<\/cite>/) || assert.fail(`${at}: an old story without its passage: ${story.slice(0, 80)}`);
      const parts = n.match(/\d+/g) || [];
      assert.equal(new Set(parts).size, parts.length, `${at}: a passage is named twice: ${n}`);
      for (const x of parts) assert.ok(books.some(l => l.includes(author) && l.includes(work) && new RegExp(book ? `Book ${book}, ${kind}s? (?:\\d+(?:, | and ))*${x}\\b` : `${kind}s? [^.]*\\b${x}\\b`).test(l)), `${at}: ${author}, ${kind} ${x} is not on the sources page`);
      const told = digits(books.find(l => l.includes(author) && l.includes(work)));
      for (const [, old, what] of digits(story.replace(/<cite>[\s\S]*/, '')).matchAll(/(\d[\d,]*)(?: ([a-z]+))?/g)) {
        assert.ok(figure(old, told), `${at}: the sources page does not say ${old} for ${author}`);
        if (/^(feet|miles|years|sesterces|pipe|days)$/.test(what)) assert.ok(new RegExp(`(?<!\\d)${old} (?:(?!hundred|thousand|million|billion)\\w+ )?${what}`).test(told), `${at}: the sources page does not say ${old} ${what} for ${author}`);
      }
    }
  }
});

test('every decision in the tables of owners has exactly one accountable name', () => {
  const owners = (at, head, n) => {
    const rows = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8').split(new RegExp(`^## ${head}$`, 'm'))[1].split(/^## /m)[0].replace(/\*\*/g, '').split('\n').filter(l => /^\s*\|/.test(l) && !/^\s*\|(?: Decision |[-:| ]+$)/.test(l));
    assert.equal(rows.length, n, `${at}: every decision of the table is checked`);
    return rows;
  };
  for (const r of [...owners('architecture/operating-architecture', 'Decision Ownership', 8), ...owners('operating-model/decision-rights', 'Decision Rights Matrix', 16)]) assert.equal(r.trim().replace(/\|$/, '').split('|').slice(2).filter(c => c.split('/').map(x => x.trim()).includes('A')).length, 1, r);
});

test('the author of the site is named as the author of the two proposals', () => {
  const h = page('agentic-strategy/protocol-landscape');
  for (const name of ['AIP', 'LDP']) assert.ok(new RegExp(`<h3 id="${name.toLowerCase()}-[^"]*">(?:(?!<h[23]\\b)[\\s\\S])*?author of this playbook`).test(h), `${name}: the reader is not told who wrote it`);
  assert.doesNotMatch(plain(h), /Four protocols have emerged as the foundation|AIP-compatible/);
});

test('the first look at Protocol Landscape says which standards are shared and whose proposal it names', () => {
  const at = 'agentic-strategy/protocol-landscape', { html } = readPicturePage(at), md = fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8');
  assert.match(html, /<h2>Two connections have a shared standard<\/h2>/);
  const shared = [...html.matchAll(/<b>(Agent to \w+)<\/b><span>[^<]*The standard is (\w+)\.<\/span>/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(shared, [['Agent to tool', 'MCP'], ['Agent to agent', 'A2A']]);
  for (const [, name] of shared) assert.match(md, new RegExp(`^### ${name}\\b`, 'm'));
  assert.match(html, /There are several proposals, but no agreed standard yet\. One of them, <a href="https:\/\/sunilprakash\.com\/aip\/">AIP<\/a>, is by the author of this playbook\./);
  assert.equal((html.match(/\bAIP\b/g) || []).length, 1); assert.doesNotMatch(html, /\bLDP\b/);
});

test('a page counts what it shows', () => {
  const li = (html, re) => (html.match(re)[0].match(/<li\b/g) || []).length;
  for (const [at, thing, n, block] of [
    ['architecture/capability-stack', /(\d+) layers/g, 7, /<ol class="named seven">[\s\S]*?<\/ol>/], ['architecture/capability-stack', /(\d+) layers/g, 7, /<ol class="pins"[\s\S]*?<\/ol>/],
    ['architecture/systems-model', /(\d+) systems/g, 4, /<ol class="four even">[\s\S]*?<\/ol>/],
    ['architecture/control-architecture', /(\d+) (?:controls|questions)/g, 7, /<ul class="checks">[\s\S]*?<\/ul>/],
    ['architecture/operating-architecture', /(\d+) (?:teams|jobs)/g, 4, /<ol class="four even">[\s\S]*?<\/ol>/]]) {
    const { html, lede } = readPicturePage(at), said = [...digits(`${lede} ${html.replace(/<[^>]+>/g, ' ')}`).matchAll(thing)].map(m => +m[1]);
    assert.ok(said.length, `${at}: counts nothing`); assert.deepEqual([...new Set(said)], [n], at); assert.equal(li(html, block), n, at);
  }
});

test('no page shows a build or buy share that nobody measured', () => {
  assert.doesNotMatch(page('architecture/capability-stack'), /capability-stack-interactive|js\/pages\/capability-stack/);
  assert.ok(!fs.existsSync(path.join(ROOT, 'js/pages/capability-stack.js')));
  assert.doesNotMatch(plain(page('architecture/capability-stack')), /\d+ ?(?:%|percent|in 100) (?:build|buy|built|bought)/i);
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'content/architecture/systems-model.md'), 'utf-8'), /largest part of most budgets/);
});

test('the names on the Design pages are the names of the text, in its order', () => {
  const md = at => fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8'), names = (at, re) => [...readPicturePage(at).html.matchAll(re)].map(m => m[1].replace(/&amp;/g, '&'));
  const same = (at, shown, heads, n) => { assert.equal(shown.length, n, `${at}: ${shown}`); assert.equal(heads.length, n, `${at}: ${heads}`); shown.forEach((x, i) => assert.ok(new RegExp(`\\b${x.replace(/s$/, '')}s?\\b`, 'i').test(heads[i]), `${at}: "${x}" stands where the text has "${heads[i]}"`)); };
  const heads = (at, re) => [...md(at).matchAll(re)].map(m => m[1]), list = (at, cls) => readPicturePage(at).html.match(new RegExp(`<(ol|ul) class="${cls}">[\\s\\S]*?</\\1>`))[0], bold = part => [...part.matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]);
  let at = 'architecture/capability-stack'; same(at, bold(list(at, 'named seven')), heads(at, /^## Layer \d: (.+)$/gm), 7);
  at = 'architecture/control-architecture'; same(at, names(at, /\?<span>([^<]+)<\/span><\/li>/g), heads(at, /^### (.+)$/gm), 7);
  at = 'architecture/reference-patterns'; same(at, bold(list(at, 'three two')), heads(at, /^### (.+)$/gm), 4);
  at = 'architecture/operating-architecture'; same(at, bold(list(at, 'four even')), heads(at, /^### (.+)$/gm).slice(0, 4).map(h => h.replace('Domain AI Teams', 'Domain Teams')), 4);
  at = 'architecture/systems-model'; assert.deepEqual(bold(list(at, 'four even')), ['Record', 'Intelligence', 'Engagement', 'Action'], `${at}: the order of the buildings in the drawing`); assert.deepEqual(heads(at, /^### System of (.+)$/gm).sort(), ['Action', 'Engagement', 'Intelligence', 'Record']);
});

test('a link from the pictures to another page of the site finds that page and that place', () => {
  let n = 0;
  for (const at of told()) for (const [, to] of readPicturePage(at).html.matchAll(/href="(\/[^"]*)"/g)) {
    const [where, id] = to.split('#'), file = path.join(DIST, where, 'index.html'); n++;
    assert.ok(fs.existsSync(file) && (!id || fs.readFileSync(file, 'utf-8').includes(`id="${id}"`)), `${at}: ${to}`);
    assert.ok(page(at).split('<details class="part">')[0].includes(`href="/enterprise-ai${to}"`), `${at}: ${to} does not start at the site's own folder`);
  }
  assert.ok(n >= 1);
});

test('a link that names a step of the guide opens that step, and one of the framework opens the framework', () => {
  let steps = 0;
  for (const at of told()) for (const [, to, inner] of readPicturePage(at).html.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const say = inner.replace(/<[^>]+>/g, ''), n = say.match(/\bstep (\d+)$/)?.[1], guide = to.match(/agenticlab\.sunilprakash\.com\/governance\/(\d\d)-/)?.[1];
    if (n || guide) { steps++; assert.equal(+n, +guide, `${at}: "${say}" opens ${to}`); }
    const BLOB = 'https://github.com/sunilp/ai-governance-framework/blob/main/';
    const file = { 'Who approves what': 'framework/operating-model/roles-responsibilities.md#approvals-by-tier', 'Contract clauses for AI vendors': 'framework/compliance/ai-procurement-clauses.md', 'AI policy template': 'templates/ai-policy.md', 'Quarterly report for the board': 'templates/board-ai-risk-report.md', 'The form for the risk page': 'templates/board-ai-risk-report.md', 'Budget alerts, and who gets them': 'framework/operating-model/cost-governance.md#threshold-alerts-and-escalation', 'How much a person must check': 'framework/responsible-ai/human-in-loop-patterns.md#pattern-selection-matrix' }[say];
    assert.equal(!!file, to.startsWith('https://github.com/sunilp/ai-governance-framework/blob'), `${at}: ${say}`); if (file) assert.equal(to, BLOB + file, `${at}: "${say}"`);
    const GUIDE = { 2: 'mandate-and-one-page-policy', 4: 'tier-every-system', 8: 'owners-and-decision-rights', 9: 'gates-between-idea-and-production', 10: 'evidence-that-blocks-releases', 15: 'make-human-oversight-real', 19: 'federate-standards-and-delivery', 18: 'agents-identity-and-bounded-authority' };
    if (guide) assert.equal(to, `https://agenticlab.sunilprakash.com/governance/${guide}-${GUIDE[+guide]}/`, `${at}: "${say}"`);
  }
  assert.ok(steps >= 6);
});

test('the Operate pages ask, sign and report what their text says', () => {
  const md = at => fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8'), show = at => plain(readPicturePage(at).html);
  const design = md('measurement/design'), d = show('measurement/design');
  const layers = [...design.matchAll(/^\w+ metrics answer: "([^"]+)"$/gm)].map(m => m[1]);
  assert.equal(layers.length, 3);
  assert.deepEqual([...readPicturePage('measurement/design').html.matchAll(/<b>(Is [^<]+)<\/b>/g)].map(m => m[1]), layers, 'the three questions of the text, in its order');
  const charter = design.match(/one-page measurement charter that documents: ([^.]+)\./)[1].split(/, (?:and )?/);
  assert.equal(charter.length, (readPicturePage('measurement/design').html.match(/<ul class="checks">([\s\S]*?)<\/ul>/)[1].match(/<li>/g)).length, 'as many questions as the charter has entries');
  assert.ok(/the launch waits/.test(d) && /delay the launch until it is/.test(design) && /first two or three pilots/.test(d) && /first two or three pilots/.test(design) && /baseline stays in the light version/.test(design));

  const board = md('measurement/board-reporting'), pages = [...readPicturePage('measurement/board-reporting').html.matchAll(/<section class="road">[\s\S]*?<\/section>/g)][0][0].match(/<b>([^<]+)<\/b>/g).map(b => b.slice(3, -4));
  const sections = [...board.matchAll(/^### Section \d: (\w+)/gm)].map(m => m[1]);
  assert.equal(pages[0], 'Decisions');
  assert.deepEqual(pages.slice(1).map(p => p.slice(0, 5)), sections.map(s => s.slice(0, 5)), 'the decisions first, then the sections of the text in its order');
  assert.equal(pages.length, sections.length + 1);
  assert.match(board, /five pages at most, readable in fifteen minutes/);
  const four = board.match(/portfolio decision for each initiative: ([^.]+)\./)[1];
  assert.ok(show('measurement/board-reporting').includes(four), four);
  assert.deepEqual([...board.matchAll(/^ {4}quadrant-\d (\w+)$/gm)].map(m => m[1].toLowerCase()).sort(), four.match(/\w+/g).filter(w => w !== 'or').sort(), 'the chart uses the four decisions');
  assert.doesNotMatch(board, /High \(full deployment\)/);

  const fin = md('agentic-strategy/finops'), f = show('agentic-strategy/finops');
  assert.match(fin, /limit on a single task can stop that task/);
  assert.match(fin, /alert a named person who decides/);
  assert.ok(f.includes('limit stops the single task') && f.includes('warn a person early and let them decide'), 'a task may be stopped, a critical system may not switch itself off');
});

test('the Organize and Sustain pages sign, stop, count and time as their text and the live pages say', () => {
  const md = at => fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8'), show = at => plain(readPicturePage(at).html), raw = at => readPicturePage(at).html;
  const bolds = s => [...s.matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]);

  // who signs a release at which risk: the picture, the list in the text and the matrix agree
  const at = 'operating-model/decision-rights', rights = md(at), four = raw(at).match(/<ol class="four even">[\s\S]*?<\/ol>/)[0];
  assert.deepEqual(bolds(four), ['Low', 'Medium', 'High', 'Critical']);
  const shown = [...four.matchAll(/<span>([^<]+?) For example: /g)].map(m => m[1]), listed = [...rights.matchAll(/^- \*\*(Low|Medium|High|Critical) risk:\*\* (.+)$/gm)].map(m => m[2]);
  const who = [['team lead'], ['team lead', 'business owner'], [/CAIO|Chief AI Officer/, /head of the (business )?unit/], ['risk committee', /CISO|security chief/, 'data protection officer']];
  assert.equal(listed.length, 4);
  who.forEach((names, i) => names.forEach(n => [shown[i], listed[i]].forEach(line => assert.ok(new RegExp(n.source || n).test(line), `${at}: level ${i + 1} is not signed by ${n}: ${line}`))));
  for (const [i, no] of [[0, /business owner|CAIO|Chief AI/], [1, /CAIO|Chief AI|committee/], [2, /committee|security/], [3, /team lead/]]) for (const line of [shown[i], listed[i]]) assert.doesNotMatch(line, no, `${at}: level ${i + 1}`);
  const cell = row => { const r = rights.replace(/\*\*/g, '').split('\n').find(l => l.startsWith(`| ${row} |`)).split('|').slice(2, -1).map(x => x.trim()), head = rights.split('\n').find(l => l.startsWith('| Decision | CAIO')).split('|').slice(2, -1).map(x => x.trim()); return head[r.findIndex(c => c.split('/').includes('A'))]; };
  assert.deepEqual(['Deployment authorization (low and medium risk)', 'Deployment authorization (high risk)', 'Deployment authorization (critical risk)', 'Risk classification (high and critical)', 'Vendor AI tool approval'].map(cell), ['Business Unit', 'CAIO', 'Risk', 'Risk', 'CAIO']);
  assert.doesNotMatch(rights, /\bTier \d\b|low risk.{0,20}agent|CIO \(low risk\)/i, `${at}: numbered tiers run the other way in the framework, and no agent is low risk`);
  assert.ok(/Three people can stop an agent, without asking anyone first: the operator on call, the person who leads the incident and the owner of the system/.test(rights) && /The operator on call, the person leading the incident or the owner of the system\. None of them has to ask first/.test(show(at)) && /takes effect within 15 minutes/.test(rights));
  assert.ok(/counts as critical as soon as it may change live systems, move money, contact customers/.test(rights) && /move money or write to customers counts as critical/.test(show(at)));
  const six = rights.match(/```mermaid[\s\S]*?\n```/)[0].match(/-->\|/g).length; assert.equal(six, 6, 'one question stops an agent, five more are settled before it starts'); assert.match(show(at), /Settle five more things before it starts/);
  const arch = md('architecture/operating-architecture'); assert.ok(/critical risk \| C \| R \| A \| I \| C \|/.test(arch) && /high risk \| C \| R \| C \| I \| A \|/.test(arch), 'the short table of the live page gives high risk to the CAIO and critical risk to governance, too');

  // the CAIO never grades critical risk alone, on any page
  assert.ok(/At high risk, independent risk staff do that\. At critical risk, the risk committee does/.test(show('operating-model/caio-mandate')) && /### What the CAIO Should Not Decide Alone/.test(md('operating-model/caio-mandate')) && /does not approve critical systems/.test(md('operating-model/coordination')));
  const own = heads => heads.length; assert.equal(own(raw('operating-model/caio-mandate').match(/<ol class="named">[\s\S]*?<\/ol>/)[0].match(/<li>/g)), 6); assert.equal(own(md('operating-model/caio-mandate').split(/^## The Six Operational Responsibilities$/m)[1].split(/^## /m)[0].match(/^### /gm)), 6);

  // the roadmap: names and months of the four phases; the gates: who signs which
  const road = [...md('transformation/roadmap').matchAll(/^## Phase \d: (\w+) \(Months (\d+)-(\d+)\)$/gm)].map(m => `Months ${m[2]} to ${m[3]} ${m[1]}`);
  assert.equal(road.length, 4);
  assert.deepEqual([...raw('transformation/roadmap').matchAll(/<small>(Months [^<]+)<\/small><b>(\w+)<\/b>/g)].map(m => `${m[1]} ${m[2]}`), road);
  const gates = md('transformation/phase-gates').split(/^## Gate \d: /m).slice(1), sign = gates.map(g => g.split(/^### Approval Authority$/m)[1].split(/^#/m)[0]);
  [[/executive sponsor/i, /executive sponsor signs/], [/CAIO or CIO/, /Chief AI Officer or the CIO signs/], [/executive sponsor and CFO/i, /sponsor and the CFO sign/]].forEach(([text, picture], i) => { assert.match(sign[i], text, `gate ${i + 1}`); assert.match(raw('transformation/phase-gates').match(/<section class="road">[\s\S]*?<\/section>/)[0].split('<li>')[i + 1], picture, `gate ${i + 1}`); });
  for (const p of ['transformation/roadmap', 'transformation/phase-gates', 'measurement/board-reporting']) assert.doesNotMatch(md(p), /\bmaintain, (?:which to )?(?:redirect|or)/, `${p}: continue, accelerate, redirect or exit`);

  // agents: what can't be undone waits for a person, and nobody starts with supervised autonomy
  const pat = md('agentic-strategy/human-agent-collaboration');
  assert.ok(/What cannot be undone, or could do serious harm, waits for a person/.test(pat) && /then a person says yes first, too/.test(show('agentic-strategy/human-agent-collaboration')) && /if not, a person says yes first/.test(show('agentic-strategy/human-agent-collaboration')));
  assert.doesNotMatch(pat, /Unproven[^\n]*Supervised|supervised autonomy at minimum/i);
  assert.ok(!/```mermaid[\s\S]*Full Autonomy[\s\S]*?\n```/.test(pat) && /\*\*For agents:\*\* Not this pattern/.test(pat) && /People read samples and can stop it/.test(show('agentic-strategy/human-agent-collaboration')), 'an agent is high risk at least, so none works without oversight');

  // money: the CFO sets the limit, the CAIO divides it
  assert.match(rights, /The CFO sets the overall limit\. Within it, enterprise-level AI investment decisions sit with the CAIO/);
  for (const p of ['operating-model/caio-mandate', 'operating-model/coordination', 'transformation/roadmap']) assert.doesNotMatch(md(p), /CFO allocates|investment allocation decisions|Rebalance Decision \| CAIO \/ CFO/, `${p}: who divides the money`);
});

test('the framework page and the Proof pages grade, sign, order and add up as the live pages do', () => {
  const md = at => fs.readFileSync(path.join(ROOT, 'content', `${at}.md`), 'utf-8'), raw = at => readPicturePage(at).html, show = at => plain(raw(at));
  const T = path.join(ROOT, 'static', 'proof', 'templates'), form = n => fs.readFileSync(path.join(T, `${n}.md`), 'utf-8');
  const table = (text, first) => { const i = text.indexOf(first); assert.ok(i >= 0, `no table "${first}"`); return text.slice(i).split('\n\n')[0].split('\n').filter(l => !/^\|[-| ]+\|$/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.replace(/\*\*/g, '').trim())); };

  // the risk level has a name, not a number: the numbers run the other way in the framework
  const files = fs.readdirSync(path.join(ROOT, 'content', 'proof')).map(f => [f, md(`proof/${f.replace(/\.md$/, '')}`)]).concat(fs.readdirSync(T).map(f => [f, form(f.replace(/\.md$/, ''))]), [['framework.md', md('framework')]]);
  for (const [f, text] of files) assert.doesNotMatch(text, /\bTiers? \d|risk tier\b|sum the (four|five) scores|lowest risk/i, f);

  // who signs: Decision Rights is the master, for the risk sheet, its form, the form of the gate, the agents and the checklists
  const listed = Object.fromEntries([...md('operating-model/decision-rights').matchAll(/^- \*\*(Low|Medium|High|Critical) risk:\*\* (.+)$/gm)].map(m => [m[1], m[2]]));
  const WHO = { 'team lead': /team lead/i, 'business owner': /business owner/i, CAIO: /CAIO|Chief AI Officer/, unit: /head of the (business )?unit/, committee: /risk committee/i, CISO: /CISO|security chief/, dpo: /data protection officer/ };
  const signers = s => Object.keys(WHO).filter(k => WHO[k].test(s)), master = Object.fromEntries(Object.entries(listed).map(([k, v]) => [k, signers(v)]));
  assert.deepEqual(master, { Low: ['team lead'], Medium: ['team lead', 'business owner'], High: ['CAIO', 'unit'], Critical: ['committee', 'CISO', 'dpo'] });
  const page = md('proof/decision-artifacts'), sheet = form('risk-classification-worksheet');
  const together = (s, n) => { assert.doesNotMatch(s, /\bor\b/, `${n}: all of them sign, not one of them`); if (WHO.dpo.test(s)) assert.match(s, /personal data/i, `${n}: the data protection officer signs where personal data is involved`); };
  for (const [name, text, first, col] of [['page', page, '| Level | Who Confirms the Level |', 2], ['form', sheet, '| Level | Who Confirms the Level |', 2], ['gate form', form('phase-gate-review-template'), '| Risk Level | Who Signs |', 1]]) {
    const rows = table(text, first).slice(1); assert.deepEqual(rows.map(r => r[0]), ['Low', 'Medium', 'High', 'Critical'], name);
    for (const r of rows) { assert.deepEqual(signers(r[col]), master[r[0]], `${name}, ${r[0]}: ${r[col]}`); together(r[col], `${name}, ${r[0]}`); }
  }
  const adr = md('proof/decision-records').split(/^## ADR-003/m)[1].split(/^## /m)[0], kind = k => adr.match(new RegExp(`^\\*\\*${k}\\.\\*\\* (.+)$`, 'm'))[1];
  assert.ok(/High risk at least/.test(kind('It reads')) && /High risk at least, the same two signatures/.test(kind('It prepares')) && /no person has read it, the system is critical/.test(kind('It prepares')) && /Critical risk/.test(kind('It acts')) && /single field in the customer database is enough/.test(kind('It acts')));
  assert.deepEqual([signers(kind('It reads')), signers(kind('It acts'))], [master.High, master.Critical]);
  const li = [...raw('proof/decision-records').match(/<ul class="three">[\s\S]*?<\/ul>/)[0].matchAll(/<b>([^<]+)<\/b><span>([^<]+)<\/span>/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(li.map(x => x[0]), ['It reads', 'It prepares', 'It acts']); assert.ok(/^High risk at least/.test(li[0][1]) && /High risk at least, the same two sign/.test(li[1][1]) && /^Critical/.test(li[2][1]));
  assert.deepEqual([signers(li[0][1]), signers(li[2][1])], [master.High, master.Critical]);
  const lists = md('proof/checklists'), agent = lists.match(/^- \[ \] The release is documented and signed\. (.+?) (If it may change .+)$/m);
  assert.deepEqual([signers(agent[1]), signers(agent[2])], [master.High, master.Critical]);
  const gate = lists.match(/The release is signed for its level of risk\*\* \(hard stop\): (.+)$/m)[1].split('; ');
  assert.deepEqual(gate.map(g => g.split(',')[0]), ['low', 'medium', 'high', 'critical'], 'each level with its own signatures'); for (const g of gate) together(g, 'go-live checklist');
  assert.deepEqual(gate.map(signers), [['team lead'], ['business owner'], master.High, master.Critical]); assert.match(gate[1], /^medium, also the business owner$/, 'at medium risk two sign');

  // as many points nobody can waive on show as in the text, and the stop is one of them
  const hard = lists.split(/^## 3\. /m)[1].split(/^## /m)[0].match(/\(hard stop\)(?=$|:)/gm), seen = [...raw('proof/checklists').match(/<ul class="checks">[\s\S]*?<\/ul>/)[0].matchAll(/<li>/g)];
  assert.equal(seen.length, hard.length); assert.match(raw('proof/checklists').match(/<ul class="checks">[\s\S]*?<\/ul>/)[0], /<li>The emergency stop has been tried/, 'the stop is one of the points on show'); assert.match(lists, /every critical system that customers deal with, has an emergency stop that has been tried\*\* \(hard stop\)/);

  // who may stop an agent, how fast, how often it is tried
  for (const [n, text] of [['checklists', (lists.match(/^- \[ \] The stop has been tried: .+$/m) || [''])[0]], ['records', adr]]) assert.ok(/operator on call, the incident lead and the system owner can each/.test(text) && /15 minutes/.test(text) && /every quarter,? and after every change/.test(text), n);
  assert.match(show('proof/checklists'), /operator on call, the person leading the incident and the owner of the system can each stop an agent without asking\. It stands still within 15 minutes\.\s+Test that every quarter, and after every change to the agent/);

  // five questions, the worst answer counts: page, form and picture ask the same, and the example is graded by its own rule
  const ask = t => table(t, '| Question | Low | Medium | High | Critical |'), five = ask(page).slice(1).map(r => r[0]), RANK = ['Low', 'Medium', 'High', 'Critical'];
  assert.equal(five.length, 5); assert.deepEqual(ask(sheet), ask(page), 'the form and the page define the levels alike');
  assert.deepEqual([...raw('proof/decision-artifacts').match(/<ol class="checks steps">[\s\S]*?<\/ol>/)[0].matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), five);
  const example = table(page, '| Question | Answer | Why |').slice(1); assert.deepEqual(example.slice(0, 5).map(r => r[0]), five); for (const x of example) assert.ok(RANK.includes(x[1]), `"${x[1]}" is no level of risk`);
  assert.deepEqual([example.length, example[5][0]], [6, 'Level'], 'five answers and the level');
  assert.equal(example[5][1], RANK[Math.max(...example.slice(0, 5).map(r => RANK.indexOf(r[1])))], 'the worst answer sets the level');
  for (const t of [page, sheet]) assert.ok(/The worst answer sets the level/.test(t) && /Nobody may lower it/.test(t) && /prohibits/.test(t) && /higher of the two results counts/.test(t));
  assert.match(show('proof/decision-artifacts'), /is it allowed at all\?/); assert.match(page, /it can no longer move money\. .+“how much does it decide alone” went from critical to high, .+The other four stayed high, and no exception applies\. So the level is high, and the CAIO and the head of claims sign the release/); assert.match(page, /the system is critical again\. Then the risk committee and the CISO sign, and the data protection officer too/);
  assert.deepEqual(example.slice(0, 5).map(r => r[1]), ['Critical', 'High', 'High', 'High', 'High'], 'the text says that one answer changed and four stayed high');

  // the same system has the same level in the memo, in the inventory and at its gate; credit is always critical
  const memo = table(page, '| Use Case | Stage | Spend (YTD) |'), inv = table(page, '| Model / System |'), level = Object.fromEntries(memo.slice(1).map(r => [r[0].toLowerCase(), r[4]])), at = inv[0].indexOf('Risk Level');
  const GRADED = { 'credit underwriting assist': 'Critical', 'claims triage': 'High', 'procurement spend analysis': 'Medium', 'customer churn prediction': 'High', 'contract review assist': 'Critical' };
  for (const [n, want] of Object.entries(GRADED)) { const r = inv.slice(1).filter(x => x[0].toLowerCase() === n); assert.equal(r.length, 1, `${n}: once in the inventory`); assert.deepEqual([level[n], r[0][at]], [want, want], n); const [inMemo, inList] = [memo.find(x => x[0].toLowerCase() === n)[1], r[0][inv[0].indexOf('Deployment Status')]]; assert.ok(inList && inMemo.startsWith(inList), `${n}: ${inMemo} in the memo, ${inList} in the inventory`); }
  assert.equal(inv.length - 1, 5); for (const r of inv.slice(1)) if (r[at] === 'Medium') assert.doesNotMatch(r.join(' '), /GDPR|supervision|personal data|customer/i, `${r[0]}: personal data or supervision means high at least`); assert.match(page, /\*\*Risk Level:\*\* Critical/);

  // the memo: decisions first, then the four pages of Board Reporting, in the sample, in the form and in the checklist; and its sums are right
  const order = [...md('measurement/board-reporting').matchAll(/^### Section \d: (.+)$/gm)].map(m => m[1]); assert.equal(order.length, 4);
  const sample = page.split(/^## Board AI Status Memo$/m)[1].split(/^## /m)[0];
  assert.deepEqual([...sample.matchAll(/^### (.+)$/gm)].map(m => m[1]), ['Decisions We Need From You', ...order]);
  assert.deepEqual([...form('board-memo-template').matchAll(/^## \d\. (.+)$/gm)].map(m => m[1]), ['Decisions We Need From You', ...order]);
  assert.match(lists, /opens with the decisions the board has to make, followed by portfolio, risk, value and strategy/);
  const money = s => { assert.match(s, /^\$\d+\.\d+M$/, `"${s}" is no sum in millions`); return Math.round(parseFloat(s.slice(1)) * 10); }, value = table(page, '| Use Case | Before | Now |');
  const sum = value[0].indexOf('Measured in Q1, Signed by Finance'); assert.ok(sum > 0);
  for (const r of value.slice(1)) assert.equal(memo.find(m => m[0] === r[0])[5], r[sum], `${r[0]}: the same value in both tables`);
  for (const [rows, col] of [[memo, 2], [memo, 3], [memo, 5], [value, sum]]) { const all = rows.slice(1).map(r => r[col]).filter(c => /^\$/.test(c)).map(money); assert.equal(all.slice(0, -1).reduce((a, b) => a + b, 0), all.at(-1), `the column "${rows[0][col]}" does not add up`); }
  assert.ok(sample.includes(`brought in ${value.at(-1)[sum]} in Q1`) && sample.includes(`against ${memo.at(-1)[2]} spent`) && sample.includes(`${(money(value.at(-1)[sum]) / money(memo.at(-1)[2])).toFixed(1)} times what was spent`), 'the sentence and the tables');
  assert.ok(raw('proof/decision-artifacts').includes(`<b>${value.at(-1)[sum]}</b>`) && /The numbers are invented/.test(show('proof/decision-artifacts')));

  // the cases: every result is called illustrative where it stands, and the piles of the first one add up
  assert.deepEqual(raw('proof/case-studies').match(/<b>[^<]*[Rr]esult[^<]*<\/b>/g), Array(4).fill('<b>Illustrative result</b>')); assert.deepEqual(raw('proof/case-studies').match(/<ol class="in faults">[\s\S]*?<\/ol>/)[0].split('<li>').slice(1).map(c => c.split('<b>Illustrative result</b>').length - 1), [1, 1, 1, 1], 'one in each case'); assert.match(show('proof/case-studies'), /numbers are illustrative/);
  const first = md('proof/case-studies'), [invest, keep, merge, off] = first.match(/(\d+) were classified as strategic, (\d+) as maintain, (\d+) as candidates for consolidation, and (\d+) for exit/).slice(1).map(Number), left = +first.match(/collapsed into (\d+) surviving/)[1];
  assert.deepEqual([invest + keep + merge + off, invest + keep + left], [253, 89]);

  // the framework page: seven disciplines in the order of the site, four stages by the names the diagnostic gives, no empty place for a drawing
  const seven = [...raw('framework').match(/<ol class="named seven">[\s\S]*?<\/ol>/)[0].matchAll(/<b><a href="[^"]*\/([a-z]+)\/">(\w+)<\/a><\/b>/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(seven, [...md('framework').matchAll(/^\| \[(\w+)\]\(\/enterprise-ai\/([a-z]+)\/\)/gm)].map(m => [m[2], m[1]])); assert.deepEqual(seven.map(x => x[0]), require('../build.js').DISCIPLINES.map(d => d.key), 'the order of the site');
  const tool = [...fs.readFileSync(path.join(ROOT, 'js', 'tools', 'readiness.js'), 'utf-8').split('var TIERS')[1].split('];')[0].matchAll(/name: '(\w+)'/g)].map(m => m[1]);
  assert.deepEqual([...raw('framework').match(/<ol class="four even">[\s\S]*?<\/ol>/)[0].matchAll(/<b>(\w+)<\/b>/g)].map(m => m[1]), tool); assert.deepEqual([...md('framework').matchAll(/^### Stage \d: (\w+)/gm)].map(m => m[1]), tool);
  for (const at of told()) assert.doesNotMatch(fs.readFileSync(path.join(DIST, at, 'index.html'), 'utf-8'), /class="(?:[^"]* )?interactive-mount[^"]*"[^>]*>\s*<\/div>/, `${at}: an empty place for a drawing`);
});

test('the forms and the framework page follow the stages, the guidance and the case study they borrow from', () => {
  const at = p => fs.readFileSync(path.join(ROOT, p), 'utf-8'), form = n => at(`static/proof/templates/${n}.md`);
  const stages = [...at('content/portfolio/pilot-to-production.md').matchAll(/^### Stage \d: (.+)$/gm)].map(m => m[1].trim().replace('Proof of Concept', 'POC'));
  assert.deepEqual(stages, ['Discovery', 'POC', 'Pilot', 'Production', 'Scale']);
  const list = (text, start) => { const m = text.match(start); assert.ok(m, `no list of stages after ${start}`); return m[1].split(' / '); };
  assert.deepEqual(list(form('phase-gate-review-template'), /^\*\*Phase completing:\*\* _\[(.+)\]_$/m), stages);
  assert.deepEqual(list(form('phase-gate-review-template'), /^\*\*Phase entering \(if approved\):\*\* _\[(.+)\]_$/m), [...stages.slice(1), 'N/A']);
  assert.deepEqual(list(form('board-memo-template'), /_\[(Discovery \/ [^\]]+)\]_/), [...stages, 'Paused']);
  assert.match(at('content/measurement/board-reporting.md'), new RegExp(`How many are in ${stages.join(', ')} \\|`, 'i'));
  for (const f of fs.readdirSync(path.join(ROOT, 'static', 'proof', 'templates'))) assert.doesNotMatch(at(`static/proof/templates/${f}`), /SR 11-7/, `${f}: SR 26-2 has replaced it`);
  assert.match(at('content/proof/case-studies.md'), /decision-making quality improved by 22%/); assert.match(at('content/framework.md'), /22% improvement in decision-making quality \(an illustrative figure\)/, 'the case studies are composites');
});
