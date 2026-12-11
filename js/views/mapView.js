/* The Leaflet map. Draws roads, depth labels, detour and safe ground; reports taps.
   It knows nothing about the side panel. dashboardView.js tells it what to draw. */
(function (BG) {
  'use strict';

  var COLOR = { runoff: '#5BB4F5', flooded: '#0A66C2', deep: '#073F7C' };
  var WIDTH = { runoff: 8, flooded: 10, deep: 12 };
  var DETOUR_COLOR = '#17A05F';

  var map = null, target = null, layers = {}, lastLatLng = null, container = null;

  function syncZoomClass() {
    container.classList.toggle('map--zoomed-out', map.getZoom() < 16);
  }

  function chip(latlng, text, extraClass) {
    return L.marker(latlng, {
      icon: L.divIcon({
        className: 'depth-chip-wrap ' + (extraClass || ''),
        html: '<span class="depth-chip' + (extraClass === 'detour' ? ' depth-chip--detour' : '') + '">' + text + '</span>',
        iconSize: [0, 0]
      }),
      interactive: false,
      keyboard: false
    });
  }

  /** handlers: { onPick(latlng, metersPerPixel), onSafeGround(zoneId) } */
  function init(el, handlers) {
    if (map) return;
    container = el;

    map = L.map(el, {
      center: BG.data.zones[0].center,
      zoom: 17,
      minZoom: 14,
      maxZoom: 19,
      maxBounds: BG.config.mapBounds,
      maxBoundsViscosity: 0.9,
      zoomControl: false
    });
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Light base map so blue flood water stands out and the screen is readable outdoors.
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    layers.roads = L.layerGroup().addTo(map);
    layers.detour = L.layerGroup().addTo(map);
    layers.evac = L.layerGroup().addTo(map);

    target = L.marker(BG.data.zones[0].defaultPoint, {
      icon: L.divIcon({
        className: '',
        html: '<span class="target"><span class="target__ring"></span><span class="target__dot"></span></span>',
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 1000
    }).addTo(map);

    map.on('click', function (e) {
      var ll = [e.latlng.lat, e.latlng.lng];
      handlers.onPick(ll, BG.geo.metersPerPixel(ll[0], map.getZoom()));
    });
    map.on('zoomend', syncZoomClass);
    syncZoomClass();

    // The map must be told when its box changes size (panel opens, phone rotates).
    if (window.ResizeObserver) {
      new ResizeObserver(function () { map.invalidateSize(); }).observe(el);
    }
    el._handlers = handlers;
  }

  /** model: { slot, vehicle, spot, showDetour, needsDetour, activeZoneId } */
  function render(model) {
    if (!map) return;
    var handlers = container._handlers;
    layers.roads.clearLayers();
    layers.detour.clearLayers();
    layers.evac.clearLayers();

    BG.data.zones.forEach(function (zone) {
      zone.roadCorridors.forEach(function (road) {
        var depth = BG.flood.depthCm(model.slot, road.susceptibility);
        var sev = BG.flood.severity(depth);

        if (sev === 'dry') {
          L.polyline(road.coords, { color: '#8A9BA8', weight: 3, opacity: 0.9, dashArray: '2 7', interactive: false })
            .addTo(layers.roads);
          return;
        }
        var w = WIDTH[sev];
        var common = { lineCap: 'round', lineJoin: 'round', interactive: false };
        L.polyline(road.coords, Object.assign({ color: '#fff', weight: w + 6, opacity: 0.95 }, common)).addTo(layers.roads);
        L.polyline(road.coords, Object.assign({ color: COLOR[sev], weight: w, opacity: 1 }, common)).addTo(layers.roads);
        chip(BG.geo.midpoint(road.coords), depth + ' cm', 'sev-' + sev).addTo(layers.roads);
      });
    });

    if (model.showDetour && model.needsDetour) {
      var zone = BG.data.zoneById(model.spot.zoneId);
      var common = { lineCap: 'round', lineJoin: 'round', interactive: false };
      L.polyline(zone.safeDetour, Object.assign({ color: '#fff', weight: 11, opacity: 0.95 }, common)).addTo(layers.detour);
      L.polyline(zone.safeDetour, Object.assign({ color: DETOUR_COLOR, weight: 6, opacity: 1 }, common)).addTo(layers.detour);
      chip(BG.geo.midpoint(zone.safeDetour), 'Detour', 'detour').addTo(layers.detour);
    }

    BG.data.zones.forEach(function (zone) {
      var active = zone.id === model.activeZoneId;
      var marker = L.marker(zone.evacCenter.coords, {
        icon: L.divIcon({
          className: '',
          html: '<span class="evac-pin">' + BG.icon('shield-check', 18) + '</span>',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        }),
        keyboard: false
      }).addTo(layers.evac);
      // Label sits below the pin so it never covers the roads or their depth labels.
      marker.bindTooltip(zone.evacCenter.name, { permanent: active, direction: 'bottom', offset: [0, 16], className: 'evac-tip' });
      marker.on('click', function () { handlers.onSafeGround(zone.id); });
    });

    var ll = model.spot.latlng;
    target.setLatLng(ll);
    if (!lastLatLng || lastLatLng[0] !== ll[0] || lastLatLng[1] !== ll[1]) {
      var node = target.getElement() && target.getElement().querySelector('.target');
      if (node) {
        node.classList.remove('is-new');
        void node.offsetWidth;            // restart the one-off ping animation
        node.classList.add('is-new');
      }
    }
    lastLatLng = ll;
  }

  function move(latlng, zoom, animate) {
    if (!map) return;
    var z = zoom || map.getZoom();
    if (animate && !BG.dom.reducedMotion()) map.flyTo(latlng, z, { duration: 0.7 });
    else map.setView(latlng, z, { animate: false });
  }

  BG.mapView = {
    init: init,
    render: render,
    invalidate: function () { if (map) map.invalidateSize(); },
    flyTo: function (latlng, zoom) { move(latlng, zoom, true); },
    jumpTo: function (latlng, zoom) { move(latlng, zoom, false); },
    panTo: function (latlng) { if (map) map.panTo(latlng, { animate: !BG.dom.reducedMotion() }); }
  };
})(window.BG = window.BG || {});
