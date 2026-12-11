/* Small map maths. All points are [lat, lng]. */
(function (BG) {
  'use strict';

  var M_PER_DEG_LAT = 110540;
  var M_PER_DEG_LNG_AT_EQUATOR = 111320;

  /** How many metres one screen pixel covers at this latitude and zoom (Web Mercator). */
  function metersPerPixel(lat, zoom) {
    return 156543.03392 * Math.cos(lat * Math.PI / 180) / Math.pow(2, zoom);
  }

  function toMeters(point, refLat) {
    return [
      point[1] * M_PER_DEG_LNG_AT_EQUATOR * Math.cos(refLat * Math.PI / 180),
      point[0] * M_PER_DEG_LAT
    ];
  }

  function distanceToSegment(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1];
    var len2 = dx * dx + dy * dy;
    var t = len2 === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    var cx = a[0] + t * dx, cy = a[1] + t * dy;
    return Math.hypot(p[0] - cx, p[1] - cy);
  }

  /** Shortest distance in metres from a point to a polyline. */
  function distanceToPolyline(point, coords) {
    var ref = point[0];
    var p = toMeters(point, ref);
    var best = Infinity;
    for (var i = 0; i < coords.length - 1; i++) {
      var d = distanceToSegment(p, toMeters(coords[i], ref), toMeters(coords[i + 1], ref));
      if (d < best) best = d;
    }
    return best;
  }

  /** Point halfway along the vertex list (good enough for short road pieces). */
  function midpoint(coords) {
    var n = coords.length;
    if (n % 2 === 1) return coords[(n - 1) / 2];
    var a = coords[n / 2 - 1], b = coords[n / 2];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }

  function distance(a, b) {
    var ref = a[0];
    var pa = toMeters(a, ref), pb = toMeters(b, ref);
    return Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
  }

  BG.geo = {
    metersPerPixel: metersPerPixel,
    distanceToPolyline: distanceToPolyline,
    distance: distance,
    midpoint: midpoint
  };
})(window.BG = window.BG || {});
