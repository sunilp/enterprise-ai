#!/usr/bin/env node
/**
 * build.js - Obsidian static site generator
 *
 * Converts markdown content into themed HTML pages with
 * SEO metadata, navigation, sitemap, and search index.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const YAML = require('yaml');
const { marked } = require('marked');
const { foldParts, readPicturePage } = require('./lib/pictures.js');

// sharp is optional — OG generation degrades gracefully if unavailable
let sharp = null;
try {
  sharp = require('sharp');
} catch (_) {
  // sharp not available; OG images will use default.png fallback
}

// ─── Configuration ──────────────────────────────────────────────────────────

const ROOT = __dirname;
const CONTENT_DIR = path.join(ROOT, 'content');
const LAYOUTS_DIR = path.join(ROOT, 'layouts');
const PARTIALS_DIR = path.join(ROOT, 'partials');
const DIST_DIR = path.join(ROOT, 'dist');
const STATIC_DIRS = ['css', 'js', 'fonts', 'static'];
const BASE_PATH = '/enterprise-ai';
const SITE_URL = 'https://sunilprakash.com/enterprise-ai';
const SITE_CONFIG_PATH = path.join(ROOT, 'site.config.json');
const DIAGRAM_DIR = path.join(ROOT, 'static', 'diagrams');
const DIAGRAM_THEME = 'river-v3';

// ─── Site Config (book switch) ─────────────────────────────────────────────

function loadSiteConfig() {
  const defaults = { book: { enabled: false } };
  const cfgPath = process.env.SITE_CONFIG_PATH || SITE_CONFIG_PATH;
  if (!fs.existsSync(cfgPath)) return defaults;
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
  } catch (e) {
    // A malformed config must not silently decide what the site publishes.
    throw new Error(`site.config.json is not valid JSON: ${e.message}`);
  }
  const book = { ...defaults.book, ...(parsed.book || {}) };
  if (typeof book.enabled !== 'boolean') {
    throw new Error(`site.config.json: book.enabled must be a boolean, got ${JSON.stringify(book.enabled)}`);
  }
  return { ...defaults, ...parsed, book };
}

// ─── Template Engine (< 50 lines) ──────────────────────────────────────────

const partialsCache = {};

function loadPartial(name) {
  if (partialsCache[name]) return partialsCache[name];
  const filePath = path.join(PARTIALS_DIR, `${name}.html`);
  if (!fs.existsSync(filePath)) {
    console.error(`FATAL: Missing partial "${name}" at ${filePath}`);
    process.exit(1);
  }
  partialsCache[name] = fs.readFileSync(filePath, 'utf-8');
  return partialsCache[name];
}

function renderTemplate(template, data) {
  // Phase 1: resolve partials {{> partialName}}
  let result = template.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => {
    return loadPartial(name);
  });
  // Phase 1b: sections {{#key}}...{{/key}} and {{^key}}...{{/key}}
  result = result.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, inner) => data[key] ? inner : '');
  result = result.replace(/\{\{\^(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, inner) => data[key] ? '' : inner);
  // Phase 2: {{{variableName}}} is trusted HTML (markup this build generated).
  // {{variableName}} is text, escaped: page titles, deks and descriptions come from
  // author frontmatter and must never be able to open a tag. Both in one pass, so
  // braces inside the text of a page are left as they were written.
  result = result.replace(/\{\{\{(\w+)\}\}\}|\{\{(\w+)\}\}/g, (match, html, text) => {
    const value = data[html || text];
    return value === undefined ? '' : html ? String(value) : escHtml(value);
  });
  return result;
}

// ─── Frontmatter Parser ────────────────────────────────────────────────────

function parseFrontmatter(raw, filePath) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    const fileName = path.basename(filePath, '.md');
    console.warn(`WARN: No frontmatter in ${filePath}, using defaults`);
    return {
      meta: {
        title: kebabToTitle(fileName),
        description: '',
        section: inferSection(filePath),
        layout: 'standard',
        slug: fileName === 'index' ? 'homepage' : fileName,
        order: 99,
      },
      body: raw,
    };
  }
  const meta = YAML.parse(match[1]) || {};
  const fileName = path.basename(filePath, '.md');
  // Apply defaults
  if (!meta.title) meta.title = kebabToTitle(fileName);
  if (!meta.description) meta.description = '';
  if (!meta.section) meta.section = inferSection(filePath);
  if (!meta.layout) meta.layout = 'standard';
  if (!meta.slug) meta.slug = fileName === 'index' ? 'homepage' : fileName;
  if (meta.order === undefined) meta.order = 99;
  meta.summary = meta.summary || null;
  meta.dek = meta.dek || '';
  return { meta, body: match[2] };
}

function kebabToTitle(str) {
  return str
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function inferSection(filePath) {
  const rel = path.relative(CONTENT_DIR, filePath);
  const parts = rel.split(path.sep);
  if (parts.length > 1) return kebabToTitle(parts[0]);
  return 'Home';
}

// ─── Custom Marked Extensions ──────────────────────────────────────────────

let hasMermaid = false;
let resetHeadingIds = () => {};
const missingDiagrams = new Set();

function configureMarked() {
  hasMermaid = false;

  const containerExtension = {
    name: 'container',
    level: 'block',
    start(src) {
      if (src.startsWith(':::')) return 0;
      const i = src.indexOf('\n:::');
      return i === -1 ? undefined : i + 1;
    },
    tokenizer(src) {
      const rule = /^:::(\w+)\r?\n([\s\S]*?)\r?\n:::\r?\n?/;
      const match = rule.exec(src);
      if (match) {
        return {
          type: 'container',
          raw: match[0],
          containerType: match[1],
          text: match[2].trim(),
        };
      }
    },
    renderer(token) {
      const inner = marked.parse(token.text);
      switch (token.containerType) {
        case 'insight':
          return `<div class="insight-box">${inner}</div>\n`;
        case 'tradeoff':
          return `<div class="tradeoff-panel"><div class="tradeoff-content">${inner}</div></div>\n`;
        case 'warning':
          return `<div class="warning-box">${inner}</div>\n`;
        case 'note':
          return `<div class="note-box">${inner}</div>\n`;
        case 'quote':
          return `<blockquote class="pull-quote">${inner}</blockquote>\n`;
        case 'decision-rights': {
          // Three cells from "**Who decides**", "**Who approves**", "**Who can stop**" paragraphs (or any 3 paragraphs in order)
          const cells = token.text.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean).slice(0, 3);
          const labels = ['Who decides', 'Who approves', 'Who can stop'];
          const html = cells.map((c, i) => {
            const m = c.match(/^\*\*([^*]+)\*\*\s*[:.]?\s*([\s\S]*)$/);
            const k = m ? m[1] : labels[i];
            const v = marked.parse(m ? m[2] : c);
            return `<div><span class="k">${k}</span>${v}</div>`;
          }).join('');
          return `<div class="decision-rights">${html}</div>\n`;
        }
        default:
          return `<div class="${token.containerType}-box">${inner}</div>\n`;
      }
    },
  };

  const usedHeadingIds = new Set();

  const renderer = {
    heading(token) {
      const text = this.parser.parseInline(token.tokens);
      const plain = String(text)
        .replace(/<[^>]*>/g, '')
        .replace(/&(?:quot|#39|amp|lt|gt|nbsp);/g, ' ');
      let id = plain.toLowerCase().trim()
        .replace(/^\d+[.)]?\s+/, '')          // "3. Production Deployment Gate" -> production-deployment-gate
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section';
      let unique = id, n = 2;
      while (usedHeadingIds.has(unique)) unique = `${id}-${n++}`;
      usedHeadingIds.add(unique);
      return `<h${token.depth} id="${unique}">${text}</h${token.depth}>\n`;
    },
    table(token) {
      let header = '';
      let body = '';

      // Build header
      let headerCells = '';
      for (const cell of token.header) {
        const content = this.parser.parseInline(cell.tokens);
        const align = cell.align ? ` style="text-align:${cell.align}"` : '';
        headerCells += `<th${align}>${content}</th>`;
      }
      header = `<thead><tr>${headerCells}</tr></thead>`;

      // Build body
      let bodyRows = '';
      for (const row of token.rows) {
        let rowCells = '';
        for (const cell of row) {
          const content = this.parser.parseInline(cell.tokens);
          const align = cell.align ? ` style="text-align:${cell.align}"` : '';
          rowCells += `<td${align}>${content}</td>`;
        }
        bodyRows += `<tr>${rowCells}</tr>`;
      }
      body = bodyRows ? `<tbody>${bodyRows}</tbody>` : '';

      return `<div class="obsidian-table-wrap" tabindex="0" role="group" aria-label="Table, scrollable"><table class="obsidian-table">${header}${body}</table></div>\n`;
    },
    blockquote(token) {
      const body = this.parser.parse(token.tokens);
      return `<blockquote class="obsidian-quote gold-border">${body}</blockquote>\n`;
    },
    code(token) {
      if (token.lang === 'mermaid') {
        const clean = normalizeMermaid(token.text);
        const inlined = inlineDiagram(diagramHash(clean));
        if (inlined) return inlined;
        hasMermaid = true;
        missingDiagrams.add(diagramHash(clean));
        return `<pre class="mermaid">${clean}</pre>\n`;
      }
      const lang = /^[\w+-]{1,24}$/.test(token.lang || '') ? token.lang : '';
      const langClass = lang ? ` class="language-${lang}"` : '';
      return `<pre tabindex="0"><code${langClass}>${escHtml(token.text)}</code></pre>\n`;
    },
  };

  resetHeadingIds = () => usedHeadingIds.clear();
  marked.use({ extensions: [containerExtension], renderer });
}


// ─── Mermaid pre-rendering ─────────────────────────────────────────────────

// Hard-coded colours in a diagram are stripped so the paper theme paints every
// diagram the same way. The stripped source is what gets hashed and rendered.
function normalizeMermaid(src) {
  return src.split('\n').filter(l => !/^\s*(style|classDef|class|linkStyle)\s/.test(l)).join('\n').trim();
}

function diagramHash(src) {
  return crypto.createHash('sha1').update(DIAGRAM_THEME + '\n' + normalizeMermaid(src)).digest('hex').slice(0, 16);
}

function extractMermaidBlocks(markdown) {
  const out = [];
  const re = /```mermaid\r?\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(markdown)) !== null) out.push(normalizeMermaid(m[1]));
  return out;
}

// Size a diagram by its letters, not by its width: they show at 17px where there is
// room, shrink to 12.5px to fit a narrow screen, and past that the figure scrolls.
// scripts/prerender-mermaid.js records the smallest letter of each as data-letter.
function diagramSize(attrs) {
  const wide = parseFloat((attrs.match(/viewBox="\S+ \S+ (\S+)/) || [])[1]);
  const letter = parseFloat((attrs.match(/data-letter="([\d.]+)"/) || [])[1]);
  if (!wide || !letter) return '';
  return ` style="min-width:${Math.ceil(wide * 12.5 / letter)}px;max-width:${Math.round(wide * 17 / letter)}px"`;
}

// Inline a pre-rendered SVG, made responsive and given a figure wrapper.
// Mermaid scopes the diagram's own CSS by the svg element id, so the id has to
// survive; it is renamed to the content hash so two diagrams on one page cannot
// collide, and every reference to it inside the embedded stylesheet is rewritten.
function inlineDiagram(hash) {
  const file = path.join(DIAGRAM_DIR, hash + '.svg');
  if (!fs.existsSync(file)) return null;
  let svg = fs.readFileSync(file, 'utf-8').trim();
  const idMatch = svg.match(/<svg[^>]*\sid="([^"]+)"/);
  const newId = 'diagram-' + hash;
  if (idMatch) svg = svg.split(idMatch[1]).join(newId);
  svg = svg.replace(/\sid="node-undefined"/g, ''); // timelines give every box this same empty name
  // boxes and arrows carry short ids of their own ("L-A-B-0") that repeat from diagram to diagram
  svg = svg.replace(/(\sid="|url\(#)([\w-]+)/g, (all, before, id) => id.startsWith(newId) ? all : `${before}${newId}-${id}`);
  svg = svg.replace(/<svg([^>]*)>/, (all, attrs) => {
    let a = attrs.replace(/\s(width|height|style)="[^"]*"/g, '') + diagramSize(attrs);
    if (!/\sid="/.test(a)) a += ` id="${newId}"`;
    return `<svg${a} class="diagram-svg">`;
  });
  return `<figure class="diagram" tabindex="0" role="group" aria-label="Diagram, scrollable">${svg}</figure>\n`;
}

// ─── File Discovery ────────────────────────────────────────────────────────

function findMarkdownFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findMarkdownFiles(full));
    } else if (entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

// ─── Navigation Builder ────────────────────────────────────────────────────

// The spine: seven disciplines (names are the book's structure; questions are the site's own wording)
const DISCIPLINES = [
  { key: 'diagnose', number: 1, name: 'Diagnose', question: 'Where is the AI program actually stuck, and why?' },
  { key: 'prepare',  number: 2, name: 'Prepare',  question: 'Which foundations have to be in place before scale?' },
  { key: 'govern',   number: 3, name: 'Govern',   question: 'How does the enterprise stay in control at deployment speed?' },
  { key: 'design',   number: 4, name: 'Design',   question: 'What system, at what complexity, does the workflow need?' },
  { key: 'operate',  number: 5, name: 'Operate',  question: 'Is it working in production, and do the economics hold?' },
  { key: 'organize', number: 6, name: 'Organize', question: 'Who owns AI, and how does adoption spread?' },
  { key: 'sustain',  number: 7, name: 'Sustain',  question: 'What survives the next model cycle?' },
];
// Each discipline is a real place on the Roman aqueduct of Nîmes, from the spring to the city.
// Sources for the captions are listed on the sources page.
const PLACES = {
  diagnose: {
    alt: 'A Roman engineer kneels at a clear spring and holds a glass of its water up to the light.',
    caption: 'The water came from a spring near Uzès. Everything after it depended on that first choice.',
  },
  prepare: {
    alt: 'Masons lay a stone channel in a long trench. Further on it is covered with slabs and earth.',
    caption: 'Most of the route is a covered channel below the ground. Few people saw it, and nothing worked without it.',
  },
  govern: {
    alt: 'A keeper raises a sluice gate, so that part of the water leaves the basin by a side channel.',
    caption: 'At Uzès, gates in a basin could send the water back to the river Alzon, so the channel could be repaired.',
  },
  design: {
    alt: 'The great bridge being built. A new arch rests on a wooden frame while a treadwheel crane lifts a block.',
    caption: 'The Pont du Gard carries the channel over the river Gardon. The stones left sticking out held the wooden frames.',
  },
  operate: {
    alt: 'Water runs out of a tunnel. An inspector reads its depth on a rod and a boy writes the reading down.',
    caption: 'Past the bridge come the tunnels near Sernhac. On part of the route the channel falls only 7 millimetres in 100 metres.',
  },
  organize: {
    alt: 'A round stone basin takes in the water and shares it out through a row of round holes.',
    caption: 'In Nîmes, a round basin shared the water out through ten openings, to fountains, baths and houses.',
  },
  sustain: {
    alt: 'A worker with a lamp scrapes thick lime from the walls of the covered channel.',
    caption: 'Workers crawled along the channel to clean its walls. Near the bridge, lime still built up to almost half a metre on each side.',
  },
};
const GROUPS = [
  { key: 'start',     name: 'Start here' },
  { key: 'proof',     name: 'Proof' },
  { key: 'reference', name: 'Reference' },
];

function buildNavigation(pages) {
  const byDiscipline = Object.fromEntries(DISCIPLINES.map(d => [d.key, []]));
  const byGroup = Object.fromEntries(GROUPS.map(g => [g.key, []]));
  const hubs = {};
  for (const p of pages) {
    const m = p.meta;
    if (m.slug === 'homepage' || m.layout === 'cover') continue;
    if (m.hub) { hubs[m.discipline] = p; continue; }
    if (m.discipline && byDiscipline[m.discipline]) byDiscipline[m.discipline].push(p);
    else if (m.group && byGroup[m.group]) byGroup[m.group].push(p);
    else console.warn(`  WARN: ${p.filePath} has no discipline/group; it will not appear in navigation`);
  }
  const sortPages = arr => arr.sort((a, b) => ((a.meta.order ?? 99) - (b.meta.order ?? 99)) || String(a.meta.title).localeCompare(String(b.meta.title)));
  const entry = p => ({ title: p.meta.title, slug: p.meta.slug, path: p.outputPath, dek: p.meta.dek || '', tool: !!p.meta.tool, discipline: p.meta.discipline || null });
  const disciplines = DISCIPLINES.map(d => ({
    key: d.key, number: d.number, name: d.name, question: d.question,
    path: hubs[d.key] ? hubs[d.key].outputPath : d.key,
    pages: sortPages(byDiscipline[d.key]).map(entry),
  }));
  const groups = GROUPS.map(g => ({ key: g.key, name: g.name, pages: sortPages(byGroup[g.key]).map(entry) }));
  const tools = disciplines.flatMap(d => d.pages.filter(p => p.tool));
  return { disciplines, groups, tools };
}

function neighbours(nav, page) {
  const m = page.meta;
  const list = m.discipline
    ? (nav.disciplines.find(d => d.key === m.discipline) || { pages: [] }).pages
    : (nav.groups.find(g => g.key === m.group) || { pages: [] }).pages;
  const i = list.findIndex(p => p.slug === m.slug);
  const pick = p => p ? { title: p.title, path: p.path } : null;
  return { prev: i > 0 ? pick(list[i - 1]) : null, next: i >= 0 && i < list.length - 1 ? pick(list[i + 1]) : null };
}

// ─── SEO Generation ────────────────────────────────────────────────────────

function pageUrl(outputPath) {
  return outputPath ? `${SITE_URL}/${outputPath}/` : `${SITE_URL}/`;
}

function generateOgTags(meta, outputPath) {
  const ogTitle = meta.og_title || meta.title;
  const ogDesc = meta.og_description || meta.description;
  const ogImage = `${SITE_URL}/og/${meta.slug}.png`;
  const ogUrl = pageUrl(outputPath);

  return [
    `<meta property="og:title" content="${escHtml(ogTitle)}">`,
    `<meta property="og:description" content="${escHtml(ogDesc)}">`,
    `<meta property="og:image" content="${ogImage}">`,
    `<meta property="og:url" content="${ogUrl}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="The Enterprise AI Operating System">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escHtml(ogTitle)}">`,
    `<meta name="twitter:description" content="${escHtml(ogDesc)}">`,
    `<meta name="twitter:image" content="${ogImage}">`,
  ].join('\n');
}

function generateJsonLd(meta, outputPath, cfg) {
  const url = pageUrl(outputPath);
  const graph = [
    {
      '@type': 'Article',
      headline: meta.title,
      description: meta.description,
      url: url,
      image: `${SITE_URL}/og/${meta.slug}.png`,
      author: { '@type': 'Person', name: 'Sunil Prakash', url: 'https://sunilprakash.com' },
    },
    {
      '@type': 'WebSite',
      name: 'The Enterprise AI Operating System',
      url: SITE_URL + '/',
    },
  ];
  if (cfg && cfg.book && cfg.book.enabled === true) {
    graph.push({
      '@type': 'Book',
      name: cfg.book.title || 'The Enterprise AI Operating System',
      author: { '@type': 'Person', name: 'Sunil Prakash' },
      publisher: cfg.book.publisher || undefined,
      url: `${SITE_URL}/book/`,
    });
  }
  const ld = { '@context': 'https://schema.org', '@graph': graph };
  return `<script type="application/ld+json">${safeJson(ld)}</script>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// JSON that is safe to inline inside a <script> element.
function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// ─── Markdown Link Converter ──────────────────────────────────────────────

function convertMdLinks(html, pages) {
  // Convert href="...something.md" (with an optional #fragment) to a site path. A link to another site stays as it is.
  return html.replace(/href="(?!https?:|\/\/)([^"#]*\.md)(#[^"]*)?"/gi, function(match, mdLink, fragment) {
    var frag = fragment || '';
    // Strip ../ prefixes and normalize
    var cleaned = mdLink.replace(/^(\.\.\/)+/, '');
    // Remove .md extension
    var withoutExt = cleaned.replace(/\.md$/, '');
    // Try to find matching page by output path or filename
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (p.outputPath === withoutExt || p.outputPath.endsWith('/' + withoutExt)) {
        return 'href="' + BASE_PATH + '/' + (p.outputPath || '') + '/' + frag + '"';
      }
    }
    // Try matching just the filename part
    var fileName = withoutExt.split('/').pop();
    for (var j = 0; j < pages.length; j++) {
      var pg = pages[j];
      if (pg.meta.slug === fileName || pg.outputPath.split('/').pop() === fileName) {
        return 'href="' + BASE_PATH + '/' + (pg.outputPath || '') + '/' + frag + '"';
      }
    }
    // Template download links -> static path
    if (mdLink.indexOf('templates/') !== -1) {
      return 'href="' + BASE_PATH + '/static/proof/' + cleaned + frag + '"';
    }
    // If no match found, return as-is but log warning
    console.log('  WARN: Could not resolve .md link: ' + mdLink);
    return match;
  });
}


// Markdown task lists render as bare <input type="checkbox">, which is a form control
// with no accessible name. These are printed checklist marks, so render them as a
// decorative box and keep the item text as the readable content.
function convertTaskCheckboxes(html) {
  return html
    .replace(/<li><input checked(?:="")? disabled(?:="")? type="checkbox">\s*/g, '<li class="task done"><span class="box" aria-hidden="true"></span><span class="task-text">')
    .replace(/<li><input disabled(?:="")? type="checkbox">\s*/g, '<li class="task"><span class="box" aria-hidden="true"></span><span class="task-text">')
    .replace(/(<li class="task(?: done)?"><span class="box" aria-hidden="true"><\/span><span class="task-text">)([\s\S]*?)<\/li>/g, '$1$2</span></li>');
}

