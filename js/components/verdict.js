/* The coloured verdict box: clear, passable with care, or too deep. */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;

  C.verdict = function (assessment) {
    var iconName = assessment.level === 'clear' ? 'check' : 'triangle-alert';
    return '<div class="verdict verdict--' + assessment.level + '">' +
      '<h3 class="verdict__title">' + BG.icon(iconName, 22) + '<span>' + esc(assessment.title) + '</span></h3>' +
      '<p class="verdict__advice">' + esc(assessment.advice) + '</p>' +
      '<p class="verdict__detail">' + esc(assessment.detail) + '</p>' +
    '</div>';
  };
})(window.BG = window.BG || {});
