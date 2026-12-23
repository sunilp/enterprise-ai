/* =============================================================================
   homepage.js -- the small radar beside the diagnostic on the cover
   The Enterprise AI Operating System -- sunilprakash.com/enterprise-ai
   ============================================================================= */

(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initRadar() {
    var host = document.getElementById('cover-radar');
    if (!host || typeof d3 === 'undefined') return;
    var W = 300, H = 260, cx = 150, cy = 132, R = 92;
    var axes = ['Data', 'Process', 'Talent', 'Governance', 'Organization'];
    var vals = [3.2, 2.6, 2.9, 2.1, 2.4];
    var svg = d3.select(host).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('aria-hidden', 'true');
    var ang = function (i) { return (Math.PI * 2 * i / axes.length) - Math.PI / 2; };
    [1, 2, 3, 4, 5].forEach(function (lvl) {
      var r = R * lvl / 5;
      svg.append('polygon')
        .attr('points', axes.map(function (_, i) { return (cx + r * Math.cos(ang(i))) + ',' + (cy + r * Math.sin(ang(i))); }).join(' '))
        .attr('fill', 'none').attr('stroke', 'rgba(227,180,92,' + (lvl === 5 ? 0.5 : 0.18) + ')').attr('stroke-width', 1);
    });
    axes.forEach(function (a, i) {
      svg.append('line').attr('x1', cx).attr('y1', cy).attr('x2', cx + R * Math.cos(ang(i))).attr('y2', cy + R * Math.sin(ang(i))).attr('stroke', 'rgba(227,180,92,.25)');
      svg.append('text').attr('x', cx + (R + 16) * Math.cos(ang(i))).attr('y', cy + (R + 16) * Math.sin(ang(i)) + 4)
        .attr('text-anchor', 'middle').attr('fill', '#e3b45c').attr('font-family', 'Anek Latin, sans-serif').attr('font-size', 10).text(a);
    });
    var pts = vals.map(function (v, i) { var r = R * v / 5; return (cx + r * Math.cos(ang(i))) + ',' + (cy + r * Math.sin(ang(i))); }).join(' ');
    var poly = svg.append('polygon').attr('points', pts).attr('fill', 'rgba(227,180,92,.18)').attr('stroke', '#e3b45c').attr('stroke-width', 1.5);
    if (!reduced) { poly.style('opacity', 0).transition().delay(300).duration(700).style('opacity', 1); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initRadar); else initRadar();
})();