// ─── Output Path Helpers ───────────────────────────────────────────────────

function computeOutputPath(filePath, meta) {
  if (meta && meta.permalink) {
    const clean = String(meta.permalink).replace(/^\/+|\/+$/g, '');
    if (!/^[a-z0-9][a-z0-9\-\/]*$/i.test(clean) || clean.includes('..')) {
      throw new Error(`Invalid permalink "${meta.permalink}" (letters, numbers, hyphens and slashes only)`);
    }
    return clean;
  }
  const rel = path.relative(CONTENT_DIR, filePath);
  const parts = rel.split(path.sep);
  const fileName = parts.pop().replace('.md', '');

  // content/index.md -> dist/index.html
  if (parts.length === 0 && fileName === 'index') {
    return '';
  }
  // content/position/the-problem.md -> position/the-problem
  return [...parts, fileName].join('/');
}

function computeDistPath(outputPath) {
  if (outputPath === '') {
    return path.join(DIST_DIR, 'index.html');
  }
  return path.join(DIST_DIR, outputPath, 'index.html');
}

// ─── Static Asset Copy ────────────────────────────────────────────────────

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// ─── Sitemap, Robots, Search Index, 404 ────────────────────────────────────

function generateSitemap(pages) {
  const urls = pages.map(p => {
    const loc = pageUrl(p.outputPath);
    return `  <url><loc>${loc}</loc></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
}

function generateLlmsTxt(nav, pages) {
  const url = p => pageUrl(p);
  const lines = [];
  lines.push('# The Enterprise AI Operating System');
  lines.push('');
  lines.push('> The management system for enterprise AI, by Sunil Prakash. Seven disciplines (Diagnose, Prepare, Govern, Design, Operate, Organize, Sustain), each owning a question the leadership team has to answer. Every page opens with an executive summary: the decision, the cost of skipping it, the metric. Includes the Readiness Diagnostic, proof artifacts, and role-based reading paths.');
  lines.push('');
  lines.push(`Overview: ${url('')}`);
  lines.push(`The operating system on one page: ${url('framework')}`);
  lines.push(`Start by role: ${url('reading-paths')}`);
  lines.push('');
  for (const d of nav.disciplines) {
    lines.push(`## ${d.name}: ${d.question}`);
    lines.push(`- Hub: ${url(d.path)}`);
    for (const p of d.pages) lines.push(`- ${p.title}: ${url(p.path)}${p.dek ? ' : ' + p.dek : ''}`);
    lines.push('');
  }
  for (const g of nav.groups) {
    if (g.key === 'start' || !g.pages.length) continue;
    lines.push(`## ${g.name}`);
    for (const p of g.pages) lines.push(`- ${p.title}: ${url(p.path)}${p.dek ? ' : ' + p.dek : ''}`);
    lines.push('');
  }
  lines.push('## Author');
  lines.push('Sunil Prakash, https://sunilprakash.com. Contact: https://www.linkedin.com/in/sunilprakash. Related: Agent Engineering Lab https://agenticlab.sunilprakash.com, Agent Identity Protocol https://sunilprakash.com/aip/');
  return lines.join('\n') + '\n';
}

function generateRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml`;
}

function generateSearchIndex(pages) {
  return pages.map(p => ({
    title: p.meta.title,
    description: p.meta.description,
    discipline: p.meta.discipline || p.meta.group || '',
    slug: p.meta.slug,
    path: p.outputPath,
    body: p.body.replace(/[#*`>\[\](){}|_~-]/g, ' ').substring(0, 500),
  }));
}

