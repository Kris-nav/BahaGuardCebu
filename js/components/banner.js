(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;

  C.banner = {
    mount: function (el) {
      var live = BG.config.rainSource !== 'simulated';
      el.innerHTML =
        '<div class="banner" role="note"><strong>Prototype.</strong> ' +
        (live
          ? 'Rainfall is a live forecast, but flood depths come from a simple formula and approximate road lines. This is not an official warning.'
          : 'Rainfall and road flooding are simulated, so don\'t use this to decide whether to travel or evacuate.') +
        '</div>';
    }
  };
})(window.BG = window.BG || {});