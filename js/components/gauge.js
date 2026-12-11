/* Everything that draws depth:
   - createStaff()  the tall "staff gauge" used on the home page (an SVG that animates)
   - passList()     which vehicles can get through at that depth
   - depthBar()     the slim bar used in the map side panel */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;
  var icon = function (n, s) { return BG.icon(n, s); };

  var SCALE_MAX = 100;                       // cm at the top of the gauge
  var W = 230, TOP = 24, BOTTOM = 344;       // SVG layout
  var PX = (BOTTOM - TOP) / SCALE_MAX;       // pixels per cm
  function y(cm) { return BOTTOM - cm * PX; }

  /** Vehicles share limits (motorcycle and walking are both 15 cm), so draw one line per limit. */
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

  /** Returns { el, setDepth(cm), setLimit(maxCm) }. Put .el in the page, then call setDepth. */
  C.createStaff = function () {
    var holder = document.createElement('div');
    holder.innerHTML = staffSVG();
    var svg = holder.firstElementChild;
    var water = svg.querySelector('.staff__water');
    var limits = Array.prototype.slice.call(svg.querySelectorAll('.staff__limit'));

    return {
      el: svg,
      setDepth: function (cm) {
        var c = Math.max(0, Math.min(SCALE_MAX, cm));
        water.style.transform = 'translateY(' + ((SCALE_MAX - c) * PX) + 'px)';
        svg.setAttribute('aria-label', 'Flood gauge showing ' + cm + ' centimetres of water');
      },
      setLimit: function (maxCm) {
        limits.forEach(function (g) {
          g.classList.toggle('is-active', Number(g.getAttribute('data-max')) === maxCm);
        });
      }
    };
  };

  /** Rows saying OK or Too deep for each way of travelling. */
  C.passList = function (depth, selectedId) {
    return '<ul class="passlist">' + BG.data.vehicles.map(function (v) {
      var ok = depth <= v.maxCm;
      return '<li class="passlist__row' + (v.id === selectedId ? ' is-you' : '') + '">' +
        icon(v.icon, 20) +
        '<span class="passlist__name">' + esc(v.label) +
          '<span class="passlist__limit">up to ' + v.maxCm + ' cm</span></span>' +
        '<span class="passlist__status passlist__status--' + (ok ? 'ok' : 'no') + '">' + (ok ? 'OK' : 'Too deep') + '</span>' +
      '</li>';
    }).join('') + '</ul>';
  };

  /** Slim bar for the side panel. Tick marks show wading limits; the active one is for your vehicle. */
  C.depthBar = function (depth, vehicle) {
    var sev = BG.flood.severity(depth);
    var ticks = limitGroups().map(function (g) {
      return '<span class="depthbar__tick' + (g.max === vehicle.maxCm ? ' is-active' : '') +
        '" style="left:' + g.max + '%"><span>' + g.max + '</span></span>';
    }).join('');
    return '<div class="depthbar sev-' + sev + '" role="img" aria-label="' + depth +
      ' centimetres of water. The limit for ' + esc(vehicle.forPhrase) + ' is ' + vehicle.maxCm + ' centimetres.">' +
      '<div class="depthbar__track"><div class="depthbar__fill" style="width:' + Math.min(100, depth) + '%"></div>' +
      ticks + '</div></div>';
  };
})(window.BG = window.BG || {});