function generate404(common) {
  const layoutPath = path.join(LAYOUTS_DIR, 'standard.html');
  if (!fs.existsSync(layoutPath)) return null;
  const layout = fs.readFileSync(layoutPath, 'utf-8');
  const data = Object.assign({}, common, {
    title: 'Page not found',
    pageTitle: 'Page not found · The Enterprise AI Operating System',
    description: 'The page you are looking for does not exist.',
    slug: '404',
    dek: '',
    content: '<div class="error-page"><p class="label">Error 404</p><p>This page does not exist. Use search (<kbd>⌘K</kbd>) or start from the <a href="' + BASE_PATH + '/">overview</a>.</p></div>',
    ogTags: '',
    jsonLd: '',
    canonicalPath: '404',
    hasMermaidAttr: '',
    breadcrumb: `<a href="${BASE_PATH}/">Operating System</a><span class="sep">/</span><span>Not found</span>`,
    rail: '',
    summaryBox: '',
    related: '',
    prevNext: '',
    readingTime: '',
    disciplineKey: '',
  });
  return renderTemplate(layout, data);
}

// ─── Sharing pictures ──────────────────────────────────────────────────────

const OG_W = 1200;
const OG_H = 630;
const OG_PICTURES = path.join(ROOT, 'static', 'aqueduct');
const OG_INK = '#0b2321';
const OG_SOFT = '#445957';
const OG_RIVER = '#1d675f';
const OG_BED = '#dde7e6';

