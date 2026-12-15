/* Starts the turning crystal on inner pages. Pages read fine without it. */
(function () {
  if (typeof ClaytoniumCrystal === 'undefined') return;
  var place = {
    project: { size: function (w, h) { return Math.min(h * 0.44, w * 0.4); }, x: function (w) { return w * 0.81; } },
    about: { size: function (w, h) { return Math.min(h * 0.9, w * 0.84); }, x: function (w) { return w * 0.5; } },
    fine: { size: function (w, h) { return Math.min(h * 0.84, w * 0.46); }, x: function (w) { return w * 0.8; } }
  };
  var list = document.querySelectorAll('canvas[data-gem]');
  for (var i = 0; i < list.length; i++) {
    var c = list[i], p = place[c.getAttribute('data-place')] || place.project;
    new ClaytoniumCrystal(c, { gem: ClaytoniumCrystal.gems[c.getAttribute('data-gem')], size: p.size, x: p.x, glow: [255, 255, 255] });
  }
})();
