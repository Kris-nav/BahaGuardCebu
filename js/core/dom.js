/* Tiny DOM helpers. */
(function (BG) {
  'use strict';

  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  BG.dom = {
    /** Escape text before putting it inside an HTML string (names, streets typed by the user). */
    esc: function (value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ESC[c]; });
    },
    qs: function (selector, root) { return (root || document).querySelector(selector); },
    qsa: function (selector, root) {
      return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    },
    fromHTML: function (html) {
      var t = document.createElement('template');
      t.innerHTML = html.trim();
      return t.content.firstElementChild;
    },
    reducedMotion: function () {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
  };
})(window.BG = window.BG || {});