// Letters are drawn as shapes taken from Marcellus (scripts/make-outlines.py), so the
// cards come out the same on a laptop and on the build server, whatever fonts they have.
const MARCELLUS = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'marcellus-outlines.json'), 'utf-8'));

function setLine(text, size) {
  const scale = size / MARCELLUS.unitsPerEm;
  let x = 0;
  let shapes = '';
  const chars = [...String(text)];
  chars.forEach((char, i) => {
    const letter = MARCELLUS.letters[char];
    if (!letter) throw new Error(`Sharing picture for "${text}": no letter shape for "${char}". Add it in scripts/make-outlines.py.`);
    if (letter[1]) shapes += `<path transform="translate(${(x * scale).toFixed(2)} 0) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${letter[1]}"/>`;
    x += letter[0] + (MARCELLUS.kerning[char + chars[i + 1]] || 0);
  });
  return { width: x * scale, shapes };
}

// Break text into lines that fit, and return it as SVG with the height it takes.
function setText(text, { size, color, width, x, y, leading = 1.12 }) {
  const lines = [];
  let current = '';
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const next = current ? `${current} ${word}` : word;
    if (current && setLine(next, size).width > width) { lines.push(current); current = word; } else current = next;
  }
  lines.push(current);
  const step = size * leading;
  const svg = lines.map((l, i) => `<g transform="translate(${x} ${(y + size * 0.78 + i * step).toFixed(1)})">${setLine(l, size).shapes}</g>`).join('');
  return { svg: `<g fill="${color}">${svg}</g>`, height: size * 0.78 + (lines.length - 1) * step };
}

