(function (BG) {
  'use strict';
  var esc = BG.dom.esc;

  function zoneById(id) {
    return BG.data.zones.filter(function (z) { return z.id === id; })[0];
  }

  /** Full map screen markup: top bar, side panel, map container. */
  function renderHTML(state) {
    var zone = zoneById(state.zoneId);
    var first = state.user && state.user.name ? state.user.name.split(' ')[0] : '';
    var veh = BG.data.vehicleById(state.vehicleId);
    var chips = BG.data.zones.map(function (z) {
      var on = z.id === state.zoneId;
      return '<button type="button" class="chip' + (on ? ' chip--active' : '') + '" data-zone="' + esc(z.id) + '" aria-pressed="' + on + '">' + esc(z.short) + '</button>';
    }).join('');
    var times = BG.weather.slots().map(function (s) {
      return '<option value="' + esc(s.value) + '"' + (s.value === state.time ? ' selected' : '') + '>' + esc(s.display) + '</option>';
    }).join('');
    return '<div class="topbar">' +
      '<div class="topbar__left">' +
        '<button type="button" class="link-btn" id="dash-back">' + BG.icon('arrow-right', 16) + '<span>Back</span></button>' +
        '<div class="topbar__user"><span class="topbar__who">' + esc(first + ' · ' + veh.label) + '</span>' +
        '<span class="topbar__place">' + esc(zone.safeGround) + '</span></div>' +
      '</div>' +
      '<div class="topbar__chips" role="group" aria-label="Areas">' + chips + '</div>' +
      '<div class="topbar__right">' +
        '<label class="field__label" for="dash-time">Time today</label>' +
        '<select class="input input--sm" id="dash-time">' + times + '</select>' +
      '</div>' +
    '</div>' +
    '<div class="workspace">' +
      '<aside class="panel" id="dash-panel"></aside>' +
      '<div id="map" class="map" aria-label="Flood map of Central Cebu City"></div>' +
    '</div>';
  }

  function panelHTML(state) {
    var zone = zoneById(state.zoneId);
    var slot = BG.weather.get(state.time);
    var veh = BG.data.vehicleById(state.vehicleId);
    var spot = state.spot || BG.spots.forZone(zone);
    var depth = BG.flood.depthCm(slot, spot.susceptibility);
    var assessment = BG.flood.assess(depth, veh);
    var rows = zone.roadCorridors.map(function (road) {
      var d = BG.flood.depthCm(slot, road.susceptibility);
      var sev = BG.flood.severity(d);
      var sel = spot.name === road.name;
      return '<button type="button" class="roadrow" data-road="' + esc(road.name) + '" aria-current="' + sel + '">' +
        '<span class="roadrow__dot" style="--sev:' + (sev === 'runoff' ? 'var(--runoff)' : sev === 'flooded' ? 'var(--flood)' : sev === 'deep' ? 'var(--flood-deep)' : 'var(--safe)') + '"></span>' +
        '<span class="roadrow__name">' + esc(road.name) + '</span>' +
        '<span class="roadrow__depth">' + d + ' cm</span></button>';
    }).join('');
    var sevColor = depth <= BG.config.depth.dryMax ? 'var(--safe)' : depth <= BG.config.depth.runoffMax ? 'var(--runoff)' : depth <= BG.config.depth.floodedMax ? 'var(--flood)' : 'var(--flood-deep)';
    return '<div class="panel__block">' +
        '<h2 class="panel__title">Selected spot</h2>' +
        '<p class="spot__name">' + esc(spot.name) + '</p>' +
        '<p class="spot__zone">' + esc(zone.name) + '</p>' +
        '<p class="spot__read"><span class="spot__num" style="color:' + sevColor + '">' + depth + '</span><span class="spot__unit">cm</span></p>' +
        BG.components.verdict(assessment) +
        '<p class="rain-line">' + BG.icon('cloud-rain', 16) + '<span>' + esc(BG.weather.summary(slot)) + ' · simulated</span></p>' +
      '</div>' +
      '<div class="panel__block">' +
        '<h3 class="panel__title">Monitored roads — ' + esc(zone.short) + '</h3>' +
        '<div class="roadlist">' + rows + '</div>' +
        '<p class="actions__note">Tap any road on the map, or pick from this list.</p>' +
      '</div>' +
      '<div class="panel__block actions">' +
        '<h3 class="panel__title">Safe ground</h3>' +
        '<p class="actions__note">' + esc(zone.evacCenter.name) + ' — ' + esc(zone.safeGround) + '</p>' +
        '<button type="button" class="btn btn--outline btn--block" id="dash-safe">' + BG.icon('shield-check', 16) + '<span>Show safe ground</span></button>' +
        '<button type="button" class="btn btn--outline btn--block" id="dash-detour" aria-pressed="' + !!state.showDetour + '">' +
          (state.showDetour ? 'Hide dry detour' : 'Show dry detour') + '</button>' +
      '</div>' +
      '<div class="panel__block">' +
        '<h3 class="panel__title">Legend</h3>' +
        '<div class="legend">' +
          '<div class="legend__item"><span class="legend__swatch" style="--sev:var(--safe)"></span><span>Dry (≤' + BG.config.depth.dryMax + ' cm)</span></div>' +
          '<div class="legend__item"><span class="legend__swatch" style="--sev:var(--runoff)"></span><span>Runoff (' + (BG.config.depth.dryMax + 1) + '–' + BG.config.depth.runoffMax + ' cm)</span></div>' +
          '<div class="legend__item"><span class="legend__swatch" style="--sev:var(--flood)"></span><span>Flooded (' + (BG.config.depth.runoffMax + 1) + '–' + BG.config.depth.floodedMax + ' cm)</span></div>' +
          '<div class="legend__item"><span class="legend__swatch" style="--sev:var(--flood-deep)"></span><span>Deep (&gt;' + BG.config.depth.floodedMax + ' cm)</span></div>' +
          '<div class="legend__item"><span class="legend__swatch legend__swatch--detour"></span><span>Dry detour</span></div>' +
        '</div>' +
      '</div>';
  }

  BG.views = BG.views || {};
  BG.views.dashboard = { renderHTML: renderHTML, panelHTML: panelHTML, zoneById: zoneById };
})(window.BG = window.BG || {});
