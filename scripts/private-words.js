// Finds words that must not be published. The list holds fingerprints only, and a hit names the file, never the word:
// the build log is public.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const LIST = require('./private-words.json'), LONGEST = 4, BINARY = /\.(webp|png|jpe?g|gif|ico|woff2?|ttf|pdf)$/i;

// as a reader sees it: no tags, no entities, no escaped line breaks
const plain = t => t.replace(/<[^>]*>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
  .replace(/&[a-z]+;/gi, ' ').replace(/\\[nrt]/g, ' ');

function has(text, kinds) {
  const wanted = new Set(kinds.flatMap(k => LIST[k])), seen = new Set();
  for (const t of [text, plain(text)]) {
    const words = t.toLowerCase().match(/[a-z0-9]+/g) || [];
    for (let i = 0; i < words.length; i++) for (let n = 1; n <= LONGEST && i + n <= words.length; n++) {
      const run = words.slice(i, i + n).join(' ');
      if (seen.has(run)) continue;
      seen.add(run);
      if (wanted.has(crypto.createHash('sha256').update(run).digest('hex'))) return true;
    }
  }
  return false;
}
module.exports = { has };

if (require.main === module) {
  const [kinds, ...roots] = process.argv.slice(2);
  const walk = p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap(f => walk(path.join(p, f))) : BINARY.test(p) ? [] : [p];
  const bad = roots.flatMap(walk).filter(f => has(fs.readFileSync(f, 'utf-8'), kinds.split(',')));
  bad.slice(0, 10).forEach(f => console.log(`FAIL a private word in ${f}`));
  process.exit(bad.length ? 1 : 0);
}