// A discipline page shows its own place on the aqueduct and how far along the water is.
// Every other page shows the bridge.
async function ogCard({ title, line, discipline }) {
  const x = 64;
  const picture = discipline
    ? { input: await sharp(path.join(OG_PICTURES, `${discipline.key}.webp`)).resize(660, 440).png().toBuffer(), left: OG_W - 668, top: 128 }
    : { input: await sharp(path.join(OG_PICTURES, 'hero-wide.webp')).resize(OG_W, 400).png().toBuffer(), left: 0, top: OG_H - 400 };
  const width = discipline ? 470 : 640;
  const size = title.length > 44 ? 46 : title.length > 24 ? 54 : 68;
  const lineWidth = discipline ? 430 : 560;
  const measure = setText(title, { size, width, x, y: 0 }).height + 34 + setText(line, { size: 26, width: lineWidth, x, y: 0, leading: 1.3 }).height;
  const top = discipline ? Math.max(70, (OG_H - 40 - measure) / 2) : 64;
  const heading = setText(title, { size, color: OG_INK, width, x, y: top });
  const sub = setText(line, { size: 26, color: OG_SOFT, width: lineWidth, x, y: top + heading.height + 34, leading: 1.3 });
  const water = discipline
    ? `<rect width="${OG_W}" height="14" fill="${OG_BED}"/><rect width="${Math.round(OG_W * discipline.number / DISCIPLINES.length)}" height="14" fill="${OG_RIVER}"/>${setText('The Enterprise AI Operating System', { size: 23, color: OG_RIVER, width: 480, x, y: OG_H - 64 }).svg}`
    : '';
  const words = `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}">${water}${heading.svg}${sub.svg}</svg>`;
  return sharp({ create: { width: OG_W, height: OG_H, channels: 3, background: '#ffffff' } })
    .composite([picture, { input: Buffer.from(words), left: 0, top: 0 }])
    .png({ palette: true, quality: 90, effort: 7 })
    .toBuffer();
}

async function generateOGImages(pages) {
  if (!sharp) throw new Error('sharp is not installed, so the sharing pictures cannot be made. Run npm ci.');
  const dir = path.join(DIST_DIR, 'og');
  fs.mkdirSync(dir, { recursive: true });
  const cover = await ogCard({ title: 'The Enterprise AI Operating System', line: 'Seven disciplines, from the spring to the city' });
  fs.writeFileSync(path.join(dir, 'default.png'), cover);
  await Promise.all(pages.map(async ({ meta }) => {
    const discipline = DISCIPLINES.find(d => d.key === meta.discipline);
    const card = meta.slug === 'homepage' ? cover : await ogCard({
      title: meta.og_title || meta.title,
      line: discipline ? discipline.question : 'The Enterprise AI Operating System',
      discipline,
    });
    fs.writeFileSync(path.join(dir, `${meta.slug}.png`), card);
  }));
  console.log(`  Generated: og/ (${pages.length} image(s))`);
}

