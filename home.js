/* Home page: picking an element changes the big tile and regrows the crystal. Without this script the tiles are plain links. */
(function () {
  var picks = window.CLAYTONE_PICKS, C = (typeof ClaytoniumCrystal !== 'undefined') ? ClaytoniumCrystal : null;
  if (!picks || !C) return;
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), homeart = $('homeart'), pickart = $('pickart'), homecopy = $('homecopy'), pickcopy = $('pickcopy');
  var tiles = document.querySelectorAll('.tile[data-k]');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  var homeOpts = { gem: C.gems.claytonium, size: function (w, h) { return Math.min(h * 0.74, w * 0.7); }, x: function (w) { return w * 0.71; }, glow: [255, 214, 64] };
  var crystal = new C($('gem'), homeOpts);
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = null;

  function show(k) {
    current = k;
    var d = k && picks[k];
    homeart.hidden = !!d; homecopy.hidden = !!d; pickart.hidden = !d; pickcopy.hidden = !d;
    var band = $('band');
    if (d) {
      var ink = (k === 'trek' || k === 'hands' || k === 'shift' || k === 'vox') ? '#0c1a3a' : '#ffffff';
      var bg = { ohio: '#46526b', nations: '#c4163a', trek: '#35c3b3', wask: '#53248a', hands: '#ffc21a', shift: '#4fcf70', vox: '#ff8a3d' }[k];
      band.style.background = bg; band.style.color = ink;
      pickart.innerHTML = '<div class="plate" style="background:' + d.plate + '"><img src="' + d.img + '" alt="' + esc(d.alt) + '" style="object-fit:' + d.fit + ';object-position:' + d.pos + ';padding:' + d.pad + '"></div><div class="psym sharp" aria-hidden="true"' + (k === 'wask' ? ' style="color:#c6f432"' : '') + '>' + d.sym + '</div>';
      var btns = '';
      if (d.cta) btns += '<a class="btn" href="' + d.url + '" style="background:' + ink + ';color:' + bg + '">' + esc(d.cta) + '</a>';
      btns += '<a class="btn-link" href="' + d.more + '" style="color:' + ink + '">More about it</a>';
      btns += '<button type="button" class="btn-link" id="back" style="color:' + ink + '">Back to Claytonium</button>';
      pickcopy.innerHTML = '<h2 class="sharp">' + esc(d.name) + '</h2><p>' + esc(d.text) + '</p><div class="btnrow">' + btns + '</div>';
      $('back').addEventListener('click', function () { show(null); });
      crystal.set({ gem: C.gems[d.gem], size: function (w, h) { return Math.min(h * 0.46, w * 0.43); }, x: function (w) { return w * 0.77; }, glow: [255, 255, 255] });
    } else {
      band.style.background = ''; band.style.color = '';
      crystal.set(homeOpts);
    }
    for (var i = 0; i < tiles.length; i++) {
      if (tiles[i].getAttribute('data-k') === k) tiles[i].setAttribute('aria-current', 'true'); else tiles[i].removeAttribute('aria-current');
    }
  }

  for (var i = 0; i < tiles.length; i++) (function (t, idx) {
    var k = t.getAttribute('data-k');
    if (!picks[k]) return; // the About tile stays a plain link
    t.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (current === k) return;
      show(k);
      if (window.innerWidth <= 860) stage.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
    });
    t.addEventListener('mouseenter', function () { crystal.light(idx); });
    t.addEventListener('mouseleave', function () { crystal.light(-1); });
    t.addEventListener('focus', function () { crystal.light(idx); });
    t.addEventListener('blur', function () { crystal.light(-1); });
  })(tiles[i], i);
})();
