/* The four pilot zones.

   IMPORTANT: every coordinate below is a hand-placed approximation. The road lines are
   short straight pieces, not the true road geometry, and the susceptibility numbers are
   estimates, not official flood-hazard values. Phase 3 replaces this file with real data
   (UP NOAH hazard maps + OpenStreetMap road geometry). */
(function (BG) {
  'use strict';

  var ZONES = [
    {
      id: 'fuente',
      name: 'Fuente Osmeña & Jones Ave',
      short: 'Fuente Osmeña',
      monitored: 'Osmeña Blvd approaches to Fuente Circle, Gen. Maxilom Ave low pocket',
      safeGround: 'Fuente Osmeña inner circle and Don Gil Garcia St.',
      sampleStreet: 'Osmeña Blvd near Fuente Circle',
      center: [10.3101, 123.8934],
      zoom: 17,
      defaultPoint: [10.31065, 123.89205],
      defaultStreet: 'Osmeña Blvd (Rizal Library to Fuente Circle)',
      evacCenter: { name: 'Fuente Osmeña Elevated Inner Circle', coords: [10.3100, 123.8935] },
      roadCorridors: [
        {
          name: 'Osmeña Blvd (approaching Fuente Osmeña Circle)',
          susceptibility: 1.35,
          coords: [[10.31068, 123.89165], [10.31052, 123.89215], [10.31036, 123.89262], [10.31024, 123.89288]]
        },
        {
          name: 'Gen. Maxilom Ave (Mango Junction low pocket)',
          susceptibility: 1.15,
          coords: [[10.31145, 123.89445], [10.31185, 123.89525], [10.31215, 123.89595]]
        }
      ],
      safeDetour: [
        [10.31082, 123.89112], [10.31068, 123.89165], [10.30955, 123.89142],
        [10.30928, 123.89235], [10.30912, 123.89335], [10.30935, 123.89365]
      ]
    },
    {
      id: 'colon',
      name: 'Colon Street & Downtown Cebu',
      short: 'Colon St.',
      monitored: 'Colon St. (Osmeña Blvd to Mabini St.), Leon Kilat St.',
      safeGround: 'USC Main grounds on P. Del Rosario St.',
      sampleStreet: 'Colon St. near Osmeña Blvd',
      center: [10.2966, 123.8986],
      zoom: 17,
      defaultPoint: [10.2967, 123.8982],
      defaultStreet: 'Colon St. (Osmeña Blvd to Mabini St.)',
      evacCenter: { name: 'USC Main Elevated Grounds (P. Del Rosario)', coords: [10.3002, 123.8984] },
      roadCorridors: [
        {
          name: 'Colon St. (Osmeña Blvd to Mabini St.)',
          susceptibility: 1.45,
          coords: [[10.2959, 123.8968], [10.2966, 123.8981], [10.2974, 123.8997], [10.2981, 123.9010]]
        },
        {
          name: 'Leon Kilat St. (downtown basin)',
          susceptibility: 1.30,
          coords: [[10.2951, 123.8964], [10.2962, 123.8969], [10.2975, 123.8975]]
        }
      ],
      safeDetour: [[10.2956, 123.8962], [10.2986, 123.8973], [10.2999, 123.8986], [10.2992, 123.9006]]
    },
    {
      id: 'capitol',
      name: 'Capitol Site & Escario',
      short: 'Capitol Site',
      monitored: 'Lower Escario St. creek bridge approach',
      safeGround: 'Cebu Provincial Capitol grounds and upper M. Velez St.',
      sampleStreet: 'Lower Escario St. creek crossing',
      center: [10.3168, 123.8906],
      zoom: 17,
      defaultPoint: [10.3161, 123.8914],
      defaultStreet: 'Lower Escario St. creek crossing',
      evacCenter: { name: 'Cebu Provincial Capitol Elevated Grounds', coords: [10.3172, 123.8899] },
      roadCorridors: [
        {
          name: 'Lower Escario St. (creek bridge approach)',
          susceptibility: 1.25,
          coords: [[10.3156, 123.8908], [10.3163, 123.8918], [10.3171, 123.8929]]
        }
      ],
      safeDetour: [[10.3152, 123.8904], [10.3169, 123.8897], [10.3178, 123.8912], [10.3173, 123.8928]]
    },
    {
      id: 'guadalupe',
      name: 'Guadalupe & V. Rama Ave',
      short: 'Guadalupe',
      monitored: 'V. Rama Ave, Guadalupe River low stretch',
      safeGround: 'Guadalupe Barangay Sports Complex and upper Banawa roads',
      sampleStreet: 'V. Rama Ave near Guadalupe Bridge',
      center: [10.3212, 123.8842],
      zoom: 17,
      defaultPoint: [10.3204, 123.8848],
      defaultStreet: 'V. Rama Ave (Guadalupe River bridge)',
      evacCenter: { name: 'Guadalupe Barangay Sports Complex', coords: [10.3231, 123.8832] },
      roadCorridors: [
        {
          name: 'V. Rama Ave (Guadalupe River low stretch)',
          susceptibility: 1.38,
          coords: [[10.3193, 123.8855], [10.3204, 123.8848], [10.3216, 123.8840]]
        }
      ],
      safeDetour: [[10.3191, 123.8853], [10.3201, 123.8834], [10.3219, 123.8826], [10.3228, 123.8834]]
    }
  ];

  BG.data = BG.data || {};
  BG.data.zones = ZONES;

  BG.data.zoneById = function (id) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === id) return ZONES[i];
    return ZONES[0];
  };
})(window.BG = window.BG || {});