// ─── Frontmatter contract ──────────────────────────────────────────────────

const LAYOUTS = ['cover', 'hub', 'standard', 'showcase', 'tool', 'book'];

// Every page must declare where it sits and what layout renders it. A page that
// declares neither would build fine and then be unreachable, so this is fatal.
function validateFrontmatter(pages) {
  const errors = [];
  const disciplineKeys = DISCIPLINES.map(d => d.key);
  const groupKeys = GROUPS.map(g => g.key);
  for (const p of pages) {
    const m = p.meta;
    const where = path.relative(ROOT, p.filePath);
    if (!m.title) errors.push(`${where}: missing title`);
    if (!m.slug) errors.push(`${where}: missing slug`);
    if (!LAYOUTS.includes(m.layout)) errors.push(`${where}: unknown layout "${m.layout}" (expected one of ${LAYOUTS.join(', ')})`);
    const isCover = m.layout === 'cover';
    if (!isCover) {
      if (m.discipline && !disciplineKeys.includes(m.discipline)) errors.push(`${where}: unknown discipline "${m.discipline}"`);
      if (m.group && !groupKeys.includes(m.group)) errors.push(`${where}: unknown group "${m.group}"`);
      if (!m.discipline && !m.group) errors.push(`${where}: needs a discipline or a group, or it will not appear in navigation`);
    }
    if (m.hub) {
      if (!m.permalink) errors.push(`${where}: hub page needs a permalink`);
      if (!Array.isArray(m.decisions) || m.decisions.length === 0) errors.push(`${where}: hub page needs decisions`);
      if (!m.question) errors.push(`${where}: hub page needs a question`);
    }
    if (m.summary) {
      if (typeof m.summary !== 'object' || Array.isArray(m.summary)) errors.push(`${where}: summary must be a mapping of decide, cost, metric`);
      else for (const k of Object.keys(m.summary)) {
        if (!['decide', 'cost', 'metric'].includes(k)) errors.push(`${where}: unexpected summary key "${k}"`);
      }
    }
  }
  if (errors.length) throw new Error('Frontmatter errors:\n  ' + errors.join('\n  '));
}

// ─── Page data assembly ────────────────────────────────────────────────────

const pad2 = n => String(n).padStart(2, '0');
const REDIRECTS = { 'architecture/index': 'design' };

function disciplineOf(meta) { return DISCIPLINES.find(d => d.key === meta.discipline) || null; }

