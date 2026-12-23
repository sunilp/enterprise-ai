// Folded parts of a page told in pictures: open all of them, open the one a link points to,
// and open everything for print.
(function () {
  'use strict';
  var parts = [].slice.call(document.querySelectorAll('.part'));
  var all = document.querySelector('.open-all');
  if (!parts.length || !all) return;

  function isOpen(p) { return p.open; }
  function label() { all.textContent = parts.every(isOpen) ? 'Close all parts' : 'Open all parts'; }
  function set(open) { parts.forEach(function (p) { p.open = open; }); label(); }

  all.addEventListener('click', function () { set(!parts.every(isOpen)); });
  parts.forEach(function (p) { p.addEventListener('toggle', label); });

  function openLinked() {
    var target = null;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    var part = target && target.closest('.part');
    if (!part) return;
    part.open = true;
    target.scrollIntoView();
    // the next Tab goes on from here: the part's own line, or the heading further down in it
    var spot = target.closest('summary') || target;
    if (spot === target && target.tabIndex < 0) target.tabIndex = -1;
    spot.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', openLinked);
  // a second press on the same link does not change the address, so listen for the press too.
  // The browser's own jump would take the focus away again, so it stays out of it
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') !== location.hash || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); openLinked();
  });
  openLinked();
  label();
  all.hidden = false;

  var before = null;
  window.addEventListener('beforeprint', function () { before = parts.map(isOpen); set(true); });
  window.addEventListener('afterprint', function () {
    if (before) parts.forEach(function (p, i) { p.open = before[i]; });
    before = null; label();
  });
})();
