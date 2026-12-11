/* Page footer with the honest small print. */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};

  C.footer = function () {
    return '<footer class="site-footer"><div class="container"><div class="site-footer__inner">' +
      C.brand({ small: true, light: true }) +
      '<p>BahaGuard Cebu is a community prototype. Flood depths come from a simple rule of thumb and approximate road lines. They are not official warnings.</p>' +
      '<p>For real warnings, follow PAGASA and your local disaster risk reduction office.</p>' +
    '</div></div></footer>';
  };
})(window.BG = window.BG || {});