function readingTime(body) {
  const w = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(w / 230))} min read`;
}

function renderBreadcrumb(meta, nav, d) {
  const home = `<a href="${BASE_PATH}/">Operating System</a>`;
  if (d) {
    const hub = nav.disciplines.find(x => x.key === d.key);
    return `${home}<span class="sep">/</span><a href="${BASE_PATH}/${hub.path}/">${d.name}</a>`;
  }
  const g = GROUPS.find(x => x.key === meta.group);
  return `${home}<span class="sep">/</span><span>${g ? g.name : ''}</span>`;
}

function renderRail(meta, nav) {
  const d = nav.disciplines.find(x => x.key === meta.discipline);
  const g = !d && meta.group !== 'start' ? nav.groups.find(x => x.key === meta.group) : null;
  const src = d || g;
  if (!src || src.pages.length < 2) return '';
  const items = src.pages.map(p => `<li class="${p.slug === meta.slug ? 'current' : ''}"><a href="${BASE_PATH}/${p.path}/">${escHtml(p.title)}</a></li>`).join('');
  return `<span class="label">In ${escHtml(src.name)}</span><ol>${items}</ol>`;
}

function renderSummaryBox(summary) {
  if (!summary || !(summary.decide || summary.cost || summary.metric)) return '';
  const row = (k, v) => v ? `<div class="k">${k}</div><p class="v">${escHtml(v)}</p>` : '';
  return `<aside class="summary-box" aria-label="Executive summary">${row('The decision', summary.decide)}${row('Cost of skipping', summary.cost)}${row('The metric', summary.metric)}</aside>`;
}

function renderPrevNext(nb) {
  if (!nb.prev && !nb.next) return '';
  const a = (p, cls, label) => p ? `<a class="${cls}" href="${BASE_PATH}/${p.path}/"><span class="label">${label}</span>${escHtml(p.title)}</a>` : '<span></span>';
  return `<nav class="prevnext" aria-label="Previous and next">${a(nb.prev, 'prev', 'Previous')}${a(nb.next, 'next', 'Next')}</nav>`;
}

function renderRelated(meta, pagesBySlug) {
  const slugs = Array.isArray(meta.related) ? meta.related : [];
  const items = slugs.map(sl => pagesBySlug[sl]).filter(Boolean)
    .map(p => `<li><a href="${BASE_PATH}/${p.outputPath}/">${escHtml(p.meta.title)}</a></li>`).join('');
  return items ? `<section class="related"><span class="label">Related</span><ul>${items}</ul></section>` : '';
}

function renderFooterLists(nav) {
  const li = (href, text) => `<li><a href="${BASE_PATH}/${href}">${escHtml(text)}</a></li>`;
  const group = key => (nav.groups.find(g => g.key === key) || { pages: [] }).pages;
  return {
    footerDisciplines: nav.disciplines.map(d => li(d.path + '/', d.name)).join(''),
    footerStart: [li('', 'Overview'), li('framework/', 'The operating system on one page'), li('reading-paths/', 'Start by role'), li('assessment/tool/', 'Readiness Diagnostic')].join(''),
    footerProof: group('proof').map(p => li(p.path + '/', p.title)).join(''),
    footerReference: group('reference').map(p => li(p.path + '/', p.title)).join(''),
  };
}

// The cover's walk from the spring to the city. js/pages/way.js draws the channel between the pictures.
function renderPlaces() {
  const items = DISCIPLINES.map(d => {
    const { alt, caption } = PLACES[d.key];
    return `<li><a href="${BASE_PATH}/${d.key}/"><img src="${BASE_PATH}/static/aqueduct/${d.key}.webp" alt="${escHtml(alt)}" loading="lazy" width="1200" height="800"><b>${escHtml(d.name)}</b><span>${escHtml(d.question)}</span></a><p>${escHtml(caption)}</p></li>`;
  });
  return `<ol class="way">${items.join('')}</ol>`;
}

function renderBookStrip(meta, cfg) {
  if (cfg.book.enabled !== true || !Array.isArray(cfg.book.chapters)) return '';
  const chs = cfg.book.chapters.filter(c => c.discipline === meta.discipline);
  if (!chs.length) return '';
  const list = chs.map(c => `Chapter ${c.n}${c.title ? ': ' + escHtml(c.title) : ''}`).join(', ');
  return `<aside class="book-strip"><span class="label">In the book</span> ${list}</aside>`;
}

function renderHubBits(page, nav, pagesBySlug, cfg) {
  const d = disciplineOf(page.meta);
  const disc = nav.disciplines.find(x => x.key === d.key);
  const decisions = Array.isArray(page.meta.decisions) ? page.meta.decisions : [];
  const hubDecisions = `<ol>${decisions.map(x => `<li>${escHtml(x)}</li>`).join('')}</ol>`;
  const card = (p, i, label) => {
    const src = pagesBySlug[p.slug];
    const rt = src ? readingTime(src.body) : '';
    return `<a class="card" href="${BASE_PATH}/${p.path}/"><div><h3>${escHtml(p.title)}</h3>${p.dek ? `<p>${escHtml(p.dek)}</p>` : ''}</div><span class="rt">${rt}</span></a>`;
  };
  const readPages = disc.pages.filter(p => !p.tool);
  const toolPages = disc.pages.filter(p => p.tool);
  const hubPages = readPages.map((p, i) => card(p, i)).join('');
  const hubTools = toolPages.map(p => card(p, 0, 'Tool')).join('');
  const proofSlugs = Array.isArray(page.meta.proof) ? page.meta.proof : [];
  const hubProof = proofSlugs.map(sl => pagesBySlug[sl]).filter(Boolean)
    .map(p => card({ path: p.outputPath, title: p.meta.title, dek: p.meta.dek, slug: p.meta.slug }, 0, 'Proof')).join('');
  const nextD = DISCIPLINES[(d.number) % DISCIPLINES.length];
  const nextDisc = nav.disciplines.find(x => x.key === nextD.key);
  const nextDiscipline = `<h2 class="section-h">Next discipline</h2><a href="${BASE_PATH}/${nextDisc.path}/">${nextD.name}<span class="q">${escHtml(nextD.question)}</span></a>`;
  return { hubDecisions, hubPages, hubTools, hubProof, nextDiscipline };
}

function pageData(page, nav, cfg, pagesBySlug, contentHtml, layoutName, common) {
  const meta = page.meta;
  const d = disciplineOf(meta);
  const nb = neighbours(nav, page);
  const data = Object.assign({}, common, {
    title: meta.title,
    pageTitle: meta.slug === 'homepage' ? 'The Enterprise AI Operating System: the management system for enterprise AI' : `${meta.title} · The Enterprise AI Operating System`,
    description: meta.description || '',
    dek: meta.dek || '',
    slug: meta.slug,
    layoutName,
    content: contentHtml,
    ogTags: generateOgTags(meta, page.outputPath),
    jsonLd: generateJsonLd(meta, page.outputPath, cfg),
    canonicalPath: page.outputPath === '' ? '' : page.outputPath + '/',
    hasMermaidAttr: hasMermaid ? ' data-has-mermaid="true"' : '',
    interactiveSlot: layoutName === 'showcase' ? '<div id="interactive" class="interactive-mount"></div>' : '',
    pageScript: (layoutName === 'showcase' && fs.existsSync(path.join(ROOT, 'js', 'pages', `${meta.slug}.js`)))
      ? `<script src="${BASE_PATH}/js/vendor/d3.v7.min.js"></script>\n<script src="${BASE_PATH}/js/pages/${meta.slug}.js"></script>` : '',
    showcaseHeader: (layoutName === 'showcase' && !/showcase-hero/.test(contentHtml))
      ? `<header class="page-header"><h1>${escHtml(meta.title)}</h1>${meta.dek ? `<p class="dek">${escHtml(meta.dek)}</p>` : ''}<div class="page-actions"><span class="meta">${readingTime(page.body)}</span><div class="share"><button type="button" class="share-btn" aria-haspopup="true" aria-expanded="false">Share</button><div class="share-menu"></div></div><button type="button" class="print-btn">Print brief</button></div></header>`
      : '',
    disciplineKey: d ? d.key : (meta.group || ''),
    placeAlt: d ? PLACES[d.key].alt : '',
    placeCaption: d ? PLACES[d.key].caption : '',
    disciplineName: d ? d.name : '',
    disciplineNumber: d ? pad2(d.number) : '',
    disciplineQuestion: d ? d.question : '',
    disciplinePath: d ? (nav.disciplines.find(x => x.key === d.key) || {}).path || d.key : '',
    breadcrumb: renderBreadcrumb(meta, nav, d),
    rail: meta.hub ? '' : renderRail(meta, nav),
    summaryBox: renderSummaryBox(meta.summary),
    prevNext: meta.hub ? '' : renderPrevNext(nb),
    related: renderRelated(meta, pagesBySlug),
    readingTime: readingTime(page.body),
    bookStrip: renderBookStrip(meta, cfg),
    toolScript: meta.tool_script || 'readiness',
  });
  if (meta.hub) Object.assign(data, renderHubBits(page, nav, pagesBySlug, cfg));
  if (meta.discipline && !meta.tool && !meta.hub && !meta.summary) console.warn(`  WARN: no summary: ${path.relative(ROOT, page.filePath)}`);
  return data;
}

function writeRedirects() {
  let n = 0;
  for (const [from, to] of Object.entries(REDIRECTS)) {
    const target = `${BASE_PATH}/${to}/`;
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${SITE_URL}/${to}/"><title>Redirecting</title></head><body><a href="${target}">${to}</a></body></html>`;
    const dest = path.join(DIST_DIR, from, 'index.html');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html, 'utf-8');
    n++;
  }
  if (n) console.log(`  Redirects: ${n}`);
}

// ─── Main Build ────────────────────────────────────────────────────────────

