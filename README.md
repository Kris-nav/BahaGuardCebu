# BahaGuard Cebu

**Road-level flood check and safe rerouting for Central Cebu City.**

Pick your area, the hour and how you are travelling. BahaGuard shows how deep the water gets on each road, whether your vehicle can get through, and where to go instead.

> **Prototype.** Rainfall is simulated, road lines are hand-placed approximations, and the depth formula is a rule of thumb. It is not an official warning. For real warnings follow PAGASA and your local disaster risk reduction office.

## Features

- **Pre-trip flood check.** Choose an area and a time today to see which roads go under.
- **Depth on the road.** Flooded roads turn blue by depth with the number on them. Dry roads we watch are drawn as dotted grey lines.
- **Vehicle check.** Depth is compared with what a motorcycle, car, SUV or a person on foot can handle.
- **Safe detour and safe ground.** If your spot is too deep, a green detour is drawn and the nearest elevated safe ground is one click away.
- **Stay or go guidance** for people on foot, based on depth.

## Run it

1. Download or clone the repo.
2. Double-click `index.html`. It opens in any modern browser. No build step and no API keys.

You need to be online for the map tiles. Leaflet, fonts and icons are included in the repo.

## Project structure

```
BahaGuardCebu/
├── index.html                 Page shell: loads the CSS and JS below
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 Barlow and Barlow Condensed (OFL)
│   └── vendor/leaflet/        Leaflet 1.9.4 (BSD-2)
├── css/
│   ├── fonts.css  tokens.css  base.css      Fonts, design tokens (colours, type, spacing), reset
│   ├── components.css                       Buttons, fields, gauge, verdict, banner
│   ├── login.css  home.css  dashboard.css   One file per screen
│   └── map.css                              Map overlays, labels, pins
└── js/
    ├── config.js              Settings (rain source, map bounds, depth bands)
    ├── main.js                Start-up
    ├── data/
    │   ├── zones.js           The four areas: roads, detours, safe ground
    │   ├── vehicles.js        Wading limits per vehicle
    │   └── rain-slots.js      Simulated rainfall for four times of day
    ├── core/
    │   ├── weather.js         Where rainfall comes from (swap this in Phase 2)
    │   ├── flood.js           Depth formula, severity bands, verdicts
    │   ├── spots.js           Turns a tap or a road into "the place being checked"
    │   ├── geo.js  dom.js  store.js  router.js
    ├── components/            Small reusable pieces: banner, brand, gauge, verdict,
    │                          site header, how-it-works, zone list, footer, icons
    └── views/
        ├── loginView.js  homeView.js  dashboardView.js   The three screens
        └── mapView.js                                    The Leaflet map
```

The scripts are plain `<script>` files, not ES modules, so the site still works when opened straight from disk. Order matters: `index.html` loads each file after the ones it depends on.

## User flow

1. **Sign in** (prototype: any details work, or continue as guest).
2. **Home**: pick area, time and vehicle. A live gauge previews the depth.
3. **Map**: a side panel gives the depth, the verdict and the roads in the area. Tap a road, or anywhere on the map, to check it.

## How depth is calculated

```
depth (cm) = (rain this hour x 1.4 + rain in the previous 3 hours x 0.4) x road susceptibility
```

| Depth | Meaning |
|-------|---------|
| 10 cm or less | Clear |
| 11 to 25 cm | Runoff, go with care |
| 26 to 50 cm | Flooded |
| Over 50 cm | Deep |

Road susceptibility values are estimates, not official hazard values.

## Wading limits

| Vehicle | Max depth | What is at risk |
|---------|-----------|-----------------|
| Motorcycle | 15 cm | Exhaust pipe and air intake |
| Sedan / car | 25 cm | Door seals and floor electronics |
| SUV / pickup | 50 cm | Differential and front intake |
| On foot | 15 cm | Footing and safety around open drains |

## Areas covered

| Area | Roads we watch | Safe ground |
|------|----------------|-------------|
| Fuente Osmeña & Jones Ave | Osmeña Blvd approaches to Fuente Circle, Gen. Maxilom Ave low pocket | Fuente Osmeña inner circle and Don Gil Garcia St. |
| Colon Street & Downtown | Colon St. (Osmeña Blvd to Mabini St.), Leon Kilat St. | USC Main grounds on P. Del Rosario St. |
| Capitol Site & Escario | Lower Escario St. creek bridge approach | Cebu Provincial Capitol grounds and upper M. Velez St. |
| Guadalupe & V. Rama Ave | V. Rama Ave, Guadalupe River low stretch | Guadalupe Barangay Sports Complex and upper Banawa roads |

## Known limits

- Rainfall is simulated (four fixed times of day).
- Road lines are short hand-placed pieces and may not sit exactly on the real roads. The detours are straight-line sketches, not routed paths.
- The map is flat. The earlier tilted 3D look was removed because tilting the whole page broke tap accuracy.

## Roadmap

- **Phase 1** (done): login, home, map, rebuilt as separate files.
- **Phase 2**: live hourly rainfall from Open-Meteo. See `docs/PHASE2_PROMPT.md`.
- **Phase 3**: real flood-hazard data (UP NOAH) and real road geometry (OpenStreetMap).
- **Phase 4**: routed detours (OpenRouteService) and street search (Photon or Nominatim).

## Credits

Map data © OpenStreetMap contributors, tiles © CARTO. Map library Leaflet. Icons from Lucide (ISC). Fonts Barlow and Barlow Condensed (SIL OFL).

## License

MIT. Free for community use and adaptation.
