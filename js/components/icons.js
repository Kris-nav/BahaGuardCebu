(function (BG) {
  'use strict';

  BG.icon = function (name, size) {
    var path = {
      house: 'M5 3h14v2H5zm10 8h4v4h-4zm-6-4h4v6h-4zm8 8c-3 4-5 4-8 0s-5-4-8 0 5-4 8 0 5 4 8 0zm-16 12c3-4 5-4 8 0s5 4 8 0-5 4-8 0zm16-12c-3-4-5-4-8 0s-5 4-8 0 5-4 8 0zm-16 12c3-4 5-4 8 0s5 4 8 0-5 4-8 0zm16-12c-3 4-5 4-8 0s-5-4 8 0 5 4 8 0zm-8-8c-3 4-5 4-8 0s-5-4 8 0 5-4 8 0zm8 8c3-4 5-4 8 0s5 4 8 0-5-4-8 0zm-8 8c3-4 5-4 8 0s5 4 8 0-5-4-8 0'
    };
    var attrs = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
    return '<svg ' + attrs + ' width="' + (size || 24) + '" height="' + (size || 24) + '" viewBox="0 0 24 24"><path d="' + (path[name] || '') + '"/></svg>';
  };
})(window.BG = window.BG || {});