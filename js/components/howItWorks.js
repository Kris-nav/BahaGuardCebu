/* Three steps. These really are a sequence, so they are numbered. */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};

  var STEPS = [
    {
      title: 'Rain for your hour',
      text: 'Depth builds on the rain in your chosen hour and the three hours before it, so a long soak counts for more than a short burst. In this prototype the rainfall is simulated.'
    },
    {
      title: 'See which roads go under',
      text: 'Low-lying roads turn blue by depth, with the number on the road. Higher parallel streets stay clear, so you see which road is the problem, not just the neighbourhood.'
    },
    {
      title: 'Get a verdict and a way round',
      text: 'Each road is checked against what your vehicle can wade through. If it is too deep you get a green detour and the nearest safe ground.'
    }
  ];

  C.howItWorks = function () {
    return '<section class="section" id="how-it-works" aria-labelledby="how-title"><div class="container">' +
      '<div class="section__head"><h2 class="section__title" id="how-title">How it works</h2></div>' +
      '<ol class="rail">' +
      STEPS.map(function (s) {
        return '<li class="rail__step"><h3 class="rail__title">' + BG.dom.esc(s.title) + '</h3>' +
          '<p class="rail__text">' + BG.dom.esc(s.text) + '</p></li>';
      }).join('') +
      '</ol></div></section>';
  };
})(window.BG = window.BG || {});
