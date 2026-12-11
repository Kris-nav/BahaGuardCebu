/* Wordmark: two wave lines and the name. */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};

  /** options: { small: bool, light: bool } */
  C.brand = function (options) {
    var o = options || {};
    var cls = 'brand' + (o.small ? ' brand--sm' : '') + (o.light ? ' brand--light' : '');
    return '<span class="' + cls + '">' +
      '<svg class="brand__mark" width="30" height="24" viewBox="0 0 30 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M2 9c3-4 5-4 8 0s5 4 8 0 4-2 6-2 3 1 4 2"/>' +
        '<path d="M2 18c3-4 5-4 8 0s5 4 8 0 4-2 6-2 3 1 4 2"/>' +
      '</svg>' +
      '<span>BahaGuard <span class="brand__sub">Cebu</span></span>' +
    '</span>';
  };
})(window.BG = window.BG || {});
