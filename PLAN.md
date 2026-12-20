# Project Plan (`PLAN.md`)

Keep this file short and current. Your coding agent reads it before every change.

## Identity

- **Project name:** MateRuta
- **One-line pitch:** Para quienes visitan Mar del Plata: elegí o subí una ruta GPX, mirá cuánto caminás y cuánto CO₂ evitás según llegues en colectivo, bici, a pie o auto, y descargá un kit offline para usar sin señal.
- **Working public URL:** https://materuta.vercel.app/
- **Team (1 to 2 builders):** Sola/o (1 builder) · proyecto `turismo`
- **Main Challenge:** Open build (`fill-the-room`)
- **Optional Power-Up (0 to 2, 1 recommended):** Sandbox Linux de Luxor (`luxor-sandbox`)

## 30-Second First-Time Test

Describe the exact path a first-time visitor or judge takes with zero login wall:

1. Open the deployed MateRuta URL (sin registro).
2. Click one of the 3 sample routes (e.g., Laguna de los Padres) or upload a `.gpx`.
3. In under 30 seconds see the route map, distance, elevation gain, walking time, CO₂ avoided and a downloadable offline kit; switch the access mode to compare colectivo, bici, a pie or auto.

## Unified Journey Progress

- [ ] **Rung 1 (Day 1):** Working public `v1` live (HTTP 200, zero forced login wall)
- [ ] **Rung 2 (Tracking):** Outside-user counter connected via `/ms/build` -> **Connect your app** (`/u.js` in `<head>`, or server-side hashed `/api/v1/public/users`) and confirmed **Connected · live**
- [ ] **Rung 3 (Outside Users):** Shared with 5 real target users outside the team
- [ ] **Rung 4 (2/2/1 Feedback):** Gave 2 peer notes, received 2 peer notes, shipped `v2` driven by feedback
- [ ] **Rung 5 (First Dollar, optional):** Live checkout or payment proof from a real paying user (gold badge on `/ms/leaderboard`)
- [ ] **Rung 6 (Submit + Graduation):** Submitted before close (`Sat 19 Dec 23:59 PT` / `Sun 20 Dec 07:59 UTC`) and filled in `NEXT-30-DAYS.md`

## Next 1 Milestone

- **Goal:** Close the final submission on the web and graduate: the project owner presses Submit in the builder panel, completes the required `learned` field with what the real user and peer feedback taught, and then fills `NEXT-30-DAYS.md` for the next 30 days.
- **User signal behind it:** The latest builder requests asked to split the bottom menu into dedicated pages (Mates, Archivos for viewing and downloading the route, Salidas for Pura Aventura photos, Perfil), to use a collapsible left sidebar on desktop like Instagram keeping the bottom bar for mobile, to improve the frontend aesthetics with a distinctive identity, and to match the Mates icon size to the rest of the navigation. Earlier peer feedback asked for English, an honest elevation reading, an offline kit map, an installable mobile experience with a bottom menu, downloads and profile, and a clear note that the Mates perk is a test-app feature not yet available.
- **Done when:** Production at https://materuta.vercel.app/ serves `/`, `/mates`, `/archivos`, `/salidas` and `/perfil` (HTTP 200, no horizontal overflow at 320-1440 px); desktop shows a 236 px left sidebar that collapses to a 76 px icon rail and remembers the choice before hydration; mobile shows only the fixed bottom bar with the active page highlighted; the "Carta de ruta" coastal-map identity (sea ink, map paper, sun yellow, route orange, Petrona + Gabarito) is consistent across pages, map and PWA colors, with all five nav icons at the same size and stroke; Archivos restores the saved route with map, stats, kit, .gpx, PDF print flow, Maps and delete; Salidas shows the six photos and the Pura Aventura MDQ card; Perfil shows Mates with the test-app disclaimer, last route, language and PWA note; ES/EN translate every page; offline navigation works across all five routes from cache `materuta-v3`; lint and build are clean; the version is registered and the owner completes Submit + `learned` before the deadline.
