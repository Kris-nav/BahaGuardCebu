(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;

  var SCALE_MAX = 100;                       // cm at the top of the gauge
  var W = 230, TOP = 24, BOTTOM = 344;       // SVG layout
  var PX = (BOTTOM - TOP) / SCALE_MAX;       // pixels per cm
  function y(cm) { return BOTTOM - cm * PX; }

  /** Vehicles share limits (motorcycle and walking are both 15 cm), draw one line per limit. */
  function limitGroups() {
    var groups = {};
    BG.data.vehicles.forEach(function (v) {
      (groups[v.maxCm] = groups[v.maxCm] || []).push(v.label);
    });
    return Object.keys(groups).map(Number).sort(function (a, b) { return a - b; })
      .map(function (max) { return { max: max, names: groups[max] }; });
  }

  function staffSVG() {
    var blocks = '', ticks = '', nums = '', limits = '', cm, i;

    for (i = 0; i < SCALE_MAX / 10; i++) {
      blocks += '<rect x="40" y="' + y((i + 1) * 10) + '" width="26" height="' + (10 * PX) +
        '" fill="' + (i % 2 ? '#223A4E' : '#EEF3F5') + '"/>';
    }
    for (cm = 0; cm <= SCALE_MAX; cm += 5) {
      var major = cm % 10 === 0;
      ticks += '<line x1="66" x2="' + (major ? 78 : 72) + '" y1="' + y(cm) + '" y2="' + y(cm) +
        '" stroke="#9FB3C1" stroke-width="1.5"/>';
      if (major) nums += '<text class="staff__num" x="34" y="' + (y(cm) + 5) + '" text-anchor="end">' + cm + '</text>';
    }
    limitGroups().forEach(function (g) {
      var yy = y(g.max);
      limits += '<g class="staff__limit" data-max="' + g.max + '">' +
        '<line x1="84" x2="' + (W - 4) + '" y1="' + yy + '" y2="' + yy + '"/>' +
        '<text x="' + (W - 4) + '" y="' + (yy - 7) + '" text-anchor="end">' +
        esc(g.names.join(' / ')) + ' ' + g.max + ' cm</text></g>';
    });

    var wave = 'M-10 0 C 10 -7, 30 -7, 50 0 S 90 7, 110 0 S 150 -7, 170 0 S 210 7, 240 0 L 240 340 L -10 340 Z';

    return '<svg class="staff" viewBox="0 0 ' + W + ' 380" role="img" aria-label="Flood gauge">' +
      '<defs>' +
        '<clipPath id="staffClip"><rect x="0" y="' + TOP + '" width="' + W + '" height="' + (BOTTOM - TOP) + '"/></clipPath>' +
        '<linearGradient id="staffWater" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#4AA8F2" stop-opacity="0.85"/>' +
          '<stop offset="1" stop-color="#0A66C2" stop-opacity="0.92"/>' +
        '</linearGradient>' +
      '</defs>' +
      blocks + ticks + nums +
      '<g clip-path="url(#staffClip)"><g transform="translate(0,' + TOP + ')">' +
        '<g class="staff__water" style="transform:translateY(' + (SCALE_MAX * PX) + 'px)">' +
          '<path d="' + wave + '" fill="url(#staffWater)"/>' +
        '</g></g></g>' +
      limits +
      '<line x1="0" x2="' + W + '" y1="' + BOTTOM + '" y2="' + BOTTOM + '" stroke="#9FB3C1" stroke-width="2"/>' +
    '</svg>';
  }

  C.createStaff = function () {
    var el = document.createElement('div');
    el.className = 'gauge-card';
    el.innerHTML = '<div class="gauge-card__read">' +
      '<div class="gauge-card__num" id="gauge-num"></div>' +
      '<div class="gauge-card__unit">cm</div>' +
      '<div class="gauge-card__where">at ' + esc(BG.store.get().place || 'this location') + '</div>' +
    '</div>' +
    staffSVG();
      return { el: el, setDepth: setDepth, setLimit: setLimit, setPlace: setPlace };
  };
    function setPlace(name) {
    var where = this.el.querySelector('.gauge-card__where');
    if (where) where.textContent = 'at ' + (name || 'this location');
  }
  function setDepth(cm) {
    var el = this.el;
    var num = el.querySelector('#gauge-num');
    if (num) num.textContent = cm;
    var water = el.querySelector('.staff__water');
    if (water) {
      water.style.transform = 'translateY(' + (SCALE_MAX * PX) + 'px)';
    }
    var limit = el.querySelector('.staff__limit[data-max="' + cm + '"]');
    if (!limit && cm) {
      // add limit line if not present
    }
  }

  function setLimit(maxCm) {
    var el = this.el;
    var limit = el.querySelector('.staff__limit[data-max="' + maxCm + '"]');
    if (limit) {
      limit.style.display = 'block';
    }
  }
})(window.BG = window.BG || {});