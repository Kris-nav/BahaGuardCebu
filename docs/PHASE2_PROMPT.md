# Phase 2 prompt: live weather

Paste everything inside the block below into Claude (Claude Desktop, Claude Code, or any coding assistant) with the project folder open.

````text
You are working on BahaGuard Cebu, a static website (no build step, no backend) that shows road-level flood depth for Central Cebu City. Read README.md first, then js/core/weather.js, js/core/flood.js, js/data/rain-slots.js, js/config.js, js/components/banner.js and js/views/dashboardView.js.

GOAL (Phase 2)
Replace the simulated rainfall with a real hourly forecast from Open-Meteo, so the flood depths on the map are driven by real rain. Keep everything else working.

HARD RULES
- Do not add a build step, a bundler, npm packages or an API key. Open-Meteo's free forecast API needs no key and allows browser requests (CORS).
- Use plain <script> files, not ES modules. The site must still work when index.html is double-clicked (file://).
- Keep the new code inside the existing structure. The rest of the app only calls BG.weather.slots(), BG.weather.get(value), BG.weather.summary(slot) and BG.weather.load(). Keep those names and the slot shape:
  { value: '17:30', display: '5:30 PM', label: 'Heavy downpour', hourlyMm: 26, prior3hMm: 34 }
- Do not change the depth formula in js/core/flood.js.
- Escape any text you put into HTML (use BG.dom.esc).
- Commit in small steps with clear messages. Do not push until I ask.

WHAT TO BUILD
1. Fetch from:
   https://api.open-meteo.com/v1/forecast?latitude=10.3157&longitude=123.8854&hourly=precipitation&timezone=Asia%2FManila&past_days=1&forecast_days=1
   (past_days gives the hours before midnight, which the "previous 3 hours" sum needs.) Use BG.config.city for the coordinates.
2. In js/core/weather.js, make load() fetch once, with an 8 second timeout (AbortController), and build the slots for the same four times the UI already offers (9:00 AM, 1:00 PM, 5:30 PM, 8:00 PM).
   - Open-Meteo's precipitation at a timestamp is the total of the PRECEDING hour. Decide which timestamp matches each chosen time, write that decision as a comment, and use it consistently.
   - hourlyMm = rain in the chosen hour. prior3hMm = sum of the 3 hours before it.
   - label comes from hourlyMm: under 0.5 "Little or no rain", under 2.5 "Light rain", under 7.5 "Moderate rain", under 15 "Heavy rain", under 30 "Intense rain", otherwise "Torrential rain". Remove the "high tide" wording, because tide is not modelled.
3. Fallback: if the fetch fails or times out, use the simulated slots from js/data/rain-slots.js and set BG.config.rainSource back to 'simulated' so the yellow banner tells the truth. If it succeeds, set it to 'open-meteo'. Call BG.components.banner.mount again after load() settles so the banner text matches.
4. Dry days are normal now. When all four slots are near zero:
   - the map should show no flood overlays and the verdict should read "Clear and dry" (this already works, just confirm it);
   - show a short plain note in the map side panel and on the home gauge card: "No significant rain forecast for these hours."
5. Add a "Demo storm" switch in the map side panel (and a matching checkbox on the home form). When on, use the simulated slots even if live data loaded, so people can still see how flooding looks on a dry day. Keep it in BG.store as demoStorm, default off. Show the active source next to the rain line, for example "Live forecast from Open-Meteo" or "Demo storm (simulated)".
6. Attribution: add "Weather data by Open-Meteo.com" with a link to https://open-meteo.com/ in the footer and under the rain line when live data is shown.
7. Show when the data was fetched ("Forecast fetched 7:05 AM"). Do not cache across page loads.

ACCEPTANCE CHECKS (do these before you say you are done)
- Open index.html from disk. Sign in as guest, submit the form, and confirm there are no console errors.
- With live data: change the time chips and confirm the depths change with the real rain.
- Block the network request (DevTools, Network, offline for the API only) and confirm it falls back to simulated data and the banner says so.
- Turn "Demo storm" on and confirm the depths match the old simulated numbers (for example 5:30 PM on Osmeña Blvd shows 68 cm).
- Update README.md: Phase 2 done, the Known limits list, and the data credits.

When finished, give me: the list of files you changed, one sentence per change, and anything you were unsure about.
````

## Notes for the person running it

- Phase 3 (real hazard maps and road geometry) is next. Phase 2 does not make the roads more accurate, only the rain.
- Real forecasts are often dry. That is why the Demo storm switch is part of the task.
