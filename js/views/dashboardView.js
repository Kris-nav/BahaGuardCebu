(function (BG) {
  'use strict';

  /** Build the dashboard (side panel + map) after the map is rendered. */
  function buildDashboard(model) {
    var zone = BG.data.zones.find(function (z) { return z.id === model.activeZoneId; });
    var veh = BG.data.vehicleById(model.vehicleId);
    var slot = BG.weather.get(model.time);
    var spot = model.spot || BG.spots.forZone(zone);

    // Side panel
    var panelHTML = '<div class="panel">' +
      '<div class="panel__block">' +
        '<div class="spot__name">' + (spot.name || '') + '</div>' +
        '<div class="spot__zone">' + (zone ? zone.short : '') + '</div>' +
      '</div>' +
      '<div class="panel__block">' +
        '<div class="rain-line">' +
          '<span>Rain today</span>' +
          '<span>' + BG.weather.summary(slot) + '</span>' +
        '</div>' +
        '<div class="roadlist">' +
        (zone ? zone.roadCorridors.map(function (road) {
          var depth = BG.flood.depthCm(slot, road.susceptibility);
          var sev = BG.flood.severity(depth);
          var vehSafe = depth <= veh.maxCm;
          var status = vehSafe ? 'passable' : 'deep';
          var detourClass = depth > veh.maxCm && model.showDetour ? ' legend__swatch--detour' : '';
          return '<div class="roadrow" aria-current="' + (road === zone.roadCorridors[0] ? 'true' : 'false') + '">' +
            '<span class="roadrow__dot ' + (depth > veh.maxCm ? ' danger' : 'safe') + '"></span>' +
            '<span class="roadrow__name">' + road.name + '</span>' +
            '<span class="roadrow__depth">' + Math.round(depth) + ' cm</span>' +
          '</div>';
        }).join('') : '') +
        '</div>' +
      '</div>' +
      '<div class="panel__block actions">' +
        '<div class="actions__note">' +
          model.showDetour ? 'Green detour shown on map' : 'No detour selected' +
        '</div>' +
      '</div>' +
    '</div>';

    // Main map area placeholder - the mapView init/render already handles the Leaflet map
    return panelHTML;
  }

  BG.views = BG.views || {};
  BG.views.dashboard = { buildDashboard: buildDashboard };
})(window.BG = window.BG || {});