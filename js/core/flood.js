/* Flood rules. Pure functions: numbers in, numbers or text out, no DOM and no map.

   Depth formula (simple rule of thumb, not a calibrated hydrology model):
     depth (cm) = (rain this hour x 1.4 + rain in the previous 3 hours x 0.4) x road susceptibility */
(function (BG) {
  'use strict';

  function depthCm(slot, susceptibility) {
    return Math.round((slot.hourlyMm * 1.4 + slot.prior3hMm * 0.4) * susceptibility);
  }

  /** 'dry' | 'runoff' | 'flooded' | 'deep' */
  function severity(depth) {
    var d = BG.config.depth;
    if (depth <= d.dryMax) return 'dry';
    if (depth <= d.runoffMax) return 'runoff';
    if (depth <= d.floodedMax) return 'flooded';
    return 'deep';
  }

  /** What the depth means for one vehicle. Returns plain-language text for the verdict card. */
  function assess(depth, vehicle) {
    var unsafe = depth > vehicle.maxCm;
    var onFoot = vehicle.id === 'on_foot';

    if (depth <= BG.config.depth.dryMax) {
      return {
        level: 'clear',
        title: 'Clear and dry',
        advice: 'Safe to stay put or travel as normal.',
        detail: 'This stretch is raised or drains well (' + depth + ' cm). There is no flood overlay here.',
        needsDetour: false
      };
    }

    if (!unsafe) {
      return {
        level: 'caution',
        title: 'Passable with care',
        advice: 'Go slowly and keep clear of gutters and drains.',
        detail: depth + ' cm of runoff is under the ' + vehicle.maxCm + ' cm limit for ' + vehicle.forPhrase + '.',
        needsDetour: false
      };
    }

    var evacuate = depth >= 45;
    return {
      level: 'unsafe',
      title: 'Too deep for ' + vehicle.forPhrase,
      advice: onFoot
        ? 'Do not wade through. Wait it out or move to safe ground.'
        : (evacuate ? 'Move to safe ground.' : 'Take the detour to avoid damage.'),
      detail: depth + ' cm of water puts your ' + vehicle.riskPart + ' at risk.',
      needsDetour: true
    };
  }

  BG.flood = { depthCm: depthCm, severity: severity, assess: assess };
})(window.BG = window.BG || {});
