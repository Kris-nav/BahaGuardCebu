/* The four pilot areas as a ruled list. Each button has data-action="pick-zone". */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;

  C.zoneList = function () {
    return '<section class="section" id="zones" aria-labelledby="zones-title"><div class="container">' +
      '<div class="section__head">' +
        '<h2 class="section__title" id="zones-title">Areas covered</h2>' +
        '<p class="section__lede">Four pilot areas in Central Cebu City. Choose one to fill in the form above.</p>' +
      '</div>' +
      '<ul class="zones">' +
      BG.data.zones.map(function (z) {
        return '<li class="zones__row">' +
          '<h3 class="zones__name">' + esc(z.name) + '</h3>' +
          '<p class="zones__text"><span class="zones__label">Roads we watch</span>' + esc(z.monitored) + '</p>' +
          '<p class="zones__text"><span class="zones__label">Where to go instead</span>' + esc(z.safeGround) + '</p>' +
          '<button type="button" class="btn btn--outline btn--sm" data-action="pick-zone" data-zone="' + esc(z.id) + '">' +
            'Check this area' + BG.icon('arrow-right', 16) + '</button>' +
        '</li>';
      }).join('') +
      '</ul></div></section>';
  };
})(window.BG = window.BG || {});
