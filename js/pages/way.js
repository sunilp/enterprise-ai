// The water on the cover: a channel that winds from the spring to the city and fills as you read.
(function () {
  var way = document.querySelector('.way'); if (!way) return;
  var NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svg = document.createElementNS(NS, 'svg'), bed = document.createElementNS(NS, 'path'), water = document.createElementNS(NS, 'path');
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'channel'); bed.setAttribute('class', 'bed'); water.setAttribute('class', 'water'); svg.append(bed, water); way.prepend(svg);
  var len = 0, ys = [];
  function draw() {
    var W = way.getBoundingClientRect(), one = getComputedStyle(way).gridTemplateColumns.split(' ').length < 2, P = [];
    way.querySelectorAll('li').forEach(function (li, i) { var b = li.querySelector('img').getBoundingClientRect(), y = b.top - W.top + b.height * .56; P.push([one ? 7 : (i % 2 ? b.left - W.left - 6 : b.right - W.left + 6), y]); });
    var x0 = one ? 7 : W.width / 2, d = 'M' + x0 + ',0', q = [x0, 0];
    P.forEach(function (p) { var m = (p[1] - q[1]) / 2; d += 'C' + q[0] + ',' + (q[1] + m) + ' ' + p[0] + ',' + (p[1] - m) + ' ' + p[0] + ',' + p[1]; q = p; });
    svg.setAttribute('viewBox', '0 0 ' + W.width + ' ' + W.height); bed.setAttribute('d', d); water.setAttribute('d', d); len = water.getTotalLength(); water.style.strokeDasharray = len;
    ys = []; for (var i = 0; i <= 120; i++) ys.push(water.getPointAtLength(len * i / 120).y); flow();
  }
  function flow() {
    var y = still ? 1e9 : innerHeight * .72 - way.getBoundingClientRect().top, i = 0; while (i < 120 && ys[i] < y) i++;
    water.style.strokeDashoffset = len * (1 - i / 120);
  }
  addEventListener('scroll', flow, { passive: true }); new ResizeObserver(draw).observe(way); draw();
})();