async function build() {
  const startTime = Date.now();
  console.log('Building The Enterprise AI Operating System...\n');
  const cfg = loadSiteConfig();

  // 1. Clean dist
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST_DIR, { recursive: true });
  console.log('  Cleaned dist/');

  // 2. Find markdown files
  const mdFiles = findMarkdownFiles(CONTENT_DIR);
  if (mdFiles.length === 0) {
    throw new Error('No markdown files found in content/; refusing to publish an empty site');
  }
  console.log(`  Found ${mdFiles.length} content file(s)`);

  // 3. Parse all files
  const pages = [];
  for (const filePath of mdFiles) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const { meta, body } = parseFrontmatter(raw, filePath);
    const outputPath = computeOutputPath(filePath, meta);
    pages.push({ meta, body, filePath, outputPath });
  }
  const dupSlugs = pages.map(p => p.meta.slug).filter((v, i, a) => a.indexOf(v) !== i);
  const dupPaths = pages.map(p => p.outputPath).filter((v, i, a) => a.indexOf(v) !== i);
  if (dupSlugs.length || dupPaths.length) {
    throw new Error(`Route collision: duplicate slug(s) ${[...new Set(dupSlugs)].join(', ') || 'none'}; duplicate path(s) ${[...new Set(dupPaths)].join(', ') || 'none'}`);
  }
  for (const [from] of Object.entries(REDIRECTS)) {
    if (pages.some(p => p.outputPath === from)) throw new Error(`Redirect "${from}" collides with a real page`);
  }
  validateFrontmatter(pages);
  const pagesBySlug = Object.fromEntries(pages.map(p => [p.meta.slug, p]));

  // 4. Build navigation. Pages the switch turns off are excluded everywhere,
  //    not just from the render loop, so they cannot leak into sitemap, search
  //    index, navigation data, llms.txt or OG images.
  const activePages = pages.filter(p => !(p.meta.layout === 'book' && cfg.book.enabled !== true));
  const nav = buildNavigation(activePages);
  const navDataJson = safeJson(nav);
  const common = Object.assign({
    basePath: BASE_PATH,
    navDataJson,
    bookEnabled: cfg.book.enabled === true,
    year: new Date().getFullYear(),
  }, renderFooterLists(nav));

  // 5. Configure marked
  configureMarked();

  // 6. Render each page
  let rendered = 0;
  let errors = 0;

  for (const page of activePages) {
    let layoutName = page.meta.layout;

    // Showcase JS fallback
    if (layoutName === 'showcase') {
      const jsPath = path.join(ROOT, 'js', 'pages', `${page.meta.slug}.js`);
      if (!fs.existsSync(jsPath)) {
        layoutName = 'standard';
      }
    }

    // A page with a file in pictures/ is told in pictures, with its text folded below
    const told = readPicturePage(page.outputPath, BASE_PATH);
    if (told) layoutName = 'pictured';

    const layoutPath = path.join(LAYOUTS_DIR, `${layoutName}.html`);
    if (!fs.existsSync(layoutPath)) {
      console.error(`  ERROR: Layout "${layoutName}" not found, skipping ${page.filePath}`);
      errors++;
      continue;
    }
    const layout = fs.readFileSync(layoutPath, 'utf-8');

    hasMermaid = false;
    resetHeadingIds();
    let body = page.body;
    if (layoutName !== 'cover') body = body.replace(/^\s*#\s+[^\n]+\n+/, '');
    let contentHtml = marked.parse(body);
    contentHtml = convertMdLinks(contentHtml, activePages);
    contentHtml = convertTaskCheckboxes(contentHtml);
    if (layoutName === 'cover') contentHtml = contentHtml.replace('<!-- seven places -->', renderPlaces);
    if (told) contentHtml = foldParts(contentHtml, told.folds, page.outputPath);

    const data = pageData(page, nav, cfg, pagesBySlug, contentHtml, layoutName, common);
    if (told) Object.assign(data, { pictured: true, lede: told.lede, pictures: told.html });
    const html = renderTemplate(layout, data);

    const distPath = computeDistPath(page.outputPath);
    fs.mkdirSync(path.dirname(distPath), { recursive: true });
    fs.writeFileSync(distPath, html, 'utf-8');
    rendered++;
    console.log(`  Rendered: ${page.outputPath || 'index'} (${layoutName})`);
  }

  // 7. Sitemap, robots, search index, nav.json, redirects
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), generateSitemap(activePages), 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), generateRobotsTxt(), 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'search-index.json'), JSON.stringify(generateSearchIndex(activePages), null, 2), 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'nav.json'), navDataJson, 'utf-8');
  console.log('  Generated: sitemap.xml, robots.txt, search-index.json, nav.json');
  writeRedirects();

  // 8. 404
  const html404 = generate404(common);
  if (html404) {
    fs.writeFileSync(path.join(DIST_DIR, '404.html'), html404, 'utf-8');
    console.log('  Generated: 404.html');
  }

  // 9. OG images
  await generateOGImages(activePages);

  // 10. Static assets
  for (const dir of STATIC_DIRS) {
    const src = path.join(ROOT, dir);
    const dest = path.join(DIST_DIR, dir);
    copyDirSync(src, dest);
  }
  console.log(`  Copied: ${STATIC_DIRS.join(', ')}`);
  fs.mkdirSync(path.join(DIST_DIR, 'static'), { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'static', 'llms.txt'), generateLlmsTxt(nav, activePages), 'utf-8');
  console.log('  Generated: static/llms.txt');

  if (missingDiagrams.size) {
    console.warn(`  WARN: ${missingDiagrams.size} diagram(s) not pre-rendered; those pages load the client-side renderer. Run: node scripts/prerender-mermaid.js`);
  } else {
    console.log('  Diagrams: all pre-rendered (no client-side renderer loaded)');
  }

  const elapsed = Date.now() - startTime;
  console.log(`\nBuild complete: ${rendered} page(s), ${errors} error(s) in ${elapsed}ms`);
  if (errors > 0) process.exitCode = 1;
}

module.exports = { PLACES, renderTemplate, parseFrontmatter, buildNavigation, neighbours, computeOutputPath, loadSiteConfig, DISCIPLINES, GROUPS, build, diagramHash, extractMermaidBlocks, normalizeMermaid, DIAGRAM_DIR };

if (require.main === module) {
  build().catch(err => {
    console.error('FATAL build error:', err);
    process.exitCode = 1;
  });
}
