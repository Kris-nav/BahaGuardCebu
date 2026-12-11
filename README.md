# BahaGuard Cebu

**Central Cebu City Road-Level Flood Visualization & Safe Rerouting**

A zero-cost web application that helps residents, commuters, motorcycle riders, and car drivers in Central Cebu City check automated, road-specific flood outcomes for any specific time today before traveling or deciding whether to evacuate.

## Features

- **Pre-Trip Flood Outcome Check** — Select your zone and time today to see automated flood predictions before leaving
- **Street-Accurate Visual Awareness** — Dark 3D-tilted map showing only low-lying road corridors in blue (flooded) while elevated streets remain clear
- **Resident Stay-vs-Evacuate Guidance** — Helps families in flood-prone areas decide whether to stay or relocate to nearest elevated evacuation center
- **Vehicle Damage Control & Safe Rerouting** — Compares predicted water depth against vehicle wading limits and draws green dry bypass routes

## Covered Zones (Central Cebu City)

| Zone | Flood-Prone Roads Monitored | Safe Zone / Bypass |
|------|----------------------------|-------------------|
| **Fuente Osmeña & Jones Ave** | Osmeña Blvd approaches to Fuente Circle, Gen. Maxilom Ave low pocket | Fuente Osmeña Elevated Inner Circle & Don Gil Garcia St. |
| **Colon Street & Downtown** | Colon St. (Osmeña Blvd to Mabini St.), Leon Kilat St. | USC Main Elevated Grounds (P. Del Rosario St.) |
| **Capitol Site** | Lower Escario St. creek bridge approach | Cebu Provincial Capitol Elevated Grounds & upper M. Velez St. |
| **Guadalupe** | V. Rama Ave (Guadalupe River low stretch) | Guadalupe Barangay Sports Complex & upper Banawa roads |

## Tech Stack

- **Frontend**: Vanilla HTML5/JS + Tailwind CSS (via CDN)
- **Mapping**: Leaflet.js with CARTO Dark Matter tiles
- **Icons**: Lucide Icons
- **Deployment**: Free hosting on Vercel or Netlify (static files)
- **Future Backend**: Supabase (PostgreSQL + PostGIS), Open-Meteo API, OpenRouteService API

## Running Locally

1. Save `index.html` to your computer
2. Open it directly in any modern browser (Chrome, Edge, Firefox, Brave)
3. No build step, no API keys required for the prototype

## Project Structure

```
BahaGuardCebu/
├── index.html          # Complete single-file application
└── README.md           # This file
```

## User Flow

1. **Login Page** → Enter credentials
2. **Home Page** → Fill in name, contact, zone, street, time today, vehicle type
3. **Interactive Map** → View 3D-tilted flood map with blue overlays, click streets for details, follow green detours

## Flood Prediction Logic

Rule-based risk matrix combining:
1. **Static Hazard Level** — From official flood hazard maps (road susceptibility)
2. **Accumulated Rainfall** — Hourly intensity + prior 3-hour cumulative from weather API
3. **Road-Depth Formula**:
   ```
   Road Depth (cm) = (Hourly Rain × 1.4 + Prior 3h Rain × 0.4) × Road Susceptibility
   ```

**Risk Levels:**
- **Green/Clear** (≤10 cm) — Safe
- **Yellow/Light Blue** (11–25 cm) — Caution
- **Red/Deep Blue** (26–50+ cm) — Danger / Evacuate

## Vehicle Safety Limits

| Vehicle | Max Safe Depth | Risk Components |
|---------|---------------|-----------------|
| Motorcycle | 15 cm | Exhaust pipe & air intake |
| Sedan / Car | 25 cm | Door seals & floor electronics |
| SUV / Pickup | 50 cm | Differential & front intake |
| On Foot | 15 cm | Walking safety & open drains |

## Development Phases

- **Phase 1** ✅ — Auth & Map (prototype complete)
- **Phase 2** — Live Weather Integration (Open-Meteo API)
- **Phase 3** — Flood Overlay & Logic (UP NOAH / OSM GeoJSON → PostGIS)
- **Phase 4** — Vehicle Rerouting & Geocoding (Photon/Nominatim + OpenRouteService)

## License

MIT License — Free for community use and adaptation.