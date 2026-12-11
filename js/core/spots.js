/* A "spot" is the place the person is checking: where the pin is and how flood-prone it is.
   { latlng: [lat, lng], name: 'Osmeña Blvd', susceptibility: 1.35, zoneId: 'fuente' } */
(function (BG) {
  'use strict';

  var TAP_RADIUS_PX = 28;   // how close a tap must be to a monitored road to count as that road

  function forZone(zone) {
    return {
      latlng: zone.defaultPoint,
      name: zone.defaultStreet,
      susceptibility: zone.roadCorridors[0].susceptibility,
      zoneId: zone.id
    };
  }

  function forRoad(zone, road) {
    return {
      latlng: BG.geo.midpoint(road.coords),
      name: road.name,
      susceptibility: road.susceptibility,
      zoneId: zone.id
    };
  }

  function forSafeGround(zone) {
    return {
      latlng: zone.evacCenter.coords,
      name: zone.evacCenter.name,
      susceptibility: BG.config.safeGroundSusceptibility,
      zoneId: zone.id
    };
  }

  /** Turn a tap on the map into a spot: the nearest monitored road if it is close, else a side street. */
  function pick(latlng, metersPerPixel) {
    var best = null;
    BG.data.zones.forEach(function (zone) {
      zone.roadCorridors.forEach(function (road) {
        var d = BG.geo.distanceToPolyline(latlng, road.coords);
        if (!best || d < best.d) best = { d: d, zone: zone, road: road };
      });
    });

    if (best && best.d <= TAP_RADIUS_PX * metersPerPixel) {
      return {
        latlng: latlng,
        name: best.road.name,
        susceptibility: best.road.susceptibility,
        zoneId: best.zone.id
      };
    }

    var nearest = BG.data.zones[0], nearestD = Infinity;
    BG.data.zones.forEach(function (zone) {
      var d = BG.geo.distance(latlng, zone.center);
      if (d < nearestD) { nearestD = d; nearest = zone; }
    });
    return {
      latlng: latlng,
      name: 'Side street or higher ground (' + nearest.name + ')',
      susceptibility: BG.config.sideStreetSusceptibility,
      zoneId: nearest.id
    };
  }

  BG.spots = { forZone: forZone, forRoad: forRoad, forSafeGround: forSafeGround, pick: pick };
})(window.BG = window.BG || {});
