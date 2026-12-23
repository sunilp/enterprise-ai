#!/usr/bin/env node
/**
 * prerender-mermaid.js
 *
 * Renders every ```mermaid fence in content/ to a static SVG in static/diagrams/,
 * so pages ship the diagram instead of a 900KB client-side renderer. build.js inlines
 * the SVG when a matching file exists and falls back to the client renderer when it
 * does not, so this script is optional for a build but should be re-run whenever a
 * diagram changes.
 *
 * Run locally (needs the Playwright chromium used elsewhere in this repo):
 *   PLAYWRIGHT_BROWSERS_PATH=<path-to>/pw-browsers node scripts/prerender-mermaid.js
 *   node scripts/prerender-mermaid.js --check     # fail if any diagram is missing
 *
 * The rendered SVGs are committed, so CI never needs a browser.
 */
const fs = require('fs');
const path = require('path');
const { diagramHash, extractMermaidBlocks, DIAGRAM_DIR } = require('../build.js');

const ROOT = path.join(__dirname, '..');
const CHECK_ONLY = process.argv.includes('--check');

function allBlocks() {
  const out = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name.endsWith('.md')) {
      for (const src of extractMermaidBlocks(fs.readFileSync(f, 'utf-8'))) {
        out.push({ file: path.relative(ROOT, f), src, hash: diagramHash(src) });
      }
    }
  });
  walk(path.join(ROOT, 'content'));
  return out;
}

const blocks = allBlocks();
const seen = new Map();
for (const b of blocks) if (!seen.has(b.hash)) seen.set(b.hash, b);
const unique = [...seen.values()];
const missing = unique.filter(b => !fs.existsSync(path.join(DIAGRAM_DIR, b.hash + '.svg')));

console.log(`${blocks.length} mermaid block(s), ${unique.length} unique, ${missing.length} missing`);

if (CHECK_ONLY) {
  if (missing.length) {
    console.error('Missing pre-rendered diagrams:');
    missing.forEach(b => console.error(`  ${b.hash}  ${b.file}`));
    process.exitCode = 1;
  } else {
    console.log('prerender-mermaid: all diagrams present');
  }
  return;
}

if (!missing.length) { console.log('nothing to render'); return; }

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); }
  catch (e) {
    console.error('playwright is not installed here. Install it in a scratch dir and run with NODE_PATH set, or render on a machine that has it.');
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(DIAGRAM_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  // Mermaid sizes every box to its words, so it has to measure them in the site's own font.
  const font = fs.readFileSync(path.join(ROOT, 'fonts', 'anek-latin.woff2')).toString('base64');
  await page.setContent(`<!doctype html><html><head><style>@font-face{font-family:"Anek Latin";font-weight:100 800;src:url(data:font/woff2;base64,${font}) format("woff2")}body{font-family:"Anek Latin"}</style></head><body>Aa<div id="out"></div></body></html>`);
  await page.evaluate(() => document.fonts.load('20px "Anek Latin"'));
  await page.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js' });
  await page.evaluate(() => {
    /* global mermaid */
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      themeVariables: {
        primaryColor: '#ffffff',
        primaryTextColor: '#0b2321',
        primaryBorderColor: '#1d675f',
        lineColor: '#445957',
        secondaryColor: '#dde7e6',
        tertiaryColor: '#f2f5f4',
        background: '#f2f5f4',
        mainBkg: '#ffffff',
        nodeBorder: '#1d675f',
        clusterBkg: '#dde7e6',
        clusterBorder: '#afc6c3',
        titleColor: '#0b2321',
        edgeLabelBackground: '#f2f5f4',
        fontFamily: '"Anek Latin", sans-serif',
        fontSize: '20px',
      },
      // No "today" line: these are still pictures. Labels on arrows get a solid ground so the line never runs through them.
      themeCSS: '.grid .tick text{font-size:15px} .grid .tick{opacity:1!important} .grid .tick line{stroke:#c9d5d3;opacity:1} .grid .tick text{stroke:none;fill:#445957} .titleText{font-size:20px} .today{display:none} .cluster-label text{paint-order:stroke;stroke:#dde7e6;stroke-width:9px;stroke-linejoin:round} .edgeLabel rect{opacity:1!important;fill:#f2f5f4!important}',
      flowchart: { curve: 'basis', htmlLabels: false, useMaxWidth: true, rankSpacing: 42, nodeSpacing: 34, padding: 20, subGraphTitleMargin: { top: 6, bottom: 26 } },
      sequence: { useMaxWidth: true },
      gantt: { useMaxWidth: true, useWidth: 960, fontSize: 16, sectionFontSize: 17, barHeight: 32, barGap: 8, topPadding: 64, leftPadding: 150, axisFormat: '%b %Y' },
      pie: { useMaxWidth: true },
      xyChart: { useMaxWidth: true },
      quadrantChart: { useMaxWidth: true, chartWidth: 720, chartHeight: 600, titleFontSize: 21, quadrantLabelFontSize: 18, xAxisLabelFontSize: 17, yAxisLabelFontSize: 17, pointLabelFontSize: 16, pointTextPadding: 8 },
    });
  });

  let ok = 0, failed = [];
  for (const b of missing) {
    try {
      const svg = await page.evaluate(async (src) => {
        const { svg } = await mermaid.render('d' + Math.abs([...src].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), src);
        const out = document.getElementById('out');
        out.innerHTML = svg;
        // Group titles go to the left of their box and on top, so an arrow stops at the words instead of crossing them.
        out.querySelectorAll('g.cluster').forEach(g => {
          const box = g.querySelector('rect'), label = g.querySelector('.cluster-label');
          if (!box || !label) return;
          label.setAttribute('transform', `translate(${+box.getAttribute('x') + 14}, ${+box.getAttribute('y') + 7})`);
          label.querySelectorAll('text, tspan').forEach(t => { t.style.textAnchor = 'start'; });
          g.closest('.root').appendChild(label);
        });
        const sizes = [...out.querySelectorAll('text')].filter(t => t.textContent.trim()).flatMap(t => [...t.querySelectorAll('tspan'), t].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(e => parseFloat(getComputedStyle(e).fontSize)));
        const done = new XMLSerializer().serializeToString(out.querySelector('svg'));
        out.innerHTML = '';
        return done.replace('<svg ', `<svg data-letter="${Math.min(...sizes)}" `);
      }, b.src);
      if (!svg || !svg.includes('<svg')) throw new Error('empty svg');
      fs.writeFileSync(path.join(DIAGRAM_DIR, b.hash + '.svg'), svg, 'utf-8');
      ok++;
      console.log(`  rendered ${b.hash}  ${b.file}`);
    } catch (e) {
      failed.push(`${b.file} (${b.hash}): ${e.message}`);
    }
  }
  await browser.close();
  console.log(`rendered ${ok}, failed ${failed.length}`);
  if (failed.length) { failed.forEach(f => console.error('  ' + f)); process.exitCode = 1; }
})();
